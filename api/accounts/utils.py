from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django.conf import settings
import requests
import logging

logger = logging.getLogger(__name__)

def _masquer(telephone):
    """Numéro masqué pour les journaux (jamais le numéro complet)."""
    return f"****{telephone[-4:]}"


def envoyer_sms_infobip(telephone, code_clair):
    """
    Envoie un SMS via l'API REST Infobip.
    Renvoie True si Infobip a accepté le message, False sinon (non configuré,
    refus ou panne réseau). Le code n'est jamais écrit dans les journaux.
    """
    if not (settings.INFOBIP_API_KEY and settings.INFOBIP_BASE_URL and settings.INFOBIP_SENDER):
        logger.error("Envoi SMS impossible : Infobip (SMS) n'est pas configuré.")
        return False
    try:
        url = f"{settings.INFOBIP_BASE_URL.rstrip('/')}/sms/2/text/advanced"
        headers = {
            "Authorization": f"App {settings.INFOBIP_API_KEY}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        
        if not telephone.startswith('+'):
            telephone = '+' + telephone

        payload = {
            "messages": [
                {
                    "destinations": [{"to": telephone}],
                    "from": settings.INFOBIP_SENDER,
                    "text": f"Votre code de sécurité EventX est : {code_clair}"
                }
            ]
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        
        if response.status_code in [200, 201]:
            logger.info(f"SMS envoyé avec succès via Infobip à {_masquer(telephone)}.")
            return True
        logger.error(f"Erreur d'envoi SMS Infobip (HTTP {response.status_code}) vers {_masquer(telephone)}.")
        return False
            
    except Exception as e:
        logger.error(f"Exception lors de l'envoi du SMS Infobip : {type(e).__name__}")
        return False


def envoyer_whatsapp_infobip(telephone, code_clair):
    """
    Envoie le code par WhatsApp via Infobip, avec le modèle « authentification »
    validé par Meta (INFOBIP_WHATSAPP_TEMPLATE). Ce type de modèle a un texte
    imposé par Meta (« <code> est votre code de vérification ») et un bouton
    « Copier le code » : le code est passé au corps ET au bouton.
    Renvoie True si Infobip a accepté le message.

    À VÉRIFIER lors de la configuration : la structure exacte de `buttons`
    dépend du modèle validé dans le portail Infobip (bouton de copie = type URL).
    """
    if not (settings.INFOBIP_API_KEY and settings.INFOBIP_BASE_URL
            and settings.INFOBIP_WHATSAPP_SENDER and settings.INFOBIP_WHATSAPP_TEMPLATE):
        logger.error("Envoi WhatsApp impossible : Infobip (WhatsApp) n'est pas configuré.")
        return False
    try:
        url = f"{settings.INFOBIP_BASE_URL.rstrip('/')}/whatsapp/1/message/template"
        headers = {
            "Authorization": f"App {settings.INFOBIP_API_KEY}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        payload = {
            "messages": [
                {
                    "from": settings.INFOBIP_WHATSAPP_SENDER,
                    # Infobip attend le numéro international sans « + »
                    "to": telephone.lstrip('+'),
                    "content": {
                        "templateName": settings.INFOBIP_WHATSAPP_TEMPLATE,
                        "templateData": {
                            "body": {"placeholders": [code_clair]},
                            "buttons": [{"type": "URL", "parameter": code_clair}],
                        },
                        "language": settings.INFOBIP_WHATSAPP_LANGUE,
                    },
                }
            ]
        }
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        if response.status_code in [200, 201]:
            logger.info(f"Code WhatsApp envoyé via Infobip à {_masquer(telephone)}.")
            return True
        logger.error(f"Erreur d'envoi WhatsApp Infobip (HTTP {response.status_code}) vers {_masquer(telephone)}.")
        return False
    except Exception as e:
        logger.error(f"Exception lors de l'envoi WhatsApp Infobip : {type(e).__name__}")
        return False


def envoyer_code_verification(telephone, code_clair, canal):
    """Point d'entrée unique : choisit le fournisseur selon le canal demandé."""
    if canal == 'sms':
        return envoyer_sms_infobip(telephone, code_clair)
    return envoyer_whatsapp_infobip(telephone, code_clair)

def envoyer_email_verification(email, code_clair, ip_address="Non détectée"):
    """Envoie l'email HTML de vérification via Gmail SMTP."""
    html_message = render_to_string('accounts/emails/verify_email.html', {
        'code': code_clair,
        'ip_address': ip_address
    })
    plain_message = strip_tags(html_message)
    
    try:
        msg = EmailMultiAlternatives(
            subject="Vérifiez votre adresse email - Eventx",
            body=plain_message,
            from_email=settings.EMAIL_HOST_USER,
            to=[email]
        )
        msg.attach_alternative(html_message, "text/html")
        msg.send()
        logger.info(f"Email de vérification envoyé via Gmail SMTP à {email}.")
    except Exception as e:
        logger.error(f"Erreur d'envoi d'email Gmail : {e}")

def envoyer_email_reinitialisation(email, token):
    """Envoie l'email HTML de réinitialisation avec un lien via Gmail SMTP."""
    reset_link = f"http://localhost:3000/reset-password?token={token}&email={email}"
    
    html_message = render_to_string('accounts/emails/reset_password.html', {
        'email': email,
        'reset_link': reset_link,
        'token': token
    })
    plain_message = strip_tags(html_message)
    
    try:
        msg = EmailMultiAlternatives(
            subject="Réinitialisez votre mot de passe - Eventx",
            body=plain_message,
            from_email=settings.EMAIL_HOST_USER,
            to=[email]
        )
        msg.attach_alternative(html_message, "text/html")
        msg.send()
        logger.info(f"Email de réinitialisation envoyé via Gmail SMTP à {email}.")
    except Exception as e:
        logger.error(f"Erreur d'envoi d'email Gmail : {e}")
