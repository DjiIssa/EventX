# Suivi d'avancement

> État réel au **2026-12-08** (branche `CarteEventX`, commit `7cebc18`). Depuis le 2026-12-08, le dépôt est un monorepo pnpm (`apps/mobile`, `apps/web`, `packages/shared`, non commité) : voir [architecture.md](architecture.md) section 1. La refonte du 2026-11-15 au 2026-11-23 (ouverture, barres d'onglets, accueil, Découvrir, QR) est **commitée** dans `7cebc18`. La carte de Découvrir refaite le 2026-12-05 (globe, plongée, regroupements, marqueurs) est **dans l'arbre de travail, non commitée**, comme la localisation (pays, drapeaux, ville ou « Tout »), le choix de la date et la roue de choix du 2026-12-07. Le 2026-12-06, Metro ne démarrait plus (`EINVAL readlink`) : `node_modules` a été réinstallé en copies (voir §7).
> Légende : voir [project_overview.md](project_overview.md). Aucune estimation de durée : seules des constatations.

## 1. Santé du code

| Contrôle | Résultat | Date |
|---|---|---|
| 2026-12-14 | non commité | **Barre iOS, libellés** d'après `context/design/navbar2.mp4` (bulle réparée, mais libellés redevenus blancs sur verre clair au défilement) : la couleur des libellés, mise dans les apparences standard et « bord de défilement », était recalculée d'après le thème imposé par l'app (sombre) alors que le verre suit le mode du téléphone (clair). Libellés et icônes inactives laissés au système (sans couleur), onglet actif en `tintColor` #8B5CF6, icônes en `renderingMode="template"`. `tsc` et lint à 0, bundle iOS construit. **Non testé sur iPhone** |
| `tsc --noEmit` (mobile et `packages/shared`) | Code de sortie 0 [vérifié] | 2026-12-08 |
| `expo lint` (mobile) | Code de sortie 0 [vérifié] | 2026-12-08 |
| Bundles iOS et Android (`expo export`) | Construits sans erreur [vérifié] ; bundle iOS reconstruit après la réinstallation de `node_modules` [vérifié 2026-12-06] | 2026-12-06 |
| Tests backend (`python manage.py test accounts`, 29 tests : 8 + 21) | **Non relancés** : Django absent de l'environnement Python global. Annoncés au vert le 2026-10-23 [doc] | |
| Tests mobile, Prettier, CI | Inexistants [vérifié] | |
| Test sur appareil réel | Intro et barres d'onglets testées dans Expo Go sur iPhone (iOS 26) et Android 12+ ; splash native non testée (invisible dans Expo Go) ; carte de Découvrir 2026-11-23 validée sur iPhone ; carte du 2026-12-05 (globe, plongée, regroupements, marqueurs) validée par l'utilisateur sur téléphone, sauf la rotation, ajoutée ensuite et non testée ; en-tête de l'accueil (drapeau, date), feuille Date et roue de choix (inclinaison, crantage, fluidité avec 250 pays) validés par l'utilisateur sur iPhone le 2026-12-07, avant l'ajout de la vibration, du choix et des filtres en roue (non testés) ; le reste [inconnu] | 2026-12-07 |

## 2. Terminé

### Mobile, branché sur le serveur
- [x] Connexion ou création de compte par numéro ivoirien + code WhatsApp, repli SMS (`(auth)/connexion`, `verification`) [vérifié].
- [x] Complétion du profil à la création (`finaliser-compte`) [vérifié].
- [x] Connexion email pour les anciens comptes, code email si réponse 202 (`connexion-email`) [vérifié].
- [x] Session : jetons sécurisés, renouvellement sur 401, déconnexion avec liste noire [vérifié].
- [x] Identification avant paiement, sans perdre la sélection (`IdentificationAchat`, étape de `FeuilleAchat` depuis le 2026-12-07 ; `FeuilleIdentification` archivée) [vérifié].
- [x] Parcours d'achat dans une feuille sur la page événement (2026-12-07, `context/design/ParcourAchat.mp4`) : une catégorie par commande, compteur et sous-total qui roulent, frais affichés seulement au paiement (décision du product owner), moyens de paiement en tuiles. Étape billets et identification vues sur le web ; **étape paiement non vue** (demande une session) ; **non testé sur téléphone**.

### Mobile, interface terminée sur données de démonstration
- [x] Écran d'ouverture `IntroEventX` : reprend la splash native, logo qui plonge vers l'écran, halo violet et fuchsia, variante sobre (2026-11-15, commité dans `7cebc18`) [vérifié].
- [x] Bienvenue vidéo, affichée une fois par installation [vérifié].
- [x] Barre d'onglets Android et web : pilule en verre (flou sur le web seulement), Billets / Explorer / Découvrir (Profil jusqu'au 2026-11-23) sans libellé, bulle animée, glissement du doigt, badge, cercle Recherche séparé (2026-11-15, commité dans `7cebc18`) [vérifié].
- [x] Barre d'onglets iOS native (`NativeTabs`, Liquid Glass) : Explorer / Billets / Découvrir (Profil jusqu'au 2026-11-23), cercle Recherche système, badge, thème de l'app imposé (2026-11-15, commité dans `7cebc18`) [vérifié].
- [x] Accueil : pile « À la une », choix de ville, favoris, fond animé [vérifié]. Barre de recherche et raccourcis de catégories retirés le 2026-11-22, archivés dans `src/fonc_obsolete/` (commité dans `7cebc18`) [vérifié].
- [x] Accueil façon Luma (2026-11-23, commité dans `7cebc18`) : « Vos événements » en haut (événements **créés** par l'utilisateur ; création pas encore faite, donc état vide seulement ; la version « billets à venir » est archivée ; **section retirée de l'accueil le 2026-12-07**, archivée dans `fonc_obsolete/`), « Sélectionné pour vous » groupé par jour avec la ville en sous-titre (remplace « Prochains événements »), lignes `LigneEvenement`. Vérifié sur le web en clair et en sombre ; iPhone et Android non testés [vérifié].
- [x] Profil sorti des onglets (écran de la pile, avatar, bouton retour) et onglet **Découvrir** : carte avec affiches pour marqueurs, aperçu, mode liste (2026-11-23, commité dans `7cebc18`, validé sur iPhone).
- [x] **Carte de Découvrir refaite d'après `context/design/carte.mp4`** (2026-12-05, non commitée) : tous les lieux connus sur la carte, plongée d'arrivée depuis le monde, globe sur iOS (`hybridFlyover` au dézoom), regroupements selon le zoom (« +n de plus », toucher pour zoomer), marqueurs aux mesures de la vidéo (42 pt, pile façon Luma, date ou « +n de plus »), inclinaison et rotation, Recentrer remet la carte droite. Zones de chaleur abandonnées. Ancien marqueur archivé (`fonc_obsolete/MarqueurLieuEventail.tsx`) [vérifié ; validé par l'utilisateur sur téléphone, rotation non testée].
- [x] **Localisation, date et roue de choix** (2026-12-07, non commités, d'après `selecteurPays.jpeg`, `date.jpeg` et `GlissementSelecteur.mp4`) : tous les pays du monde avec leur drapeau rond (circle-flags, MIT), villes seulement là où EventX en distingue (Côte d'Ivoire), sinon « Tout » ; `FeuilleLocalisation` (pays puis ville, en roue) remplace `FeuilleChoixVille` (archivée) sur l'accueil et Découvrir ; pastille de date sous le lieu et `FeuilleDate` (calendrier, week-ends), événements à partir du jour choisi, sinon les plus proches avec un avis ; `RoueChoix` (écrite par l'utilisateur, finie par Claude : effet engrenage, vibration à chaque cran, accessibilité) pour les choix uniques de plus de 3 options, y compris « Quand » et « Prix maximum » des filtres de recherche [vérifié : `tsc`, lint ; validé en partie sur iPhone, voir §1].
- [x] Recherche : suggestions typées, résultats, filtres avec décompte [vérifié].
- [x] Page événement : affiche en parallaxe, barre fixe, infos, carte du lieu (natif et web) [vérifié].
- [x] Tunnel d'achat : billets → paiement → confirmation, minuteur de réservation [vérifié].
- [x] Onglet Billets (À venir / Passés) et écran « Mon billet » avec QR local et luminosité maximale [vérifié].
- [x] Mode contrôle : prise de poste, scanner, verdicts plein écran, saisie manuelle, caméra refusée, hors ligne [vérifié].
- [x] Thème clair et sombre, choix dans Profil > Apparence [vérifié].
- [x] Notifications (état vide), CGU (texte provisoire) [vérifié].

