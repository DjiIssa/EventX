import pyotp
import logging
from django.utils import timezone
from datetime import timedelta
from django.contrib.auth.hashers import make_password, check_password
from rest_framework import status, views
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Utilisateur
from .serializers import InscriptionSerializer

logger = logging.getLogger(__name__)

class InscriptionView(views.APIView):
    """
    Le "Guichet" (Endpoint) API où l'application mobile envoie les données pour inscrire un nouvel acheteur.
    """
    permission_classes = [AllowAny]
    throttle_scope = 'anon' # Bloque les attaques force-brute sur l'inscription

    def post(self, request):
        serializer = InscriptionSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "message": "Le compte a été créé avec succès."
            }, status=status.HTTP_201_CREATED)
            
        return Response({
            "error": {
                "code": "ERREUR_VALIDATION",
                "message": "Certaines données sont invalides.",
                "details": serializer.errors
            }
        }, status=status.HTTP_400_BAD_REQUEST)

class GenerateurOTP:
    """Outil interne de sécurité pour générer des codes OTP."""
    @staticmethod
    def generer_code_6_chiffres():
        totp = pyotp.TOTP(pyotp.random_base32(), interval=300)
        return totp.now()

class DemandeOTPView(views.APIView):
    """
    L'utilisateur demande un code par SMS. L'API génère le code, LE HACHE 
    pour qu'il ne soit jamais stocké en clair, puis l'envoie via TextBee.
    """
    permission_classes = [AllowAny]
    throttle_scope = 'otp_sms' # 🛡️ SÉCURITÉ : Limite à 3 envois par heure !

    def post(self, request):
        telephone = request.data.get('telephone')
        if not telephone:
            return Response({"error": "Numéro de téléphone requis."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            utilisateur = Utilisateur.objects.get(telephone=telephone)
        except Utilisateur.DoesNotExist:
            # 🛡️ Ne jamais confirmer si le numéro existe (évite le sondage / User Enumeration)
            return Response({"message": "Si ce numéro existe, un SMS vient d'être envoyé."}, status=status.HTTP_200_OK)

        code_clair = GenerateurOTP.generer_code_6_chiffres()
        
        # 🛡️ Le code est chiffré avant d'être sauvegardé en BDD !
        utilisateur.otp_secret_hash = make_password(code_clair)
        utilisateur.otp_expire_le = timezone.now() + timedelta(minutes=5)
        utilisateur.save(update_fields=['otp_secret_hash', 'otp_expire_le'])

        # === INTÉGRATION TEXTBEE ===
        from .utils import envoyer_sms_infobip
        envoyer_sms_infobip(telephone, code_clair)
        logger.info(f"🔒 [SÉCURITÉ] SMS OTP envoyé au numéro masqué ****{telephone[-4:]}.")

        return Response({"message": "Si ce numéro existe, un SMS vient d'être envoyé."}, status=status.HTTP_200_OK)


class VerifierOTPView(views.APIView):
    """
    L'utilisateur tape le code reçu par SMS. Si le code est bon, on lui donne le JWT.
    """
    permission_classes = [AllowAny]
    throttle_scope = 'anon' # Bloque le spam de vérification

    def post(self, request):
        telephone = request.data.get('telephone')
        code_fourni = request.data.get('code')

        if not telephone or not code_fourni:
            return Response({"error": "Téléphone et code requis."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            utilisateur = Utilisateur.objects.get(telephone=telephone)
        except Utilisateur.DoesNotExist:
            return Response({"error": "Code invalide."}, status=status.HTTP_400_BAD_REQUEST)

        # 🛡️ SÉCURITÉ : Vérification du temps d'expiration (5 minutes)
        if not utilisateur.otp_expire_le or timezone.now() > utilisateur.otp_expire_le:
            return Response({"error": "Ce code a expiré. Demandez-en un nouveau."}, status=status.HTTP_400_BAD_REQUEST)

        # 🛡️ SÉCURITÉ : Comparaison sécurisée (check_password) contre le code haché
        if not check_password(code_fourni, getattr(utilisateur, 'otp_secret_hash', '')):
            return Response({"error": "Code invalide."}, status=status.HTTP_400_BAD_REQUEST)

        # Succès absolu
        utilisateur.telephone_verifie = True
        utilisateur.otp_secret_hash = ""
        utilisateur.otp_expire_le = None
        utilisateur.save(update_fields=['telephone_verifie', 'otp_secret_hash', 'otp_expire_le'])

        refresh = RefreshToken.for_user(utilisateur)

        return Response({
            "message": "Authentification réussie.",
            "access_token": str(refresh.access_token),
            "refresh_token": str(refresh)
        }, status=status.HTTP_200_OK)
