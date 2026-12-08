import os
from pathlib import Path
from datetime import timedelta
import environ

BASE_DIR = Path(__file__).resolve().parent.parent

env = environ.Env(
    DEBUG=(bool, False)
)
environ.Env.read_env(os.path.join(BASE_DIR, '.env'))

DEBUG = env('DEBUG', default=False)

# 🛡️ Aucune clé par défaut hors développement : sans SECRET_KEY dans
# l'environnement, le serveur refuse de démarrer au lieu de signer les jetons
# avec une clé connue de tous.
SECRET_KEY = env('SECRET_KEY', default='')
if not SECRET_KEY:
    if not DEBUG:
        from django.core.exceptions import ImproperlyConfigured
        raise ImproperlyConfigured("SECRET_KEY doit être définie dans l'environnement (.env).")
    SECRET_KEY = 'cle-de-developpement-uniquement-jamais-en-production'
ALLOWED_HOSTS = env.list('ALLOWED_HOSTS', default=['localhost', '127.0.0.1'])

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'axes',
    'auditlog',
    
    'accounts',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    'auditlog.middleware.AuditlogMiddleware',
    'axes.middleware.AxesMiddleware',
]

ROOT_URLCONF = 'config.urls'
AUTH_USER_MODEL = 'accounts.Utilisateur'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

AUTHENTICATION_BACKENDS = [
    'axes.backends.AxesStandaloneBackend',
    'django.contrib.auth.backends.ModelBackend',
]

PASSWORD_HASHERS = [
    'django.contrib.auth.hashers.Argon2PasswordHasher',
    'django.contrib.auth.hashers.PBKDF2PasswordHasher',
]

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', 'OPTIONS': {'min_length': 12}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    # 🛡️ ScopedRateThrottle est indispensable : sans lui, l'attribut
    # `throttle_scope` des vues est ignoré (la limite 'otp_sms' n'était pas active).
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle',
        'rest_framework.throttling.ScopedRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '10/min',
        'user': '100/min',
        'otp_sms': '3/hour',
        # Connexion par numéro (WhatsApp / SMS), par adresse IP. Les limites
        # par numéro sont appliquées en plus dans accounts/codes_telephone.py.
        'code_telephone_demande': '10/hour',
        'code_telephone_verification': '20/hour',
    },
    'DEFAULT_RENDERER_CLASSES': (
        'rest_framework.renderers.JSONRenderer',
    ) if not DEBUG else (
        'rest_framework.renderers.JSONRenderer',
        'rest_framework.renderers.BrowsableAPIRenderer',
    )
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=15),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
}

# 🛡️ CORS ne concerne que les navigateurs (version web de l'app) : l'app
# mobile native n'en a pas besoin. Seules les origines listées sont acceptées.
CORS_ALLOWED_ORIGINS = env.list('CORS_ALLOWED_ORIGINS', default=[
    "http://localhost:8081",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
])
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG

# 🗄️ CONFIGURATION POSTGRESQL OFFICIELLE
DATABASES = {
    'default': {
        'ENGINE': env('DB_ENGINE', default='django.db.backends.postgresql'),
        'NAME': env('DB_NAME', default='eventx_db'),
        # 🛡️ Identifiants uniquement dans .env, jamais dans le code
        'USER': env('DB_USER', default=''),
        'PASSWORD': env('DB_PASSWORD', default=''),
        'HOST': env('DB_HOST', default='localhost'),
        'PORT': env('DB_PORT', default='5432'),
    }
}

# 📱 INFOBIP (SMS)
INFOBIP_API_KEY = env('INFOBIP_API_KEY', default='')
INFOBIP_BASE_URL = env('INFOBIP_BASE_URL', default='')
INFOBIP_SENDER = env('INFOBIP_SENDER', default='')

# 💬 INFOBIP (WhatsApp) : expéditeur WhatsApp Business enregistré chez
# Infobip et modèle « authentification » validé par Meta (voir .env.example).
INFOBIP_WHATSAPP_SENDER = env('INFOBIP_WHATSAPP_SENDER', default='')
INFOBIP_WHATSAPP_TEMPLATE = env('INFOBIP_WHATSAPP_TEMPLATE', default='')
INFOBIP_WHATSAPP_LANGUE = env('INFOBIP_WHATSAPP_LANGUE', default='fr')

LANGUAGE_CODE = 'fr-fr'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True
STATIC_URL = 'static/'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

AXES_FAILURE_LIMIT = 5
AXES_COOLOFF_TIME = 1

# 📧 RESEND (Email)
RESEND_API_KEY = env('RESEND_API_KEY', default='')
EMAIL_HOST_USER = env('EMAIL_HOST_USER', default='onboarding@resend.dev')

# === CONFIGURATION EMAIL SMTP (GMAIL) ===
# Remplace l'API Resend pour permettre d'envoyer à TOUT LE MONDE sans domaine vérifié.
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = env('GMAIL_EMAIL', default='eventxevent225@gmail.com')
EMAIL_HOST_PASSWORD = env('GMAIL_APP_PASSWORD', default='')
