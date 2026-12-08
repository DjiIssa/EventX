# apps/web

Emplacement réservé au site web EventX (revente de billets, « EventX Web V1 »). **Rien n'est encore codé.**

- Cadrage et décisions ouvertes : audit `docs/audit-web-v1.pdf` (à relire avant de commencer).
- Le site utilisera les types et fonctions de `@eventx/shared` (`packages/shared`) au lieu de les recopier.
- Pour le créer : un `package.json` nommé `@eventx/web` dans ce dossier suffit pour que pnpm l'intègre au
  monorepo (`pnpm-workspace.yaml` liste `apps/*`).
