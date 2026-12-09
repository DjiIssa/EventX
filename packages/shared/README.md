# @eventx/shared

Code partagé entre les applications d'EventX (`apps/mobile`, et plus tard `apps/web`).

| Dossier | Contenu | Import |
|---|---|---|
| `src/types/` | Interfaces : `auth`, `evenement`, `billetterie`, `billets`, `controle`, `recherche` | `@eventx/shared/types/evenement` |
| `src/utils/` | Fonctions pures : `format` (dates, FCFA), `telephone`, `calendrier`, `localisation`, `evenement`, `carte`, `panier`, `recherche`, `correspondance`, `validation`, `codeBillet`, `messagesErreurAuth`, `couleur` (mélange de teintes, refonte P2) | `@eventx/shared/utils/format` |
| `src/hooks/` | Hooks React sans React Native : `useRequete`, `useValeurDifferee`, `useDecompte`, `useMinuteurReservation`, `useActionAchat` | `@eventx/shared/hooks/useRequete` |
| `src/donnees/` | Données de référence : `pays` (250 pays, fichier généré) | `@eventx/shared/donnees/pays` |

## Règles

- **Aucun import de `react-native`, d'`expo-*` ni de l'alias `@/`** (propre à chaque application). Entre
  fichiers du paquet : chemins relatifs (`../types/evenement`).
- Le paquet est lu **en TypeScript source** (pas de compilation) : Metro et TypeScript suivent le champ
  `exports` de `package.json`. Un nouveau dossier de `src/` doit y être déclaré.
- `react` est une dépendance « pair » : l'application fournit son exemplaire. La version de développement est
  la même que celle de l'app (19.3.0), pour éviter deux copies de React.
- Pas encore partagés : les appels à l'API (`services/` du mobile), parce qu'ils dépendent du stockage
  sécurisé d'Expo et des données de démonstration (images). À extraire dans `src/api/` quand le site web
  commencera, avec le stockage des jetons passé en paramètre (`expo-secure-store` sur mobile, cookie sur le
  web).

Vérification : `pnpm --filter @eventx/shared typecheck`.
