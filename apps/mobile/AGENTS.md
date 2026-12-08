# AGENTS.md — EventX

Instructions pour tout agent IA (Claude Code, Codex, etc.) travaillant sur ce dépôt.
Dernière vérification contre le code : 2026-12-08 (dépôt réorganisé en monorepo pnpm : voir « Monorepo » en §2) ; 2026-12-07 (parcours d'achat en feuille, page événement allégée, localisation, date, roue de choix ; 2026-12-05 : carte de Découvrir : globe, plongée, regroupements, marqueurs ; 2026-11-23 : accueil, onglet Découvrir, Profil hors des onglets ; écran d'ouverture et barres : 2026-11-22 ; le reste : 2026-10-23). Documentation détaillée et à jour : `../../context/` (architecture, registre des composants, règles d'interface). Convention : **[vérifié]** = constaté dans le code ou par une commande ; **[audit]** = affirmé par l'audit du 2026-10-08 et non revérifié ; **[à décider]** = choix d'équipe non tranché. Ne jamais traiter un [audit] ou un [à décider] comme un fait.

---

## 1. Projet

EventX est une application mobile de billetterie événementielle : découverte d'événements, achat de billets, billet sous forme de QR code, validation à l'entrée par un contrôleur, gestion par organisateurs et administrateurs. Marché visé : Côte d'Ivoire (indicatif +225, FCFA). Équipe : 6 développeurs (3 front, 3 back). Langue du code et des commentaires : **français** (identifiants inclus, sans accents), à respecter.

**Modèle produit des événements** (précisé par l'utilisateur le 2026-11-23, **non implémenté**) :
- Trois façons de proposer un événement :
  - **billetterie** : EventX vend ses propres billets (le parcours actuel) ;
  - **revente** : EventX revend des billets d'un grand événement dont il n'est pas la billetterie ;
  - **référencement** : EventX ne vend rien ; il affiche l'événement (pour une carte complète des événements de la zone) et renvoie vers les vrais distributeurs.
- Le mode de vente devra venir du serveur, jamais être deviné par l'app. Pour un événement référencé, le prix, les places restantes et la rareté peuvent être **inconnus** : ne rien afficher plutôt qu'une valeur inventée.
- **« Vos événements »** = les événements créés par l'utilisateur, comme sur Luma. Un bouton « + » de création est prévu **plus tard**.
- **[à décider]** avec l'équipe et le backend :
  - les rôles : création par tout utilisateur ou par un `ORGANISATEUR` (§5 : attribution non définie) ;
  - la remise et la validité d'un billet revendu (le QR EventX n'est pas reconnu par le contrôle d'un autre distributeur ; décision D1 de l'audit Web V1).

**Périmètre de ce dépôt** (monorepo pnpm depuis le 2026-12-08) : l'application mobile Expo (`apps/mobile/`, paquet `@eventx/mobile`), le futur site (`apps/web/`, vide), le code partagé sans React Native (`packages/shared/`, paquet `@eventx/shared`) et, à la racine, le backend Django d'authentification (`api/`, suivi par Git [vérifié 2026-10-23]). Le backend est la responsabilité de l'équipe backend : le modifier seulement avec son accord (accord donné pour la connexion par numéro, 2026-10-23), ne jamais inventer d'endpoint côté mobile.

**État réel** [vérifié] :
- **Authentification par numéro + code WhatsApp** (décision produit du 2026-10-23, remplace l'inscription email + mot de passe) : mobile ivoirien (01, 05, 07), puis code à 6 chiffres envoyé par WhatsApp via Infobip (SMS en repli) ; le serveur connecte le compte du numéro ou le **crée** (CLIENT, sans mot de passe) ; nom + email demandés à la création (`/finaliser-compte`). Écrans : `(auth)/connexion` (numéro), `(auth)/verification` (code), `(auth)/finaliser-compte`, `(auth)/connexion-email` (comptes existants avec mot de passe, code email si 202). Testé de bout en bout sur le web contre le backend local, l'envoi étant remplacé par un faux fournisseur de test (hors dépôt). **WhatsApp réel non configuré** : sans compte Infobip / WhatsApp Business et modèle Meta validé, l'API répond 503 `envoi_impossible` (aucune simulation).
- **Session** : `FournisseurSession` + `useSession()` (`verification` / `invite` / `connecte`, profil). « Invité » = aucune session, aucun compte créé. `services/client.ts` envoie le jeton (`requeteAuthentifiee`), le renouvelle une fois sur 401 (`auth/jeton/rafraichir/`), sinon efface la session. Déconnexion (Profil) : liste noire côté serveur puis effacement local. Sur le web, les jetons restent en mémoire : un rechargement de page déconnecte (voulu).
- **Interface événements** : barre d'onglets **par plateforme** (le scan n'a plus de bouton dans la barre acheteur, sa route reste déclarée), accueil, page événement complète. Page événement allégée le 2026-12-07 : catégorie et genres en une ligne discrète au lieu de pastilles sur l'affiche, capacité du lieu retirée, section « Infos pratiques » retirée (elle n'affichait que « Selon organisateur » ; archivée dans `src/fonc_obsolete/InfosPratiques.tsx`, à rendre quand l'API fournira âge minimum, accès PMR, objets interdits), icônes décoratives en gris, mention de remboursement déplacée dans l'étape de paiement.
  - Android et web (`(tabs)/_layout.tsx`) : barre flottante en verre maison, Billets · Explorer · Découvrir sans libellé visible, bulle animée sous l'onglet actif (`BulleOnglets`), fond `FondVerre` (vrai flou `expo-blur` sur le web seulement ; coupé sur Android par `FLOU_ACTIF` à cause de saccades), cercle Recherche séparé à droite (`BoutonRechercheOnglet`, ouvre `/recherche`).
  - iOS (`(tabs)/_layout.ios.tsx`) : barre **native** `NativeTabs` (`expo-router/unstable-native-tabs`, Liquid Glass sur iOS 26) : Explorer · Billets (badge) · Découvrir, plus l'onglet `chercher` en `role="search"` (`chercher.tsx` réexporte `@/app/recherche`). Icônes PNG gabarit dans `assets/images/onglets/`, libellés masqués ; icône de l'onglet actif en violet (`iconColor.selected`) et pastille de Billets violette (`badgeBackgroundColor`), 2026-12-07. Le thème de la barre est imposé par `unstable_nativeProps={{ colorScheme }}` (API instable : revérifier à chaque mise à jour d'Expo Router).
  - Réduction de la barre iOS au défilement (`minimizeBehavior`) **abandonnée** : le premier enfant des écrans est `FondAnime`, pas le `ScrollView`, et `ScrollViewMarker` plante dans Expo Go. Ne pas réessayer sans build de développement. Bloc « Lieu » : **vraie carte** `react-native-maps` (`components/evenements/CarteLieu.tsx` : Apple Maps sur iOS, Google Maps sur Android) et carte intégrée OpenStreetMap sur le web (`CarteLieu.web.tsx`, react-native-maps n'existe pas sur le web). Position : `Lieu.coordonnees` (facultatif, champ proposé au backend), validée par `coordonneesLieu` (`@eventx/shared/utils/evenement`) ; sans position fiable, pas de carte, jamais de point inventé. Les 3 lieux de démonstration ont leur vraie position (relevée sur OpenStreetMap).
- **Recherche** (`app/recherche.tsx`, maquettes A4 / A6 / A7) : écran de la **pile racine** (plus un onglet : chaque ouverture repart de ses paramètres `q`, `quand`, `categorie`, `saisie=1`, `filtres=1`). Résultats typés dès la 2e lettre (300 ms de délai, réponses obsolètes ignorées, insensible aux accents via `@eventx/shared/utils/correspondance`), liste filtrée, panneau de filtres (`FeuilleBas`) avec décompte avant application. `services/recherche.ts` filtre les données de démonstration en imitant le serveur : **aucun endpoint de recherche n'existe** (paramètres et pagination à définir avec le backend). Non faits : page Artiste (A10), « Choisir des dates » (le calendrier `FeuilleDate` de l'accueil n'y est pas encore proposé), tri, pagination, sélecteur de ville A3 (`expo-location` non installé).
- **Parcours d'achat** (frontend seul, refait le 2026-12-07 d'après `../../context/design/ParcourAchat.mp4`) : dans **une seule feuille** posée sur la page événement (`components/achat/FeuilleAchat.tsx`, `FeuilleBas` avec `animerHauteur`), sans changer d'écran : billets (`ChoixBillets` : catégories en lignes à choix unique `LigneCategorie`, un grand `CompteurRoulant` dont le chiffre roule, sous-total qui roule `ChiffresRoulants`) → identification si besoin (`IdentificationAchat`) → paiement (`ChoixPaiement` : cinq moyens en tuiles `TuileMoyenPaiement`, numéro débité sur une ligne, minuterie en pastille, détail billets + frais + total dans `PiedAchat`) ; seule la confirmation (`achat/[id]/confirmation`) est un écran. **Décisions produit du 2026-12-07** : **une catégorie par commande** (une autre catégorie = « Acheter plus », une seconde commande) ; **les frais ne s'affichent qu'au paiement** (product owner) : à l'étape billets, « Sous-total » = prix unitaire du serveur × quantité (simple multiplication, aucun barème dans l'app) ; le total frais compris est celui du serveur, figé au blocage des places. Fermer la feuille ou « Modifier » abandonne la réservation (le serveur la libère à expiration : **aucune route de libération**, à prévoir avec le backend). Si l'acheteur a déjà des billets valides à venir pour l'événement, la barre propose « Voir mes billets » et « Acheter plus ». Anciens écrans `achat/[id]/billets` et `paiement` et leurs composants archivés dans `src/fonc_obsolete/achat/`. **Pas de plan de salle en V1** (retiré volontairement). **Tout est simulé** : `services/evenements.ts` et `services/billetterie.ts` lisent `donnees/demonstration.ts` (4 événements « vitrine ») tant que `DONNEES_DEMONSTRATION_ACTIVES` est vrai (`constants/fonctionnalites.ts`). Prix, frais, total, blocage des places et statut de paiement viennent du service, jamais de l'écran ; « Paiement confirmé » n'est affiché que sur statut serveur relu. Aucune API de billetterie ni de paiement n'existe. Logos des moyens de paiement : PNG 256×256 dans `assets/images/moyens-paiement/` (Orange Money, Wave, MTN, Moov, fournis par l'équipe, recadrés en carré ; droits d'usage à confirmer avant publication) ; la carte bancaire garde son pictogramme.
- **Identification avant paiement (B2 à B5)** : faite. Dans la feuille d'achat, « Continuer » sans session passe à l'étape `IdentificationAchat` (numéro, code, nom/email ; depuis le 2026-12-07, l'ancienne `FeuilleIdentification` est archivée), la sélection n'est jamais perdue ; l'achat reprend ensuite (blocage des places puis paiement, numéro vérifié pré-rempli). Le compte est créé **avant** le paiement. Les écrans d'état B7 à B10 (attente, refus, à vérifier, places expirées) restent à un autre développeur.
- **Écran d'ouverture animé** : `IntroEventX` (voir §8), validé visuellement dans Expo Go sur iPhone le 2026-11-22.
- **Thème clair et sombre** : suit le réglage du téléphone (`app.json` : `userInterfaceStyle: "automatic"`) ou le choix fait dans Profil > Apparence (Système / Clair / Sombre, mémorisé avec `expo-secure-store`). Deux palettes dans `constants/theme.ts` (`PALETTES.sombre`, `PALETTES.clair`) ; les écrans lisent la palette avec `useCouleurs()` / `creerStyles()` (`hooks/useTheme.ts`). Restent sombres dans les deux thèmes, volontairement : l'écran d'ouverture, le mode contrôle (caméra, verdicts plein écran), les affiches.
- **Profil** : écran de la **pile racine** (`app/profil.tsx`, déplacé hors de `(tabs)` le 2026-11-23), ouvert par l'avatar de l'accueil, avec bouton retour. L'URL `/profil` n'a pas changé.
- **Découvrir** (`(tabs)/decouvrir.tsx`, 2026-11-23, refait le 2026-12-05 d'après la vidéo Luma `context/design/carte.mp4`) : **carte plein écran** de **tous** les lieux connus (vue du globe), la caméra cadrée sur la ville choisie (`components/decouvrir/` : `CarteDecouverte`, `MarqueurLieu`, `ApercuLieu` au toucher, bouton Recentrer), style sombre aux teintes d'EventX sur Android (`styleCarteSombre.ts`).
  - **Globe** (ambition mondiale, décision du 2026-12-05) : sur iOS seulement, `mapType="hybridFlyover"` (imagerie satellite) quand on dézoome loin, retour au plan en zoomant (seuils avec hystérésis, `@eventx/shared/utils/carte`). react-native-maps n'expose pas le relief réaliste du plan Apple (globe de nuit de la référence) ; Google Maps (Android) n'a pas de globe. Un globe identique sur les deux plateformes demanderait Mapbox, donc un build de développement [à décider : D16 de `../../context/build-plan.md`].
  - **Plongée d'arrivée** : ouverture sur le monde puis descente sur la ville (2,6 s), ouverture directe si « réduire les animations ». Inclinaison 3D et rotation à deux doigts ; pas de boussole système (elle tomberait sous le bouton liste / carte) : Recentrer remet le nord en haut et la carte à plat, puis recadre la ville.
  - **Regroupements selon le zoom** (`regrouperSelonZoom`, `@eventx/shared/utils/carte`) : les lieux qui se chevaucheraient à l'écran forment un marqueur « titre / +n de plus » ; le toucher zoome pour les séparer.
  - **Marqueurs aux mesures de la vidéo** : affiche de 42 pt, bordure blanche de 2, pile façon Luma (devant à droite), titre sur 2 lignes puis date (`formaterDateCarte`) ou « +n de plus » ; contour violet pour le lieu sélectionné. Ancienne version (60 pt, éventail, pastille de nombre) archivée : `fonc_obsolete/MarqueurLieuEventail.tsx`.
  - Zones de chaleur : **abandonnées** (2026-12-05).
  - Mode **liste** (`ListeDecouverte`) par le bouton en haut à droite ; il montre aussi les événements **sans position exacte**, jamais placés sur la carte (pastille « + n sans position exacte »). La pastille « Découvrir · lieu » ouvre `FeuilleLocalisation`. **Aucune géolocalisation** (`expo-location` non installé) : « autour de toi » = la ville choisie, et la caméra se cadre sur ses événements ou, à défaut, sur le centre de la ville (`@eventx/shared/utils/carte`, `CENTRES_VILLES`). **Web** : liste seule (`CarteDecouverte.web.tsx`, `CARTE_DISPONIBLE = false`). Version du 2026-11-23 validée sur iPhone ; version du 2026-12-05 (globe, plongée, regroupements, marqueurs) validée par l'utilisateur sur téléphone le même jour, sauf la rotation, ajoutée ensuite et **non testée**.
- **Accueil** (refait le 2026-11-23 d'après une référence Luma, adaptée) : en-tête (drapeau et lieu, notifications, avatar ; dessous, pastille de date, 2026-12-07), « Vos événements » **retiré de l'accueil le 2026-12-07** (allègement d'après `../../context/design/minimalisme.mp4` : la création n'existant pas, il n'affichait qu'un état vide ; `SectionVosEvenements` archivée dans `fonc_obsolete/`, à rendre seulement si l'utilisateur a créé au moins un événement), pile « À la une » (cartes superposées à balayer, `PileALaUne`, 3 au plus ; un événement n'apparaît qu'une fois sur l'accueil : les listes ne reprennent pas la pile, 2026-12-07 ; sans points de position depuis le 2026-12-07 ; `CarteALaUne` : affiche seule puis date, titre, lieu, sans prix ni rareté, l'ancienne carte étant archivée), « Ce week-end » (lignes `LigneEvenement` depuis le 2026-12-07, comme la section suivante ; `CarteEvenementLigne` ne sert plus qu'à Recherche et Profil), « Sélectionné pour vous » (`SectionSelection` : ville en sous-titre, groupes par jour « 24 novembre / mardi », remplace « Prochains événements »). Lignes au style de la référence : `LigneEvenement` (vignette, étiquette, surtitre organisateur ou genre, pastille de signal). La barre de recherche et les raccourcis de catégories ont été **retirés le 2026-11-22** (archivés dans `src/fonc_obsolete/`) : la recherche s'ouvre par le cercle Recherche de la barre d'onglets, les catégories se filtrent dans l'écran Recherche. Choix de la localisation (`FeuilleLocalisation`, 2026-12-07 ; l'ancienne `FeuilleChoixVille` est archivée) : tous les pays du monde (`@eventx/shared/donnees/pays`, noms français générés par `Intl.DisplayNames`) avec leur drapeau rond (`Drapeau`, SVG circle-flags sous licence MIT dans `assets/images/drapeaux/`), puis une ville seulement là où EventX en distingue (`VILLES_PAR_PAYS`, `@eventx/shared/utils/localisation` : la Côte d'Ivoire seule), sinon « Tout » le pays. **Ne jamais inventer de liste de villes** : le panneau admin les fournira. Aucune géolocalisation. Choix de la date (`FeuilleDate`, calendrier, 2026-12-07) : événements **à partir** du jour choisi, et s'il n'y en a aucun, les plus proches avec un avis (`@eventx/shared/utils/calendrier`) ; le jour n'est pas mémorisé. favoris (cœur, liste dans Profil, mémorisés localement par `services/preferences.ts`), écran Notifications (état vide), fond « couleur mouvante » animé en haut de Billets et de Profil (`FondAnime`, coupé par `FOND_ANIME_ACTIF` ; **retiré de l'accueil le 2026-12-07** : fond uni `fondSombre2`). Sur Android et le web, la barre d'onglets se parcourt aussi en glissant le doigt. Retours haptiques légers (`lib/vibration.ts`, `expo-haptics`).
- **Écran de bienvenue / porte d'entrée** (`app/bienvenue.tsx`) : vidéo plein écran (`components/auth/FondCinematique.tsx`, `expo-video`, `assets/videos/entree-festival.mp4`, 1,5 Mo, Pixabay libre de droits ; poster affiché d'abord et en repli ; image fixe si « réduire les animations » ; pause quand l'écran n'est plus affiché), toujours sombre (`ThemeSombreForce`). Deux boutons d'importance comparable : « Continuer avec mon numéro » (vers `/connexion`) et « Explorer en tant qu'invité » (vers l'accueil). Affiché une fois par installation, sans session (`hooks/usePremierLancement` + `services/premierLancement`). Les écrans d'auth utilisent `GabaritAuth` (photo de nuit, formulaire en bas).
- **Onglet Billets et écran « Mon billet »** (maquettes sombres 04/05, améliorées par le PDF clair) : liste À venir / Passés (le prochain événement domine, tampons Utilisé / Annulé / Non utilisé), états vide et visiteur, puis `billet/[commande]` : un billet par page, QR **statique** dessiné localement (stylisé depuis le 2026-11-23 : points ronds, repères en anneaux, quelques points violet et fuchsia **foncés** ; seul le dessin change, le contenu et la validation serveur sont identiques ; lisibilité vérifiée au décodeur ZXing, égale à l'ancien QR carré archivé ; respecter : modules sombres sur blanc, accents foncés, correction « M », marge de 4 modules, proportions des repères) (`qrcode`, aucune requête) avec un jeton signé par le serveur, luminosité poussée au maximum (`expo-brightness`). **Données simulées** (`donnees/billetsDemonstration.ts`, `services/mesBillets.ts`) ; les achats simulés s'y ajoutent. **Volontairement absents** : « code renouvelé toutes les 60 s » (contredit un QR statique), Apple Wallet, Transférer (aucune règle ni API), téléchargement et promesse « disponible sans réseau » (aucun cache local), carte « paiement en attente » (écran B7 d'un autre développeur).
- **Mode contrôle** (maquettes E1 à E9 du PDF clair + scanner du PDF sombre), `app/controle/[invitation].tsx` (prise de poste, E1) et `app/controle/scanner.tsx` (scanner E2, verdicts plein écran E3 à E6, saisie manuelle E8, derniers scans, caméra refusée) : **aucun bouton n'y mène**, on y arrive par lien d'invitation (`eventxapp://controle/demo` en démonstration). **Simulé** (`services/controle.ts`, `donnees/controleDemonstration.ts`) : seule l'invitation `demo` est valide, les autres donnent l'écran E9 « accès non autorisé ». Règles : le verdict vient du serveur (jamais décidé par le mobile) ; **sans réseau, aucun verdict n'est émis** (E7 du design, qui valide hors ligne à partir d'une liste synchronisée, n'est PAS implémenté : contraire au principe « jamais de validation côté mobile seul », à trancher avec l'équipe) ; pas de son (vibrations seulement, `Vibration` de React Native). Où placer ce mode (cette appli ou celle de l'organisateur) reste **[à décider]**.
- Pas encore codés : paiement réel, rôles, « mot de passe oublié » (ancien flux email), garde de navigation sur les routes (inutile tant que tout est public : l'identification est demandée au moment de payer). Ne jamais supposer qu'ils existent.

---

## 2. Organisation du dépôt et des branches

- La branche `develop` a été **supprimée définitivement** du dépôt partagé [à décider : branche de référence à confirmer par l'équipe]. Ne pas la recréer ni s'y référer sans accord.
- Les travaux récents sont sur `CarteEventX` : la refonte du 2026-11-15 au 2026-11-23 (ouverture, barres d'onglets, accueil, Découvrir) y est commitée (`7cebc18`) ; la carte de Découvrir du 2026-12-05 et la localisation, la date et la roue de choix du 2026-12-07, ainsi que la réorganisation en monorepo du 2026-12-08, sont **non commitées**. Branches précédentes : `features/inscrip_connect`, `feature/auth-backend`, `feature/interface-evenements`.
- Avant toute fusion, vérifier `git merge-base` : `main` et les anciennes branches ont des historiques disjoints [audit ARC-01].
- Workflow : branche `feature/xxx` ou `fix/xxx` → PR → revue → merge ; pas de travail direct sur `main` ; ni commit ni push sans demande explicite. Commits au format Conventional Commits.

```text
src/
  app/              routes Expo Router : _layout (polices + session + écran d'ouverture + Stack),
                    bienvenue, recherche, profil, (auth)/connexion|verification|finaliser-compte|connexion-email
                    (groupe SANS _layout : écrans dans la pile racine, voir lib/retour.ts),
                    (tabs)/_layout (Android, web) | _layout.ios (NativeTabs) | index | billets | decouvrir | chercher (iOS) | scan,
                    evenements/[id], achat/[id]/confirmation, billet/[commande], controle/[invitation]|scanner, conditions
  components/       achat/ (dont FeuilleAchat, ChoixBillets, ChoixPaiement, CompteurRoulant, IdentificationAchat), auth/ (GabaritAuth, FondCinematique, EtapeNumero, EtapeCode, EtapeProfil),
                    billets/, controle/, decouvrir/ (CarteDecouverte + .web, MarqueurLieu, ApercuLieu, ListeDecouverte, BoutonCarte), evenements/, navigation/ (BoutonsOnglets, BulleOnglets, FondVerre, BoutonRechercheOnglet), ouverture/ (IntroEventX), recherche/, session/ (FournisseurSession, CarteCompte),
                    theme/ (dont ThemeSombreForce), ui/ (dont FeuilleBas, BoutonVerre, Drapeau, RoueChoix, ChoixEnRoue, ChiffresRoulants)
  fonc_obsolete/    fonctionnalités abandonnées, conservées et compilées, jamais importées (voir son README)
  constants/        theme.ts (design system), polices.ts, fonctionnalites.ts (drapeaux)
  hooks/            hooks liés à React Native, Expo ou aux services : useOperationAuth, useSession, useTheme, useBilletterie, useMesBillets, useLuminositeMax, useMissionControle, useSessionControle, useEvenements, usePremierLancement, useRecherche, useEffetPression…
  lib/              qr, retour (après connexion), vibration (le reste est dans packages/shared)
  services/         client.ts (HTTP, jeton, rafraîchissement), auth.ts, session.ts (jetons), premierLancement.ts (bienvenue vue), evenements.ts, recherche.ts, billetterie.ts, mesBillets.ts et controle.ts (simulés)
  donnees/          demonstration.ts, billetsDemonstration.ts, controleDemonstration.ts (DONNÉES DE DÉMONSTRATION, à supprimer avec l'API) ;
                    drapeaux.ts : liste de RÉFÉRENCE générée (SVG des 250 pays), à garder
```

**Monorepo** (2026-12-08, décision de l'utilisateur) : espace de travail pnpm à la racine (`pnpm-workspace.yaml` : `apps/*`, `packages/*` ; un seul `pnpm-lock.yaml`, à la racine). Pas de Turborepo ni de Nx.

```text
apps/mobile/        cette application (@eventx/mobile)
apps/web/           site Next.js prévu, vide (voir docs/audit-web-v1.pdf)
packages/shared/    @eventx/shared : TypeScript pur, sans react-native ni expo, consommé en source
  src/types/        auth, evenement, billetterie, billets, controle, recherche
  src/utils/        telephone, validation, messagesErreurAuth, format, evenement, carte, localisation,
                    calendrier, panier, codeBillet, recherche, correspondance (ex-src/lib du mobile)
  src/hooks/        useRequete, useValeurDifferee, useDecompte, useMinuteurReservation, useActionAchat (React seul)
  src/donnees/      pays.ts (liste de RÉFÉRENCE générée, 250 pays)
api/                backend Django (ex-api/), à la racine, équipe backend
```

- Imports : `@eventx/shared/types/evenement`, `@eventx/shared/utils/format`, `@eventx/shared/hooks/useRequete`, `@eventx/shared/donnees/pays` (champ `exports` de `packages/shared/package.json`). Les anciens chemins `@/types/…`, `@/lib/<déplacé>`, `@/hooks/<déplacé>`, `@/donnees/pays` n'existent plus. L'alias `@/*` reste valable pour le reste du mobile.
- Dans `packages/shared` : jamais `react-native`, `expo-*` ni `@/` ; imports internes relatifs ; un nouveau dossier se déclare dans `exports` ; `react` en dépendance pair (même version que le mobile, sinon deux React). Règles détaillées : `packages/shared/README.md`.
- Les services (`client.ts` lit le jeton dans `expo-secure-store`) ne sont pas encore partagés : à mettre dans `packages/shared/src/api/` avec un stockage de jeton injecté, quand le web en aura besoin.

- **Ne jamais supprimer une fonctionnalité abandonnée** (règle du 2026-11-22) : la déplacer dans `src/fonc_obsolete/` (ou l'y extraire en composant autonome si elle vivait dans un autre fichier), avec une ligne dans `src/fonc_obsolete/README.md` (date, ancien emplacement, raison, comment la réactiver). Ce code doit continuer de compiler ; l'app en service ne l'importe jamais.
- Chercher un équivalent existant avant tout nouveau fichier. Extraire un fichier dès 200-250 lignes (l'ancien `EcranOuverture.tsx`, ~820 lignes, a été supprimé le 2026-11-15).
- Assets archivés le 2026-11-23 dans `src/fonc_obsolete/` : `tabIcons/*` (modèle Expo, jamais utilisés), `onglets/profil*.png` (Profil n'est plus un onglet), `photos/bienvenue-concert.jpg`. `logo-glow.png`, `splash-icon.png` et `splash-vide.png` ont été retirés de `assets/` le 2026-11-15 (les deux images de l'ancienne ouverture sont archivées dans `src/fonc_obsolete/ouverture/`). Icônes de l'app (`icon.png`, `android-icon-*`, `favicon.png`) et `splash-logo.png` : **provisoires**, à remplacer par les PNG officiels du design system ; `assets/expo.icon` aussi.

---

## 3. Stack [vérifié dans `package.json`]

Expo ~58, expo-router ~58 (`typedRoutes`), React Native 0.88 (API TypeScript stricte : pas de `StyleSheet.NamedStyles`, refs de champ en `TextInputInstance`), React 19.3, React Compiler activé, TypeScript strict, Reanimated 4.7 + `react-native-worklets`, react-native-gesture-handler 3 (API `Gesture.*` encore utilisée, dépréciée au profit des hooks `use…Gesture`), expo-image, expo-video (vidéo de la bienvenue), expo-linear-gradient, expo-blur (verre de la barre d'onglets, flou actif sur le web seulement), `expo-router/unstable-native-tabs` (barre iOS, fournie par expo-router, aucune dépendance en plus), expo-splash-screen, expo-brightness, expo-haptics (retours haptiques), expo-camera (scan QR), `qrcode` (QR 100 % local), expo-font (Plus Jakarta Sans, Space Mono), expo-secure-store, react-native-maps (cartes), ESLint (`eslint-config-expo`). Gestionnaire : **pnpm** uniquement (`pnpm add`, `npx expo install` pour les paquets natifs).

> ⚠️ Expo 58 : consulter https://docs.expo.dev/versions/v58.0.0/ avant d'utiliser une API Expo. Ne pas se fier à une connaissance d'Expo antérieure. Expo Go (App Store) ne lance que le SDK le plus récent : chaque membre doit avoir Expo Go SDK 58 et être connecté au même compte que `npx expo login`.

**Annoncé mais non installé** : NativeWind, TanStack Query, Zustand, React Hook Form, Zod, Clerk, Sentry, Expo Notifications. N'écrire aucun code qui les suppose présents sans les installer. **Pas de Clerk** : l'auth retenue côté code est celle de l'API Django (email + mot de passe + codes) ; ne pas ajouter une seconde source d'identité.

**Outillage** : `npx tsc --noEmit` (dans `apps/mobile` et dans `packages/shared`, ou `pnpm typecheck` à la racine) et `pnpm lint` (`expo lint`) passent sans erreur [vérifié 2026-12-08]. Sous Windows, lancer Metro depuis le chemin écrit avec `C:\` en majuscule : avec `c:\` en minuscule, Metro plante. Aucun Prettier, aucun test mobile, aucune CI. Backend : 29 tests (`python manage.py test accounts`, SQLite via `DB_ENGINE`) passent. Ne jamais prétendre le contraire.

**Vidéos** : seules les versions ré-encodées de `assets/videos/` sont embarquées. Les sources brutes (`assets/images/videos/`, jusqu'à 129 Mo, au-delà de la limite GitHub) sont ignorées par Git. Ré-encoder toute nouvelle vidéo (720×1280, H.264, sans son, 2 Mo maximum, poster JPEG).

**Cartes (configuration restante)** : `react-native-maps` sert à `CarteLieu` (page événement) et à la carte de Découvrir. Marqueurs personnalisés : sur Android, la vue est dessinée en image, d'où `tracksViewChanges` actif seulement le temps du chargement des affiches (`MarqueurLieu`). Expo Go et iOS (Apple Maps) fonctionnent sans clé. Sur **Android**, un build de développement ou de production affiche une carte vide sans clé Google Maps : créer une clé (Maps SDK for Android, restreinte au package Android + empreinte SHA-1) puis la déclarer via le plugin `react-native-maps` (`androidGoogleMapsApiKey`), lue depuis l'environnement, jamais en dur. Non fait : aucun `android.package` n'est encore défini dans `app.json`.

**Variables d'environnement** : `EXPO_PUBLIC_API_URL` (URL de base de l'API, avec `/api/v1`, voir `.env.example`). Le `.env` est ignoré par Git. Toute variable `EXPO_PUBLIC_*` est visible de tous : **aucun secret**.

---

## 4. Authentification (alignée sur le backend Django)

Contrat utilisé par `services/auth.ts` (préfixe `/api/v1`). Erreurs au format `{"error": {"code", "message", …}}` : le mobile lit le statut HTTP et `code`, **jamais** `message`.

| Étape | Appel | Résultat |
|---|---|---|
| Demander un code | `POST auth/telephone/demander/` `{telephone, canal: "whatsapp" ou "sms"}` | 202 `{telephone, canal, expire_dans, renvoi_dans}` ; 400 `numero_invalide` ; 429 `trop_de_demandes` + `Retry-After` ; 503 `envoi_impossible` |
| Vérifier le code | `POST auth/telephone/verifier/` `{telephone, code}` | 200 jetons + `nouveau_compte` + `profil` ; 400 `code_incorrect` (+ `tentatives_restantes`) ; 400 `code_expire` ; 403 `compte_desactive` |
| Profil | `GET` / `PATCH auth/profil/` `{nom, email}` (jeton) | profil ; 400 `donnees_invalides` (+ `details`) |
| Rafraîchir | `POST auth/jeton/rafraichir/` `{refresh}` | `{access, refresh}` (rotation) |
| Déconnexion | `POST auth/deconnexion/` `{refresh}` | refresh mis en liste noire |
| Connexion email | `POST auth/connexion/` `{email, password}` | 200 : jetons ; 202 : code envoyé par email, **ne pas connecter** |
| Code email | `POST auth/connexion/otp/` `{email, code}` | jetons |

- Règles serveur (`accounts/codes_telephone.py`) : code aléatoire cryptographique, stocké haché, 5 min, 5 essais, un seul code actif par numéro ; par numéro : 30 s entre deux envois, 5 par heure, 10 par jour ; par IP : limites DRF `code_telephone_*`. Vérifier un numéro prouve sa possession : un compte existant au numéro non vérifié est rattaché (décision produit).
- Téléphone envoyé en E.164 (`+225` + 10 chiffres, `@eventx/shared/utils/telephone`) ; email en minuscules. Côte d'Ivoire uniquement au lancement.
- Anciennes routes `auth/inscription/`, `auth/otp/demander|verifier/` : conservées côté serveur, **plus utilisées** par le mobile.
- Jetons (`access_token` / `refresh_token`, ou `access` / `refresh`) stockés **uniquement** dans `expo-secure-store` (mémoire seule sur le web).
- **Aucun code « maître »** (le code `000225` n'existe plus côté backend [vérifié] ; ne jamais s'en servir ni en ajouter un). Pour tester sans WhatsApp : remplacer le fournisseur dans un test (`patch('accounts.utils.envoyer_code_verification')`), jamais dans le code livré.
- `LONGUEUR_CODE_OTP` (6) est la seule source de la longueur du code.
- Toutes les opérations réseau passent par `useOperationAuth` (annulation au démontage, erreurs typées). Pas de `fetch` dans les écrans.
- Après connexion : `terminerAuthentification(retour)` (`lib/retour.ts`) retire les écrans d'auth de l'historique ; `retour` n'accepte que des chemins internes connus.

## 5. Rôles et logique métier

Rôles prévus : `CLIENT`, `ORGANISATEUR`, `CONTROLEUR`, `ADMIN`. Règles non négociables :

- Compte créé publiquement = `CLIENT`. Le formulaire d'inscription ne permet **jamais** de choisir un rôle et n'en envoie aucun.
- `ADMIN` ne s'obtient jamais par une requête frontend. Django est la seule autorité de permission.
- `ORGANISATEUR` : mécanisme d'attribution non défini. `CONTROLEUR` : uniquement ce que le backend autorise. Ne pas inventer de workflow.
- Un écran « caché » ou une redirection Expo Router n'est jamais une protection.

**Billets / QR** (rien d'implémenté) : identifiant unique et statut gérés côté backend ; le QR est une référence, pas une preuve ; toute validation interroge Django (anti-double-usage atomique) ; jamais de validation côté mobile seul. **Paiement** (CinetPay envisagé, non intégré) : montant, statut et propriété du billet jamais décidés par le frontend ; webhook signé + vérification serveur.

---

## 6. Sécurité

Principe : toute donnée client est non fiable ; le frontend n'est jamais une frontière de sécurité.

**Interdits** : secret en dur dans le code ; commit de `.env`, clé ou jeton ; faire confiance à un rôle/prix/statut venant du client ; afficher un message d'erreur technique du serveur ; loguer OTP, mots de passe, jetons ou données personnelles ; désactiver TypeScript/ESLint pour « faire passer » ; ajouter un code OTP « maître » ou un contournement d'authentification.

**État connu du backend** :
- Corrigé [vérifié 2026-10-23] : code `000225` absent ; OTP non loggés ; limites `throttle_scope` réellement actives (`ScopedRateThrottle` ajouté) ; `SECRET_KEY` obligatoire hors DEBUG ; mot de passe de base de données retiré du code (**il reste dans l'historique Git : à changer sur le serveur**) ; CORS limité à une liste (`CORS_ALLOWED_ORIGINS`) ; endpoints de rafraîchissement et de déconnexion ; limite d'essais et code « expiré » distinct sur la connexion par numéro ; `requirements.txt` complété (Django 6.1, DRF 3.18 : DRF 3.15 ne fonctionne pas avec Django 6.1).
- Encore ouvert [grep] : réponses 404 permettant l'énumération sur les routes email ; format d'erreur hétérogène sur les anciennes routes ; pas de limite d'essais sur les codes email.

---

## 7. Conventions de développement

- `creerStyles((COULEURS) => ({ … }))` de `hooks/useTheme.ts` (et `useCouleurs()` pour les couleurs passées en props) pour tout style qui dépend des couleurs ; `StyleSheet.create` seulement s'il n'y a aucune couleur du thème. L'export statique `COULEURS` est la palette sombre : réservé aux écrans qui restent sombres (ouverture, contrôle). Tokens de design **uniquement** depuis `src/constants/theme.ts` (couleurs, rayons, espacements, tailles, `TYPOGRAPHIE` : jamais `fontWeight`, choisir la famille). Alias `@/*` → `src/*`.
- TypeScript strict : pas de `any` ni de `@ts-ignore` sans justification commentée ; ne pas assouplir `tsconfig`.
- Composants petits, un rôle, props typées, commentaire sur le *pourquoi*. Préserver l'accessibilité (rôles `tablist`/`tab`/`checkbox`/`alert`/`adjustable`, `accessibilityLabel`, `hitSlop`).
- Reanimated + React Compiler : `sharedValue.get()` / `.set()` (jamais `.value`). Dans les worklets, déclarer une fonction `"worklet"` avant celles qui l'appellent. Animer transforms/opacités sur le thread UI.
- Navigation : `router.replace` entre onglets d'auth (pas d'empilement d'historique).
- Données serveur : `screen → hook → service → API`. Annuler requêtes et minuteries au démontage.
- Éléments non branchés : ne pas les afficher (drapeaux dans `constants/fonctionnalites.ts` : connexion Apple/Google, « Espace pro »). Ne pas ajouter de fausses affordances.
- Validation côté mobile = UX seulement ; le backend revalide tout.
- Dépendances : vérifier qu'aucune solution n'existe déjà ; n'ajouter que le nécessaire ; `pnpm` ; versions alignées Expo 58.

---

## 8. UX / UI

- Identité : thème sombre (`fondSombre2 #08060C`), violets `#C76BFF` / `#8B5CF6`, tutoiement. Thème clair : fond blanc dominant, texte `#15121C`, violets de la marque (violet clair foncé à `#7C3AED` pour rester lisible sur blanc). Le design system est « figé » : toute déviation passe par validation d'équipe (le thème clair est proposé par la PR qui l'ajoute).
- Pas de tiret cadratin « — » dans les textes affichés (choix de l'équipe interface) : « : », « · » ou une virgule.
- **Écran d'ouverture animé** : `src/components/ouverture/IntroEventX.tsx` (remplace `EcranOuverture` et `geometrieLogo`, archivés dans `src/fonc_obsolete/ouverture/`), monté dans `src/app/_layout.tsx` après le chargement des polices et démonté dès sa fin. Il prolonge la splash native sans saut (fond `#08060C`, logo `splash-logo.png`), puis le logo plonge vers l'écran dans un halo violet (≈ 0,8 s, `withSequence` / `withDelay`). Garde-fous : prop `pret` (branchée sur la décision « premier lancement ? » de `usePremierLancement`, pas sur la session), départ forcé à 4 s si `pret` tarde, retrait forcé à 6 s ; variante sobre si « réduire les animations » (`reduceMotion: ReduceMotion.Never` sur les animations, la variante étant gérée par le composant). La splash native n'est visible qu'en build de développement ou de production, pas dans Expo Go : **non testée** (build EAS à faire).
- CGU : l'écran `conditions.tsx` est **provisoire** ; le texte juridique doit être rédigé et validé par un juriste avant publication.
- `/connexion` est ouvert depuis la bienvenue, l'onglet Billets (visiteur) et Profil (carte compte) ; l'achat utilise la feuille d'identification. Après connexion, l'historique est nettoyé (`terminerAuthentification`). Les écrans d'auth et la bienvenue restent **sombres** dans les deux thèmes (posés sur la vidéo / photo de nuit), comme l'écran d'ouverture ; la feuille d'identification suit le thème.
- Photo `bienvenue-concert.jpg` : n'est plus utilisée par la bienvenue (remplacée par la vidéo), archivée dans `src/fonc_obsolete/photos/` le 2026-11-23. On y lit « Bell », « Festival d'été de Québec » et « Desjardins » : ne pas la réutiliser sans droits.
- Règle pays isolée dans `@eventx/shared/utils/telephone` (mobiles CI 01/05/07, E.164, masquage) et dupliquée côté serveur (`accounts/codes_telephone.py`). Ajouter un pays = modifier les deux, plus un sélecteur dans `ChampTelephone`.
- Affiches : `Evenement.affiche` (facultatif ; URL de l'API, ou `require` local en démonstration) est affichée par `AfficheEvenement` partout (accueil, listes, recherche, page événement) ; sans affiche, l'affiche générée reste le repli. Les 3 événements de démonstration utilisent `assets/images/photos/affiche-*` : **affiches réelles d'autres événements** (Didi B : Mawazine, Rabat, 21 juin 2024 ; Coupé-Décalé : prix en euros, 320 px de large, floue en grand ; ASEC–Africa Sports : logos des clubs). Leur texte contredit les fiches (date, lieu, prix) et les droits d'usage ne sont pas acquis : démonstration interne seulement, jamais en publication.
- **Roue de choix** (règle du 2026-12-07) : tout choix **unique** de **plus de 3 options** passe par `RoueChoix` (ou `ChoixEnRoue` dans une feuille) : pays, ville, « Quand » et « Prix maximum » des filtres. Les choix multiples (catégories, communes) restent en pastilles ; le thème, le moyen de paiement et la porte du contrôle restent tels quels. La roue part de `valeur` à son montage mais ne suit pas un changement venu d'ailleurs : refermer la roue quand on réinitialise.
- Tester avec une police système agrandie (hauteurs fixes sur certains champs).
- Implémentation entièrement différente selon la plateforme : un fichier par plateforme (`_layout.ios.tsx` à côté de `_layout.tsx`) ; petite différence : `Platform.OS` dans le même fichier. Les écrans à onglets réservent `HAUTEUR_BARRE_ONGLETS` en bas de leur contenu, y compris sous la barre native iOS.

---

## 9. Erreurs à éviter

1. **Ne pas mélanger deux visions** : une fonctionnalité qui contredit l'auth décrite en §4 ou le périmètre billetterie se signale, elle ne s'implémente pas.
2. **Pas de code de contournement « temporaire »** : il survit en production (c'est ainsi que `000225` a existé).
3. **Pas de documentation inventée** : mettre à jour ce fichier dans la même tâche quand on change la structure, la stack ou l'état réel, et dater la vérification.
4. **Pas de simulation qui se fait passer pour du réel** : les données de démonstration sont isolées dans `donnees/demonstration.ts` derrière un drapeau et signalées comme telles ; ne pas en mettre ailleurs, ne jamais en faire des « vraies » données.
5. **Pas de duplication de logique** : retrouver l'implémentation de référence (`EtapeNumero` / `EtapeCode` / `EtapeProfil`, `useOperationAuth`, `useSession`) avant d'en créer une autre.
6. **Effets de bord réseau** : toujours avec timeout et annulation, sans avaler l'échec côté utilisateur.

---

## 10. Procédure de modification

**Avant** : lire le fichier et ses appelants ; chercher un composant/service existant ; vérifier la version Expo 58 pour toute API Expo ; pour un composant partagé (`EcranAuth`, `theme.ts`), identifier ses usages. Modifier le minimum nécessaire ; pas de refactoring opportuniste ni de mise à jour globale de dépendances.

**Après** : `pnpm typecheck` (racine : mobile et shared) ; `pnpm lint` ; lancer l'app (`pnpm mobile` à la racine, ou `pnpm start` dans `apps/mobile`) pour tout changement d'UI. Ne pas déclarer une tâche terminée sans cette vérification, et dire explicitement ce qui n'a pas pu être testé (appareil réel, backend non lancé). Après `npx expo install`/`pnpm add` (lancés dans `apps/mobile`), vérifier le `pnpm-lock.yaml` de la racine.

Scripts : `pnpm start|android|ios|web|lint`. `pnpm install` se lance **à la racine du dépôt** (espace de travail : installe mobile et shared). Sous Windows, le lancer depuis PowerShell (et non Git Bash) pour obtenir des liens `node_modules` valides. **Installer en copies** : `pnpm install --frozen-lockfile --package-import-method=copy` [vérifié 2026-12-06] (depuis le 2026-12-08, `packageImportMethod: copy` est inscrit dans le `pnpm-workspace.yaml` de la racine : un simple `pnpm install` suffit). Sans cette option, pnpm crée des liens physiques vers son stock global, partagés avec d'autres projets de la machine. Si l'un d'eux est dans OneDrive, OneDrive marque les fichiers comme « fichiers cloud » ; Node les prend alors pour des liens symboliques, et Metro échoue avec `Failed to construct transformer: EINVAL readlink …node_modules\.pnpm\…`.

---

## 11. Références

- `.env.example` : variables d'environnement du mobile.
- Rapport d'audit `Audit_EventX-app_FRONTEND_2026-10-08.pdf` et cahier « Corrections frontend à faire maintenant » : fournis dans la conversation, **non présents dans le dépôt** [vérifié]. Leurs constats sont cités par identifiant (SEC/ARC/LOG/UX/UI/PERF/QUA).
- `README.md` (racine) : structure du monorepo et commandes ; `packages/shared/README.md` : règles du code partagé ; `apps/web/README.md` : état du site.
- Backend : `api/` (racine du dépôt) ; `README_FRONTEND.md` (racine) décrit les endpoints ; `api/.env.example` liste les variables (Infobip SMS + WhatsApp).
- Documents d'explication de la refonte connexion (2026-10-23) : `docs/refonte-connexion-frontend.pdf` et `docs/refonte-connexion-backend.pdf` (racine du dépôt).
- Aucun autre document de référence (ADR, contrat OpenAPI, PDF du design system) n'existe dans le dépôt.
