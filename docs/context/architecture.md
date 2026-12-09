# Architecture technique

> Vérifié contre le code le **2026-11-15** (commit `443e504`), puis mis à jour le **2026-11-22** pour le nouvel écran d'ouverture et les barres d'onglets de la phase 3, et le **2026-11-23** pour l'accueil, l'onglet Découvrir et Profil sorti des onglets (commités dans `7cebc18`, branche `CarteEventX`), puis le **2026-12-05** pour la carte de Découvrir : globe, plongée d'arrivée, regroupements selon le zoom, nouveaux marqueurs (non commités), et le **2026-12-08** pour la réorganisation en monorepo (section 1, non commitée) et la création d'événement (simulée, non commitée). Légende : voir [project_overview.md](project_overview.md).

## 1. Vue d'ensemble

```text
EventX-app/                      monorepo pnpm (pnpm-workspace.yaml : apps/*, packages/*), un seul pnpm-lock.yaml
┌──────────────────────────────┐        HTTPS / JSON         ┌───────────────────────────────┐
│ apps/mobile/  (Expo 58)      │  ─────────────────────────▶ │ api/  (backend Django)        │
│ @eventx/mobile               │   EXPO_PUBLIC_API_URL       │ Django 6.1 + DRF 3.18         │
│ iOS · Android · export web   │   (…/api/v1)                │ app « accounts » seulement    │
│ Données de billetterie :     │                             │ PostgreSQL (SQLite en test)   │
│ SIMULÉES dans donnees/       │                             │ Infobip (WhatsApp, SMS), SMTP │
└──────────────┬───────────────┘                             └───────────────────────────────┘
               │ importe (workspace:*)
┌──────────────▼───────────────┐
│ packages/shared/             │  @eventx/shared : types, utils, hooks React purs, pays.ts
│ TypeScript seul, sans RN     │  consommé en source (champ exports), aucune compilation
└──────────────▲───────────────┘
               │ importera
┌──────────────┴───────────────┐
│ apps/web/  (Next.js prévu)   │  vide : rien n'est écrit [vérifié]
└──────────────────────────────┘
```