### Backend
- [x] App `accounts` : modèle `Utilisateur`, codes par numéro, routes téléphone, profil, jeton, déconnexion [vérifié].
- [x] Durcissements : code maître `000225` supprimé, limites DRF actives, `SECRET_KEY` obligatoire hors DEBUG, CORS par liste [doc].

### Documentation
- [x] Audit Web V1 (`docs/audit-web-v1.pdf`, 2026-10-27) [vérifié].
- [x] Dossier `context/` rédigé (2026-11-15), mis à jour le 2026-11-22, le 2026-11-23 et le 2026-12-05.

## 3. En cours

| Élément | Constat |
|---|---|
| EventX Web V1 | Décidé, audité ; **aucun code** (`apps/web/` vide, seulement un README ; il importera `@eventx/shared`) [vérifié]. Étape 0 du plan partiellement faite : le travail d'authentification est commité (`e182977`, `443e504`), la branche `feature/web-v1` n'existe pas [vérifié] |
| Refonte de l'écran d'ouverture et des barres d'onglets | Terminée, validée visuellement (2026-11-22) et commitée (`7cebc18`). Restent : splash native en build EAS, route `/scan` et « réduire les animations » à vérifier, sort d'`Appearance.setColorScheme` dans `FournisseurTheme` [à décider] |

