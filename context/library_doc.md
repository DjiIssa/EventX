# Bibliothèques

> Versions lues dans `apps/mobile/package.json` et `api/requirements.txt` le **2026-11-15** [vérifié] ; ajout d'`expo-blur` et usages de navigation mis à jour le **2026-11-22**.
> « Usage réel » = nombre de fichiers de `src/` qui importent le paquet [vérifié par recherche].
> Légende : voir [project_overview.md](project_overview.md).

> ⚠️ **Expo 58** est récent : consulter https://docs.expo.dev/versions/v58.0.0/ avant d'utiliser une API Expo, sans se fier à une connaissance d'une version antérieure [doc].

## 1. Socle mobile

| Paquet | Version | Rôle | Usage réel |
|---|---|---|---|
| `expo` | ~58.0.17 | SDK, outillage | Socle |
| `react` / `react-dom` | 19.3.0 | React ; `react-dom` pour l'export web | Socle |
| `react-native` | 0.88.0 | Rendu natif | Socle |
| `react-native-web` | ~0.21.4 | Rendu web de l'app Expo | Pas d'import direct (utilisé par Expo) [déduction] |
| `typescript` | ~6.0.3 | Typage strict | Socle |
| `eslint` + `eslint-config-expo` | ^9.39.5 / ~58.0.4 | Lint (`expo lint`, config plate `eslint.config.js`) | Socle |

Options Expo actives dans `app.json` : `typedRoutes` (routes typées) et `reactCompiler` (mémoïsation automatique) [vérifié]. Conséquence du React Compiler : lire et écrire les valeurs partagées Reanimated avec `.get()` / `.set()` (voir §3).

## 2. Navigation