**Monorepo** depuis le 2026-12-08 (décision de l'utilisateur) [vérifié] : espace de travail pnpm, sans Turborepo ni Nx. Le backend reste à la racine (équipe backend, Python), dans `api/` : le dossier `backend_django_auth/` a été renommé ainsi le 2026-12-08, en dehors de Claude, contenu identique (27 fichiers suivis) [vérifié]. Scripts de la racine : `pnpm mobile`, `pnpm lint`, `pnpm typecheck` (mobile puis shared). Metro (Expo 58) détecte l'espace de travail tout seul : aucun `metro.config.js`. Cette décision remplace la recommandation de l'audit Web V1 de **copier** les modules purs dans le web : le web les importera depuis `@eventx/shared`.

Règles de `packages/shared` : jamais `react-native`, `expo-*` ni l'alias `@/` ; imports internes relatifs ; tout nouveau dossier déclaré dans `exports` ; `react` en dépendance pair, à la même version que le mobile (sinon deux copies de React). Les services (accès API, jeton dans `expo-secure-store`) ne sont **pas** partagés : ils iront dans `packages/shared/src/api/` avec un stockage de jeton injecté. Pas de `packages/ui` : les composants React Native et web n'ont pas le même rendu.

## 2. Application mobile : arborescence

```text
apps/mobile/
  app.json              config Expo (scheme eventxapp, thème automatique, plugins, typedRoutes, reactCompiler)
  AGENTS.md, CLAUDE.md  règles des agents IA (CLAUDE.md importe AGENTS.md)
  assets/
    images/icones/      35 pictogrammes SVG (dont boussole, recentrer, liste, carte : Découvrir) (voir ui_registre.md, Icone)
    images/logo-eventx*.svg, splash-logo.png (splash native)
    images/icon.png, android-icon-*.png, favicon.png   icônes de l'app (provisoires)
    images/onglets/     icônes gabarit de la barre iOS (maison, billet, boussole en 1x/@2x/@3x + billet-source.svg)
    images/motifs/      hachures.svg, halo-doux.png
    images/moyens-paiement/  orange, wave, mtn, moov (PNG 256×256)
    images/photos/      affiches de démonstration (droits non acquis)
    images/videos/      sources brutes, IGNORÉES par Git
    videos/             entree-festival.mp4 + poster (vidéo de la bienvenue)
    expo.icon/          icône iOS du gabarit Expo
  src/
    app/          routes (Expo Router, fichiers = écrans)
    components/   composants par domaine
    constants/    design system et drapeaux
    hooks/        logique d'écran liée à React Native, Expo ou aux services (les hooks React purs sont dans packages/shared)
    lib/          qr, retour, vibration (les fonctions pures sont dans packages/shared/src/utils)
    services/     accès aux données (API ou simulation)
    donnees/      données de démonstration, drapeaux.ts (les types et pays.ts sont dans packages/shared)
    fonc_obsolete/ fonctionnalités abandonnées, conservées et compilées, jamais importées (README)
```

### 2.1 Rôle de chaque couche

| Couche | Responsabilité | Ne doit pas |
|---|---|---|
| `app/` | Assembler un écran, lire les paramètres de route, naviguer | Appeler `fetch`, calculer un prix |
| `components/` | Afficher, animer, capter les interactions | Connaître l'API |
| `hooks/` | État d'écran, appels aux services, annulation au démontage | Contenir du JSX |
| `services/` | Parler à l'API (ou à la simulation), traduire les réponses | Dépendre de l'interface |
| `@eventx/shared/utils` (ex-`lib/`) | Règles pures : téléphone, formats, panier, recherche, localisation, calendrier, carte | Importer React Native ou Expo |
| `lib/` (mobile) | Ce qui dépend du mobile : QR, retour après connexion, vibrations | |
| `constants/` | Tokens de design, drapeaux de fonctionnalités, listes fixes | |
| `donnees/` | Faux événements, faux billets, fausse mission de contrôle ; depuis le 2026-12-07, aussi deux listes de **référence** (pas de démonstration) : `pays.ts` (250 pays, noms français générés une fois par `Intl.DisplayNames`) et `drapeaux.ts` (SVG circle-flags) | Être importé ailleurs que par `services/` [déduction : règle de `AGENTS.md` §9.4]. Exception : `pays.ts` et `drapeaux.ts`, lus par `@eventx/shared/utils/localisation.ts`, `@eventx/shared/types/evenement.ts` et `Drapeau` ; leur place dans `constants/` serait plus juste [à décider] |
| `fonc_obsolete/` | Garder les fonctionnalités abandonnées (règle du 2026-11-22 : on ne supprime pas, on archive), avec leur mode de réactivation dans son `README.md` | Être importé par l'app en service ; cesser de compiler |

Flux de données imposé : **écran → hook → service → API** [doc, vérifié : un seul `fetch`, dans `services/client.ts`].

## 3. Démarrage de l'application

Ordre réel dans `src/app/_layout.tsx` [vérifié] :

```text
SplashScreen.preventAutoHideAsync()           splash native (fond #08060C, splash-logo.png, largeur 120)
└─ useFonts(POLICES_A_CHARGER)                tant que non chargées : rendu null
   └─ FournisseurTheme                        préférence Système / Clair / Sombre
      └─ FournisseurSession                   jetons relus, profil chargé
         └─ FournisseurPreferencesAcheteur    localisation (pays, ville ou « Tout »), jour, favoris
            └─ GestureHandlerRootView
               ├─ ContexteOuvertureTerminee.Provider (value = !ouvertureVisible)
               │  └─ <Navigation/> = <Stack headerShown:false>
               └─ <IntroEventX pret={premierLancementDecide} onTerminee={…}/>  par-dessus
```

- `IntroEventX` (`components/ouverture/IntroEventX.tsx`, 206 lignes) remplace l'ancien `EcranOuverture` (833 lignes, retiré le 2026-11-15 avec `geometrieLogo.ts`, archivé le 2026-11-22 dans `src/fonc_obsolete/ouverture/`). Il est **posé au-dessus** de la pile, qui se charge en dessous [vérifié].
- Il reprend exactement la splash native (même fond, même logo à 120 px) pour éviter tout saut. Au premier `onLayout`, il retire la splash native (`SplashScreen.hide()`). Dès que `pret` est vrai, il joue l'animation : le logo s'élargit (1,12), se contracte (0,92), puis plonge vers l'écran (×10) ; le voile s'efface après 420 ms et le halo violet et fuchsia apparaît. Le tout dure environ 0,8 s, puis le composant se démonte [vérifié].
- Variante sobre si « réduire les animations » est activé : simple fondu de 250 ms [vérifié].
- `pret` attend la décision « premier lancement ? » (`usePremierLancement`), **pas** la restauration de session [vérifié].
- Garde-fous : si `pret` tarde, l'animation part quand même après 4 s ; dans tous les cas, l'intro est retirée après 6 s [vérifié].
- La splash native n'est visible qu'en build de développement ou de production, pas dans Expo Go [doc].
- `useOuvertureTerminee()` permet à la bienvenue de lancer ses animations seulement après l'intro [vérifié : seul usage dans `app/bienvenue.tsx`].

## 4. Navigation (Expo Router 58)

### 4.1 Carte des routes [vérifié]

| Route | Fichier | Rôle |
|---|---|---|
| `/` | `(tabs)/index.tsx` | Explorer (accueil), ancre des onglets |
| `/billets` | `(tabs)/billets.tsx` | Mes billets |
| `/decouvrir` | `(tabs)/decouvrir.tsx` | Découvrir : carte plein écran de tous les lieux connus, cadrée sur la ville choisie, globe sur iOS (`components/decouvrir/`) ; mode liste (ville) ; liste seule sur le web |
| `/scan` | `(tabs)/scan.tsx` | « Bientôt » ; onglet masqué |
| `/chercher` | `(tabs)/chercher.tsx` | iOS seulement : onglet Recherche de la barre native ; réexporte l'écran `recherche.tsx` |
| `/bienvenue` | `bienvenue.tsx` | Porte d'entrée vidéo, premier lancement |
| `/profil` | `profil.tsx` | Profil, apparence, favoris, compte. Écran de la **pile racine** depuis le 2026-11-23 (ouvert par l'avatar de l'accueil, bouton retour) |
| `/recherche` | `recherche.tsx` | Recherche (pile racine, paramètres `q`, `quand`, `categorie`, `saisie`, `filtres`) |
| `/connexion`, `/verification`, `/finaliser-compte`, `/connexion-email` | `(auth)/…` | Authentification (groupe **sans** `_layout`) |
| `/evenements/[id]` | `evenements/[id].tsx` | Page événement |
| `/achat/[id]/confirmation` | `achat/[id]/confirmation.tsx` | Paiement confirmé (statut relu). Billets, identification et paiement se font depuis le 2026-12-07 dans `FeuilleAchat`, sur la page événement ; les routes `billets` et `paiement` sont archivées dans `src/fonc_obsolete/achat/` |
| `/billet/[commande]` | `billet/[commande].tsx` | Mon billet (QR) |
| `/controle/[invitation]`, `/controle/scanner` | `controle/…` | Mode contrôle (lien `eventxapp://controle/demo`) |
| `/notifications`, `/conditions` | | État vide ; CGU provisoires |

### 4.2 Structure de navigation

- **Pile racine** (`Stack` sans en-tête) : tous les écrans, y compris l'auth, sont au même niveau. Cela permet à `terminerAuthentification()` (`lib/retour.ts`) de retirer d'un coup les écrans d'auth après connexion [vérifié].
- **Onglets : un layout par plateforme** [vérifié]. Expo Router prend `_layout.ios.tsx` sur iOS, et `_layout.tsx` ailleurs ; la variante n'existe que parce que le fichier sans extension existe.
  - **Android et web** (`(tabs)/_layout.tsx`) : API **headless** `expo-router/ui` (`Tabs`, `TabList`, `TabTrigger`, `TabSlot`), et non le composant `Tabs` classique. La barre est entièrement dessinée par EventX (détails en 4.3).
    - Ordre visuel : Billets · Explorer · Découvrir, puis un cercle Recherche séparé qui ouvre l'écran `/recherche` de la pile racine. Le trigger `scan` existe mais est masqué (`display: "none"`), car seuls les `TabTrigger` déclarent des écrans.
    - Les `TabTrigger` doivent rester **enfants directs** de `TabList` ; le contexte de la bulle (`BulleProvider`) est donc posé **autour** de `<Tabs>`.
  - **iOS** (`(tabs)/_layout.tsx` remplacé par `(tabs)/_layout.ios.tsx`) : barre **native** du système avec `NativeTabs` (`expo-router/native-tabs`), en Liquid Glass sur iOS 26 (fonctionne dans Expo Go) (détails en 4.4).
  - Dans les deux cas, `unstable_settings = { anchor: "index" }` : Explorer s'ouvre au lancement [vérifié ; le commentaire du code indique que `anchor` remplace `initialRouteName` en SDK 58].
- Pas de garde de route : tout est public, l'identification est demandée au moment de payer [doc + vérifié].

### 4.3 Barre d'onglets Android et web : flux interne

```text
LayoutOnglets
└─ BulleProvider                 valeurs partagées x, y, largeur, hauteur, etirement, visible
   └─ Onglets
      └─ Tabs
         ├─ BlurTargetView ref=cibleFlou   ce que le verre floute
         │  └─ TabSlot (flex:1)           écran actif
         ├─ TabList {...glissement}       pilule ; PanResponder : glisser le doigt d'onglet en onglet
         │  ├─ FondVerre                  verre : flou (sauf Android) + teinte + reflet + liseré
         │  ├─ BulleActive                capsule animée sous l'onglet actif, en retrait de 6 px
         │  ├─ TabTrigger asChild → BoutonOnglet (billets, badge = billets à venir)
         │  ├─ TabTrigger asChild → BoutonOnglet (explorer)
         │  ├─ TabTrigger asChild → BoutonOnglet (decouvrir, icône boussole)
         │  └─ TabTrigger scan (masqué)
         └─ BoutonRechercheOnglet         cercle en verre, hors TabList (le routeur l'ignore)
```

- Onglets **avec libellé visible** sous l'icône depuis le 2026-12-08 (refonte P0 ; avant : icône seule), sur le web comme dans les barres natives iOS et Android ; l'actif est violet, grossit et repose sur un halo [vérifié].
- **Flou** (`expo-blur`, `BlurView` + `BlurTargetView`) : actif sur le web seulement. Sur Android, il recopiait tout l'écran à chaque image et provoquait des saccades : la constante `FLOU_ACTIF` (`FondVerre.tsx`) le coupe, et Android garde un verre simulé (teinte plus opaque, reflet, liseré) [vérifié].
- Chaque `BoutonOnglet` se mesure (`onLayout`) et s'enregistre auprès de la bulle ; quand il devient actif, il appelle `deplacerVers(mesure)` [vérifié].
- Le glissement prend la main après 8 px de mouvement horizontal dominant ; au relâchement, `router.navigate(route)` [vérifié].
- Position : `bottom = marge de sécurité + 12`, retrait latéral `max(16, (largeur − 520) / 2 + 16)` pour rester à la largeur d'un téléphone sur le web ; la pilule s'arrête avant le cercle Recherche [vérifié].
- Chaque écran à onglets réserve `HAUTEUR_BARRE_ONGLETS` (64) en bas [vérifié]. Sur iOS, cet espace a été jugé correct visuellement avec la barre native (2026-11-22).

### 4.4 Barre d'onglets iOS : `NativeTabs`

```text
NativeTabs  tintColor/iconColor = COULEURS.texte, unstable_nativeProps={{ colorScheme }}
├─ Trigger "index"    (Explorer)  Icon onglets/maison.png, Label hidden
├─ Trigger "billets"              Icon onglets/billet.png, Label hidden, Badge (masqué à 0, « 9+ »)
├─ Trigger "decouvrir"            Icon onglets/boussole.png, Label hidden
└─ Trigger "chercher" role="search"   cercle loupe séparé, dessiné par iOS
```

- Icônes **gabarit** : PNG blancs sur fond transparent, que le système colore [vérifié].
- **Thème** : la barre native suit le mode du téléphone, pas celui de l'app. `unstable_nativeProps={{ colorScheme: sombre ? "dark" : "light" }}` (propriété `colorScheme` du `TabsHost` de `react-native-screens` 4.30) lui impose le thème de l'app. Le préfixe `unstable_` impose de revérifier ce point à chaque mise à jour d'Expo Router [vérifié, validé sur iPhone le 2026-11-15].
- `FournisseurTheme` appelle aussi `Appearance.setColorScheme(...)` (sauf sur le web) : c'est sans effet sur la barre, mais le clavier et les alertes suivent ainsi le thème de l'app. Le garder ou non est [à décider].
- **Réduction au défilement** (`minimizeBehavior`, vidéo `context/design/bar_scroll.mp4`) : **abandonnée** le 2026-11-15. `react-native-screens` cherche la liste en suivant le premier enfant de chaque vue, et ce premier enfant est `FondAnime`. Le contournement `ScrollViewMarker` (`react-native-screens/experimental`) plante dans Expo Go, car son composant natif est absent. Reprendre ce point demanderait un build de développement [vérifié].

### 4.5 Découvrir : carte des événements (2026-11-23, refaite le 2026-12-05)

Référence : vidéo `context/design/carte.mp4` (application Luma sur Apple Maps : globe, zoom continu jusqu'aux rues, amas « +n de plus »). Décision de l'utilisateur du 2026-12-05 : globe voulu (ambition mondiale à long terme), zones de chaleur abandonnées.

```text
EcranDecouvrir (mode "carte" | "liste", lieu sélectionné, choix de la localisation)
├─ useEvenementsDeLaLocalisation() → { lieu (libellé), donnees (toutes villes), evenements (localisation) }
│  ├─ grouperParLieu(donnees)      → groupes : tous les lieux connus (carte)
│  └─ grouperParLieu(evenements)   → lieux de la ville (cadrage) + sansPosition (pastille)
├─ CarteDecouverte (natif)        MapView plein écran, cadrée par regionEnglobante(lieux de la ville)
│  ├─ état vue (Region)           mis à jour à chaque fin de mouvement (onRegionChangeComplete)
│  ├─ état globe (iOS)            doitAfficherGlobe() → mapType "hybridFlyover" ou "standard"
│  ├─ regrouperSelonZoom(groupes, vue, écran) → Amas[]
│  ├─ MarqueurLieu × amas         affiche(s), titre, date ou « +n de plus » ; key liée à la sélection
│  └─ BoutonCarte "recentrer"     remet nord et carte à plat, puis recadre ; caché pendant un aperçu
├─ ApercuLieu                     au toucher d'un lieu seul : ses événements → /evenements/[id]
├─ ListeDecouverte                mode liste (et seul mode sur le web) : événements de la ville
├─ barre du haut                  pastille « Découvrir · lieu » → FeuilleLocalisation ; bascule carte / liste
└─ pastille « + n sans position exacte » → mode liste
```

- **Toute la carte** : la carte montre tous les lieux connus, pour qu'on les voie depuis le globe ; la ville choisie ne sert plus qu'à cadrer la caméra. La liste et la pastille « sans position » restent celles de la ville [vérifié].
- **Plongée d'arrivée** : `initialCamera` lointaine (altitude 20 000 km sur Apple Maps, zoom 1,5 sur Google Maps), puis, 500 ms après `onMapReady`, `animateToRegion` vers la ville en 2,6 s. Avec « réduire les animations » (`useReducedMotion`), ouverture directe sur la ville (`initialRegion`) [vérifié dans le code ; validé par l'utilisateur sur téléphone le 2026-12-05].
- **Globe et plongée** : coupés en P0 puis **remis le 2026-12-08** à la demande de l'utilisateur (`GLOBE_DECOUVRIR_ACTIF = true`, `constants/fonctionnalites.ts`) ; à `false`, la carte s'ouvre directement sur la ville, en plan. Pendant le chargement, `VoileCarte` (squelette) cache le rectangle blanc de la carte native, ici et dans `CarteLieu` [vérifié : `tsc`, lint ; **non testé sur téléphone**].
- **Globe (iOS seulement)** : `react-native-maps` crée un plan Apple standard **plat** et n'expose pas le relief réaliste (`elevationStyle`), qui donne le globe de nuit de la référence [vérifié dans `ios/AirMaps/AIRMap.mm`]. Le globe passe donc par `mapType="hybridFlyover"` (imagerie satellite de jour) au-delà de 60° de longitude visible, et le plan revient en deçà de 30° (hystérésis : pas de va-et-vient autour d'un seul seuil). Google Maps (Android) n'a pas de globe : la carte y reste plate. Un globe identique sur les deux plateformes demanderait Mapbox, donc un build de développement [à décider].
- **Regroupements selon le zoom** (`regrouperSelonZoom`, `@eventx/shared/utils/carte.ts`) : deux lieux plus proches à l'écran que l'emprise d'un marqueur (72 × 64 pt) forment un `Amas`. Algorithme glouton, dans l'ordre du prochain événement : l'amas reste posé sur un vrai lieu, jamais sur un point moyen. Toucher un amas de plusieurs lieux zoome pour les séparer ; un lieu seul ouvre l'aperçu. Suffisant pour quelques centaines de lieux ; au-delà, regroupement côté serveur [déduction].
- **Gestes** : zoom, inclinaison 3D et rotation à deux doigts. Pas de boussole système (elle tomberait sous le bouton liste / carte) : Recentrer remet le nord en haut et la carte à plat (`animateCamera`), puis recadre la ville [vérifié dans le code ; rotation activée après les tests du 2026-12-05, **non testée**].
- **Pas de point inventé** : un événement sans `coordonnees` valides (`coordonneesLieu`) n'apparaît que dans la liste. `CENTRES_VILLES` ne sert qu'à cadrer la caméra quand la ville n'a aucun événement positionné. Pour un pays entier (« Tout ») ou une ville sans centre connu, `regionVille` montre le globe (`regionMonde`) au lieu de plonger vers Abidjan [vérifié].
- **Pas de géolocalisation** : `expo-location` n'est pas installé ; « autour de toi » = la ville choisie. Ajouter « ma position » demanderait cette dépendance et une permission [vérifié].
- Plusieurs événements au même endroit (4 décimales, ≈ 11 m) forment un même lieu, quel que soit le zoom [vérifié].
- **Dates** : `formaterDateCarte` lit l'heure en UTC, l'heure d'Abidjan. Pour des événements dans d'autres fuseaux, l'heure locale du lieu devra venir du serveur [déduction].
- **Web** : `CarteDecouverte.web.tsx` (`CARTE_DISPONIBLE = false`) évite d'importer `react-native-maps` ; Découvrir y reste en liste [vérifié].
- **Thème** : `userInterfaceStyle` pour Apple Maps ; `customMapStyle` sombre (`styleCarteSombre.ts`) pour Google Maps sur Android [vérifié dans le code ; rendu non vu sur appareil].

