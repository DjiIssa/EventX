# EventX : vue d'ensemble du projet

> Dernière vérification contre le code : **2026-11-15** (branche `features/inscrip_connect`, commit `443e504`) ; mise à jour le **2026-11-22** après la refonte de l'écran d'ouverture et des barres d'onglets, le **2026-11-23** (accueil, Découvrir ; commités dans `7cebc18`, branche `CarteEventX`), le **2026-12-05** (carte de Découvrir avec globe, non commitée) le **2026-12-07** (localisation, date et roue de choix, non commitées) et le **2026-12-08** (monorepo pnpm, backend renommé `api/`, non commités).
> Légende commune à tous les documents de `context/` :
> **[vérifié]** constaté dans le code ou par une commande à cette date ·
> **[doc]** affirmé par un document du dépôt (`apps/mobile/AGENTS.md`, PDF de `docs/`), non revérifié ·
> **[officiel]** documentation officielle d'une bibliothèque ·
> **[déduction]** conclusion technique, à confirmer ·
> **[à décider]** choix d'équipe non tranché ·
> **[inconnu]** information absente du dépôt.

## 1. Le produit

EventX est une plateforme de **billetterie événementielle** pour la **Côte d'Ivoire** (indicatif +225, montants en FCFA, textes en français, tutoiement) [vérifié].

Parcours visé :

1. découvrir des événements (concerts, festivals, sport, humour, théâtre) ;
2. acheter des billets (Mobile Money ou carte) ;
3. recevoir un billet sous forme de QR code ;
4. faire valider ce billet à l'entrée par un contrôleur.

**Modèle des événements**, précisé par l'utilisateur le 2026-11-23 [décision, non implémentée] :
- EventX veut montrer **tous les événements de la zone**, pas seulement ceux qu'il vend. Un événement peut être proposé de trois façons :

  | Mode | Rôle d'EventX | Dans l'app |
  |---|---|---|
  | Billetterie | Vend ses propres billets | Parcours d'achat actuel |
  | Revente | Revend des billets d'un grand événement dont il n'est pas la billetterie | Achat dans l'app ; remise et validité du billet à décider (D1 de l'audit Web V1) |
  | Référencement | Ne vend rien | Fiche et point sur la carte de Découvrir, bouton vers les vrais distributeurs |

- « Vos événements » (accueil) = les événements **créés** par l'utilisateur, comme sur Luma. Création faite le 2026-12-08 (bouton flottant de l'Accueil, **simulée** côté mobile, gratuite seulement en V1) ; tout compte peut créer, un événement public attend la vérification d'un admin, un privé est en ligne par lien (décisions de l'utilisateur).
- Cela élargit la vision de l'audit Web V1 (revente par l'équipe seulement). Rôles : **tout compte** peut créer (utilisateur, 2026-12-08) ; l'API de création et la modération restent à faire côté backend.

Rôles prévus côté serveur : `CLIENT`, `ORGANISATEUR`, `CONTROLEUR`, `ADMIN` [doc]. Seul `CLIENT` est créé publiquement. Aucun écran de rôle n'existe.

## 2. Utilisateurs cibles

| Profil | Besoin | État dans l'app |
|---|---|---|
| Acheteur invité | Explorer sans compte | Implémenté [vérifié] |
| Acheteur connecté | Acheter, retrouver ses billets | Implémenté avec données simulées [vérifié] |
| Contrôleur à l'entrée | Scanner, voir un verdict lisible | Implémenté, simulé, accessible seulement par lien [vérifié] |
| Organisateur | Publier et gérer ses événements | Non implémenté (drapeau `ESPACE_ORGANISATEUR_ACTIVE = false`) [vérifié] |
| Administrateur | Back-office | Admin Django seulement (`/espace-admin-secret-982/`) [vérifié] |

## 3. Composition du dépôt

| Dossier | Rôle | État |
|---|---|---|
| `apps/mobile/` | Application mobile Expo (iOS, Android, et export web), paquet `@eventx/mobile` | Active, principale [vérifié] |
| `packages/shared/` | Code partagé sans React Native (`@eventx/shared` : types, fonctions pures, hooks React purs, liste des pays) | Créé le 2026-12-08 [vérifié] |
| `api/` | API Django : **authentification uniquement** (ex-`backend_django_auth/`, renommé le 2026-12-08) | Active [vérifié] |
| `apps/web/` | Futur site Next.js de revente de billets (« EventX Web V1 ») | **Vide** (un README seulement), non suivi par Git [vérifié] |
| `docs/` | 3 PDF (audit Web V1, refonte connexion front et back) et export de `context/` | [vérifié] |
| `context/` | Documentation de contexte (ce dossier) ; `context/design/` : vidéos de référence | Rédigée le 2026-11-15, mise à jour le 2026-11-22 |

Depuis le 2026-12-08, le dépôt est un **monorepo pnpm** : `package.json`, `pnpm-workspace.yaml` et `pnpm-lock.yaml` à la racine, `node_modules/` de la racine créé par l'espace de travail (voir [architecture.md](architecture.md) section 1). Restes sans rôle à la racine : `.expo/`, `expo-env.d.ts`, `onboarding_mock.html` (ancienne maquette HTML de l'inscription email), `README_FRONTEND.md` (contrat d'API d'authentification, toujours utile) [vérifié]. Le `README.md` racine contient la règle d'équipe : **aucun commit sur `main` sans accord commun** [vérifié].

