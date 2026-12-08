# Normes de code

> Vérifié le **2026-11-15** ; tailles de fichiers et exemples mis à jour le **2026-11-22**. Légende : voir [project_overview.md](project_overview.md).
> La référence normative du mobile reste `apps/mobile/AGENTS.md` (§6, §7, §9, §10). Ce document la résume, la confronte au code et précise ce qui est **appliqué**, **partiellement appliqué** ou seulement **recommandé**.
> Les règles de style d'interface sont dans [ui_rules.md](ui_rules.md).

## 1. Langue et nommage

| Élément | Convention | Exemple réel | Statut |
|---|---|---|---|
| Langue | Français, **sans accents** dans les identifiants ; accents dans les commentaires et les textes | `recupererEvenement`, `// Ville choisie sur l'Accueil` | Appliqué [vérifié] |
| Composant | `PascalCase`, nom = fichier | `CarteALaUne.tsx` → `CarteALaUne` | Appliqué |
| Écran (route) | Fichier en minuscules ou `[parametre]`, export `default` | `app/billet/[commande].tsx` | Appliqué |
| Hook | `use` + `PascalCase` | `useMinuteurReservation` | Appliqué |
| Fonction | `camelCase`, verbe à l'infinitif | `formaterMontant`, `vibrerSelection` | Appliqué |
| Constante de module | `MAJUSCULES_SOULIGNEES` | `DELAI_MAXIMAL_MS`, `HAUTEUR_BARRE_ONGLETS` | Appliqué |
| Type / interface | `PascalCase`, `Props` pour les props locales | `interface Props`, `type StatutSession` | Appliqué |
| Contexte React | `Contexte` + nom, fournisseur `Fournisseur` + nom | `ContexteSession`, `FournisseurSession` | Appliqué |
| Variante web | suffixe `.web.tsx` | `CarteLieu.web.tsx` | Appliqué |

## 2. Organisation des fichiers