## 5. Session et authentification

```text
écran (auth) → EtapeNumero / EtapeCode / EtapeProfil → useOperationAuth → services/auth.ts
            → services/client.ts (posterJson / requeteAuthentifiee, délai 15 s, AbortController)
            → API Django
jetons → services/session.ts (expo-secure-store ; mémoire seule sur le web)
état   → FournisseurSession → useSession() : "verification" | "invite" | "connecte"
```

- Sur 401, `requeteAuthentifiee` tente **un** renouvellement (`auth/jeton/rafraichir/`), sinon efface la session [doc, cohérent avec le code].
- Sur le web, un rechargement de page déconnecte (voulu) [doc].
- Contrat d'API : tableau complet dans `apps/mobile/AGENTS.md` §4 et `README_FRONTEND.md` [vérifié : routes présentes dans `accounts/urls.py`].

## 6. Données simulées

`constants/fonctionnalites.ts` → `DONNEES_DEMONSTRATION_ACTIVES = true` [vérifié]. Les services suivants lisent `donnees/` :

| Service | Données | API réelle |
|---|---|---|
| `evenements.ts`, `recherche.ts` | `demonstration.ts` (5 événements) | Aucune |
| `billetterie.ts` (offre, devis, blocage, paiement, commande) | `demonstration.ts` | Aucune |
| `mesBillets.ts` | `billetsDemonstration.ts` + achats simulés | Aucune |
| `controle.ts` | `controleDemonstration.ts` (invitation `demo`) | Aucune |

