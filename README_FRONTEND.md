# Documentation Frontend - Architecture d'Authentification EventX

Ce document est destiné à l'équipe Frontend (React Native / Web) pour l'intégration de la nouvelle architecture d'authentification et de sécurité 2FA de l'application EventX.

## 🔗 La Maquette Interactive
Avant toute intégration, il est **indispensable** de tester la maquette HTML interactive qui illustre le parcours utilisateur exact :
👉 **Ouvrir le fichier :** `onboarding_mock.html` (fourni dans le projet).

Ce fichier contient :
- Le slider Onboarding (3 slides).
- La division de l'inscription en 2 écrans (Infos puis Téléphone avec drapeau pays dynamique).
- Le flux complet de vérification (OTP SMS & OTP Email).
- Tout le code JavaScript natif effectuant les appels API exacts, que vous pouvez copier/traduire facilement vers Axios/Fetch dans React Native.

---

## 🆕 Connexion par numéro + code WhatsApp (2026-10-23) — parcours principal

L'app mobile n'utilise plus l'inscription email + mot de passe (sections 1 et 2 ci-dessous, conservées côté serveur pour compatibilité). Un seul parcours connecte OU crée le compte :

1. `POST /auth/telephone/demander/` `{"telephone": "+2250758421903", "canal": "whatsapp"}` (`"sms"` en repli)
   - `202` `{"telephone", "canal", "expire_dans": 300, "renvoi_dans": 30}`
   - `400` `numero_invalide` (mobiles ivoiriens 01/05/07 uniquement) · `429` `trop_de_demandes` (+ en-tête `Retry-After`) · `503` `envoi_impossible` (WhatsApp/SMS non configuré ou en panne)
2. `POST /auth/telephone/verifier/` `{"telephone", "code"}`
   - `200` `{"access_token", "refresh_token", "nouveau_compte": bool, "profil": {...}}` — le compte est créé s'il n'existait pas (rôle CLIENT, sans mot de passe)
   - `400` `code_incorrect` (+ `tentatives_restantes`) · `400` `code_expire` (expiré, déjà utilisé, ou 5 essais épuisés) · `403` `compte_desactive`
3. Si `profil.profil_complet` est faux : `PATCH /auth/profil/` `{"nom", "email"}` avec `Authorization: Bearer <access>` → profil. `400` `donnees_invalides` + `details` (ex. email déjà utilisé).
4. Session : `POST /auth/jeton/rafraichir/` `{"refresh"}` → `{"access", "refresh"}` · `POST /auth/deconnexion/` `{"refresh"}` (liste noire).

Format d'erreur : `{"error": {"code": "<code_stable>", "message": "..."}}`. Le mobile se base sur `code`, jamais sur `message`.
Configuration requise côté serveur : voir `backend_django_auth/.env.example` (Infobip : clé, URL, expéditeur WhatsApp, modèle d'authentification validé par Meta).

---

## 🛣️ Parcours et Endpoints API

L'API de base est : `http://VOTRE_IP_LOCALE:8000/api/v1`

### 1. Inscription (Registration)
*Note UX : Ne demandez pas le téléphone sur le premier écran. Faites-le sur un second écran pour améliorer la conversion.*
- **Endpoint :** `POST /auth/inscription/`
- **Payload :** `{"nom": "...", "email": "...", "telephone": "+225...", "password": "...", "confirmation_mot_de_passe": "..."}`
- **Comportement :** Crée l'utilisateur. Enchaînez immédiatement avec l'envoi de SMS.

### 2. Validation SMS (Post-Inscription)
- **Étape A (Envoi) :** `POST /auth/otp/demander/`
  - Payload : `{"telephone": "+225..."}`
- **Étape B (Vérification) :** `POST /auth/otp/verifier/`
  - Payload : `{"telephone": "+225...", "code": "123456"}`
  - Comportement : Valide le numéro en DB. Redirigez l'utilisateur vers le Login.

### 3. Connexion & 2FA Email
- **Étape A (Login) :** `POST /auth/connexion/`
  - Payload : `{"email": "...", "password": "..."}`
  - **Attention au Retour HTTP :**
    - Si `200 OK` : Retourne `{ "access": "...", "refresh": "..." }`. Connectez l'utilisateur.
    - Si `202 Accepted` : Retourne `{ "action_requise": "verification_email", "message": "..." }`. **Ne connectez pas l'utilisateur !** Affichez un écran lui demandant le code reçu par email.
- **Étape B (Validation 2FA) :** `POST /auth/connexion/otp/`
  - Payload : `{"email": "...", "code": "123456"}`
  - Comportement : Retourne enfin les JWT Access & Refresh.

### 4. Réinitialisation Mot de Passe (En 3 étapes)
- **Étape 1 (Demande) :** `POST /auth/reinitialisation/demander/` (Payload: `email`).
- **Étape 2 (Vérification temporaire) :** `POST /auth/reinitialisation/verifier/` (Payload: `email, otp`).
  *Sert uniquement à valider que le code est bon avant d'afficher le formulaire du nouveau mot de passe.*
- **Étape 3 (Mise à jour) :** `POST /auth/reinitialisation/confirmer/` (Payload: `email, otp, nouveau_password, confirmation_password`).

---

## 📝 Bonnes Pratiques pour l'intégration
1. **Drapeau Téléphone Dynamique :** Regardez le code source de `onboarding_mock.html` (fonction `updateFlag()`) pour voir comment gérer l'indicatif (ex: `+225` = 🇨🇮) séparément du numéro, avant de les concaténer pour l'envoi API.
2. **Gestion des Erreurs :** L'API Django renvoie les erreurs dans un objet `{ "error": { "details": { ... } } }`. Prévoyez une fonction de parsing standardisée sur le Frontend (exemple fourni dans le mock : `parseDjangoError`).