## 4. Bloqué

| Élément | Bloqué par |
|---|---|
| Envoi WhatsApp réel | Compte Infobip, expéditeur WhatsApp Business, modèle validé par Meta (D6) [doc] |
| Catalogue, achat, billets, contrôle réels | Aucune API de billetterie (backend : D3) [vérifié] |
| Paiement réel | Choix du prestataire (D2 ; CinetPay envisagé, non intégré) [doc] |
| Remise du billet | Mode de remise non décidé (D1) [doc] |
| Carte sur Android en build | Clé Google Maps et `android.package` absents [vérifié pour `android.package`] |
| Publication | Droits sur les affiches de démonstration et les logos de paiement ; CGU à faire valider par un juriste [doc] |

## 5. À faire (non commencé)

- [ ] Écrans d'état d'achat B7 à B10 (attente, refus, à vérifier, places expirées) : attribués à un autre développeur [doc].
- [ ] Page Artiste (A10), « Choisir des dates » dans la Recherche (le calendrier `FeuilleDate` de l'accueil pourrait servir), tri, pagination, géolocalisation [doc].
- [ ] **Tester la roue finie** (2026-12-07) : vibration à chaque cran, choix du pays et de la ville (le drapeau change en tournant), « Réinitialiser », filtres « Quand » et « Prix maximum » en roue, VoiceOver (balayer vers le haut ou le bas), et sur Android (roue dans la feuille, position de départ) [vérifié : code, `tsc`, lint].
- [ ] **Villes des autres pays** : à fournir par le panneau admin quand les données le permettront ; en attendant, `VILLES_PAR_PAYS` (`@eventx/shared/utils/localisation.ts`) ne contient que la Côte d'Ivoire [à décider avec le backend].
- [ ] Rôles et espace organisateur ; « mot de passe oublié » [doc].
- [ ] **Tester le QR stylisé du billet** (2026-11-23) : appareil photo de l'iPhone, Google Lens, et le scanner de contrôle (`eventxapp://controle/demo`). Déjà vérifié : décodage ZXing d'une reproduction exacte du dessin, résultats identiques à l'ancien QR carré [vérifié].
- [ ] **Carte de Découvrir** : tester la rotation à deux doigts et le bouton Recentrer (nord en haut, carte à plat), ajoutés après les tests du 2026-12-05 ; vérifier sur Android que les affiches des marqueurs et le style sombre s'affichent [vérifié : code, `tsc`, lint, bundles].
- [ ] **Globe sur Android, et globe de nuit sur iPhone** : impossibles avec `react-native-maps` (Google Maps est plat ; le relief réaliste d'Apple n'est pas exposé). Demanderaient Mapbox et un build de développement [à décider].
- [ ] **Données de démonstration** : seuls 3 lieux, tous à Abidjan, ont une position ; vu du globe, un seul marqueur. Des événements positionnés dans d'autres villes rendraient le globe et les regroupements visibles [à décider avec l'utilisateur].
- [ ] « Autour de moi » par la position réelle : demanderait `expo-location` (non installé) et une permission [à décider].
- [ ] **Modes de vente** (modèle précisé le 2026-11-23) : billetterie EventX, revente, simple référencement avec renvoi vers les distributeurs (`expo-web-browser` déjà installé). Rendre facultatifs prix, places et rareté pour les événements référencés. Champ serveur à définir avec le backend [à décider].
- [ ] **Création d'événements** par l'utilisateur (bouton « + » de l'accueil, liste de « Vos événements ») : plus tard ; rôles à trancher avec l'équipe (`AGENTS.md` §5) [à décider].
- [ ] Contrôle hors ligne (E7) : non implémenté volontairement, à trancher [doc].
- [ ] Icônes officielles de l'app (iOS, Android, favicon) : des icônes **provisoires** occupent les chemins d'`app.json` depuis le 2026-11-15 [vérifié].
- [ ] Réduction de la barre iOS au défilement : abandonnée dans Expo Go ; demanderait un build de développement (`ScrollViewMarker`) [vérifié].
- [ ] Migrer les gestes `Gesture.Pan()` vers les hooks de Gesture Handler 3 (`usePanGesture`), l'ancienne API étant dépréciée [officiel].
- [ ] Tout le plan Web V1 : voir [build-plan.md](build-plan.md).

## 6. Écarts relevés lors de l'audit du 2026-11-15

### 6.1 Problèmes importants

1. ~~**Icônes référencées mais supprimées.**~~ Corrigé le 2026-11-15 : les 5 fichiers d'`app.json` (`icon.png`, `android-icon-*.png`, `favicon.png`) existent de nouveau, en version provisoire [vérifié].
2. **Documents PDF de la refonte** : ils indiquent « modifications non encore validées dans Git ». Elles sont désormais commitées [vérifié].

### 6.2 Écarts entre `apps/mobile/AGENTS.md` (vérifié le 2026-10-23) et le code

**`AGENTS.md` mis à jour le 2026-11-22, le 2026-11-23** (accueil, Découvrir, Profil dans la pile, assets archivés) **et le 2026-12-05** (carte de Découvrir, branche) (avec l'accord de l'utilisateur) : écran d'ouverture (`IntroEventX`, `pret`, garde-fous 4 s / 6 s), barres d'onglets par plateforme, `expo-blur`, assets supprimés et archivés, branche de travail, accueil allégé, dossier `src/fonc_obsolete/` et sa règle [vérifié]. Écarts **restants** :

| `AGENTS.md` affirme | Code au 2026-11-22 |
|---|---|
| 4 événements « vitrine », 3 lieux | 5 événements dans `donnees/demonstration.ts` |
| `develop` supprimée | Une référence `origin/develop` existe encore localement (peut-être périmée, `git fetch --prune` non lancé) |
| « Auth retenue : email + mot de passe + codes » (§3) | Auth principale : numéro + code WhatsApp (§1 et §4 du même fichier) |
| « Jamais `fontWeight` » | Respecté dans le code en service ; seule exception : l'ancien `EcranOuverture`, archivé dans `src/fonc_obsolete/ouverture/` [vérifié 2026-11-22] |
| Tokens « uniquement » depuis `theme.ts` | De nombreuses couleurs hexadécimales et `rgba()` hors `theme.ts` (palette du contrôle, fond animé, intro, données de démo), nombreuses tailles brutes. Voir [ui_tocken.md](ui_tocken.md) |

### 6.3 Écarts mineurs
- ~~`BoutonScan` exporté mais inutilisé~~ : archivé dans `src/fonc_obsolete/` le 2026-11-22 [vérifié].
- `apps/mobile/README.md` est le modèle Expo (commandes `npm`), contraire à la règle « pnpm uniquement » [vérifié].
- Dépendances installées mais jamais importées dans `src/` : `@expo/ngrok`, `@expo/ui`, `expo-glass-effect`, `expo-symbols`, `expo-device` [vérifié]. Voir [library_doc.md](library_doc.md).
- `expo-glass-effect` reste inutilisé : la barre iOS passe par `NativeTabs`, qui produit le Liquid Glass lui-même [vérifié].
- Le dossier `context/design/` contient des références visuelles, dont `bar_scroll.mp4` (barre iOS au défilement) et `carte.mp4` (carte de Découvrir, ajoutée le 2026-12-05, 3,9 Mo). Ajoutées ensuite par l'utilisateur : `date.jpeg` (feuille de filtre par date, calendrier), `selecteurPays.jpeg` (feuille « Localisation », pays puis région) et `GlissementSelecteur.mp4`. Aucune de ces nouvelles références n'est suivie par Git ; elles ont servi le 2026-12-07 à la localisation, à la date et à la roue de choix [vérifié].

## 7. Historique récent

| Date | Commit | Contenu |
|---|---|---|
| 2026-12-14 | non commité | **Barre d'onglets iOS réparée** d'après `context/design/NavBar.mp4` (flash blanc en changeant d'onglet au lieu du glissement de la capsule, libellés blancs illisibles sur le verre clair, onglet qui disparaît un instant) : `ThemeProvider` d'Expo Router aux couleurs de l'app dans `app/_layout.tsx` (cause documentée par Expo : thème de navigation blanc par défaut), couleurs d'icônes et de libellés en `DynamicColorIOS` dans `(tabs)/_layout.ios.tsx`. `tsc` et lint à 0, bundle iOS construit, web inchangé (0 erreur console). **Non testé sur iPhone** |
| 2026-12-09 | non commité | **Affiches composées locales** : photos fournies par l'utilisateur (droits non acquis, usage local seulement) dans `apps/mobile/assets/images/affiches-locales/` (ignoré par Git sauf `LISEZMOI.md`), lues par `lib/photosLocales.ts` ; `AfficheEvenement` compose photo (sans voile, couleurs réelles) + fondu + noms ; la couleur d'ambiance des fiches illustrées est mesurée sur la photo (`mesurer-couleurs.mjs`, `couleurs.json`, `avecCouleurPhoto`) pour que la page et les cartes suivent la photo. Photos aussi dans les marqueurs de Découvrir et les miniatures de Billets ; nouvel événement de démonstration « Gazo en concert » (Hôtel Ivoire) avec un billet, mis à la une à la place de la Nuit du Coupé-Décalé ; « ASEC Mimosas VS Africa Sports » retiré des données de démonstration (fiche, offre et billet), à la demande de l'utilisateur. 4 événements de démonstration illustrés (ASEC sans photo). `tsc` et lint à 0, QA navigateur clair et sombre. **Non testé sur téléphone** |
| 2026-12-08 | non commité | **Fin de la refonte** : carte 3D de Découvrir remise à la demande de l'utilisateur (`GLOBE_DECOUVRIR_ACTIF = true` : globe et plongée d'arrivée sur iOS, inclinaison sur Android). `tsc` et lint à 0. **Non testé sur téléphone** (carte native seulement, invisible sur le web) |
| 2026-12-08 | non commité | **Refonte design, P3** (finitions) : transition **zoom** de la vignette d'une ligne (`LigneEvenement` : aperçu de la carte de Découvrir, listes) vers l'affiche de la page (`Link.AppleZoom` / `AppleZoomTarget`, API alpha, iOS 18+ seulement ; ailleurs navigation habituelle) ; la ligne ouvre elle-même la page (`Link`, prop `lien?`) ; **grand titre qui passe dans la barre** (position mesurée, fond opaque et petit titre qui monte au passage, fondu seul si « réduire les animations ») ; **WhatsApp en premier** au partage (`FeuillePartage`, `wa.me/?text=`) ; **billet** : régression de P1 corrigée (titre, valeurs et code écrits en blanc sur le papier : nouveau jeton `encreBillet`), bande en 14 lisible ; deux montants « F » restants passés en « FCFA ». `tsc` et lint à 0, QA navigateur clair et sombre (0 erreur console). **Zoom non vérifiable hors iPhone iOS 18** ; rien de testé sur téléphone |
| 2026-12-08 | non commité | **Refonte design, P2** (signature) : police d'affichage **Archivo** (`@expo-google-fonts/archivo`, choix de l'utilisateur) pour tous les titres (28 styles) et les noms des affiches générées ; marqueur de section `TitreSection` (bande oblique du « X » du logo) sur 7 titres ; page événement teintée par `couleurAmbiance` (fond, fondu de l'affiche, barres du haut et du bas ; `@eventx/shared/utils/couleur`, `useFondAmbiance`) et cartes « À la une » teintées ; états vides au gabarit commun `EtatVide`, chacun avec un bouton de sortie (illustrations à venir : illustrateur ou images sous licence). `tsc` et lint à 0, QA navigateur clair et sombre (0 erreur console) ; états vides de l'Accueil, de Découvrir et du visiteur non affichés en QA (les données de démonstration les remplissent). **Non testé sur téléphone** |
| 2026-12-08 | non commité | **Refonte design, P1** (système) : échelle typographique en 9 jetons (12 · 14 · 16 · 18 · 22 · 28 · 36 · 44), grille d'espacement de 4, quatre rayons, tout en jetons (migration par script, exceptions commentées) ; violet **plein** `accent` #7C3AED (texte blanc) à la place du dégradé, violet réservé aux actions et à la sélection, `FondAnime` coupé (`FOND_ANIME_ACTIF = false`) ; infos de la page événement en lignes à filet ; titres de section à 22, « Voir tout » lisible ; squelettes à la forme des écrans (`SqueletteEvenement`, `SqueletteLigneEvenement`) ; pile « À la une » droite et franche, affiche réelle montrée en entier (`AfficheEvenement entiere`) ; ombres légères en clair ; Billets : vignettes typographiques, « Afficher le QR » en pilule de 40. `tsc` et lint à 0, QA navigateur clair et sombre (0 erreur console). **Non testé sur téléphone** |
| 2026-12-08 | non commité | **Refonte design, P0** (revue critique contre AXS, DICE, luma, RA, Shotgun, TIXR) : libellés visibles sur les onglets (iOS, Android, web) ; icône de billet redessinée ; « + Créer » sur la ligne de la date de l'Accueil, bouton flottant archivé (`fonc_obsolete/BoutonCreerEvenement.tsx`) ; `VoileCarte` sur les cartes natives pendant leur chargement ; globe et plongée de Découvrir coupés (`GLOBE_DECOUVRIR_ACTIF`) ; fond des marqueurs = couleur d'ambiance ; Space Mono réservé aux codes et références (méta en Plus Jakarta 12 au moins, montants en chiffres tabulaires) ; « Bientôt complet » à 10 % des places et seulement si la capacité est limitée ; « FCFA » partout ; tutoiement ; bloc « Bientôt disponible » de Profil archivé ; affiches d'autres événements retirées des données de démonstration (archivées) ; vignette typographique à la place du pictogramme de catégorie. `tsc` et lint à 0, QA navigateur clair et sombre (0 erreur console). **Non testé sur téléphone** (barres natives, voile des cartes) |
| 2026-12-08 | non commité | **Création d'événement** (d'après `context/design/CreaEvent.mp4`, Luma, adaptée) : bouton flottant « + Créer un événement » sur l'Accueil (au-dessus de la barre d'onglets, replié en « + » au défilement vers le bas) ; formulaire en fenêtre `app/creer-evenement.tsx` (couverture générée ou photo `expo-image-picker`, nom, début/fin avec sélecteurs natifs `@expo/ui`, lieu connu ou saisi, description, prix « Gratuit » en information, catégorie, visibilité, capacité) ; écran de succès ; section « Vos événements » rendue sur l'Accueil (seulement s'il y en a) ; barre organisateur (Inviter, Modifier) sur la page de l'événement. Décisions de l'utilisateur : tout compte crée, public = en attente de vérification par un admin, privé = en ligne par lien, **gratuit seulement en V1**, backend non pris en charge → **simulé en mémoire** (`services/creationEvenements.ts`). `tsc` et lint à 0 ; deux parcours rejoués dans le navigateur (connexion avec retour sur la création, erreurs, lieu connu et lieu saisi, capacité, création, modification en privé, Accueil, repli du bouton 215 → 56 → 215 px), thèmes clair et sombre, 0 erreur console ; bundles Android et iOS construits. **Non testé sur téléphone** (sélecteurs natifs, galerie photo, feuille iOS) |
| 2026-12-08 | non commité | Barre d'onglets **native** sur Android (`_layout.android.tsx`, Material 3, recherche en 4e onglet, `onglets/loupe.png`, `espaceBarreOnglets`) ; boutons retour en **Liquid Glass** sur iOS 26 (`BoutonRetour`, `useTransparenceReduite`) ; déconnexion déplacée dans une section « Compte » de Profil avec confirmation (`SectionCompte`) ; backend lancé en local (`api/.venv`, `api/.env`, SQLite) et **compte de test** `testeur@example.com` : connexion, profil, déconnexion et refus du jeton après déconnexion vérifiés par l'API et dans le navigateur (0 erreur) ; bundle Android construit. **Non testé sur téléphone** (barre Android, verre iOS) |
| 2026-12-08 | `57e276f` (dépôt DjiIssa/EventX, historique neuf) | Dépôt réorganisé en **monorepo pnpm** (décision de l'utilisateur) : `EventX-app-main/` (renommé `mobile/` hors de Claude) → `apps/mobile/` (`@eventx/mobile`) ; `web/` vide → `apps/web/` ; nouveau `packages/shared/` (`@eventx/shared` : `types/`, 12 modules purs de `lib/` dans `utils/`, 5 hooks React purs, `pays.ts`), 98 fichiers du mobile passés aux imports `@eventx/shared/…` ; `pnpm-workspace.yaml` et `package.json` à la racine, un seul `pnpm-lock.yaml` (858 paquets, **aucune version changée**) ; `node_modules` réinstallé (cassé par le renommage : liens absolus de pnpm). `tsc` mobile et shared à 0, lint à 0, Metro web lancé depuis `apps/mobile` et feuille d'achat rejouée dans le navigateur sans erreur. **Non testé sur téléphone**. Le même jour, `backend_django_auth/` a été renommé `api/` (hors de Claude, contenu identique) : chemins mis à jour dans la documentation |
| 2026-12-07 | non commité | Localisation (pays du monde, drapeaux circle-flags, ville ou « Tout »), pastille et feuille Date (calendrier, événements à partir du jour, repli sur les plus proches), `RoueChoix` (effet engrenage, vibration) dans `FeuilleLocalisation` et les filtres de recherche ; `FeuilleChoixVille` archivée ; `AGENTS.md` et `context/` mis à jour |
| 2026-12-07 | non commité | Accueil minimaliste (d'après `context/design/minimalisme.mp4`), étape 1 : section « Vos événements » retirée de l'accueil, `SectionVosEvenements` archivée dans `src/fonc_obsolete/` ; `tsc` et lint à 0 |
| 2026-12-07 | non commité | Accueil minimaliste, étape 2 : `FondAnime` retiré de l'accueil (fond uni `fondSombre2`, blanc en thème clair) ; Billets et Profil le gardent ; `tsc` et lint à 0 |
| 2026-12-07 | non commité | Accueil minimaliste, étape 3 : nouvelle `CarteALaUne` (affiche seule, puis date, titre, lieu ; plus de badge, places, prix ni flèche ; 330 pt de haut), points de la pile retirés ; anciennes versions archivées (`CarteALaUneSurAffiche`, `PointsALaUne`) ; règle C5 de `ui_regles.md` écartée, à valider par l'équipe ; `tsc` et lint à 0 |
| 2026-12-07 | non commité | Accueil minimaliste, étape 4 : violet réservé à l'action principale, à l'onglet actif et au favori ; en gris : « Voir tout », indicateur de rafraîchissement, icône de la pastille de date ; contour d'avatar neutre (plus de dégradé) ; étiquette de `LigneEvenement` neutre (aussi dans Découvrir) ; règle I1 de `ui_regles.md` précisée ; `tsc` et lint à 0 |
| 2026-12-07 | non commité | Accueil minimaliste, étape 5 : « Ce week-end » en `LigneEvenement` (date « sam 12 déc · 20h » une seule fois, signal de rareté partagé `signalRarete`) au lieu de `CarteEvenementLigne` (gardée pour Recherche et Profil) ; pastille de date de l'en-tête en police de l'interface ; plus de Space Mono sur l'accueil ; `tsc` et lint à 0 |
| 2026-12-07 | non commité | Accueil minimaliste, étape 6 : un événement n'apparaît qu'une fois sur l'accueil (« Ce week-end » et « Sélectionné pour vous » ne reprennent plus la pile) ; pile ramenée de 4 à 3 cartes (`MAX_PILE`) pour ne pas vider les listes ; `tsc` et lint à 0 |
| 2026-12-07 | non commité | Accueil minimaliste, étape 7 : avatar (initiale ou pictogramme, plus de hachures), vignette sans affiche avec le pictogramme de la catégorie (`LigneEvenement`), sous-titre de ville retiré de « Sélectionné pour vous » ; barre iOS : icône de l'onglet actif en violet (capsule du système inchangée), pastille de Billets violette au lieu du rouge système (Android : déjà le cas) ; `tsc` et lint à 0 |
| 2026-12-07 | non commité | Parcours d'achat refait (d'après `context/design/ParcourAchat.mp4`) : `FeuilleAchat` sur la page événement (billets → identification → paiement, hauteur animée), une catégorie par commande, `CompteurRoulant` et `ChiffresRoulants`, frais seulement au paiement ; « Voir mes billets » / « Acheter plus » si billets déjà détenus ; routes `achat/[id]/billets` et `paiement` + 7 composants + `useSelectionBillets` archivés dans `src/fonc_obsolete/achat/` ; page événement allégée (surtitre en une ligne, capacité, « Infos pratiques » archivées, icônes grises, remboursement déplacé au paiement) ; `tsc` et lint à 0 ; vérifié sur le web (étapes billets et identification) |
| 2026-12-06 | (hors Git) | Metro bloqué par `EINVAL readlink` : des fichiers de `node_modules` étaient partagés (liens physiques pnpm) avec des projets placés dans OneDrive, qui les marquait comme « fichiers cloud ». Copie OneDrive du projet supprimée par l'utilisateur ; `node_modules` réinstallé avec `--package-import-method=copy` (`pnpm-lock.yaml` inchangé) ; `AGENTS.md` complété |
| 2026-12-05 | non commité | Carte de Découvrir d'après `carte.mp4` : globe (iOS), plongée d'arrivée, regroupements selon le zoom, marqueurs aux mesures de la vidéo, rotation ; `formaterDateCarte` ; ancien marqueur archivé ; `AGENTS.md` et `context/` mis à jour |
| 2026-11-23 | `7cebc18` | Commit « refonte de l'appli » (branche `CarteEventX`) : tout le travail du 2026-11-15 au 2026-11-23 ci-dessous, plus la carte de Découvrir et le QR stylisé |
| 2026-11-23 | (dans `7cebc18`) | Accueil façon Luma (Vos événements, Sélectionné pour vous, `LigneEvenement`), onglet Découvrir provisoire (icône boussole), Profil dans la pile ; `tabIcons`, photo de bienvenue et icônes d'onglet Profil archivées ; fins de ligne d'`IntroEventX` en LF ; `AGENTS.md` mis à jour |
| 2026-11-22 | (dans `7cebc18`) | Accueil sans barre de recherche ni catégories ; dossier `src/fonc_obsolete/` (catégories, barre de recherche, `BoutonScan`, ancien écran d'ouverture restauré depuis Git) ; `AGENTS.md` mis à jour |
| 2026-11-15 | (dans `7cebc18`) | Intro `IntroEventX`, icônes provisoires, barre en verre Android et web (`expo-blur`), barre native iOS |
| 2026-10-27 | `443e504` | Backend connexion par numéro, `.env.example`, PDF `docs/` |
| 2026-10-23 | `e182977` | Refonte des écrans de connexion, code WhatsApp, suppression d'assets du gabarit |
| 2026-10-23 | `05ad243` | Mise à jour du SDK (Expo 58) |
| 2026-10-23 | `a704e8b` | PR #7 : thème clair/sombre, accueil, bienvenue animée |
| 2026-10-19 | `7b87f63` | PR #6 : interface événements |
| 2026-10-18 | plusieurs | Billets, contrôle, achat, intégration recherche et bienvenue |
