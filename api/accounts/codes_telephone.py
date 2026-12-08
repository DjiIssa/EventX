"""
Connexion / création de compte par numéro de téléphone, avec un code envoyé
par WhatsApp (SMS en repli). Logique pure, sans HTTP : les vues de
views_telephone.py ne font que traduire ces résultats en réponses.

Règles de sécurité :
- le code est généré et vérifié ici, côté serveur, et stocké haché ;
- 5 minutes de validité, 5 tentatives par code, un seul code actif par numéro ;
- limites d'envoi PAR NUMÉRO (en plus des limites par adresse IP de DRF) ;
- aucun code ni numéro complet dans les journaux.
"""

import re
import secrets
from datetime import timedelta

from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.utils import timezone

from .models import CodeVerification, Utilisateur

LONGUEUR_CODE = 6
DUREE_VALIDITE = timedelta(minutes=5)
TENTATIVES_MAX = 5

# Limites d'envoi par numéro
DELAI_MIN_ENTRE_ENVOIS = timedelta(seconds=30)
ENVOIS_MAX_PAR_HEURE = 5
ENVOIS_MAX_PAR_JOUR = 10

# Côte d'Ivoire uniquement pour le lancement : +225 suivi de 10 chiffres.
# Mobiles : 01 (Moov), 05 (MTN), 07 (Orange). WhatsApp n'existe que sur mobile.
INDICATIF_CI = '+225'
MOTIF_MOBILE_CI = re.compile(r'^(01|05|07)\d{8}$')


class NumeroInvalide(Exception):
    pass


class TropDeDemandes(Exception):
    def __init__(self, secondes):
        super().__init__()
        self.secondes = max(1, int(secondes))


class EnvoiImpossible(Exception):
    pass


class CodeIncorrect(Exception):
    def __init__(self, tentatives_restantes):
        super().__init__()
        self.tentatives_restantes = tentatives_restantes


class CodeExpire(Exception):
    """Aucun code actif : expiré, déjà utilisé, trop d'essais ou jamais demandé."""


def normaliser_telephone(brut):
    """
    Ramène un numéro saisi au format E.164 (« +2250758421903 »).
    Accepte « 07 58 42 19 03 », « +225 07… », « 00225… ». Lève NumeroInvalide.
    """
    if not isinstance(brut, str):
        raise NumeroInvalide()
    chiffres = re.sub(r'\D', '', brut)
    if chiffres.startswith('00225'):
        chiffres = chiffres[5:]
    elif chiffres.startswith('225') and len(chiffres) == 13:
        chiffres = chiffres[3:]
    if not MOTIF_MOBILE_CI.match(chiffres):
        raise NumeroInvalide()
    return f'{INDICATIF_CI}{chiffres}'


def _generer_code():
    # Générateur cryptographique : 000000 à 999999, zéros initiaux compris
    return f'{secrets.randbelow(10 ** LONGUEUR_CODE):0{LONGUEUR_CODE}d}'


def _verifier_limites(telephone, maintenant):
    recents = CodeVerification.objects.filter(
        telephone=telephone, cree_le__gte=maintenant - timedelta(days=1)
    )
    dernier = recents.order_by('-cree_le').first()
    if dernier and maintenant - dernier.cree_le < DELAI_MIN_ENTRE_ENVOIS:
        attente = DELAI_MIN_ENTRE_ENVOIS - (maintenant - dernier.cree_le)
        raise TropDeDemandes(attente.total_seconds())

    if recents.count() >= ENVOIS_MAX_PAR_JOUR:
        plus_ancien = recents.order_by('cree_le').first()
        raise TropDeDemandes((plus_ancien.cree_le + timedelta(days=1) - maintenant).total_seconds())

    derniere_heure = recents.filter(cree_le__gte=maintenant - timedelta(hours=1))
    if derniere_heure.count() >= ENVOIS_MAX_PAR_HEURE:
        plus_ancien = derniere_heure.order_by('cree_le').first()
        raise TropDeDemandes((plus_ancien.cree_le + timedelta(hours=1) - maintenant).total_seconds())