Préférences locales (`services/preferences.ts`, `premierLancement.ts`) : localisation (clé `eventx.localisation`, JSON `{ pays, ville }` ; l'ancienne clé `eventx.ville` est relue une fois pour reprendre la ville choisie avant le 2026-12-07), favoris, thème, bienvenue vue, enregistrés sur l'appareil. Le jour choisi n'est **pas** enregistré : chaque lancement repart d'aujourd'hui [vérifié].

### 6.1 Localisation et date (2026-12-07)

- **Localisation** (`@eventx/shared/utils/localisation.ts`) : un pays (`CodePays`, ISO 3166-1, 250 pays) et une ville, ou `null` pour « Tout » le pays. Les villes ne sont proposées que là où EventX les distingue : `VILLES_PAR_PAYS` ne contient que la Côte d'Ivoire (6 villes). Le panneau admin fournira les autres quand il y aura assez de données ; **aucune liste de villes inventée** (décision de l'utilisateur). Un événement est dans la localisation si `lieu.pays` correspond et, sauf « Tout », `lieu.ville` aussi. `Lieu.pays` est un nouveau champ (les 5 lieux de démonstration valent `"CI"`) : à ajouter au contrat du backend [à décider].
- **Date** (`@eventx/shared/utils/calendrier.ts`) : jours au format `AAAA-MM-JJ` lus en UTC (heure d'Abidjan). L'accueil montre les événements **à partir** du jour choisi ; s'il n'y en a aucun, `evenementsAPartirDe` renvoie les 6 plus proches de cette date et l'accueil l'annonce (« Voici les événements les plus proches de cette date ») [vérifié par des tests Node des fonctions].
- **Roue de choix** (`components/ui/RoueChoix.tsx`) : règle d'interface du 2026-12-07, une roue pour tout choix unique de **plus de 3 options** (pays, ville, « Quand » et « Prix maximum » des filtres). Les choix multiples (catégories, communes) restent en pastilles ; le thème, le moyen de paiement et la porte du contrôle restent tels quels. La position de défilement vit dans une valeur partagée Reanimated : aucun rendu React pendant que la roue tourne ; on ne repasse sur le fil JS (vibration, `onChange`) qu'à chaque cran [vérifié dans le code].

## 7. Thème

`FournisseurTheme` (préférence) → `useNomTheme()` (préférence ou système) → `useCouleurs()` / `creerStyles()` [vérifié]. Détails dans [ui_rules.md](ui_rules.md). Écrans toujours sombres : ouverture, bienvenue et auth (`ThemeSombreForce`), mode contrôle, affiches [vérifié].

## 8. Spécificités par plateforme

- Fichiers `.web.tsx` : `CarteLieu.web.tsx` (OpenStreetMap intégré) remplace `CarteLieu.tsx` (`react-native-maps`) sur le web [vérifié].
- Fichier `.ios.tsx` : `(tabs)/_layout.ios.tsx` (barre native) remplace `(tabs)/_layout.tsx` sur iOS [vérifié].
- Flou de la barre : seulement sur le web (`FLOU_ACTIF` dans `FondVerre.tsx`) [vérifié].
- Export web statique (`web.output: "static"`) et document HTML personnalisé (`app/+html.tsx` : `lang="fr"`, traduction automatique coupée) [vérifié].
- Pendant l'hydratation web, le thème est forcé à « clair » pour correspondre au HTML pré-généré [vérifié : `useNomTheme`].

## 9. Backend Django

```text
api/
  config/        settings.py (env), urls.py (admin caché + /api/v1/)
  accounts/
    models.py            Utilisateur (AUTH_USER_MODEL), CodeVerification
    codes_telephone.py   règles des codes (haché, 5 min, 5 essais, limites par numéro)
    views.py             anciennes routes inscription / OTP SMS
    views_auth_suite.py  connexion email, code email, réinitialisation
    views_telephone.py   demander / vérifier le code, profil
    utils.py             envoi Infobip (WhatsApp, SMS) et email
    tests.py (8 tests), test_telephone.py (21 tests)
    migrations/0001, 0002
```

- JWT SimpleJWT : accès 15 min, refresh 7 j, rotation, liste noire [vérifié].
- Limites DRF par IP, dont `code_telephone_demande 10/hour` et `code_telephone_verification 20/hour` [vérifié].
- CORS par liste (`CORS_ALLOWED_ORIGINS`), `TIME_ZONE = 'UTC'`, `LANGUAGE_CODE = 'fr-fr'` [vérifié].
- Base : PostgreSQL par défaut, moteur réglable par `DB_ENGINE` [vérifié].
- **Aucun** modèle d'événement, de stock, de commande ou de paiement [vérifié].

## 10. Architecture cible du Web (non construite)

Proposée par `docs/audit-web-v1.pdf` §6 [doc] :
- `apps/web/` : projet Next.js de l'espace de travail pnpm (importe `@eventx/shared`), TypeScript strict, alias `@/*`, `.gitignore` avec `!.env.example`, son propre `AGENTS.md` ;
- `api/billetterie/` : nouvelle app (modèles, API, admin, tests), `accounts/` inchangé, migrations additives ;
- `docs/api-billetterie.md` : contrat à faire valider par l'équipe backend ;
- session Web : option S1 recommandée (relais Next avec cookies `httpOnly` et `NUM_PROXIES`) [à décider, D5].

## 11. Décisions architecturales prises

| Décision | Source |
|---|---|
| Auth par numéro + code WhatsApp, création de compte implicite | Produit, 2026-10-23 [doc] |
| Écrans d'auth dans la pile racine (pas de pile imbriquée) | [vérifié] |
| Barre d'onglets headless en verre + bulle animée maison (web seulement depuis le 2026-12-08) | [vérifié] |
| Barre native `NativeTabs` (Material 3) sur Android, recherche en 4e onglet ; `espaceBarreOnglets()` renvoie 0 sur Android | Utilisateur, 2026-12-08 [vérifié par compilation, non testé sur téléphone] |
| Boutons retour en Liquid Glass sur iOS 26 (`expo-glass-effect`), repli si « Réduire la transparence » | Utilisateur, 2026-12-08 [non testé sur iPhone] |
| Compte de test : vrai compte dans la base locale du backend, jamais de code de contournement ni de fausse session | Utilisateur, 2026-12-08 [vérifié] |
| Création d'événement : tout compte ; public « en attente » jusqu'à la vérification d'un admin, privé en ligne par lien ; gratuit seulement en V1 ; bouton flottant sur l'Accueil (pas dans l'en-tête) ; simulée en mémoire tant que le backend n'existe pas | Utilisateur, 2026-12-08 [vérifié dans le navigateur, non testé sur téléphone] |
| Barre native `NativeTabs` sur iOS, thème imposé par `colorScheme` | Utilisateur, 2026-11-15 [vérifié] |
| Pas de flou sur Android (saccades) | Utilisateur, 2026-11-15 [vérifié] |
| Libellés d'onglets retirés sur toutes les plateformes | Utilisateur, 2026-11-15 [vérifié] |
| Réduction de la barre iOS au défilement abandonnée | Utilisateur, 2026-11-15 |
| Recherche sortie des onglets vers la pile racine | [doc + vérifié] |
| Pas de plan de salle en V1 | [doc] |
| QR statique dessiné localement, jeton signé par le serveur | [doc] |
| Aucun verdict de contrôle hors ligne | [doc] |
| Web = Next.js séparé dans `apps/web/` | Utilisateur, 2026-10-27 [doc] |
| Monorepo pnpm : `apps/mobile`, `apps/web`, `packages/shared` ; code pur partagé au lieu d'être copié | Utilisateur, 2026-12-08 [vérifié] |
| Carte de Découvrir : globe (ambition mondiale), zones de chaleur abandonnées, marqueurs aux mesures de la référence Luma | Utilisateur, 2026-12-05 |
| Carte : on reste sur `react-native-maps` dans Expo Go (globe sur iOS seulement) ; Mapbox seulement avec un build de développement | Utilisateur, 2026-11-23 et 2026-12-05 [à revoir si le globe Android devient nécessaire] |

## 12. Inconnues

- Où placer le mode contrôle (cette app ou une app organisateur) [à décider].
- Identifiant de package Android (`android.package` absent de `app.json`) [vérifié].
- Hébergement, domaine et production du backend [inconnu].
