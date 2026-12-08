from datetime import timedelta
from unittest.mock import patch

from django.core.cache import cache
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .codes_telephone import normaliser_telephone, NumeroInvalide
from .models import CodeVerification, Utilisateur

NUMERO = '+2250758421903'


class EnvoiSimule:
    """Remplace le fournisseur (Infobip) : retient le dernier code « envoyé »."""

    def __init__(self, reussite=True):
        self.reussite = reussite
        self.dernier_code = None
        self.appels = []

    def __call__(self, telephone, code, canal):
        self.appels.append((telephone, canal))
        self.dernier_code = code
        return self.reussite


class NormalisationTelephoneTests(APITestCase):
    def test_formats_acceptes(self):
        for saisie in ['07 58 42 19 03', '+225 07 58 42 19 03', '002250758421903', '2250758421903', '0758421903']:
            self.assertEqual(normaliser_telephone(saisie), NUMERO)

    def test_formats_refuses(self):
        # Fixe (27…), trop court, pays étranger, vide
        for saisie in ['2722000000', '07584219', '+33612345678', '', None]:
            with self.assertRaises(NumeroInvalide):
                normaliser_telephone(saisie)


class ConnexionTelephoneTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.url_demander = reverse('telephone_demander')
        self.url_verifier = reverse('telephone_verifier')
        self.url_profil = reverse('profil')

    def demander(self, envoi, telephone='07 58 42 19 03', canal=None):
        donnees = {'telephone': telephone}
        if canal:
            donnees['canal'] = canal
        with patch('accounts.utils.envoyer_code_verification', envoi):
            return self.client.post(self.url_demander, donnees, format='json')

    def verifier(self, code, telephone=NUMERO):
        return self.client.post(self.url_verifier, {'telephone': telephone, 'code': code}, format='json')

    # --- Demande de code ---

    def test_demande_envoie_par_whatsapp(self):
        envoi = EnvoiSimule()
        reponse = self.demander(envoi)
        self.assertEqual(reponse.status_code, status.HTTP_202_ACCEPTED)
        self.assertEqual(reponse.data['telephone'], NUMERO)
        self.assertEqual(envoi.appels, [(NUMERO, 'whatsapp')])
        code = CodeVerification.objects.get(telephone=NUMERO)
        # Jamais stocké en clair
        self.assertNotEqual(code.code_hash, envoi.dernier_code)

    def test_demande_par_sms_en_repli(self):
        envoi = EnvoiSimule()
        self.demander(envoi, canal='sms')
        self.assertEqual(envoi.appels, [(NUMERO, 'sms')])

    def test_numero_invalide(self):
        reponse = self.demander(EnvoiSimule(), telephone='27 22 00 00 00')
        self.assertEqual(reponse.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(reponse.data['error']['code'], 'numero_invalide')

    def test_echec_envoi_renvoie_503_et_invalide_le_code(self):
        reponse = self.demander(EnvoiSimule(reussite=False))
        self.assertEqual(reponse.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(reponse.data['error']['code'], 'envoi_impossible')
        self.assertFalse(CodeVerification.objects.filter(consomme_le__isnull=True).exists())

    def test_fournisseur_non_configure_renvoie_503(self):
        # Sans simulation : les variables Infobip sont vides dans les tests
        reponse = self.client.post(self.url_demander, {'telephone': NUMERO}, format='json')
        self.assertEqual(reponse.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)

    def test_delai_entre_deux_envois(self):
        self.demander(EnvoiSimule())
        reponse = self.demander(EnvoiSimule())
        self.assertEqual(reponse.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(reponse.data['error']['code'], 'trop_de_demandes')
        self.assertIn('Retry-After', reponse)

    def test_limite_par_heure(self):
        il_y_a_10_min = timezone.now() - timedelta(minutes=10)
        for _ in range(5):
            CodeVerification.objects.create(
                telephone=NUMERO, code_hash='x', expire_le=il_y_a_10_min, consomme_le=il_y_a_10_min,
            )
        CodeVerification.objects.update(cree_le=il_y_a_10_min)
        reponse = self.demander(EnvoiSimule())
        self.assertEqual(reponse.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_nouveau_code_invalide_le_precedent(self):
        envoi = EnvoiSimule()
        self.demander(envoi)
        ancien = envoi.dernier_code
        CodeVerification.objects.update(cree_le=timezone.now() - timedelta(minutes=1))
        self.demander(envoi)
        if ancien != envoi.dernier_code:
            self.assertEqual(self.verifier(ancien).data['error']['code'], 'code_incorrect')
        self.assertEqual(self.verifier(envoi.dernier_code).status_code, status.HTTP_200_OK)

    # --- Vérification ---

    def test_nouveau_numero_cree_un_compte_client(self):
        envoi = EnvoiSimule()
        self.demander(envoi)
        reponse = self.verifier(envoi.dernier_code)
        self.assertEqual(reponse.status_code, status.HTTP_200_OK)
        self.assertTrue(reponse.data['nouveau_compte'])
        self.assertFalse(reponse.data['profil']['profil_complet'])
        self.assertIn('access_token', reponse.data)
        utilisateur = Utilisateur.objects.get(telephone=NUMERO)
        self.assertTrue(utilisateur.telephone_verifie)
        self.assertFalse(utilisateur.has_usable_password())
        self.assertFalse(utilisateur.is_staff)
        self.assertIsNone(utilisateur.email)

    def test_compte_existant_non_verifie_est_revendique(self):
        Utilisateur.objects.create_user(
            email='aya@exemple.com', telephone=NUMERO, nom='Aya', password='MotDePasse123!',
        )
        envoi = EnvoiSimule()
        self.demander(envoi)
        reponse = self.verifier(envoi.dernier_code)
        self.assertEqual(reponse.status_code, status.HTTP_200_OK)
        self.assertFalse(reponse.data['nouveau_compte'])
        self.assertTrue(reponse.data['profil']['profil_complet'])
        self.assertTrue(Utilisateur.objects.get(telephone=NUMERO).telephone_verifie)
        self.assertEqual(Utilisateur.objects.count(), 1)

    def test_code_incorrect_puis_bloque_apres_5_essais(self):
        envoi = EnvoiSimule()
        self.demander(envoi)
        mauvais = '000000' if envoi.dernier_code != '000000' else '111111'
        for restantes in [4, 3, 2, 1]:
            reponse = self.verifier(mauvais)
            self.assertEqual(reponse.data['error']['code'], 'code_incorrect')
            self.assertEqual(reponse.data['error']['tentatives_restantes'], restantes)
        self.assertEqual(self.verifier(mauvais).data['error']['code'], 'code_expire')
        # Même le bon code ne passe plus
        self.assertEqual(self.verifier(envoi.dernier_code).data['error']['code'], 'code_expire')

    def test_code_expire(self):
        envoi = EnvoiSimule()
        self.demander(envoi)
        CodeVerification.objects.update(expire_le=timezone.now() - timedelta(seconds=1))
        reponse = self.verifier(envoi.dernier_code)
        self.assertEqual(reponse.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(reponse.data['error']['code'], 'code_expire')

    def test_code_a_usage_unique(self):
        envoi = EnvoiSimule()
        self.demander(envoi)
        self.assertEqual(self.verifier(envoi.dernier_code).status_code, status.HTTP_200_OK)
        self.assertEqual(self.verifier(envoi.dernier_code).data['error']['code'], 'code_expire')

    def test_code_sans_demande(self):
        self.assertEqual(self.verifier('123456').data['error']['code'], 'code_expire')

    # --- Profil et session ---

    def se_connecter(self):
        envoi = EnvoiSimule()
        self.demander(envoi)
        donnees = self.verifier(envoi.dernier_code).data
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {donnees['access_token']}")
        return donnees

    def test_completer_profil(self):
        self.se_connecter()
        reponse = self.client.patch(self.url_profil, {'nom': ' Aya Koné ', 'email': 'Aya@Exemple.com'}, format='json')
        self.assertEqual(reponse.status_code, status.HTTP_200_OK)
        self.assertEqual(reponse.data['nom'], 'Aya Koné')
        self.assertEqual(reponse.data['email'], 'aya@exemple.com')
        self.assertTrue(reponse.data['profil_complet'])

    def test_profil_email_deja_utilise(self):
        Utilisateur.objects.create_user(
            email='pris@exemple.com', telephone='+2250101010101', nom='Autre', password='MotDePasse123!',
        )
        self.se_connecter()
        reponse = self.client.patch(self.url_profil, {'nom': 'Aya', 'email': 'PRIS@exemple.com'}, format='json')
        self.assertEqual(reponse.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', reponse.data['error']['details'])

    def test_profil_ne_modifie_ni_telephone_ni_verification(self):
        self.se_connecter()
        self.client.patch(self.url_profil, {'telephone': '+2250101010101', 'telephone_verifie': False, 'is_staff': True}, format='json')
        utilisateur = Utilisateur.objects.get(telephone=NUMERO)
        self.assertTrue(utilisateur.telephone_verifie)
        self.assertFalse(utilisateur.is_staff)

    def test_profil_sans_connexion(self):
        self.assertEqual(self.client.get(self.url_profil).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_rafraichir_puis_deconnecter(self):
        donnees = self.se_connecter()
        self.client.credentials()
        reponse = self.client.post(reverse('jeton_rafraichir'), {'refresh': donnees['refresh_token']}, format='json')
        self.assertEqual(reponse.status_code, status.HTTP_200_OK)
        nouveau_refresh = reponse.data['refresh']
        self.assertEqual(
            self.client.post(reverse('deconnexion'), {'refresh': nouveau_refresh}, format='json').status_code,
            status.HTTP_200_OK,
        )
        # Le jeton mis en liste noire ne sert plus
        self.assertEqual(
            self.client.post(reverse('jeton_rafraichir'), {'refresh': nouveau_refresh}, format='json').status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
