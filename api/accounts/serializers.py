from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import Utilisateur

class InscriptionSerializer(serializers.ModelSerializer):
    """
    Traducteur (Serializer) qui prend les données JSON envoyées par l'application mobile (React Native),
    vérifie que tout est valide, et crée l'utilisateur dans la base de données.
    """
    
    # On ajoute un champ pour confirmer le mot de passe (il n'est pas dans la BDD, juste pour la vérification)
    confirmation_mot_de_passe = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = Utilisateur
        # Les champs que le frontend a le droit de nous envoyer lors de l'inscription
        fields = ['nom', 'email', 'telephone', 'password', 'confirmation_mot_de_passe']
        # On s'assure que le mot de passe ne sera jamais renvoyé en clair à l'écran
        extra_kwargs = {
            'password': {'write_only': True},
            # L'email est facultatif en base (comptes créés par numéro), mais
            # reste obligatoire pour cette inscription email + mot de passe
            'email': {'required': True, 'allow_null': False, 'allow_blank': False},
        }

    def validate(self, attrs):
        """
        Étape de sécurité cruciale : on vérifie que les mots de passe correspondent 
        et qu'ils respectent les 12 caractères de sécurité.
        """
        if attrs['password'] != attrs['confirmation_mot_de_passe']:
            raise serializers.ValidationError({"password": "Les deux mots de passe ne sont pas identiques."})
            
        # Vérifie le mot de passe via les règles de sécurité de Django (Argon2, longueur, complexité)
        validate_password(attrs['password'])
        
        return attrs

    def create(self, validated_data):
        """
        Si tout est valide, on crée officiellement le compte utilisateur en base de données.
        """
        # On retire la confirmation car la base de données ne la connait pas
        validated_data.pop('confirmation_mot_de_passe')
        
        # On utilise le gestionnaire personnalisé créé dans models.py pour hacher le mot de passe
        utilisateur = Utilisateur.objects.create_user(
            email=validated_data['email'].lower(),
            telephone=validated_data['telephone'],
            nom=validated_data['nom'],
            password=validated_data['password']
        )
        return utilisateur


class ProfilSerializer(serializers.ModelSerializer):
    """
    Profil de l'utilisateur connecté. Seuls `nom` et `email` sont modifiables :
    le numéro (identité vérifiée), les drapeaux de vérification et le rôle ne
    le sont jamais depuis le mobile.
    """
    profil_complet = serializers.BooleanField(read_only=True)

    class Meta:
        model = Utilisateur
        fields = ['id', 'nom', 'email', 'telephone', 'email_verifie', 'telephone_verifie', 'profil_complet']
        read_only_fields = ['id', 'telephone', 'email_verifie', 'telephone_verifie']
        # La règle d'unicité est vérifiée dans validate_email (insensible à la casse)
        extra_kwargs = {'email': {'validators': []}}

    def validate_nom(self, valeur):
        valeur = (valeur or '').strip()
        if len(valeur) < 2:
            raise serializers.ValidationError("Le nom doit contenir au moins 2 caractères.")
        return valeur

    def validate_email(self, valeur):
        if not valeur:
            raise serializers.ValidationError("L'adresse email est obligatoire.")
        valeur = valeur.strip().lower()
        deja_prise = Utilisateur.objects.filter(email__iexact=valeur)
        if self.instance is not None:
            deja_prise = deja_prise.exclude(pk=self.instance.pk)
        if deja_prise.exists():
            raise serializers.ValidationError("Cette adresse email est déjà utilisée.")
        return valeur

    def update(self, instance, validated_data):
        # Une nouvelle adresse n'est pas encore vérifiée
        if 'email' in validated_data and validated_data['email'] != instance.email:
            instance.email_verifie = False
        return super().update(instance, validated_data)
