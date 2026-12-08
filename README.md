INTERDICTION DE FAIRE UN COMMIT SUR LE MAIN SANS PASSER PAR UN ACCORD COMMUN

# EventX

Billetterie événementielle (Côte d'Ivoire, FCFA). Monorepo pnpm, réorganisé le 2026-12-08.

```text
EventX-app/
├── apps/
│   ├── mobile/              Application React Native (Expo 58) : @eventx/mobile
│   └── web/                 Site web (Next.js prévu, pas encore commencé)
├── packages/
│   └── shared/              Code partagé : @eventx/shared
│       └── src/
│           ├── types/       Interfaces TypeScript (Evenement, Billetterie, Auth…)
│           ├── utils/       Fonctions pures (formats de date et FCFA, téléphone, calendrier…)
│           ├── hooks/       Hooks React génériques (useRequete, useDecompte…)
│           └── donnees/     Données de référence (pays)
├── api/                     API Django (authentification), équipe backend
├── context/                 Documentation du projet (architecture, règles d'interface…)
├── docs/                    Documents d'explication et copie de context/
├── package.json             Scripts du monorepo
└── pnpm-workspace.yaml      Liste des espaces de travail et réglages pnpm
```

## Commandes (depuis la racine)

| Commande | Effet |
|---|---|
| `pnpm install` | Installe tout le monorepo (en copies, voir `pnpm-workspace.yaml`). Sous Windows, depuis PowerShell |
| `pnpm mobile` | Lance l'app mobile (`expo start`) |
| `pnpm lint` | Lint de l'app mobile |
| `pnpm typecheck` | `tsc --noEmit` dans chaque paquet |

Sous Windows, ouvrir le terminal sur `C:\…` avec un C majuscule : avec `c:\`, Metro plante.

## Règles

- Les règles des agents IA et de l'app mobile sont dans [`apps/mobile/AGENTS.md`](apps/mobile/AGENTS.md).
- `packages/shared` ne dépend **ni de React Native ni d'Expo** : il doit pouvoir servir au site web. Ce qui
  touche au stockage, au téléphone ou à l'affichage reste dans l'application qui l'utilise.
- `api/` appartient à l'équipe backend : ne pas le déplacer ni le modifier sans son accord.
