from django.test import TestCase
from django.core.cache import cache
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.utils import timezone
from datetime import timedelta
from unittest.mock import patch
from .models import Utilisateur
from django.contrib.auth.hashers import check_password

class AuthAPITests(APITestCase):
    def setUp(self):
        cache.clear()
        # Création d'un utilisateur de test (simulant celui du user)
        self.user = Utilisateur.objects.create_user(
            email='testuser@gmail.com',
            telephone='+2250707070707',
            nom='Test User',
            password='Password123!',
            telephone_verifie=False,
            email_verifie=False
        )
        self.inscription_url = reverse('inscription')
        self.demande_otp_sms_url = reverse('otp_demander')
        self.verifier_otp_sms_url = reverse('otp_verifier')
        self.connexion_url = reverse('connexion')
        self.connexion_otp_url = reverse('connexion_otp')
        self.reset_demande_url = reverse('password_reset_demander')
        self.reset_verifier_url = reverse('password_reset_verifier')
        self.reset_confirmer_url = reverse('password_reset_confirmer')

    def test_inscription_succes(self):
        data = {
            "nom": "Nouveau User",
            "email": "nouveau@gmail.com",
            "telephone": "+2250101010101",
            "password": "Password123!",
            "confirmation_mot_de_passe": "Password123!"
        }
        response = self.client.post(self.inscription_url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Utilisateur.objects.filter(email="nouveau@gmail.com").exists())

    def test_inscription_email_existant(self):
        data = {
            "nom": "Test User 2",
            "email": "testuser@gmail.com", # Déjà pris
            "telephone": "+2250202020202",
            "password": "Password123!",
            "confirmation_mot_de_passe": "Password123!"
        }
        response = self.client.post(self.inscription_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch('accounts.utils.envoyer_sms_infobip')
    def test_demande_otp_sms_succes(self, mock_sms):
        data = {"telephone": "+2250707070707"}
        response = self.client.post(self.demande_otp_sms_url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        mock_sms.assert_called_once()
        self.user.refresh_from_db()
        self.assertIsNotNone(self.user.otp_secret_hash)
        self.assertIsNotNone(self.user.otp_expire_le)

    @patch('accounts.utils.envoyer_sms_infobip')
    def test_verifier_otp_sms_succes(self, mock_sms):
        # 1. Demander le code
        with patch('accounts.views.GenerateurOTP.generer_code_6_chiffres', return_value='123456'):
            self.client.post(self.demande_otp_sms_url, {"telephone": "+2250707070707"})
        
        # 2. Vérifier le code
        data = {"telephone": "+2250707070707", "code": "123456"}
        response = self.client.post(self.verifier_otp_sms_url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access_token', response.data)
        
        self.user.refresh_from_db()
        self.assertTrue(self.user.telephone_verifie)
        # Vérifier que le code est purgé
        self.assertEqual(self.user.otp_secret_hash, "")
        self.assertIsNone(self.user.otp_expire_le)

    def test_verifier_otp_sms_invalide(self):
        # 1. Demander le code
        with patch('accounts.views.GenerateurOTP.generer_code_6_chiffres', return_value='123456'):
            with patch('accounts.utils.envoyer_sms_infobip'):
                self.client.post(self.demande_otp_sms_url, {"telephone": "+2250707070707"})
        
        # 2. Vérifier avec mauvais code
        data = {"telephone": "+2250707070707", "code": "654321"}
        response = self.client.post(self.verifier_otp_sms_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['error'], "Code invalide.")

    def test_connexion_email_mdp_sans_verification(self):
        data = {"email": "testuser@gmail.com", "password": "Password123!"}
        response = self.client.post(self.connexion_url, data)
        # Ne doit pas retourner 200, doit renvoyer 202 (demande de validation OTP mail)
        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)

    def test_connexion_email_mdp_verifie(self):
        self.user.email_verifie = True
        self.user.save()
        data = {"email": "testuser@gmail.com", "password": "Password123!"}
        response = self.client.post(self.connexion_url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access_token', response.data)

    @patch('accounts.utils.envoyer_email_reinitialisation')
    def test_reinitialisation_flux_complet(self, mock_email):
        # 1. Demande de réinitialisation
        with patch('accounts.views_auth_suite.GenerateurOTP.generer_code_6_chiffres', return_value='999999'):
            response = self.client.post(self.reset_demande_url, {"email": "testuser@gmail.com"})
            self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # 2. Vérification du code
        response = self.client.post(self.reset_verifier_url, {"email": "testuser@gmail.com", "otp": "999999"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # 3. Confirmation nouveau mot de passe
        response = self.client.post(self.reset_confirmer_url, {
            "email": "testuser@gmail.com",
            "otp": "999999",
            "nouveau_password": "NewPassword123!",
            "confirmation_password": "NewPassword123!"
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        self.user.refresh_from_db()
        self.assertTrue(check_password("NewPassword123!", self.user.password))
        # Code doit être purgé
        self.assertEqual(self.user.email_otp_hash, "")

