from django.urls import path
from .views import InscriptionView, DemandeOTPView, VerifierOTPView
from rest_framework_simplejwt.views import TokenBlacklistView, TokenRefreshView
from .views_telephone import DemandeCodeTelephoneView, VerifierCodeTelephoneView, ProfilView
from .views_auth_suite import ConnexionView, DemandeReinitialisationView, DefinirNouveauMotDePasseView, VerifierCodeReinitialisationView, VerifierEmailLoginView

urlpatterns = [
    path('auth/inscription/', InscriptionView.as_view(), name='inscription'),
    path('auth/otp/demander/', DemandeOTPView.as_view(), name='otp_demander'),
    path('auth/otp/verifier/', VerifierOTPView.as_view(), name='otp_verifier'),
    path('auth/connexion/', ConnexionView.as_view(), name='connexion'),
    path('auth/connexion/otp/', VerifierEmailLoginView.as_view(), name='connexion_otp'),
    path('auth/reinitialisation/demander/', DemandeReinitialisationView.as_view(), name='password_reset_demander'),
    path('auth/reinitialisation/verifier/', VerifierCodeReinitialisationView.as_view(), name='password_reset_verifier'),
    path('auth/reinitialisation/confirmer/', DefinirNouveauMotDePasseView.as_view(), name='password_reset_confirmer'),

    # Connexion / création de compte par numéro (code WhatsApp, SMS en repli)
    path('auth/telephone/demander/', DemandeCodeTelephoneView.as_view(), name='telephone_demander'),
    path('auth/telephone/verifier/', VerifierCodeTelephoneView.as_view(), name='telephone_verifier'),
    path('auth/profil/', ProfilView.as_view(), name='profil'),
    # Session : rafraîchir l'accès, déconnecter (le refresh est mis en liste noire)
    path('auth/jeton/rafraichir/', TokenRefreshView.as_view(), name='jeton_rafraichir'),
    path('auth/deconnexion/', TokenBlacklistView.as_view(), name='deconnexion'),
]
