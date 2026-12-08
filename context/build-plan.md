# Plan de construction

> Mis à jour le **2026-12-08** (dépôt réorganisé en monorepo pnpm, principe 3 remplacé) et le **2026-12-07** (A1 à A5 faites ; A5 bis, la carte d'après `carte.mp4`, et A8, localisation, date et roue de choix, faites et non commitées). Légende : voir [project_overview.md](project_overview.md).
> Ce plan ordonne le travail ; l'état de chaque élément est suivi dans [progress_tracker.md](progress_tracker.md).
> Aucune date ni durée n'est fixée : l'équipe ne l'a pas fait.

## 1. Principes

1. **Le chemin critique est le backend de billetterie**, pas l'interface : aucune vente réelle ne peut exister sans lui [doc : audit Web V1].
2. Le contrat d'API est figé **avant** de brancher un frontend dessus.
3. ~~Le mobile ne bouge pas pendant le chantier Web~~ : règle **remplacée** le 2026-12-08 par la décision de l'utilisateur de passer en monorepo (`apps/mobile`, `apps/web`, `packages/shared`). Désormais : une PR Web ne modifie pas `apps/mobile/` ; si elle touche `packages/shared/`, `pnpm typecheck` et `pnpm lint` doivent passer à la racine (le mobile en dépend).
4. Chaque étape a un critère de validation vérifiable.

## 2. Deux pistes en parallèle

```text
Piste A : mobile (amélioration de l'existant)     Piste B : Web V1 + billetterie (audit 2026-10-27)
  A1 Écran d'ouverture (refonte)                    B0 Git stabilisé
  A2 Barre d'onglets (refonte)                      B1 Contrat d'API ──────┐
  A3 Dette visible (icônes, gestes, découpage)      B2 Squelette apps/web/ │ B4 Modèles backend
                                                    B3 Catalogue (démo)    │
                                                    B5 API catalogue ◀─────┘
                                                    B6 Session Web
                                                    B7 Devis et réservation
                                                    B8 Paiement
                                                    B9 Mes commandes et remise
                                                    B10 Outils admin
                                                    B11 Production
```

La piste A ne touche pas au backend. La piste B ne touche pas au mobile.

## 3. Piste A : mobile

| # | Étape | Fichiers concernés | Critère de validation | État au 2026-12-07 |
|---|---|---|---|---|
| A1 | Refonte de l'**écran d'ouverture** d'après les références visuelles de l'utilisateur | `components/ouverture/*`, `app/_layout.tsx`, `app.json` (splash native) | Pas de saut visible entre splash native et animation ; garde-fous conservés ; variante « réduire les animations » ; `tsc` et lint à 0 | ✔ `IntroEventX.tsx` (commité, `7cebc18`). Splash native à tester en build EAS |
| A2 | Refonte de la **barre d'onglets** | `app/(tabs)/_layout.tsx`, `_layout.ios.tsx`, `components/navigation/*` | Navigation, badge, glissement, accessibilité (`tab`, `selected`) et largeur web conservés ; fluide sur appareil | ✔ Verre maison sur Android et web, `NativeTabs` sur iOS (commité, `7cebc18`). Réduction au défilement sur iOS abandonnée |
| A3a | Restaurer ou remplacer les 5 icônes manquantes | `assets/images/`, `app.json` | Les chemins d'`app.json` existent | ✔ Icônes **provisoires** générées ; visuels officiels [inconnu] |
| A3b | Migrer `Gesture.Pan()` vers `usePanGesture` | `PileALaUne`, `FeuilleBas` (`FeuilleChoixVille`, qui en utilisait aussi, est archivée depuis le 2026-12-07) | Mêmes comportements, aucun avertissement de dépréciation | À faire |
| A3c | Découper `EcranOuverture.tsx` | `components/ouverture/` | Fichiers ≤ 250 lignes | ✔ Sans objet : remplacé par `IntroEventX.tsx` (206 lignes) |
| A4 | Accueil façon Luma, onglet Découvrir, Profil dans la pile | `app/(tabs)/*`, `app/profil.tsx`, `components/evenements/{LigneEvenement,SectionVosEvenements,SectionSelection}.tsx` | Sections affichées en clair et en sombre ; `tsc` et lint à 0 | ✔ 2026-11-23 (commité, `7cebc18`) ; testé sur le web seulement |
| A5 | **Carte interactive de Découvrir** : événements de la ville sur une carte (référence Luma) | `app/(tabs)/decouvrir.tsx`, `components/decouvrir/*`, `@eventx/shared/utils/carte.ts` | Marqueurs à l'emplacement exact, aperçu au toucher, mode liste, aucun point inventé ; `tsc` et lint à 0 | ✔ 2026-11-23 (commité, `7cebc18`) ; validé sur iPhone |
| A5 bis | **Carte d'après la vidéo Luma** (`context/design/carte.mp4`) : globe, plongée d'arrivée, regroupements selon le zoom, marqueurs aux mesures de la vidéo, inclinaison et rotation. Zones de chaleur abandonnées | `components/decouvrir/{CarteDecouverte,MarqueurLieu}.tsx`, `@eventx/shared/utils/carte.ts`, `@eventx/shared/utils/format.ts`, `app/(tabs)/decouvrir.tsx` | Globe au dézoom (iOS), « +n de plus » qui se sépare en zoomant, marqueurs de 42 pt, aucun point inventé ; `tsc`, lint et bundles à 0 | ✔ 2026-12-05 (non commité) ; validé sur téléphone sauf la rotation, ajoutée ensuite. Globe Android impossible sans Mapbox (D16) |
| A6 | Modes de vente (billetterie, revente, référencement avec renvoi vers les distributeurs) | `@eventx/shared/types/evenement.ts`, cartes, page événement, barre d'achat | Aucun prix, place ni rareté inventés ; renvoi externe pour un événement référencé | Bloqué (D14) |
| A7 | Création d'événements (« + », liste de « Vos événements ») | À définir | À définir | Plus tard (D15) |
| A8 | **Localisation, date et roue de choix** (références `selecteurPays.jpeg`, `date.jpeg`, `GlissementSelecteur.mp4`) : tous les pays avec drapeau rond, ville ou « Tout », pastille et calendrier de date, événements à partir du jour (repli sur les plus proches), roue « engrenage » avec vibration pour les choix uniques de plus de 3 options | `donnees/{pays,drapeaux}.ts`, `lib/{localisation,calendrier}.ts`, `components/ui/{Drapeau,RoueChoix,ChoixEnRoue}.tsx`, `components/evenements/{EnTeteAccueil,FeuilleLocalisation,FeuilleDate}.tsx`, `components/recherche/FeuilleFiltres.tsx`, préférences, `useEvenements` | Aucun nom de pays ni de ville inventé ; roue crantée, inclinée, vibrante, utilisable au lecteur d'écran ; `tsc` et lint à 0 | ✔ 2026-12-07 (non commité) ; en-tête, date et roue validés sur iPhone avant la vibration et le choix (non testés). `RoueChoix` écrite en partie par l'utilisateur |

A1 et A2 ont suivi l'ordre de travail fixé par la phase 3 de la mission : investigation → proposition technique → validation → développement accompagné. Les détails sont dans les documents de fin de phase (hors dépôt, dans les Téléchargements de l'utilisateur).