| Paquet | Version | Rôle | Usage réel |
|---|---|---|---|
| `expo-router` | ~58.0.25 | Routage par fichiers, `Stack`, `router`, `useLocalSearchParams` | 33 fichiers |
| `expo-router/ui` | (inclus) | Onglets **headless** : `Tabs`, `TabList`, `TabTrigger`, `TabSlot` (barre Android et web) | `(tabs)/_layout.tsx`, `BoutonsOnglets.tsx` |
| `expo-router/native-tabs` | (inclus) | Barre d'onglets **native** : `NativeTabs`, `Trigger`, `Icon`, `Label`, `Badge`, `role="search"` (barre iOS) | `(tabs)/_layout.ios.tsx` |
| `expo-router/html` | (inclus) | Document HTML web (`+html.tsx`) | 1 |
| `react-native-screens` | ~4.30.0 | Écrans natifs sous la pile ; fabrique la barre de `NativeTabs` (`TabsHost`, dont la prop `colorScheme` passée par `unstable_nativeProps`) | Pas d'import direct [vérifié] |
| `react-native-safe-area-context` | ~5.10.1 | Marges de sécurité (encoche, barre d'accueil) | 15 |
| `expo-linking` | ~58.0.14 | Liens profonds (`eventxapp://`) | Pas d'import direct [déduction : dépendance du routeur] |

Exemple réel : un `TabTrigger` qui délègue son rendu à un composant maison grâce à `asChild` (`app/(tabs)/_layout.tsx`) :

```tsx
<TabTrigger name="billets" href="/billets" asChild>
  <BoutonOnglet route="/billets" icone="billet" libelle="Billets" badge={nombreAVenir} />
</TabTrigger>
```
Le `TabTrigger` injecte dans `BoutonOnglet` les props `isFocused`, `onPress`, `onPressIn`… (type `TabTriggerSlotProps`) [vérifié].

Exemple réel de barre native (`app/(tabs)/_layout.ios.tsx`) :

```tsx
<NativeTabs unstable_nativeProps={{ colorScheme: sombre ? "dark" : "light" }}>
  <NativeTabs.Trigger name="billets">
    <NativeTabs.Trigger.Icon src={ICONE_BILLETS} />
    <NativeTabs.Trigger.Label hidden>Billets</NativeTabs.Trigger.Label>
    <NativeTabs.Trigger.Badge hidden={nombreAVenir === 0}>{…}</NativeTabs.Trigger.Badge>
  </NativeTabs.Trigger>
  <NativeTabs.Trigger name="chercher" role="search">…</NativeTabs.Trigger>
</NativeTabs>
```

Limites constatées [vérifié, 2026-11-15] :
- Le Liquid Glass fonctionne dans Expo Go sur iOS 26.
- `unstable_nativeProps` peut changer à toute mise à jour d'Expo Router.
- `minimizeBehavior` (réduction au défilement) exige que la liste soit trouvable par le premier enfant de chaque vue. `ScrollViewMarker` (`react-native-screens/experimental`), qui lève cette contrainte, plante dans Expo Go : son composant natif en est absent.

## 3. Animation et gestes

| Paquet | Version | Rôle | Usage réel |
|---|---|---|---|
| `react-native-reanimated` | 4.7.1 | Animations sur le thread UI : valeurs partagées, styles animés, ressorts, animations d'entrée | 27 fichiers |
| `react-native-worklets` | 0.13.0 | Moteur des worklets de Reanimated 4 ; `scheduleOnRN` pour rappeler le thread JS | 5 fichiers |
| `react-native-gesture-handler` | ~3.3.0 | Gestes natifs (balayages) | 4 fichiers |
| `expo-linear-gradient` | ~58.0.3 | Dégradés (boutons, voiles, traits de lumière) | 18 fichiers |

### 3.1 Reanimated : schéma utilisé partout [vérifié]

```tsx
const actif = useSharedValue(0);                          // valeur vivant sur le thread UI
useEffect(() => {
  actif.set(withSpring(isFocused ? 1 : 0, RESSORT));      // .set(), jamais .value =
}, [isFocused]);
const style = useAnimatedStyle(() => ({                    // recalculé sur le thread UI
  transform: [{ scale: 1 + 0.12 * actif.get() }],         // .get(), jamais .value
}));
return <Animated.View style={style} />;
```

- `.get()` / `.set()` : forme compatible avec le React Compiler, documentée par Reanimated [officiel : [useSharedValue](https://docs.swmansion.com/react-native-reanimated/docs/core/useSharedValue)]. `.value` reste valide pour la bibliothèque mais n'est pas suivi par le compilateur ; la règle d'équipe l'interdit [doc].
- Animateurs utilisés : `withTiming`, `withSpring`, `withSequence`, `withDelay`, `withRepeat`, `Easing`, `cancelAnimation`, `ReduceMotion`, `useReducedMotion` [vérifié].
- Animations d'entrée déclaratives : `FadeIn` (7), `FadeInDown` (10), `FadeOut` (5), `SlideInDown` (2) [vérifié].
- Fonction appelée dans un worklet : directive `"worklet"` et déclaration **avant** la fonction qui l'appelle (pas de remontée) [doc : règle d'`AGENTS.md` ; aucune fonction `"worklet"` dans le code en service ; seul exemple : l'ancien `EcranOuverture.tsx`, archivé dans `src/fonc_obsolete/ouverture/`, vérifié le 2026-11-22].
- Retour au thread JS en fin d'animation : `scheduleOnRN(onTerminee)` dans le rappel de `withTiming` (`IntroEventX.tsx`), aussi dans `PileALaUne`, `BarreHautEvenement` et `RoueChoix` (vibration et `onChange` à chaque cran, depuis une `useAnimatedReaction`) [vérifié 2026-12-07 ; `FeuilleChoixVille`, qui en utilisait aussi, est archivée].

### 3.2 Gesture Handler 3

- Racine obligatoire : `GestureHandlerRootView` dans `app/_layout.tsx` [vérifié].
- API utilisée : `Gesture.Pan()` + `GestureDetector` (`PileALaUne`, `FeuilleBas` ; `FeuilleChoixVille`, archivée le 2026-12-07) [vérifié]. En version 3, `Gesture.Pan()` est **déprécié** au profit du hook `usePanGesture({ ... })` (objet de configuration au lieu de la chaîne de méthodes ; `onActivate` / `onDeactivate`) [officiel : [Upgrading to 3](https://docs.swmansion.com/react-native-gesture-handler/docs/guides/upgrading-to-3/)]. Aucune date de retrait annoncée [officiel].
- La barre d'onglets (`BulleOnglets.tsx`) utilise aussi le `PanResponder` de React Native (thread JS) [vérifié 2026-12-07].

## 4. Médias et interface

| Paquet | Version | Rôle | Usage réel |
|---|---|---|---|
| `expo-image` | ~58.0.16 | Images et **SVG** (pictogrammes, logo), `tintColor` | 13 |
| `expo-video` | ~58.0.12 | Vidéo de fond de la bienvenue (`FondCinematique`) | 1 |
| `expo-font` | ~58.0.9 | Chargement des polices (`useFonts`) | 1 |
| `@expo-google-fonts/plus-jakarta-sans` | ^0.4.2 | Police d'interface (400 à 800) | `constants/polices.ts` |
| `@expo-google-fonts/space-mono` | ^0.4.2 | Police technique (400, 700) | `constants/polices.ts` |
| `expo-splash-screen` | ~58.0.11 | Splash native : `preventAutoHideAsync`, `hide` ; plugin dans `app.json` (`splash-logo.png`, largeur 120, fond `#08060C`) | 2 |
| `expo-blur` | ~58.0.6 | Verre de la barre Android et web : `BlurView` + `BlurTargetView` (méthode `dimezisBlurViewSdk31Plus`). Ajouté le 2026-11-15 avec l'accord de l'utilisateur. Flou coupé sur Android (saccades) par `FLOU_ACTIF` | 2 |
| `expo-status-bar` | ~58.0.4 | Couleur de la barre d'état | 6 |
| `expo-system-ui` | ~58.0.6 | Couleur de fond système | Pas d'import [déduction : sert à `userInterfaceStyle: "automatic"` sur Android, à confirmer] |

Exemple réel (`components/ui/Icone.tsx`) : un SVG local teinté par `expo-image`.
```tsx
<Image source={ICONES[nom]} style={{ width: taille, height: taille }} tintColor={couleur} />
```

## 5. Fonctions natives

| Paquet | Version | Rôle | Usage réel |
|---|---|---|---|
| `expo-secure-store` | ~58.0.2 | Jetons de session, préférences | 3 |
| `expo-haptics` | ~58.0.7 | Retours haptiques (`lib/vibration.ts` : sélection, léger, succès) | 1 |
| `expo-camera` | ~58.0.12 | Lecture des QR (mode contrôle) | 2 |
| `expo-brightness` | ~58.0.2 | Luminosité maximale sur « Mon billet » | 1 |
| `react-native-maps` | 1.29.11 | Carte du lieu (Apple Maps iOS, Google Maps Android ; clé Android absente) | 1 |
| `qrcode` + `@types/qrcode` | 1.5.4 / 1.5.6 | Calcul de la matrice QR (`lib/qr.ts`, `motifQr`), dessinée en vues sous forme de points ronds (`CodeQr`, 2026-11-23) | 1 |
| `expo-web-browser` | ~58.0.6 | Plugin déclaré dans `app.json` | Pas d'import |

## 6. Installées sans usage dans `src/`

`@expo/ngrok`, `@expo/ui`, `expo-glass-effect`, `expo-symbols`, `expo-device`, `expo-constants` [vérifié : 0 import]. `expo-constants` est une dépendance d'Expo Router [déduction]. `@expo/ngrok` sert probablement au tunnel `expo start --tunnel` [déduction]. Les autres sont candidates au retrait, après vérification par l'équipe (non fait).

> `expo-glass-effect` n'a pas servi à la phase 3 : sur Android et le web, `GlassView` n'est qu'une simple `View` [vérifié dans son code], et sur iOS la barre native (`NativeTabs`) produit déjà le Liquid Glass. Il reste candidat au retrait.

## 7. Annoncées mais non installées

NativeWind, TanStack Query, Zustand, React Hook Form, Zod, Clerk, Sentry, Expo Notifications, `expo-location`, Lottie, Skia [vérifié : absentes de `package.json`]. Ne pas écrire de code qui les suppose. **Pas de Clerk** : l'identité vient uniquement de l'API Django [doc].

## 8. Backend

| Paquet | Version | Rôle |
|---|---|---|
| Django | 6.1.2 | Cadre web |
| djangorestframework | 3.18.3 | API (DRF 3.15 incompatible avec Django 6.1) |
| djangorestframework-simplejwt | 5.5.1 | JWT, rotation, liste noire |
| django-axes | 8.3.1 | Protection contre la force brute |
| django-auditlog | 3.4.1 | Journal d'audit |
| django-cors-headers | 4.9.0 | CORS (version web) |
| django-environ | 0.14.0 | Variables d'environnement |
| psycopg[binary] | 3.3.6 | PostgreSQL |
| pyotp | 2.9.0 | Codes à usage unique (ancien flux email) [déduction] |
| requests | 2.32.3 | Appels Infobip |
| argon2-cffi | 23.1.0 | Hachage des mots de passe |

Versions testées ensemble le 2026-10-23 avec Python 3.14 [doc : commentaire de `requirements.txt`].

## 9. Web (prévu, non installé)

Next.js (16.4.3 relevée sur npm le 2026-10-27, Node ≥ 20.9.0) ; styles CSS Modules recommandés (D8) ; Vitest et Playwright proposés (D9) [doc : audit Web V1]. Node 22.23.2 et pnpm 11.18.0 installés sur le poste [vérifié].