def demander_code(telephone_brut, canal):
    """
    Envoie un nouveau code au numéro. Le numéro n'a pas besoin d'avoir un
    compte : la réponse est la même dans les deux cas (pas d'énumération).
    Renvoie (telephone_normalise, CodeVerification).
    """
    from .utils import envoyer_code_verification

    telephone = normaliser_telephone(telephone_brut)
    if canal not in (CodeVerification.CANAL_WHATSAPP, CodeVerification.CANAL_SMS):
        canal = CodeVerification.CANAL_WHATSAPP

    maintenant = timezone.now()
    with transaction.atomic():
        # Verrouille les codes du numéro : deux demandes simultanées ne
        # peuvent pas contourner les limites
        list(CodeVerification.objects.select_for_update().filter(telephone=telephone, consomme_le__isnull=True))
        _verifier_limites(telephone, maintenant)

        # Un seul code actif : le précédent ne vaut plus rien
        CodeVerification.objects.filter(telephone=telephone, consomme_le__isnull=True).update(consomme_le=maintenant)

        code_clair = _generer_code()
        code = CodeVerification.objects.create(
            telephone=telephone,
            code_hash=make_password(code_clair),
            canal=canal,
            expire_le=maintenant + DUREE_VALIDITE,
        )

    # Envoi hors transaction (appel réseau). En cas d'échec, le code est
    # invalidé mais compte dans les limites (protège le budget d'envoi).
    if not envoyer_code_verification(telephone, code_clair, canal):
        CodeVerification.objects.filter(pk=code.pk).update(consomme_le=timezone.now())
        raise EnvoiImpossible()
    return telephone, code


def verifier_code(telephone_brut, code_fourni):
    """
    Vérifie le code. En cas de succès : connecte le compte lié au numéro, ou le
    crée (rôle CLIENT, sans mot de passe). Posséder le numéro vaut preuve :
    un compte existant dont le numéro n'était pas vérifié le devient.
    Renvoie (utilisateur, nouveau_compte).
    """
    telephone = normaliser_telephone(telephone_brut)
    if not isinstance(code_fourni, str) or not re.fullmatch(rf'\d{{{LONGUEUR_CODE}}}', code_fourni):
        raise CodeIncorrect(tentatives_restantes=None)

    maintenant = timezone.now()
    # L'essai raté doit être enregistré : l'erreur est donc levée APRÈS la
    # transaction (une exception à l'intérieur annulerait le compteur).
    restantes = None
    with transaction.atomic():
        code = (
            CodeVerification.objects.select_for_update()
            .filter(telephone=telephone, consomme_le__isnull=True)
            .order_by('-cree_le')
            .first()
        )
        if code is None or code.expire_le <= maintenant:
            raise CodeExpire()

        if not check_password(code_fourni, code.code_hash):
            code.tentatives += 1
            if code.tentatives >= TENTATIVES_MAX:
                code.consomme_le = maintenant
            code.save(update_fields=['tentatives', 'consomme_le'])
            restantes = TENTATIVES_MAX - code.tentatives

    if restantes is not None:
        # Plus d'essai possible : le code est mort, il faut en redemander un
        if restantes <= 0:
            raise CodeExpire()
        raise CodeIncorrect(tentatives_restantes=restantes)

    with transaction.atomic():
        code = CodeVerification.objects.select_for_update().get(pk=code.pk)
        # Utilisé entre-temps par une requête simultanée
        if code.consomme_le is not None:
            raise CodeExpire()
        code.consomme_le = maintenant
        code.save(update_fields=['consomme_le'])

        utilisateur = Utilisateur.objects.select_for_update().filter(telephone=telephone).first()
        nouveau_compte = utilisateur is None
        if nouveau_compte:
            utilisateur = Utilisateur.objects.create_user_telephone(telephone, telephone_verifie=True)
        elif not utilisateur.telephone_verifie:
            utilisateur.telephone_verifie = True
            utilisateur.save(update_fields=['telephone_verifie'])

    return utilisateur, nouveau_compte