- Un composant par fichier, rangé par domaine dans `components/<domaine>/` (`achat`, `auth`, `billets`, `controle`, `evenements`, `navigation`, `ouverture`, `preferences`, `recherche`, `session`, `theme`, `ui`) [vérifié].
- `ui/` ne contient que des briques génériques sans logique métier [vérifié].
- Logique pure dans `packages/shared/src/utils/` (`@eventx/shared/utils/…`, aucun import React Native ni Expo ; le `lib/` du mobile ne garde que `qr`, `retour`, `vibration`), types dans `@eventx/shared/types/…`, accès aux données dans `services/`, état d'écran dans `hooks/` (hooks React purs dans `@eventx/shared/hooks/…`) [vérifié 2026-12-08].
- Chercher un équivalent existant avant de créer un fichier [doc].
- Extraire dès **200-250 lignes** [doc]. Dépassements actuels : `PileALaUne.tsx` (346), `EcranVerdict.tsx` (300), `FondAnime.tsx` (281), `SuggestionsRecherche.tsx` (270), `app/(tabs)/index.tsx` (≈ 270, les nouvelles sections étant extraites en composants) [vérifié 2026-11-23 ; `BoutonsOnglets.tsx` est passé à 197 lignes après l'archivage de `BoutonScan` ; `EcranOuverture.tsx` (833), remplacé par `IntroEventX.tsx` (206), est archivé dans `src/fonc_obsolete/`, hors de ce décompte].
- **Ne jamais supprimer une fonctionnalité abandonnée** (règle de l'utilisateur, 2026-11-22) : la déplacer dans `src/fonc_obsolete/`, ou l'y extraire en composant autonome si elle vivait dans un autre fichier, et ajouter une ligne à `src/fonc_obsolete/README.md` (date, ancien emplacement, raison, comment la réactiver). Ce code doit continuer de compiler ; l'app en service ne l'importe jamais.
- Imports par alias : `@/*` → `src/*`, `@/assets/*` → `assets/*` [vérifié : `tsconfig.json`].

## 3. Structure d'un composant

Ordre observé dans le code [vérifié] :

```tsx
// 1. imports : bibliothèques, puis alias @/ (ligne vide entre les deux groupes)
import { Pressable, Text } from "react-native";

import { TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

// 2. props typées, commentées si le nom ne suffit pas
interface Props {
  libelle: string;
  desactive?: boolean; // valeur par défaut donnée dans la signature
}

// 3. JSDoc qui explique le RÔLE et le POURQUOI, pas le comment
/** Bouton pilule en dégradé violet (action principale d'un écran). */
export function BoutonPrincipal({ libelle, desactive = false }: Props) {
  const styles = useStyles();
  return (/* … */);
}

// 4. styles en bas du fichier
const useStyles = creerStyles((COULEURS) => ({ /* … */ }));
```

- Exports **nommés** pour les composants ; `export default` seulement pour les écrans de `app/` (exigé par Expo Router) [vérifié].
- Commentaires en français, sur le *pourquoi* (décision, contrainte, lien vers une maquette ou un audit) [vérifié].

## 4. TypeScript

- Mode `strict`, ne jamais l'assouplir [vérifié : `tsconfig.json`].
- Aucun `any`, `@ts-ignore`, `@ts-expect-error` ni `eslint-disable` dans `src/` [vérifié : recherche à 0 résultat]. Toute exception doit être justifiée en commentaire [doc].
- Particularités React Native 0.88 : `StyleSheet.NamedStyles` n'existe plus (remplacé par le type local `StylesNommes` de `useTheme.ts`), les refs de champ sont typées `TextInputInstance` [vérifié].
- Unions de chaînes plutôt qu'`enum` : `"verification" | "invite" | "connecte"` [vérifié].

## 5. Gestion des erreurs

Modèle de l'authentification, à reproduire pour toute nouvelle API [vérifié] :

1. `services/client.ts` : seul `fetch` du projet, délai maximal 15 s (`AbortController`), transforme toute réponse d'erreur en `ErreurAuth` portant un **code stable** (`codeIncorrect`, `tropDeTentatives`, `reseau`, `serveur`…).
2. Le mobile lit le **statut HTTP et `error.code`**, jamais `error.message` du serveur [doc + vérifié].
3. `hooks/useOperationAuth.ts` : exécute l'opération avec un signal d'annulation, convertit l'erreur en `ErreurAffichee`, annule tout au démontage (évite les navigations « fantômes »).
4. `@eventx/shared/utils/messagesErreurAuth.ts` : traduit chaque code en phrase utilisateur (tutoiement, action possible).
5. Erreur inconnue → code générique `serveur` ; jamais de message technique affiché.

Autres règles :
- Requête de données : `useRequete` puis `EtatChargement` / `EtatErreur` (avec « Réessayer ») [vérifié].
- Effets secondaires non essentiels (vibrations, stockage local) : échec silencieux explicite (`silencieux(...)`, `.catch(() => {})`) [vérifié].
- Aucun `console.*` dans `src/` [vérifié] ; ne jamais journaliser de code, jeton, mot de passe ou donnée personnelle [doc].

## 6. Asynchronisme et cycle de vie

- Annuler requêtes, minuteries et animations au démontage (`AbortController`, `clearTimeout`, `cancelAnimation`) [vérifié].
- Réponses obsolètes ignorées (recherche : délai de 300 ms, `useValeurDifferee`) [doc + vérifié].
- Pas de `setState` dans un effet quand la valeur peut être dérivée du rendu (exemple : `peutDemarrer = affichee && (pret || attenteDepassee)` dans `IntroEventX`) [vérifié].

## 7. Sécurité (rappel)

Interdits [doc] : secret en dur ; commit de `.env` ; confiance dans un rôle, un prix ou un statut venant du client ; code OTP « maître » ; désactivation de TypeScript ou ESLint ; données simulées hors de `donnees/`. Toute variable `EXPO_PUBLIC_*` est publique.

## 8. Dépendances

- **pnpm uniquement** ; `npx expo install` pour les paquets natifs, versions alignées sur Expo 58 [doc].
- `pnpm install` à la **racine** (espace de travail : un seul `pnpm-lock.yaml`) ; `pnpm add` / `npx expo install` dans le dossier du paquet concerné. Sous Windows, depuis PowerShell (liens `node_modules` valides) ; installation en copies imposée par `pnpm-workspace.yaml` [vérifié 2026-12-08].
- Vérifier le `pnpm-lock.yaml` de la racine après tout ajout ; n'ajouter que le nécessaire [doc].

## 9. Vérification avant de déclarer une tâche terminée

```bash
# à la racine du dépôt (monorepo pnpm)
pnpm typecheck          # tsc --noEmit dans apps/mobile puis packages/shared, doit sortir en 0
pnpm lint               # expo lint du mobile, doit sortir en 0
pnpm mobile             # lance Metro, pour tout changement d'interface (C:\ en majuscule sous Windows)
```
Backend : `python manage.py test accounts` et `python manage.py makemigrations --check --dry-run` [doc]. Dire explicitement ce qui n'a pas pu être testé (appareil réel, backend arrêté).

## 10. Git

- Branche `feature/xxx` ou `fix/xxx` → PR → revue → fusion ; aucun travail direct ni commit sur `main` sans accord commun [vérifié : `README.md`].
- Ni commit ni push sans demande explicite [doc].
- Messages au format **Conventional Commits** (`feat(achat): …`) [doc]. **Partiellement appliqué** : les derniers commits (`443e504`, `e182977`, `05ad243`) ne le suivent pas [vérifié].
- Avant une fusion, vérifier `git merge-base` (historiques disjoints entre `main` et d'anciennes branches) [doc].

## 11. Outillage absent

Aucun Prettier, aucun test mobile, aucune CI [vérifié]. Le formatage repose sur VS Code (`source.fixAll`, `organizeImports`, `sortMembers` à l'enregistrement, `apps/mobile/.vscode/settings.json`) [vérifié].