## 4. Piste B : Web V1 et billetterie

Reprise de `docs/audit-web-v1.pdf` §10 [doc], complétée par l'état constaté.

| # | Étape | Fichiers | Critère de validation | État au 2026-11-15 |
|---|---|---|---|---|
| B0 | Stabiliser Git | Git | Travail d'auth commité ; branche `feature/web-v1` créée (base : D12) ; `git status` propre | Auth commitée ✔ ; branche absente ; `apps/web/` non suivi |
| B1 | Contrat d'API | `docs/api-billetterie.md` | Modèles, endpoints, statuts, codes d'erreur validés **par écrit** par l'équipe backend | À faire |
| B2 | Squelette `apps/web/` | config, `layout.tsx`, `styles/tokens.css`, polices, en-tête, pied, `.gitignore` (`!.env.example`), `.env.example`, `AGENTS.md` | `pnpm build`, `tsc`, lint au vert ; `git check-ignore apps/web/.env.example` vide ; rendu correct à 375 et 1440 px ; diff `apps/mobile/` vide, `pnpm typecheck` au vert | Dossier vide |
| B3 | Catalogue sur démonstration | `apps/web/src/{services,components/evenements}` (types et fonctions pures importés de `@eventx/shared`), pages `/`, `/evenements`, `/evenements/[slug]` | Données derrière un drapeau, sans affiche réelle ; Open Graph valide ; 404 sur slug inconnu ; filtres dans l'URL | À faire |
| B4 | Modèles et admin backend | `api/billetterie/`, une ligne dans `settings.py` | Migrations additives ; `accounts` inchangé ; un événement complet saisi depuis l'admin | À faire (équipe backend) |
| B5 | API catalogue + branchement Web | `billetterie/views.py`, `urls.py`, `apps/web/src/services/evenements.ts` | Brouillons invisibles, événements passés exclus, disponibilité exacte ; limites de débit adaptées au rendu serveur | À faire |
| B6 | Session Web | `apps/web/src/app/api/session/*`, `/connexion` | Connexion par code, session conservée au rechargement, renouvellement après 15 min, aucun jeton lisible en JavaScript, contrôle de l'`Origin` | À faire (D5) |
| B7 | Devis et réservation | `billetterie/`, `/evenements/[slug]/billets` | Deux réservations du dernier billet : une réussite et un 409 ; total identique devis/commande ; expiration libère les unités | À faire |
| B8 | Paiement | `billetterie/paiements/`, `/commande/[reference]/*` | Réussi, refusé, abandonné, webhook rejoué, paiement après expiration : bon statut à chaque fois ; jamais « payé » sans statut serveur | Bloqué (D2) |
| B9 | Mes commandes et remise | `/mes-commandes`, endpoints commandes et fichiers | Un utilisateur ne voit que ses commandes ; lien expiré ou d'un autre compte refusé | Bloqué (D1) |
| B10 | Outils admin | `billetterie/admin.py` | Actions « marquer remis », « annuler », « rembourser (manuel) », filtres par statut | À faire |
| B11 | Production | `.env`, infrastructure | HTTPS, `ALLOWED_HOSTS`, CORS, `NUM_PROXIES`, sauvegardes, Infobip et paiement réels, pages légales validées | Bloqué (D6, D7, D11) |

