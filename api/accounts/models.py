import uuid
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from auditlog.registry import auditlog

class UtilisateurManager(BaseUserManager):
    def create_user(self, email, telephone, nom, password=None, **extra_fields):
        if not email:
            raise ValueError('L\'adresse email est obligatoire.')
        if not telephone:
            raise ValueError('Le numéro de téléphone est obligatoire.')
            
        email = self.normalize_email(email)
        utilisateur = self.model(email=email, telephone=telephone, nom=nom, **extra_fields)
        utilisateur.set_password(password) # Argon2
        utilisateur.save(using=self._db)
        return utilisateur

    def create_user_telephone(self, telephone, **extra_fields):
        """
        Compte créé par la connexion WhatsApp / SMS : seul le numéro (vérifié)
        est connu. Nom et email sont demandés juste après (profil à compléter).
        Pas de mot de passe : la connexion se fait par code.
        """
        utilisateur = self.model(telephone=telephone, email=None, nom='', **extra_fields)
        utilisateur.set_unusable_password()
        utilisateur.save(using=self._db)
        return utilisateur

    def create_superuser(self, email, telephone, nom, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, telephone, nom, password, **extra_fields)


class Utilisateur(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    nom = models.CharField(max_length=255, verbose_name="Nom complet")
    # Facultatif en base : un compte créé par numéro n'a pas encore d'email
    # (demandé à l'étape « profil » qui suit la vérification du numéro).
    # Unique quand il est renseigné (plusieurs NULL sont autorisés).
    email = models.EmailField(unique=True, null=True, blank=True, verbose_name="Adresse email")
    telephone = models.CharField(max_length=20, unique=True, verbose_name="Numéro de téléphone")
    avatar = models.URLField(blank=True, null=True, verbose_name="Photo de profil")
    
    email_verifie = models.BooleanField(default=False, verbose_name="Email validé")
    telephone_verifie = models.BooleanField(default=False, verbose_name="Téléphone validé")
    
    # === CHAMPS DE SÉCURITÉ OTP (SMS) ===
    otp_secret_hash = models.CharField(max_length=255, blank=True, null=True)
    otp_expire_le = models.DateTimeField(blank=True, null=True)

    # === CHAMPS DE SÉCURITÉ OTP (EMAIL / RÉINITIALISATION) ===
    email_otp_hash = models.CharField(max_length=255, blank=True, null=True)
    email_otp_expire_le = models.DateTimeField(blank=True, null=True)
    
    cree_le = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    modifie_le = models.DateTimeField(auto_now=True, verbose_name="Dernière modification")
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['nom', 'telephone']

    objects = UtilisateurManager()

    @property
    def profil_complet(self):
        return bool(self.nom and self.nom.strip() and self.email)

    def __str__(self):
        return self.email or self.telephone


class CodeVerification(models.Model):
    """
    Code à usage unique envoyé par WhatsApp (ou SMS en repli) pour se
    connecter ou créer un compte avec son numéro. Séparé de l'utilisateur :
    on peut envoyer un code à un numéro qui n'a pas encore de compte.
    Le code n'est jamais stocké en clair (empreinte Argon2).
    """
    CANAL_WHATSAPP = 'whatsapp'
    CANAL_SMS = 'sms'
    CANAUX = [(CANAL_WHATSAPP, 'WhatsApp'), (CANAL_SMS, 'SMS')]

    telephone = models.CharField(max_length=20, db_index=True, verbose_name="Numéro (E.164)")
    code_hash = models.CharField(max_length=255)
    canal = models.CharField(max_length=10, choices=CANAUX, default=CANAL_WHATSAPP)
    tentatives = models.PositiveSmallIntegerField(default=0)
    cree_le = models.DateTimeField(auto_now_add=True, db_index=True)
    expire_le = models.DateTimeField()
    # Renseigné quand le code ne peut plus servir : utilisé, remplacé par un
    # nouveau code, trop de tentatives ou envoi échoué.
    consomme_le = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "Code de vérification"
        verbose_name_plural = "Codes de vérification"
        ordering = ['-cree_le']

    def __str__(self):
        return f"****{self.telephone[-4:]} ({self.canal})"

auditlog.register(Utilisateur, exclude_fields=['modifie_le', 'otp_secret_hash', 'otp_expire_le', 'email_otp_hash', 'email_otp_expire_le'])
