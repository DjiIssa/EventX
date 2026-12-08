"""
Endpoints de la connexion par numéro (code WhatsApp, SMS en repli), du profil
et de la session. Format d'erreur stable pour le mobile :
    {"error": {"code": "<code_stable>", "message": "<texte>", ...}}
Le mobile ne lit que le statut HTTP et `code`, jamais `message`.
"""

from rest_framework import status, views
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from . import codes_telephone as codes
from .serializers import ProfilSerializer


def _erreur(code, message, statut, **extra):
    corps = {"error": {"code": code, "message": message, **extra}}
    return Response(corps, status=statut)


def _profil(utilisateur):
    return ProfilSerializer(utilisateur).data


class DemandeCodeTelephoneView(views.APIView):
    """
    POST {telephone, canal?: "whatsapp" | "sms"}
    202 → code envoyé ; 400 numero_invalide ; 429 trop_de_demandes (+ Retry-After) ;
    503 envoi_impossible (fournisseur non configuré, refus ou panne).
    """
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_scope = 'code_telephone_demande'

    def post(self, request):
        try:
            telephone, code = codes.demander_code(
                request.data.get('telephone'),
                request.data.get('canal') or 'whatsapp',
            )
        except codes.NumeroInvalide:
            return _erreur("numero_invalide", "Numéro de mobile ivoirien invalide.", status.HTTP_400_BAD_REQUEST)
        except codes.TropDeDemandes as e:
            reponse = _erreur(
                "trop_de_demandes", "Trop de demandes de code pour ce numéro.",
                status.HTTP_429_TOO_MANY_REQUESTS, attente_secondes=e.secondes,
            )
            reponse['Retry-After'] = str(e.secondes)
            return reponse
        except codes.EnvoiImpossible:
            return _erreur("envoi_impossible", "Le code n'a pas pu être envoyé.", status.HTTP_503_SERVICE_UNAVAILABLE)

        return Response({
            "telephone": telephone,
            "canal": code.canal,
            "expire_dans": int(codes.DUREE_VALIDITE.total_seconds()),
            "renvoi_dans": int(codes.DELAI_MIN_ENTRE_ENVOIS.total_seconds()),
        }, status=status.HTTP_202_ACCEPTED)


class VerifierCodeTelephoneView(views.APIView):
    """
    POST {telephone, code}
    200 → {access_token, refresh_token, nouveau_compte, profil} ;
    400 code_incorrect (+ tentatives_restantes) ; 400 code_expire ;
    400 numero_invalide ; 403 compte_desactive.
    """
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_scope = 'code_telephone_verification'

    def post(self, request):
        try:
            utilisateur, nouveau_compte = codes.verifier_code(
                request.data.get('telephone'), request.data.get('code'),
            )
        except codes.NumeroInvalide:
            return _erreur("numero_invalide", "Numéro de mobile ivoirien invalide.", status.HTTP_400_BAD_REQUEST)
        except codes.CodeIncorrect as e:
            extra = {} if e.tentatives_restantes is None else {"tentatives_restantes": e.tentatives_restantes}
            return _erreur("code_incorrect", "Code incorrect.", status.HTTP_400_BAD_REQUEST, **extra)
        except codes.CodeExpire:
            return _erreur("code_expire", "Ce code n'est plus valable. Demandez-en un nouveau.", status.HTTP_400_BAD_REQUEST)

        if not utilisateur.is_active:
            return _erreur("compte_desactive", "Ce compte est désactivé.", status.HTTP_403_FORBIDDEN)

        refresh = RefreshToken.for_user(utilisateur)
        return Response({
            "access_token": str(refresh.access_token),
            "refresh_token": str(refresh),
            "nouveau_compte": nouveau_compte,
            "profil": _profil(utilisateur),
        }, status=status.HTTP_200_OK)


class ProfilView(views.APIView):
    """
    GET → profil de l'utilisateur connecté.
    PATCH {nom?, email?} → complète le profil (création de compte : nom + email).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(_profil(request.user))

    def patch(self, request):
        serializer = ProfilSerializer(request.user, data=request.data, partial=True)
        if not serializer.is_valid():
            return _erreur(
                "donnees_invalides", "Certaines données sont invalides.",
                status.HTTP_400_BAD_REQUEST, details=serializer.errors,
            )
        serializer.save()
        return Response(_profil(request.user))

