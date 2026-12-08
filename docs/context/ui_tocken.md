# Design system : tokens

> Vérifié le **2026-11-15** ; sections 2.6, 3, 5, 6 et 7 mises à jour le **2026-11-22** (refonte de l'ouverture et des barres). Les décomptes globaux (couleurs en dur, tailles brutes) datent du 2026-11-15 et n'ont pas été recomptés. Source unique des tokens du mobile : `apps/mobile/src/constants/theme.ts`.
> Légende : voir [project_overview.md](project_overview.md). Chaque section indique ce qui est **appliqué** et ce qui reste **à harmoniser**.
> Documents liés : [ui_registre.md](ui_registre.md) (composants), [ui_rules.md](ui_rules.md) (implémentation), [ui_regles.md](ui_regles.md) (conception).

## 1. Statut du design system

- Le code le déclare « figé et définitif » : toute déviation repasse par une validation d'équipe [vérifié : en-tête de `theme.ts`].
- Le PDF du design system cité par le code **n'est pas dans le dépôt** [vérifié]. Une partie des couleurs est « observée sur les maquettes » et marquée « à valider en équipe » [vérifié : commentaires de `theme.ts`].
- **Web** : aucun token n'existe. L'audit prévoit `apps/web/src/styles/tokens.css` (variables CSS) reprenant ces valeurs [doc].

## 2. Couleurs

Deux palettes de même forme (`type Couleurs`) : `PALETTES.sombre` (officielle) et `PALETTES.clair` [vérifié]. Les noms viennent de la palette sombre : `fondSombre2` est **blanc** dans le thème clair. Le nom décrit le rôle, pas la teinte.

### 2.1 Marque et fonds

| Token | Sombre | Clair | Rôle |
|---|---|---|---|
| `violetClair` | `#C76BFF` | `#7C3AED` | Accent, élément actif, liens (foncé en clair pour la lisibilité) |
| `violetVif` | `#8B5CF6` | `#8B5CF6` | Accent fort, focus, badge |
| `fondSombre2` | `#08060C` | `#FFFFFF` | Fond des écrans |
| `fondSombre1` | `#1B1226` | `#F3F2F6` | Fond secondaire, blocs, squelettes |
| `fondCarte` | `#110C19` | `#FFFFFF` | Fond des cartes avant l'image |
| `fondChamp` | `#150F20` | `#F7F6F9` | Champs, cases du code, pastilles |
| `fondBarre` | `rgba(20,15,28,.96)` | `rgba(255,255,255,.97)` | Barre d'onglets flottante |

### 2.2 Texte

| Token | Sombre | Clair | Rôle |
|---|---|---|---|
| `texte` | `#FFFFFF` | `#15121C` | Texte principal |
| `texteSecondaire` | `#A79DB8` | `#6B6777` | Libellés, sous-titres, onglet inactif |
| `blanc` | `#FFFFFF` | `#FFFFFF` | Texte posé sur une image, quel que soit le thème |
| `texteBoutonPrincipal` | `#1B1226` | `#1B1226` | Texte sur le dégradé violet |
| `fondBoutonContraste` / `texteBoutonContraste` | `#F4F1F8` / `#1B1226` | `#15121C` / `#FFFFFF` | Bouton qui ressort le plus (« Afficher le QR ») |
| `papierBillet` / `texteSurPapier` | `#F4F1F8` / `#6B6478` | identiques | Le billet, seul objet clair en thème sombre |

### 2.3 Bordures, lueurs, ombres

| Token | Sombre | Clair |
|---|---|---|
| `bordureChamp` | `#3A2E4D` | `#E7E5EC` |
| `bordureChampActif` | `#8B5CF6` | `#8B5CF6` |
| `bordureCarte` | `rgba(139,92,246,.45)` | `rgba(124,58,237,.30)` |
| `bordureBoutonContour` | `rgba(255,255,255,.18)` | `rgba(21,18,28,.14)` |
| `separateur` | `rgba(255,255,255,.08)` | `rgba(21,18,28,.07)` |
| `lueurViolette` | `rgba(139,92,246,.35)` | `rgba(139,92,246,.20)` |
| `bulleOnglet` | `rgba(139,92,246,.22)` | `rgba(124,58,237,.09)` |
| `ombreBarre` | `rgba(0,0,0,.55)` | `rgba(21,18,28,.10)` |
| `ombreCarte` | aucune (`0 0 0 0`) | `0px 6px 18px -8px rgba(21,18,28,.14)` |
| `refletSquelette` | `rgba(255,255,255,.06)` | `rgba(255,255,255,.8)` |

Règle observée : en sombre, les **bordures** séparent les surfaces ; en clair, les **ombres** [vérifié : commentaire de `ombreCarte`].

### 2.4 États

| Token | Sombre | Clair | Usage |
|---|---|---|---|
| `erreur` | `#F87171` | `#DC2626` | Erreurs de saisie et de requête |
| `vert` | `#4ADE80` | `#16A34A` | Positif : « DANS 3 JOURS », « EN LIGNE » |
| `ambre` | `#F5B544` | `#B4690E` | Rareté, avertissement (« 84 places ») |
| `fondAmbre` | `rgba(245,181,68,.10)` | `rgba(245,181,68,.14)` | Bandeau d'avertissement |

### 2.5 Constantes dérivées

| Constante | Valeur | Usage |
|---|---|---|
| `COULEURS` | = palette sombre | Écrans toujours sombres seulement (ouverture, contrôle) |
| `DEGRADE_ACCENT` | `[#C76BFF, #8B5CF6]` | Boutons principaux, pastilles accent, bouton scan |
| `FOND_AFFICHE` | `#1B1226` | Fond des affiches générées (toujours sombre) |

### 2.6 Palettes hors `theme.ts` (à harmoniser)

Valeurs en dur relevées [vérifié] : 56 couleurs hexadécimales et 40 `rgba()` hors `theme.ts`.

| Emplacement | Valeurs | Statut |
|---|---|---|
| `ouverture/IntroEventX.tsx` | fuchsia `#D946EF` (second halo) | À rattacher au thème si réutilisé (`geometrieLogo.ts` et ses `COULEURS_LOGO`, retirés le 2026-11-15, sont archivés dans `src/fonc_obsolete/ouverture/`) |
| `navigation/FondVerre.tsx` | reflet `rgba(255,255,255,.12)` → transparent | Effet de lumière, identique dans les deux thèmes |
| `constants/verdicts.ts` (`COULEURS_VERDICT`) | valide `#0B7A45`, déjà scanné `#F5A524`, refusé `#B8202B`, autre porte `#1E5BB8`, encre `#130F1B` | Palette dédiée du mode contrôle, centralisée |
| `app/controle/*`, `components/controle/*` | surfaces `#1E1829`, `#221B2E`, `#2B2438`, `#3A3347` | À rattacher à `COULEURS_VERDICT` ou au thème |
| `constants/moyensPaiement.ts` | Orange `#FF7900`, Wave `#1DC8F2`, MTN `#FFCC00`, Moov `#0062CC` | Couleurs de marques tierces, légitime |
| `ui/FondAnime.tsx` | `#C76BFF`, `#8B5CF6`, `#5B21B6`, `#A855F7`, `#1E0B3B`, `#6366F1` | Doublons de tokens + teintes propres à l'animation |
| `ui/LogoReflet.tsx`, `evenements/PileALaUne.tsx`, `auth/FondCinematique.tsx`, `ui/BoutonVerre.tsx` | violet, blanc, `#08060C`, voiles `rgba` | Doublons de tokens à remplacer |
| `auth/ChampTelephone.tsx` | drapeau `#F77F00`, `#FFFFFF`, `#009E60` | Légitime |
| `donnees/*` | `couleurAmbiance` des événements | Donnée, pas un token |

## 3. Typographie

### 3.1 Familles (`TYPOGRAPHIE`) [vérifié]

| Token | Police | Graisse | Usage |
|---|---|---|---|
| `interface` | Plus Jakarta Sans | 400 | Texte courant |
| `interfaceMoyen` | Plus Jakarta Sans | 500 | Saisie des champs |
| `interfaceDemiGras` | Plus Jakarta Sans | 600 | Libellés, onglets inactifs, boutons secondaires |
| `interfaceGras` | Plus Jakarta Sans | 700 | Titres de cartes, bouton principal, onglet actif |
| `interfaceExtraGras` | Plus Jakarta Sans | 800 | Grands titres |
| `technique` | Space Mono | 400 | Codes, références, étapes (« ÉTAPE 1 / 3 »), métadonnées |
| `techniqueGras` | Space Mono | 700 | Badges chiffrés, montants techniques |

Une famille par graisse : avec une police personnalisée, `fontWeight` ne choisit pas la bonne graisse sur Android [vérifié : commentaire de `theme.ts`]. Plus aucune exception : la seule (le nom « EventX » de l'ancien écran d'ouverture) a disparu avec lui le 2026-11-15 [vérifié 2026-11-22].

### 3.2 Tailles (`TAILLES_POLICE`) [vérifié]

| Token | px | Usages relevés |
|---|---|---|
| `titre` | 28 | 10 |
| `sousTitre` | 15 | 17 |
| `bouton` | 16 | 23 |
| `corps` | 14 | 57 |
| `label` | 12 | 26 |

Tailles brutes fréquentes, hors tokens : 11 (22 fois au 2026-11-15, dont les libellés d'onglets retirés depuis), 13 (11), 10 (11), 15 (9), 14 (9), 18 (8), 20 (5), 17 (3), 44 (2) [vérifié]. **Recommandation** : ajouter des tokens pour 11, 18 et 20 (« légende », « titre de section », « titre de carte ») après validation d'équipe.

## 4. Espacements (`ESPACEMENTS`) [vérifié]

| Token | px |
|---|---|
| `xs` | 4 |
| `sm` | 8 |
| `md` | 16 |
| `lg` | 24 |
| `xl` | 32 |
| `xxl` | 48 |

Usages : `gap: ESPACEMENTS.sm` (68), `gap: ESPACEMENTS.md` (28), `paddingHorizontal: ESPACEMENTS.md` (15). Valeur brute fréquente : `paddingHorizontal: 20` (12 fois), `gap: 6`, `gap: 12` [vérifié]. La marge latérale des écrans n'est donc pas unifiée (16 ou 20).

## 5. Rayons (`RAYONS`) [vérifié]

| Token | px | Usage |
|---|---|---|
| `champ` | 16 | Champs, pastilles |
| `carte` | 20 | Cartes |
| `bouton` | 999 | Pilule |

Rayons bruts fréquents : 12, 20, 24, 19, 8, 4, 3. La pilule d'onglets et le cercle Recherche utilisent 32 (`HAUTEUR_BARRE_ONGLETS / 2`), la bulle 999 [vérifié].

## 6. Dimensions de référence [vérifié]

| Constante | Valeur | Fichier |
|---|---|---|
| `LARGEUR_MAX_CONTENU` | 520 px (maquettes : 402 px) | `theme.ts` |
| `HAUTEUR_BARRE_ONGLETS` | 64 | `navigation/BoutonsOnglets.tsx` |
| Position de la barre (Android, web) | `bottom = sécurité + 12`, retrait latéral ≥ 16 ; la pilule laisse 64 + 12 px à droite pour le cercle Recherche | `(tabs)/_layout.tsx` |
| Cercle Recherche / écart | 64 / 12 (`ECART_BOUTON_RECHERCHE`) | `navigation/BoutonRechercheOnglet.tsx` |
| Retrait de la capsule active | 6 (`RETRAIT_CAPSULE`) | `navigation/BulleOnglets.tsx` |
| Icônes de la barre iOS | PNG gabarit 25 / 50 / 75 px (1x / @2x / @3x) | `assets/images/onglets/` |
| Hauteur des boutons principaux | 52 | `ui/BoutonPrincipal.tsx` |
| `HAUTEUR_BARRE_HAUT` | 56 | `evenements/BarreHautEvenement.tsx` |
| `LARGEUR_CASE` / `ECART_CASES` | 40 / 8 | `auth/CasesCode.tsx` |
| Icône d'onglet / zone | 24 / 30×26 (22 avant le 2026-11-15) | `BoutonsOnglets.tsx` |
| Taille par défaut des pictogrammes | 22 | `ui/Icone.tsx` |
| Logo (viewBox) | 90 × 68 (`RATIO_LOGO`) | `ouverture/IntroEventX.tsx` |
| Logo de l'intro et de la splash native | 120 px de large (`LARGEUR_LOGO`, `imageWidth` d'`app.json`) | `IntroEventX.tsx`, `app.json` |

## 7. Mouvement

Aucun token de mouvement centralisé : chaque composant déclare ses constantes [vérifié]. Valeurs relevées :

| Usage | Valeur | Fichier |
|---|---|---|
| Bulle d'onglet (ressort) | `damping 15, stiffness 190, mass 0.9` ; étirement 120 ms, 40 % de la distance, max 48 px | `BulleOnglets.tsx` |
| Icône d'onglet | saut à 1,35 en 140 ms puis ressort `damping 12, stiffness 220, mass 0.7` | `BoutonsOnglets.tsx` |
| Pression d'onglet | ressort `damping 18, stiffness 320`, échelle 0,9 | `BoutonsOnglets.tsx` |
| Pile « À la une » | ressort `damping 17, stiffness 170` ; sortie 200 ms ; fondu 260 ms | `PileALaUne.tsx` |
| Feuilles du bas | entrée `SlideInDown` 320 ms `Easing.out(cubic)` ; ressort `damping 18` | `FeuilleBas.tsx` (dont `FeuilleLocalisation`, `FeuilleDate`, `FeuilleFiltres`) |
| Entrées d'écran d'auth | `FadeInDown` 500 ms, décalage 80 ms + 90 ms par rang | `GabaritAuth.tsx` |
| Reflet du logo | passage 750 ms toutes les 3 s | `LogoReflet.tsx` |
| Squelettes | reflet 1 300 ms en boucle | `Squelette.tsx` |
| Vidéo de bienvenue | fondu 700 ms | `FondCinematique.tsx` |
| Écran d'ouverture | logo 1,12 en 280 ms → 0,92 en 140 ms → ×10 en 380 ms ; halo 420 ms ; voile après 420 ms (380 ms) ; logo après 520 ms (280 ms) ; sobre : fondu 250 ms ; départ forcé 4 s, retrait 6 s | `IntroEventX.tsx` |
| Cercle Recherche (pression) | ressort `damping 18, stiffness 320`, échelle 0,9 | `BoutonRechercheOnglet.tsx` |

**Recommandation** : regrouper ces valeurs dans un `MOUVEMENT` de `theme.ts` (durées et ressorts nommés) lors d'une prochaine refonte (non fait pendant la phase 3), sans changer les valeurs existantes sans validation.
