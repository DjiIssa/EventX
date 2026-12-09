# Registre des composants d'interface

> Inventaire vérifié le **2026-11-15** dans `apps/mobile/src/components/` (84 fichiers), sections 2 et 3 mises à jour le **2026-11-22** après la refonte de l'ouverture et des barres d'onglets (non commitée) ; accueil allégé et composants archivés le même jour (section 9) ; accueil façon Luma (section 5) et assets archivés le **2026-11-23** ; carte de Découvrir refaite (section 5 bis) le **2026-12-05** ; localisation, date et roue de choix (sections 1, 5 et 6) le **2026-12-07**. Légende : voir [project_overview.md](project_overview.md).
> Pour chaque composant : rôle, props, variantes, états, animation, thème. Les valeurs sont dans [ui_tocken.md](ui_tocken.md).
> Web : aucun composant (`apps/web/` vide).

Abréviations : **RM** = respecte « réduire les animations » (`useReducedMotion`) ; **TS** = toujours sombre ; **Th** = suit le thème.

## 1. Briques génériques (`components/ui/`)

| Composant | Rôle | Props | Variantes et états | Notes |
|---|---|---|---|---|
| `BoutonPrincipal` | Action principale (pilule dégradée `DEGRADE_ACCENT`, hauteur 52) | `libelle`, `onPress`, `desactive?` | Repos · pressé (opacité 0,85) · désactivé (0,45) | Th ; `accessibilityRole="button"` |
| `BoutonSecondaire` | Action secondaire, contour violet | `libelle`, `onPress`, `desactive?` | idem | Th |
| `BoutonVerre` | Pilule translucide sur vidéo ou photo sombre, même taille que le principal | `libelle`, `onPress`, `accessibilityHint?` | Repos · pressé | TS (couleurs fixes) |
| `BoutonRetour` | Bouton « ← » : rond en Liquid Glass sur iOS 26 (2026-12-08), carré ailleurs | `onPress?` (défaut : écran précédent ou accueil), `surImage?` | Normal · sur image (fond translucide) · verre (iOS 26, sauf « Réduire la transparence ») | Th |
| `ChampTexte` | Champ avec étiquette en majuscules, aide, contenus gauche et droite | `TextInputProps` + `ref?`, `etiquette?`, `aide?`, `gauche?`, `droite?` | Repos · focus (contour `bordureChampActif`) | Th |
| `FeuilleBas` | Feuille montante : poignée, titre, croix, contenu défilant, pied fixe | `visible`, `titre`, `onFermer`, `children`, `pied?`, `animerHauteur?` (2026-12-07 : la hauteur suit le contenu, `LinearTransition` 260 ms, feuille rognée ; feuille d'achat seulement) | Fermeture : croix, voile, retour Android, glissé depuis la poignée | `SlideInDown` 320 ms ; `Gesture.Pan` |
| `EtatChargement` | Squelettes à la forme de la page | aucune | | Th |
| `EtatVide` (2026-12-08, refonte P2) | État vide commun : emblème (rond + bande du « X »), titre Archivo, message, bouton de sortie, lien secondaire | `icone`, `titre`, `message`, `action?`, `actionSecondaire?`, `cadre?` (pointillés), `style?` | Avec ou sans cadre | Th ; utilisé par Notifications, `EtatsBillets`, `ListeResultats`, Accueil, `ListeDecouverte` ; l'emblème attend de vraies illustrations |
| `TitreSection` (2026-12-08, refonte P2) | Titre de section Archivo 22 précédé de la bande oblique du logo (5 × 18, violet, `skewX -24°`) | `children` (texte), `style?` | | Th ; `accessibilityRole="header"` ; Accueil, Profil, `SectionCompte`, `SectionVosEvenements`, `SectionSelection`, « À propos » |
| `EtatErreur` | Erreur réseau ou serveur avec reprise | `message`, `onReessayer` | Logo + message + bouton « Réessayer » | Th |
| `Squelette` | Bloc de chargement avec reflet | `style?` | | Boucle 1 300 ms |
| `SqueletteEvenement` (2026-12-08) | Chargement de la page événement à sa forme : affiche pleine largeur, surtitre, titre sur deux lignes, lignes « quand » / « où », carte, « À propos » | `hauteurAffiche` | Retour posé par-dessus dans `evenements/[id]` | Remplace `EtatChargement` sur cette page |
| `SqueletteLigneEvenement` (2026-12-08) | Chargement d'une `LigneEvenement` : vignette de 84, surtitre, titre, détail | aucune | | Accueil et liste de Découvrir |
| `VoileCarte` (2026-12-08) | `Squelette` plein cadre, sans arrondi, posé sur une carte native tant qu'elle charge (cache son rectangle blanc) ; s'efface en fondu (`FadeOut` 300 ms après 250 ms) | `pret` (vrai après `onMapReady`) | Dernier enfant d'un conteneur positionné ; `pointerEvents="none"` | Utilisé par `CarteLieu` et `CarteDecouverte` (remplace `loadingEnabled`) |
| `EcranBientot` | Section pas encore construite | `titre`, `message` | | Utilisé par `/scan`, `/conditions` |
| `EcranIntrouvable` | « Cette page a quitté la salle » | aucune | | Deux sorties, jamais « 404 » |
| `FondAnime` | Halos violets qui dérivent en haut de Billets et de Profil (retiré de l'accueil le 2026-12-07 : fond uni) | `hauteur?` (560), `intensite?` (`normale` / `legere`) | Coupé par `FOND_ANIME_ACTIF` ; s'arrête hors écran | RM ; décoratif, ignoré par les lecteurs d'écran |
| `Icone` | Pictogramme SVG teinté | `nom: NomIcone`, `couleur`, `taille?` (22) | | 35 noms (dont `recentrer`, `liste`, `carte` pour Découvrir, 2026-11-23) : `maison`, `loupe`, `scan`, `billet`, `profil`, `coeur`, `coeurPlein`, `cloche`, `filtres`, `croix`, `coche`, `chevron`, `chevronDroite`, `repere`, `calendrier`, `horloge`, `partage`, `accessibilite`, `interdit`, `identite`, `epingle`, `flecheDroite`, `flecheGauche`, `boussole` (onglet Découvrir, 2026-11-23), `soleil`, `lune`, `telephone`, `musique`, `festival`, `sport`, `humour`, `theatre` |
| `LogoEventX` | Monogramme « EX » selon le thème | `hauteur` | `logo-eventx.svg` / `logo-eventx-clair.svg` | Th |
| `LogoReflet` | Logo traversé d'un reflet toutes les 3 s, lueur brève | `hauteur` | | RM ; bienvenue, `GabaritAuth` |
| `BarreEtat` | Barre d'état lisible sur le thème | aucune | | Th |
| `Drapeau` (2026-12-07) | Drapeau rond d'un pays (SVG circle-flags, MIT, `assets/images/drapeaux/`, liste `donnees/drapeaux.ts`) | `pays: CodePays`, `taille?` (24) | | `expo-image` ; décoratif (`accessible={false}`) : le nom du pays est toujours écrit à côté |
| `ChiffresRoulants` (2026-12-07) | Nombre dont seuls les caractères qui changent roulent (hausse : sort par le haut, entre par le bas ; baisse : l'inverse), référence `context/design/ParcourAchat.mp4` | `valeur`, `texte`, `style`, `libelle` | Clé = position depuis la droite + caractère ; `LayoutAnimationConfig` saute l'animation à l'apparition | `FadeInDown`/`FadeInUp` + `FadeOutUp`/`FadeOutDown`, 180 ms ; coupé par « réduire les animations » (Reanimated) |
| `RoueChoix` (2026-12-07, écrite par l'utilisateur, terminée par Claude) | Roue de choix unique, effet « engrenage » (`context/design/GlissementSelecteur.mp4`) : 5 rangées de 36 px, bandeau central (`fondChamp`, `bordureCarte`), texte Plus Jakarta demi-gras 15 (Space Mono jusqu'au 2026-12-08) ; chaque rangée s'incline (`rotateX` ±50°, `perspective` 400), rétrécit (0,85) et pâlit (0,3) selon sa distance au centre | `options: OptionRoue[]` (`valeur`, `libelle`), `valeur`, `onChange`, `accessibilityLabel` | Crantage `snapToInterval` ; vibration de sélection et `onChange` **à chaque cran** (`useAnimatedReaction`, `scheduleOnRN`) ; part de `valeur` au montage (`contentOffset`) mais ne suit pas un changement venu d'ailleurs (le parent referme la roue) | Calcul sur le fil d'interface : aucun rendu React pendant le défilement. `accessibilityRole="adjustable"` (actions `increment` / `decrement`). Règle : choix uniques de **plus de 3 options** seulement |
| `ChoixEnRoue` (2026-12-07) | Ligne « titre · choix actuel › » qui déplie une `RoueChoix` dessous (chevron tourné d'un quart) | `titre`, `options`, `valeur`, `onChange`, `ouvert`, `onBasculer` | Le parent n'ouvre qu'une roue à la fois | Utilisé par `FeuilleFiltres` |

## 2. Navigation (`components/navigation/`)

Ces composants servent la barre **Android et web** (`(tabs)/_layout.tsx`). Sur iOS, la barre est celle du système (`(tabs)/_layout.ios.tsx`, `NativeTabs`) et aucun de ces composants n'est affiché ; voir [architecture.md](architecture.md) §4.4.

### `BoutonOnglet` (dans `BoutonsOnglets.tsx`)
- **Rôle** : un onglet **icône seule**, rendu à la place d'un `TabTrigger` grâce à `asChild`. Le libellé n'est plus affiché (décision du 2026-11-15, toutes plateformes) mais reste lu par les lecteurs d'écran.
- **Props** : celles injectées par le `TabTrigger` (`isFocused`, `onPress`, `onPressIn`, `onPressOut`, `ref`…) + `route` (même valeur que le `href`), `icone`, `libelle` (accessibilité), `badge?`.
- **États** : inactif (`texteSecondaire`, icône 24) · actif (`violetClair`, icône agrandie de 12 % **sur place**, après un petit saut à 1,35 ; halo `lueurViolette` de 26 px) · pressé (échelle 0,9 en ressort) · badge (pastille `violetVif` bordée de `fondBarre`, `9+` au-delà de 9).
- **Interactions** : vibration de sélection à l'appui sur un onglet inactif ; mesure `onLayout` transmise à la bulle.
- **Accessibilité** : `role="tab"`, `selected`, libellé enrichi du nombre de billets.
- **RM** : oui (état final sans animation).

### `useStylesBarre`
Style de la pilule flottante : absolue, hauteur 64, rayon 32, ombre `0 10 30 ombreBarre`, `paddingHorizontal` 6. Le fond et le liseré viennent de `FondVerre`.

### `FondVerre` (nouveau, 2026-11-15)
- **Rôle** : fond en verre dépoli de la pilule et du cercle Recherche.
- **Props** : `cible` (ref du `BlurTargetView` qui entoure les écrans), `rayon`.
- **Couches** : `BlurView` (`expo-blur`, intensité 40, teinte selon le thème) **seulement si `FLOU_ACTIF`**, puis teinte `fondBarre` (opacité 0,55 avec flou, 0,88 sans), reflet blanc dégradé en haut, liseré `bordureBoutonContour`.
- **Plateformes** : `FLOU_ACTIF = Platform.OS !== "android"`. Sur Android, le flou provoquait des saccades : le verre y est simulé. En pratique, le flou réel ne sert que sur le web, puisque iOS a sa propre barre.
- **Thème** : Th ; `pointerEvents: "none"`.

### `BoutonRechercheOnglet` (nouveau, 2026-11-15)
- **Rôle** : cercle Recherche de 64 px, à 12 px à droite de la pilule (`ECART_BOUTON_RECHERCHE`). Ce n'est **pas** un onglet : placé hors de la `TabList`, il ouvre `/recherche?saisie=1` (pile racine, champ déjà actif).
- **Props** : `cible` (pour `FondVerre`), `style` (position fournie par la barre).
- **États** : repos · pressé (échelle 0,9 en ressort, vibration).
- **Accessibilité** : `role="button"`, « Rechercher un événement ».
- **RM** : oui (pas d'enfoncement).

### `BulleProvider`, `BulleActive`, `useBulleOnglets`, `useGlisserOnglets` (dans `BulleOnglets.tsx`)
- `BulleProvider` : contexte placé **autour** de `<Tabs>`, porte 6 valeurs partagées (`x`, `y`, `largeur`, `hauteur`, `etirement`, `visible`) et les mesures des onglets par route.
- `deplacerVers(mesure)` : premier placement sans animation ; ensuite ressort sur `x` et `largeur` + effet « goutte » (`etirement` monte puis revient).
- `BulleActive` : la capsule (`bulleOnglet`, bordure `bordureCarte`, rayon 999), en retrait de 6 px en haut et en bas (`RETRAIT_CAPSULE`, égal au `paddingHorizontal` de la pilule), posée **avant** les onglets pour rester dessous, `pointerEvents="none"`.
- `useGlisserOnglets(decalageGauche)` : `PanResponder` sur la `TabList` ; prend la main après 8 px horizontaux, la bulle suit le doigt, vibration à chaque onglet franchi, navigation au relâchement.

## 3. Écran d'ouverture (`components/ouverture/`)

### `IntroEventX` (2026-11-15, remplace `EcranOuverture` et `geometrieLogo.ts`, archivés : section 9)
- **Rôle** : introduction animée posée au-dessus de la navigation dans `app/_layout.tsx`. Elle reprend la splash native à l'identique (fond `#08060C`, `logo-eventx.svg` large de 120 px, exporté en `LARGEUR_LOGO`), pour qu'on ne voie aucun saut.
- **Props** : `onTerminee()` (le parent démonte), `pret?` (retient le départ tant que la décision « premier lancement » n'est pas prise).
- **Chronologie** : `SplashScreen.hide()` au premier `onLayout`, puis, dès que la scène est affichée et `pret` vrai, une seule fois (`useRef`) :
  - le logo grossit à 1,12 (280 ms), revient à 0,92 (140 ms) puis plonge à ×10 (380 ms) ;
  - le halo (`halo-doux.png` teinté violet `violetVif` et fuchsia `#D946EF`) apparaît en 420 ms ;
  - le voile disparaît à partir de 420 ms (380 ms), et le logo à partir de 520 ms (280 ms) ;
  - à la fin du voile, `onTerminee`.
- **Variante sobre (RM)** : fondu de 250 ms du logo et du voile (`ReduceMotion.Never`, car le composant gère lui-même sa variante).
- **Garde-fous** : départ forcé après 4 s si `pret` tarde (`ATTENTE_MAX`) ; retrait forcé après 6 s (`FIN_FORCEE_MS`). Minuteries et animations annulées au démontage.
- **Accessibilité** : un seul élément accessible « EventX ».
- **Thème** : TS (`COULEURS` statique).
- **Limites connues** : 206 lignes (fins de ligne converties en LF le 2026-11-23) ; splash native non vérifiée sur appareil (invisible dans Expo Go) ; testé dans Expo Go sur iPhone et Android.

## 4. Authentification (`components/auth/`) : toujours sombre

| Composant | Rôle | Props principales |
|---|---|---|
| `GabaritAuth` | Gabarit : photo de nuit en haut, logo, titre, formulaire en bas ; entrée en fondu montant (RM) | `titre`, `sousTitre?`, `children`, `sansRetour?`, `onRetour?` |
| `FondCinematique` | Fond vidéo (bienvenue) ou image fixe (étapes) | `mode: "video" \| "image"`, `partVisible?` (0,55) |
| `EtapeNumero` | Étape 1 : numéro, envoi WhatsApp, repli SMS | `numeroInitial?`, `onCodeEnvoye`, `onOuvrirConditions?` |
| `EtapeCode` | Étape 2 : code, vérification au 6e chiffre, renvoi, essais restants | `envoi`, `onModifierNumero`, `onVerifie` |
| `EtapeProfil` | Étape 3 : nom et email | `onTermine`, `libelleBouton?` |
| `ChampTelephone` | Drapeau CI + `+225` + numéro | `telephone`, `onChangeNumero`, `aide?`, `verrouille?`, `autoFocus?` |
| `CasesCode` | Une case par chiffre, `TextInput` transparent dessus (collage, auto-remplissage) | `valeur`, `longueur`, `actif`, `onChange`, `jetonFocus?` |
| `SaisieCode`, `StatutRenvoiCode` | Libellé + cases + « Renvoyer le code dans 00:24 » | voir code |
| `BoutonSocial` | Bouton « touche 3D » Apple / Google | Masqué (`CONNEXION_SOCIALE_ACTIVE = false`) |

## 5. Événements (`components/evenements/`)

| Composant | Rôle | Variantes, interactions |
|---|---|---|
| `EnTeteAccueil` | Ligne 1 : drapeau (30) et lieu (ville ou pays, ExtraBold 24, ouvre `FeuilleLocalisation`), notifications, avatar (depuis le 2026-12-07 : initiale du nom si connecté, sinon pictogramme `profil`, contour neutre ; plus de hachures). Ligne 2 (2026-12-07) : à droite, pastille « + Créer » (2026-12-08 ; connecté → `/creer-evenement`, invité → `/connexion?retour=/creer-evenement` ; un troisième rond sur la ligne 1 tronquait « Côte d'Ivoire ») ; à gauche, pastille de date (icône calendrier grise, police de l'interface en demi-gras 13 depuis le 2026-12-07, avant Space Mono 12 : « Aujourd'hui », « Dès demain », « Dès sam. 19 déc. »), ouvre `FeuilleDate`. Plus de champ de recherche depuis le 2026-11-22 | L'étiquette « AUTOUR DE TOI » a été retirée le 2026-12-07 |
| `FeuilleLocalisation` (2026-12-07) | Choix de la localisation (`context/design/selecteurPays.jpeg`, adapté) : ligne pays (drapeau 28, ExtraBold 22), ligne ville (petit trait, ville ou « Tout ») ; toucher une ligne déplie sa `RoueChoix` (pays avec villes d'abord, puis tous les autres). Un pays sans ville n'a que « Tout » (ligne non dépliable) | Sur `FeuilleBas` ; brouillon jusqu'à « Afficher » ; « Réinitialiser » revient à Abidjan et referme les roues ; changer de pays repasse la ville à « Tout » |
| `FeuilleDate` (2026-12-07) | Calendrier (`context/design/date.jpeg`, adapté) : mois précédent / suivant (12 mois au plus), lundi en premier, jours passés grisés, aujourd'hui entouré, jour choisi sur `DEGRADE_ACCENT` ; raccourcis « Ce week-end », « Le week-end prochain » | Sur `FeuilleBas` ; brouillon jusqu'à « Afficher » ; « Aujourd'hui » ; vibration à chaque choix. Le jour n'est pas mémorisé entre deux lancements |
| `PileALaUne` | Pile de cartes à balayer, 3 au plus (`MAX_PILE`, `useEvenementsAccueil`) ; ses événements ne reviennent pas dans les listes du dessous (2026-12-07). Points de position retirés le 2026-12-07, archivés : `PointsALaUne` | `Gesture.Pan` ; réglable au lecteur d'écran ; RM |
| `CarteALaUne` | Affiche seule en haut, puis trois lignes : date (`formaterDateCarte`), titre, lieu ; favori en coin (2026-12-07 ; l'ancienne version, infos posées sur l'affiche, est archivée) | `parallaxe?` ; exporte `HAUTEUR_CARTE_A_LA_UNE` (330) et `RAYON_CARTE_A_LA_UNE` |
| `CarteEvenementLigne` | Carte compacte des listes (« Ce week-end », Recherche, favoris du Profil) | |
| `LigneEvenement` (2026-11-23) | Sans affiche, la vignette est typographique (`AfficheEvenement vignette` : tête d'affiche en capitales, 2026-12-08 ; le pictogramme de catégorie du 2026-12-07 est archivé). Seule ligne d'événement de l'Accueil depuis le 2026-12-07 (« Ce week-end » aussi ; exporte `signalRarete` : « Complet » ou « Bientôt complet »). Ligne au style de la référence Luma : vignette carrée de 84 px (étiquette facultative à cheval sur son bord bas, ex. « 2 billets »), surtitre (organisateur, sinon premier genre), pastille de signal à droite, titre, heure (ou `quand`) et lieu sur une ligne qui passe à la ligne si besoin, trait de séparation sous le texte, sans carte | Props `evenement`, `onPress`, `etiquette?`, `signal?` (`{ texte, couleur }`), `quand?` ; `useEffetPression(0.6)` ; Th |
| `SectionSelection` (2026-11-23) | « Sélectionné pour vous » : plus de sous-titre de ville depuis le 2026-12-07 (il répétait l'en-tête ; gardé dans le libellé d'accessibilité), groupes par jour (« 24 novembre / mardi », `grouperParJour`, `formaterEnTeteJour`), signal Complet / Bientôt complet seulement ; titre + chevron vers `/recherche` | Props `evenements`, `ville`, `decalage` (cascade 70 ms) |
| `AfficheEvenement` | Vraie affiche ou affiche générée (dégradé + hachures ; en `vignette`, sans hachures, tête d'affiche en capitales ExtraBold 14 en bas à gauche, 2026-12-08) | `compacte?`, `vignette?`, `sansTexte?`, `margeBasTexte?`, `margeDroiteTexte?` |
| `PastilleDate` | « 28 / SEPT » | `surImage?`, `accent?`, `petite?` |
| `BoutonFavori` | Cœur rond sur affiche | Animation 110 ms |
| `EnTeteEvenement` | Affiche plein haut en parallaxe, titre dans un fondu ; catégorie et genres en une ligne (`surtitre`) depuis le 2026-12-07 | RM |
| `BarreHautEvenement` | Barre fixe transparente puis opaque après l'affiche | hauteur 56 |
| `BlocsInfosEvenement`, `ApercuLieu`, `CarteLieu` (+ `.web`) | Quand, où, quoi ; carte réelle ou aucune. « Infos pratiques » retirées le 2026-12-07 (archivées : `fonc_obsolete/InfosPratiques.tsx`) | |
| `BarreAchatEvenement` | Prix + appel à l'action, fond opaque ; billets déjà détenus : « Acheter plus » + « Voir mes billets » | `indisponible?`, `onVoirBillets?` |

### 5 bis. Découvrir (`components/decouvrir/`, 2026-11-23, refait le 2026-12-05)

| Composant | Rôle | Notes |
|---|---|---|
| `CarteDecouverte` (+ `.web`) | Carte plein écran (`react-native-maps`) de tous les lieux connus : plongée d'arrivée depuis le monde et globe sur iOS (`hybridFlyover` au dézoom) (coupés en P0, **remis le 2026-12-08** : `GLOBE_DECOUVRIR_ACTIF = true`), `VoileCarte` au chargement, regroupements selon le zoom (`regrouperSelonZoom`), cadrage sur la ville et recadrage quand elle change, bouton Recentrer | Props `groupes` (toutes villes), `cadrage` (lieux de la ville), `ville`, `selection`, `onSelection`, `basCommandes`. Zoom, inclinaison et rotation à deux doigts ; Recentrer remet nord et carte à plat. Toucher un amas zoome ; toucher un lieu seul ouvre l'aperçu ; un appui sur la carte le ferme. Sans plongée si « réduire les animations ». Web : rend `null`, `CARTE_DISPONIBLE = false` |
| `MarqueurLieu` | Mesures de la référence Luma (`context/design/carte.mp4`) : affiche de **42 pt**, bordure blanche de 2, rayon 9 (contour violet si sélectionnée). Pile de 3 affiches au plus : devant à droite, une derrière à gauche (−5°), une au-dessus (+3°). Texte de 11 pt sous la pile : titre sur 2 lignes au plus, puis date (`formaterDateCarte` : « Aujourd'hui, 21h », « sam. 19 déc., 14h30 ») ou « +n de plus » | Accepte un `GroupeLieu` ou un `Amas`. Boîte de taille fixe (130 × 99), centre de l'affiche de devant sur le lieu (`anchor` Android, `centerOffset` iOS) ; `zIndex` = nombre d'événements (sélection devant tout). `Image` de React Native ; sans affiche : couleur d'ambiance + initiale. Android : `tracksViewChanges` le temps du chargement. Ancienne version (60 px, éventail, pastille de nombre) : `fonc_obsolete/MarqueurLieuEventail.tsx` |
| `ApercuLieu` | Panneau en bas (au-dessus de la barre d'onglets) : nom du lieu, quartier, nombre d'événements, croix ; liste de `LigneEvenement` (défile au-delà de 250 px) | `FadeInDown` / `FadeOutDown` (Reanimated, suivent « réduire les animations ») ; Th |
| `ListeDecouverte` | Mode liste : tous les événements de la ville, avec ceux sans position | États chargement, erreur, vide ; `note?` (web : « La carte… disponible dans l'application ») |
| `BoutonCarte` | Bouton rond de 48 px posé sur la carte (fond `fondBarre`, liseré, ombre), icône seule avec libellé d'accessibilité | Pas de flou (saccades Android) ; vibration de sélection |
| `styleCarteSombre.ts` | Style Google Maps sombre aux teintes d'EventX, commerces et transports masqués | Android seulement |

### 5 ter. Création d'événement (`components/creation/`, 2026-12-08)

Référence : `context/design/CreaEvent.mp4` (Luma), adaptée. Route : `app/creer-evenement.tsx` (`presentation: "modal"`, `?id=` pour modifier). Données : `services/creationEvenements.ts` (**simulé**, en mémoire), `hooks/useMesEvenements.ts`, règles pures dans `@eventx/shared/utils/creation`.

| Composant | Rôle | Variantes, interactions |
|---|---|---|
| `BoutonCreerEvenement` (**archivé le 2026-12-08** : `fonc_obsolete/`, remplacé par « + Créer » dans `EnTeteAccueil`) | Bouton flottant en bas à droite de l'Accueil, au-dessus de la barre d'onglets : pastille `DEGRADE_ACCENT` « + Créer un événement », repliée en rond de 56 au défilement vers le bas, dépliée en remontant ou en haut (`replie` piloté par `useAnimatedScrollHandler` de l'Accueil) | Largeur du texte mesurée une fois (police agrandie) ; invité → `/connexion?retour=/creer-evenement` |
| `FormulaireEvenement` | Le formulaire d'un seul tenant : couverture, nom, dates, lieu (+ carte si position connue), description, « Billetterie » (Prix : Gratuit, information sans chevron), « Options » (catégorie, visibilité, capacité) | `champsEnErreur` : contour rouge après un premier ✓ |
| `AfficheCreation` | Affiche générée (titre sur 3 lignes) ou photo de la galerie (`expo-image-picker`, carré) ; boutons photo et retirer | La photo reste une URI locale (simulation) |
| `BlocDates` + `SelecteurMoment` (`.android`, `.web`) | Début et fin (jour + heure) reliés par un pointillé. iOS : `DateTimePicker` compact d'`@expo/ui` ; Android : pastille qui ouvre la fenêtre Material ; web : champs `date` / `time` du navigateur (`@expo/ui` ne rend rien sur le web). Heures « murales » d'Abidjan (`momentLocal.ts`) | Changer le début déplace la fin (même durée) |
| `LigneOption` | Ligne pictogramme · libellé · valeur · chevron ; sans `onPress` = information | `sousTexte?`, `enErreur?`, `enAttente?` |
| `FeuilleLieu` | Lieux connus d'EventX (recherche sans accents) ou « Autre lieu » saisi (nom, quartier, ville ; sans position → pas de carte) | Sur `FeuilleBas` |
| `FeuilleVisibilite`, `FeuilleCapacite`, `FeuilleCategorie` | Public / Privé expliqués (règle de modération) ; limite de places (interrupteur + nombre, 1 à 100 000) ; catégorie en `RoueChoix` | « Confirmer » ; repartent de la valeur du formulaire à chaque ouverture |
| `SuccesCreation` | Coche verte qui rebondit dans une gerbe de 12 points, résumé, statut (en attente de vérification / privé / en ligne), « Voir la page de l'événement », « Inviter » | RM (Reanimated saute les animations) |
| `SectionVosEvenements` | Haut de l'Accueil : événements créés, `LigneEvenement` avec étiquette « Organisateur » et signal de statut ; absente s'il n'y en a aucun | |
| `FeuillePartage` (2026-12-08, refonte P3) | Partage d'un événement, **WhatsApp en premier** (`wa.me/?text=`), puis « Autres applications » (feuille du système) ; aperçu du message tel qu'il partira | Props `visible`, `onFermer`, `evenement`, `titre?` (« Partager », « Inviter ») ; utilisée par `BarreHautEvenement`, la page événement (organisateur), la création, la confirmation d'achat |
| `BarreOrganisateur` | Bas de la page d'un événement pour son créateur : statut, « Inviter » (`FeuillePartage`), « Modifier » | Remplace `BarreAchatEvenement` ; un événement créé vu par un autre n'a pas de barre (inscription : serveur) |

## 6. Achat, billets, contrôle, recherche

| Domaine | Composants |
|---|---|
| `achat/` | `EcranAchat` (gabarit, `bords?`), `EnTeteAchat` (titre, étape en police technique ; sert encore à Notifications). Depuis le 2026-12-07 (référence `context/design/ParcourAchat.mp4`) : `FeuilleAchat` (une feuille à étapes sur la page événement : billets → identification → paiement), `ChoixBillets`, `LigneCategorie` (choix unique : rond + contour violets), `CompteurRoulant` (grand chiffre qui roule, « réglable » pour les lecteurs d'écran), `IdentificationAchat`, `ChoixPaiement` (rappel + Modifier, minuterie en pastille, numéro débité), `TuileMoyenPaiement` (5 tuiles sur une ligne), `PiedAchat` (lignes, montant qui roule, bouton). Archivés dans `fonc_obsolete/achat/` : `CarteCategorieBillet`, `CompteurBillets`, `BandeauReservation`, `ResumeCommande`, `LigneMoyenPaiement`, `BarreBasse`, `FeuilleIdentification` |
| `billets/` | `SelecteurPeriode` (À venir · n / Passés · n), `CarteBilletAVenir` (`prochain` : contour accent et seul bouton contraste), `CarteBilletPasse` (tampons), `BilletPapier` (papier clair, encoches, QR ; encre `encreBillet`, bande « CATÉGORIE · Billet n / N » en 14 depuis P3), `CodeQr` (QR en vues, `taille` 220 ; **stylisé** le 2026-11-23 : points ronds de 0,88 module, repères en anneaux à centre violet `#5B21B6`, environ 1 point sur 25 en violet `#5B21B6` ou fuchsia `#A21CAF`, couleurs foncées choisies pour rester « sombres » pour un scanner, marge de 4 modules, correction « M » ; lisibilité mesurée au décodeur ZXing égale à l'ancien QR carré, archivé en `CodeQrCarre`), `MiniatureAffiche`, `EtatBilletsVide`, `EtatBilletsVisiteur` |
| `controle/` (TS) | `EcranControle`, `EntetePoste`, `ViseurCamera`, `EcranVerdict` (plein écran, couleur + forme + mot géant, « valide » repart seul après 1 s), `PictoVerdict` (cercle, carré arrondi, octogone, panneau), `SaisieManuelle`, `ClavierCode` (sans O, I, L), `DerniersScans`, `EtatAccesNonAutorise`, `EtatCameraRefusee`, `BandeauHorsLigne` |
| `recherche/` | `BarreRecherche`, `Raccourcis`, `SuggestionsRecherche`, `LigneSuggestion` (+ `AvatarArtiste`, `PictoLieu`), `ListeResultats` (virtualisée), `EnTeteResultats`, `FeuilleFiltres` (brouillon jusqu'à validation ; « Quand » et « Prix maximum » en `ChoixEnRoue` avec « Peu importe » depuis le 2026-12-07), `PuceOption` (`case` / `choix`), `PuceAction`, `PuceRetirable` |

## 7. Fournisseurs et thème

| Composant | Rôle |
|---|---|
| `FournisseurTheme` | Préférence Système / Clair / Sombre, relue et enregistrée ; impose aussi ce choix aux éléments natifs (`Appearance.setColorScheme`, sauf sur le web, ajouté le 2026-11-15, à garder ou retirer [à décider]) |
| `ThemeSombreForce` | Force la palette sombre pour ses enfants (bienvenue, auth) |
| `ChoixTheme` | Sélecteur de Profil > Apparence |
| `FournisseurSession`, `CarteCompte`, `SectionCompte` | Session invité / connecté ; carte du Profil ; section « Compte » de Profil (déconnexion avec confirmation, 2026-12-08) |
| `FournisseurPreferencesAcheteur` | Localisation (pays et ville ou « Tout », mémorisée ; reprend l'ancienne ville), jour choisi (non mémorisé), favoris |

## 8. Composants à créer ou à revoir (non faits)

- Écrans d'état d'achat B7 à B10 [doc].
- ~~Refonte de l'écran d'ouverture et de la barre d'onglets~~ : faite le 2026-11-15 (sections 2 et 3).
- ~~Suppression ou réemploi de `BoutonScan`~~ : archivé le 2026-11-22 (section 9).

## 9. Composants archivés (`src/fonc_obsolete/`)

Règle du 2026-11-22 : une fonctionnalité abandonnée n'est pas supprimée, elle est déplacée ici. Ces fichiers compilent toujours (`tsc`, lint) mais **aucun n'est importé** par l'app. Le mode de réactivation de chacun est dans `src/fonc_obsolete/README.md` [vérifié].

| Composant | Ancien rôle | Retiré le | Notes |
|---|---|---|---|
| `RaccourcisCategories` | Ronds de catégories sous l'en-tête de l'Accueil (filtre, second appui retire) ; props `selection`, `onChange` | 2026-11-22 | `useEvenementsAccueil(categorie)` accepte toujours une catégorie |
| `BarreRechercheAccueil` | Faux champ « Rechercher un événement… » (`/recherche?saisie=1`) + bouton Filtres dégradé (`/recherche?filtres=1`), seconde ligne d'`EnTeteAccueil` | 2026-11-22 | Extrait d'`EnTeteAccueil` en composant autonome |
| `BoutonScan` | Bouton central rond de la barre (58 px, dégradé, halo qui respire en 1 800 ms) | 2026-11-22 (inutilisé avant) | Sorti de `BoutonsOnglets.tsx` ; ne respecte pas RM |
| `CodeQrCarre` | Ancien QR du billet en modules carrés (avec son calcul `dessinerQr`) | 2026-11-23 | Remplacé par le QR stylisé ; même contenu encodé |
| `CarteALaUneSurAffiche` | Ancienne carte « À la une » : date, titre, lieu, prix et rareté posés sur l'affiche (voile sombre), badge « À LA UNE », flèche ronde | 2026-12-07 | Accueil allégé : texte sur texte avec les affiches chargées. La renommer `CarteALaUne` et remettre `HAUTEUR_CARTE = 300` dans `PileALaUne` |
| `PointsALaUne` | Points de position sous la pile « À la une » | 2026-12-07 | Doublaient les cartes visibles derrière. Le rendre sous la pile dans `PileALaUne` : `<PointsALaUne ids={…} actuelle={actuelle} />` |
| `SectionVosEvenements` | Haut de l'Accueil : événements **créés** par l'utilisateur ; création inexistante, donc état vide seulement (tuile `calendrier`, « Tu n'as encore créé aucun événement… ») | 2026-12-07 | Accueil allégé (`context/design/minimalisme.mp4`). À rendre sous `EnTeteAccueil` quand la création existera, et seulement si l'utilisateur a créé au moins un événement |
| `FeuilleChoixVille` | Feuille des 6 villes de Côte d'Ivoire en liste, fermée en balayant vers le bas (`Gesture.Pan`) | 2026-12-07 | Remplacée par `FeuilleLocalisation` (pays, ville ou « Tout », en roue) ; mêmes props `visible`, `onFermer` |
| `MarqueurLieuEventail` | Ancien marqueur de la carte de Découvrir : affiche de 60 px, jusqu'à 3 affiches en éventail (0°, −9°, +9°), pastille du nombre `violetVif`, titre seulement | 2026-12-05 | Remplacé par `MarqueurLieu` aux mesures de la référence Luma ; accepte aussi un `Amas` |
| `SectionVosEvenementsBillets` + `useVosEvenements` | Première version de « Vos événements » : billets à venir (au plus 3) croisés avec le catalogue pour l'affiche, étiquette « N billets », signal « Dans 2 jours », état vide avec lien de connexion | 2026-11-23 (le jour même) | Contresens produit corrigé ; réutilisable pour un bloc « Tes prochaines sorties » |
| Assets `tabIcons/*`, `onglets/profil*.png`, `photos/bienvenue-concert.jpg` | Icônes du modèle Expo (jamais utilisées), icône de l'onglet Profil (Profil est devenu un écran de la pile), photo de l'ancienne bienvenue (sans droits) | 2026-11-23 | Réactivation décrite dans le README |
| `ouverture/EcranOuverture` + `geometrieLogo`, `logo-glow.png`, `splash-vide.png` | Ancien écran d'ouverture (833 lignes) et image de l'ancienne splash native | 2026-11-15, restaurés depuis Git le 2026-11-22 | Seuls les chemins d'import ont changé ; contient un `fontWeight` et des fonctions `"worklet"` |
