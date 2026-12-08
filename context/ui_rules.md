# Règles d'implémentation de l'interface

> Vérifié le **2026-11-15** ; mis à jour le **2026-11-22** (nouvelle intro, barres d'onglets par plateforme). Légende : voir [project_overview.md](project_overview.md).
> Ce document répond à **« comment coder l'interface ? »** : thème, styles, animations, gestes, performance, plateformes.
> Les règles de **conception** (composition, interactions, contenus) sont dans [ui_regles.md](ui_regles.md). Les valeurs sont dans [ui_tocken.md](ui_tocken.md).
> Chaque règle porte un statut : **Appliquée** (respectée dans le code), **Partielle** (des exceptions existent), **Recommandée** (pas encore une règle d'équipe).

## 1. Thème et styles

| # | Règle | Statut |
|---|---|---|
| R1 | Tout style qui dépend d'une couleur passe par `creerStyles((COULEURS) => ({ … }))` de `hooks/useTheme.ts`, appelé en haut du composant (`const styles = useStyles()`). | Appliquée (71 fichiers) |
| R2 | Une couleur passée en prop (icône, dégradé, `tintColor`) se lit avec `useCouleurs()`. | Appliquée |
| R3 | `StyleSheet.create` seulement s'il n'y a **aucune** couleur du thème. | Appliquée (21 fichiers) |
| R4 | L'export statique `COULEURS` (palette sombre) est réservé aux écrans toujours sombres : ouverture, contrôle. | Appliquée |
| R5 | Les écrans posés sur vidéo ou photo de nuit (bienvenue, auth) sont enveloppés dans `ThemeSombreForce` : les composants partagés passent en sombre sans variante dédiée. | Appliquée |
| R6 | Tokens uniquement depuis `constants/theme.ts`. | **Partielle** : couleurs et tailles brutes subsistent (voir [ui_tocken.md](ui_tocken.md) §2.6, §3.2, §4) |
| R7 | Jamais `fontWeight` : choisir la famille de `TYPOGRAPHIE` qui porte la graisse. | Appliquée dans le code en service (seule exception : l'ancien `EcranOuverture.tsx`, archivé dans `src/fonc_obsolete/ouverture/`) |
| R8 | Ombres avec la propriété `boxShadow` (chaîne CSS), valeurs du thème (`ombreCarte`, `ombreBarre`). | Appliquée |

Exemple réel (`ui/BoutonPrincipal.tsx`) :
```tsx
const useStyles = creerStyles((COULEURS) => ({
  libelle: {
    fontSize: TAILLES_POLICE.bouton,
    fontFamily: TYPOGRAPHIE.interfaceGras,     // la graisse vient de la famille
    color: COULEURS.texteBoutonPrincipal,
  },
}));
```

Comment ça marche : `creerStyles` crée au plus **deux** feuilles de style (sombre et claire), une seule fois chacune, et le hook renvoie celle du thème affiché [vérifié]. Changer de thème ne recrée donc aucun style.

## 2. Animations (Reanimated 4)

| # | Règle | Statut |
|---|---|---|
| A1 | Valeurs partagées lues et écrites avec `.get()` / `.set()`, jamais `.value` (React Compiler). | Appliquée (0 `.value`) |
| A2 | Animer seulement `transform` et `opacity` quand c'est possible : ils sont calculés sur le thread UI sans relancer la mise en page. | Partielle : la bulle d'onglet anime `left`, `top`, `width`, `height` |
| A3 | Une fonction appelée depuis un worklet est marquée `"worklet"` et déclarée **avant** son appelant. | Aucun cas dans le code en service (seul exemple : l'ancien `EcranOuverture`, archivé dans `src/fonc_obsolete/`) ; règle maintenue |
| A4 | Revenir au thread JS en fin d'animation avec `scheduleOnRN(fonction, argument)`. | Appliquée |
| A5 | Respecter « réduire les animations » : `useReducedMotion()` → état final immédiat ou variante sobre. | Partielle : 11 fichiers ; `Squelette` ne le teste pas (ni `BoutonScan`, archivé dans `src/fonc_obsolete/`) |
| A6 | Une animation longue et orchestrée se pilote par une **horloge** (`temps`, `sortie`) dont chaque élément dérive sa progression, plutôt qu'une chaîne de minuteries. Une animation courte peut enchaîner `withSequence` / `withDelay` sur quelques valeurs partagées. | Recommandation (l'ancien `EcranOuverture` l'appliquait). `IntroEventX` (≈ 0,8 s) utilise la seconde forme |
| A7 | Annuler les animations au démontage (`cancelAnimation`) et arrêter les boucles quand l'écran n'est plus visible. | Appliquée (`IntroEventX`, `FondAnime`) |
| A8 | `reduceMotion: ReduceMotion.Never` seulement quand le composant gère lui-même la variante sobre (sinon Reanimated saute à la fin et coupe le fondu). | Appliquée (`IntroEventX`) |
| A9 | Constantes de mouvement nommées en tête de fichier (`RESSORT`, `DUREE_…`). | Appliquée ; centralisation dans `theme.ts` **recommandée** |

Exemple réel (`navigation/BoutonsOnglets.tsx`) : saut puis ressort, état final direct si RM.
```tsx
useEffect(() => {
  const cible = isFocused ? 1 : 0;
  if (reduire) { actif.set(cible); return; }
  actif.set(
    isFocused
      ? withSequence(withTiming(1.35, { duration: 140 }), withSpring(1, RESSORT_ICONE))
      : withSpring(0, RESSORT_ICONE),
  );
}, [isFocused, reduire, actif]);
```

## 3. Gestes

| # | Règle | Statut |
|---|---|---|
| G1 | Gestes continus (balayage, glissé de feuille) avec React Native Gesture Handler, sur le thread natif. | Appliquée (3 composants) |
| G2 | Nouveau code : hooks de Gesture Handler 3 (`usePanGesture`…), `Gesture.Pan()` étant déprécié [officiel]. | **Recommandée** ; le code existant utilise encore `Gesture.Pan()` |
| G3 | `PanResponder` seulement quand un geste doit cohabiter avec les appuis d'un composant tiers. | Partielle : utilisé par la barre d'onglets (cohabitation avec les `TabTrigger`) |
| G4 | Un geste ne prend la main qu'après un vrai mouvement (seuil, direction dominante) pour ne pas voler les appuis. | Appliquée (8 px dans la barre d'onglets) |
| G5 | Retour haptique via `lib/vibration.ts` uniquement (`vibrerSelection`, `vibrerLeger`, `vibrerSucces`), jamais `expo-haptics` directement. | Appliquée |

## 4. Navigation et composants

| # | Règle | Statut |
|---|---|---|
| N1 | Chaque écran dessine son propre en-tête (`headerShown: false`). | Appliquée |
| N2 | `TabTrigger` enfants directs de `TabList` ; tout contexte de la barre posé **autour** de `<Tabs>` ; ce qui n'est pas un onglet (cercle Recherche, fond en verre) peut vivre dans `<Tabs>`, le routeur l'ignore. | Appliquée |
| N3 | Un écran à onglets réserve `HAUTEUR_BARRE_ONGLETS` + marge de sécurité en bas de son contenu. | Appliquée (jugé correct aussi sous la barre native iOS, 2026-11-22) |
| N3 bis | Quand une implémentation entière diffère selon la plateforme, utiliser un fichier par plateforme (`_layout.ios.tsx` à côté de `_layout.tsx`) ; pour une petite différence, `Platform.OS` dans le même fichier (`FLOU_ACTIF`). | Appliquée |
| N3 ter | Barre native iOS (`NativeTabs`) : icônes PNG gabarit (blanches, 1x/@2x/@3x), libellés `hidden`, thème imposé par `unstable_nativeProps={{ colorScheme }}`. Revérifier `unstable_nativeProps` à chaque mise à jour d'Expo Router. | Appliquée |
| N4 | Entre étapes d'auth : `router.replace` (pas d'empilement). Après connexion : `terminerAuthentification(retour)`. | Appliquée |
| N5 | Un élément non branché n'est pas affiché : drapeau dans `constants/fonctionnalites.ts`. | Appliquée |

## 5. Performance

| # | Règle | Statut |
|---|---|---|
| P1 | Images et SVG avec `expo-image` (cache, `tintColor`). | Appliquée |
| P2 | Flou pré-calculé en image (`halo-doux.png`) plutôt que flou en temps réel. | Appliquée (`FondAnime`, `LogoReflet`, `PileALaUne`) |
| P3 | Listes longues virtualisées (`ListeResultats`). | Appliquée |
| P4 | Ne monter un élément coûteux que lorsqu'il sert (ex. : les moitiés de l'ancien écran d'ouverture n'étaient montées qu'à la sortie ; `FondAnime` s'arrête hors écran ; l'intro est démontée dès sa fin). | Appliquée |
| P5 | Vidéo embarquée ré-encodée (720×1280, H.264, sans son, ≤ 2 Mo, poster JPEG) ; pause quand l'écran est masqué. | Appliquée |
| P6 | Pas de rendu React pendant une animation : tout passe par les valeurs partagées. | Appliquée |

## 6. Plateformes et responsive

| # | Règle | Statut |
|---|---|---|
| W1 | Contenu limité à `LARGEUR_MAX_CONTENU` (520 px), centré sur grand écran ; la barre d'onglets se recentre avec le même calcul. | Appliquée (26 usages) |
| W2 | Variante web d'un composant natif par fichier `.web.tsx`. | Appliquée (`CarteLieu`) |
| W3 | Web statique : rendre « clair » pendant l'hydratation (géré par `useNomTheme`), ne pas contourner. | Appliquée |
| W4 | Tester avec une grande taille de police système (certaines hauteurs sont fixes) ; `allowFontScaling={false}` seulement pour un élément de marque (aucun cas actuel : l'intro n'affiche plus de texte). | Partielle |
| W5 | Orientation portrait uniquement (`app.json`). | Appliquée |

## 7. Accessibilité technique

- Rôles explicites [vérifié] : `button` (47), `header` (21), `alert` (7), `link` (6), `radio` / `radiogroup`, `tablist` / `tab` + `selected`, `timer`, `search`, `image`, `checkbox` (`PuceOption` en mode `case`), `adjustable` (pile « À la une »). Aucun `progressbar`, contrairement à la liste d'`AGENTS.md` §7.
- `accessibilityLabel` sur toute icône seule ; `hitSlop` sur les petites cibles (21 usages) [vérifié].
- Éléments décoratifs : `pointerEvents="none"` et non accessibles [vérifié].