## 4. Équipe et organisation

- 6 développeurs : 3 front, 3 back [doc].
- Le backend appartient à l'équipe backend : le modifier seulement avec son accord [doc].
- Contributeurs visibles dans Git : Marco3455, angeogui673-blip, Christ Boli, rit alpha [vérifié].
- Langue du code : **français**, identifiants sans accents [vérifié].

## 5. Périmètre fonctionnel actuel

Résumé. Le détail est dans [progress_tracker.md](progress_tracker.md).

**Réellement branché sur le serveur** [vérifié] :
- connexion ou création de compte par numéro ivoirien + code WhatsApp (SMS en repli) ;
- complétion du profil (nom, email), renouvellement du jeton, déconnexion ;
- connexion email + mot de passe pour les anciens comptes.

**Implémenté côté interface, mais sur données de démonstration** (`DONNEES_DEMONSTRATION_ACTIVES = true`) [vérifié] :
- catalogue, accueil, recherche et filtres, page événement avec carte du lieu ;
- Découvrir : carte de tous les lieux connus, plongée depuis le monde, globe sur iOS, regroupements selon le zoom (ambition mondiale à long terme, décision du 2026-12-05) ;
- localisation dans tous les pays du monde (drapeau rond ; villes seulement là où EventX en distingue, sinon « Tout »), date de départ choisie dans un calendrier, roue de choix « engrenage » avec vibration (2026-12-07) ;
- parcours d'achat (choix des billets, réservation, paiement, confirmation) ;
- onglet Billets et écran « Mon billet » avec QR ;
- mode contrôle (scanner, verdicts).

**Interface générale** [vérifié] : écran d'ouverture `IntroEventX` ; barre d'onglets en verre sur Android et le web, barre native (Liquid Glass) sur iOS ; thème clair et sombre.

**Absent** : API de billetterie, paiement réel, rôles, notifications, site Web, modes revente et référencement, API de création d'événements (la création mobile est simulée), billets payants créés par un utilisateur, globe sur Android (D16).

## 6. Contraintes non négociables

- Le serveur décide de tout : prix, stock, statut de paiement, validité d'un billet. Le frontend n'est jamais une frontière de sécurité [doc].
- Aucune donnée simulée ne doit passer pour réelle [doc].
- Aucun élément visible non branché (pas de fausse affordance) [vérifié : drapeaux dans `constants/fonctionnalites.ts`].
- L'envoi WhatsApp réel dépend d'un compte Infobip, d'un expéditeur WhatsApp Business et d'un modèle validé par Meta : **non configuré**. Sans eux, l'API répond `503 envoi_impossible` [doc].

## 7. Chantier en préparation : EventX Web V1

Décision de l'utilisateur du 2026-10-27 : un site **Next.js** dans `apps/web/` [doc : `docs/audit-web-v1.pdf`]. Depuis le 2026-12-08 (monorepo), il importera les types et fonctions pures de `@eventx/shared` au lieu de les copier.
- Objectif : découvrir et acheter des billets **revendus par l'équipe EventX** (pas de marketplace ouverte).
- Chemin critique : le backend de billetterie, qui n'existe pas encore.
- 13 décisions ouvertes (D1 à D13 : remise du billet, paiement, session web, hébergement…), listées dans [build-plan.md](build-plan.md).
- Aucun code Web écrit [vérifié : `apps/web/` vide].

## 8. Documents de référence

| Document | Contenu |
|---|---|
| `apps/mobile/AGENTS.md` (lu par `CLAUDE.md`) | Règles des agents IA sur le mobile. Mis à jour le 2026-11-22 (ouverture, barres d'onglets, accueil, `src/fonc_obsolete/`) ; écarts restants dans [progress_tracker.md](progress_tracker.md), section 6.2 |
| `README_FRONTEND.md` (racine) | Contrat des endpoints d'authentification |
| `docs/audit-web-v1.pdf` | Audit de préparation du site Web (2026-10-27) |
| `docs/refonte-connexion-frontend.pdf` / `-backend.pdf` | Explication de la refonte de la connexion (2026-10-23) |
| `api/.env.example`, `apps/mobile/.env.example` | Variables d'environnement |

Non présents dans le dépôt : l'audit frontend du 2026-10-08, le PDF du design system, les maquettes PowerPoint/PDF citées dans le code [doc + vérifié par recherche de fichiers].

## 9. Carte des documents de `context/`

| Fichier | Question à laquelle il répond |
|---|---|
| `project_overview.md` | Qu'est-ce qu'EventX, pour qui, où en est-on ? |
| `architecture.md` | Comment le code est-il organisé et comment les couches communiquent ? |
| `build-plan.md` | Dans quel ordre construire la suite ? |
| `progress_tracker.md` | Qu'est-ce qui est fait, en cours, bloqué, à faire ? |
| `code_standards.md` | Comment écrire le code ? |
| `library_doc.md` | Quelles bibliothèques, pourquoi, comment ? |
| `ui_tocken.md` | Quelles valeurs de design (couleurs, polices, espacements) ? |
| `ui_registre.md` | Quels composants existent et comment les utiliser ? |
| `ui_rules.md` | Règles **techniques** d'implémentation de l'interface (styles, thème, animations, performance) |
| `ui_regles.md` | Règles de **conception** : composition des écrans, interactions, contenus, accessibilité |

Une copie de ces documents est exportée dans `docs/context/`. La source à modifier reste `context/`.