Dépendances clés : B1 → B4 → B5 → B7 → B8 → B9. B2 et B3 peuvent avancer pendant B4 (D13, recommandé une fois le contrat figé) [doc].

## 5. Décisions ouvertes (audit Web V1, §12)

| Id | Décision | Bloque |
|---|---|---|
| D1 | Mode de remise du billet (fichier, transfert nominatif, main propre, combinaison) | B1, B9 |
| D2 | Paiement V1 (CinetPay, autre agrégateur Mobile Money, confirmation manuelle) | B8 |
| D3 | Responsable du backend de billetterie | B1, B4 |
| D4 | Back-office : admin Django (recommandé) ou sur mesure | B4 |
| D5 | Session Web : S1 relais Next + cookies `httpOnly` (recommandé) ou S2 appels directs | B6 |
| D6 | Envoi des codes en production (Infobip, WhatsApp Business, modèle Meta, repli SMS) | Mise en ligne |
| D7 | Domaine et hébergement (ex. `eventx.ci` et `api.eventx.ci`) | B6, B11 |
| D8 | Styles Web : CSS Modules + variables CSS (recommandé) ou Tailwind | B2 |
| D9 | Tests Web : Vitest + Playwright (dans `apps/web/` seulement) | B2 |
| D10 | Règles commerciales : frais, limite par commande, durée de réservation, remboursement, reçu | B7, B8 |
| D11 | Juridique : légalité de la revente, conditions de vente, données personnelles (ARTCI), droits sur les visuels | Mise en ligne |
| D12 | Base de la branche `feature/web-v1` | B0 |
| D13 | Démarrer le Web sur démonstration en parallèle du backend | Planning |

Autres décisions ouvertes hors audit : emplacement du mode contrôle ; contrôle hors ligne (E7) [doc].

Décisions ouvertes par le modèle produit du 2026-11-23 (voir [project_overview.md](project_overview.md) §1) et par la carte de Découvrir du 2026-12-05 (D16, voir [architecture.md](architecture.md) §4.5) :

| Id | Décision | Bloque |
|---|---|---|
| D14 | Champ « mode de vente » côté serveur (billetterie, revente, référencement) et liste des distributeurs externes ; remise et validité d'un billet revendu (lié à D1 et D11) | A6, B1 |
| D15 | Qui peut créer un événement : tout utilisateur (modèle Luma) ou un `ORGANISATEUR` (attribution non définie, `AGENTS.md` §5) ; modération des événements créés | A7 |
| D16 | Globe sur Android (et globe de nuit sur iPhone) : passer la carte de Découvrir à Mapbox, ce qui impose un build de développement à la place d'Expo Go, une clé Mapbox et une nouvelle dépendance | Globe Android |

## 6. Prochaines étapes immédiates

1. ~~Valider ce dossier `context/`~~, ~~intégrer les règles pédagogiques~~, ~~étapes A1 et A2~~ : faits.
2. ~~Commiter la refonte (splash, barres, accueil)~~ : fait (`7cebc18`, 2026-11-23). `apps/mobile/AGENTS.md` est à jour (2026-12-05).
2 bis. ~~Étape A5~~ et A5 bis (carte de Découvrir) : faites. Tester la rotation, puis commiter A5 bis quand l'utilisateur le décide. Soumettre D14 et D15 à l'équipe ; trancher D16.
3. Tester la splash native via un build EAS.
4. Étape A3b.
5. Côté équipe : trancher D3, D12 puis rédiger le contrat B1.
