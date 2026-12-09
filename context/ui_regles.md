# Règles de conception de l'interface

> Vérifié le **2026-11-15** ; règles de navigation mises à jour le **2026-11-22**. Légende : voir [project_overview.md](project_overview.md).
> Ce document répond à **« comment concevoir un écran EventX ? »** : composition, hiérarchie, interactions, états, contenus, accessibilité, mouvement.
> Les règles **techniques** sont dans [ui_rules.md](ui_rules.md) ; les valeurs dans [ui_tocken.md](ui_tocken.md) ; les composants dans [ui_registre.md](ui_registre.md).
> Statuts : **Appliquée** (constatée dans le code), **Partielle**, **Recommandée** (proposition, pas encore une règle d'équipe).
> Les maquettes citées par le code (PowerPoint, PDF clair et sombre, repères A3, B2, C5, E1…) ne sont **pas** dans le dépôt [vérifié].

## 1. Identité

| # | Règle | Statut |
|---|---|---|
| I1 | Identité **nocturne** : fond `#08060C`. Depuis la refonte P1 (2026-12-08) : violet **plein** `accent` `#7C3AED`, texte blanc dessus, **sans dégradé** ; le violet marque seulement l'action principale, la sélection et les liens (jamais une date, un prix ou un résumé), pas de halo violet ni de fond animé. Avant : Précisé le 2026-12-07 (accueil allégé, `context/design/minimalisme.mp4`) : le violet marque l'action principale, l'onglet actif et un état choisi (favori) ; jamais un lien de section (« Voir tout » en gris), une icône décorative ou un contour d'avatar. | Appliquée sur l'accueil (`index`, `EnTeteAccueil`, `LigneEvenement`) ; **Partielle** ailleurs : `CarteEvenementLigne` (date, prix), `PastilleDate` accentuée |
| I1 bis | **Signature** (refonte P2, 2026-12-08) : la page d'un événement (fond, fondus, barres) et les cartes « À la une » prennent la teinte de `couleurAmbiance` (`fondAmbiance`, `@eventx/shared/utils/couleur` : 16 % en sombre, 7 % en clair ; hook `useFondAmbiance`). Aucune extraction automatique de l'image. Marqueur de section `TitreSection` : la bande oblique du « X » du logo en violet, seule exception à « violet = action ou sélection » (c'est la marque elle-même). | Appliquée |
| I2 | Thème clair : blanc dominant, gris neutres, violet seulement en accent. | Appliquée |
| I3 | Toujours sombres, dans les deux thèmes : écran d'ouverture, bienvenue, auth (posés sur vidéo ou photo de nuit), mode contrôle, affiches. | Appliquée |
| I4 | Le billet est le seul objet clair en thème sombre : il signale « objet officiel » et maximise le contraste pour les scanners. | Appliquée |
| I5 | Voix typographiques : **Archivo** (`TYPOGRAPHIE.titres`, 800) pour tous les titres et `titresNoir` (900) pour les noms des affiches générées (refonte P2, 2026-12-08) ; Plus Jakarta Sans pour tout ce qui parle à l'utilisateur (méta, dates, étapes, montants en chiffres tabulaires `fontVariant: ["tabular-nums"]`), Space Mono **seulement** pour les codes et références (code du billet, code reçu, référence de commande, mode contrôle). Texte de méta : 12 au moins. Resserrée le 2026-12-08 (refonte P0) : la méta en Space Mono 10-11 faisait « maquette ». | Appliquée |
| I6 | Toute déviation du design system passe par une validation d'équipe. | Appliquée (règle d'équipe) |

## 2. Composition des écrans

| # | Règle | Statut |
|---|---|---|
| C1 | Une seule action principale par écran (`BoutonPrincipal`) ; les autres en secondaire ou en verre. | Appliquée |
| C2 | Actions décisives **à portée de pouce**, en bas : formulaire d'auth en bas de `GabaritAuth`, `BarreAchatEvenement` collée en bas sur fond opaque, pied fixe de `FeuilleAchat` (montant + bouton) depuis le 2026-12-07. | Appliquée |
| C3 | Une barre fixe en bas a un fond opaque : aucun contenu ne passe dessous (court fondu au-dessus). | Appliquée |
| C4 | Les écrans dessinent leur en-tête : retour carré à gauche, titre, étape en police technique (`EnTeteAchat`). | Appliquée |
| C5 | Une carte porte assez d'informations pour décider sans l'ouvrir (date, lieu, prix, rareté). | **Écartée** pour `CarteALaUne` le 2026-12-07 (accueil allégé, `context/design/minimalisme.mp4`) : la carte ne garde que date, titre, lieu ; prix et rareté restent sur la page événement. **À valider par l'équipe interface** (choix contraire à cette règle) |
| C6 | Ordre de la page événement selon les vraies questions : quand, où (et comment y aller), quoi, infos pratiques. | Appliquée ; « Infos pratiques » retirées le 2026-12-07 tant que l'API ne fournit aucune valeur (jamais de case « Selon organisateur ») |
| C7 | Contenu limité à une largeur de téléphone (520 px) et centré sur grand écran. | Appliquée |
| C8 | Marges latérales d'écran unifiées. | **Recommandée** : aujourd'hui 16 ou 20 px selon les écrans |

## 3. Navigation

| # | Règle | Statut |
|---|---|---|
| NV1 | Trois onglets acheteur : Billets · Explorer (centre, ouvert au lancement) · Découvrir. Profil s'ouvre par l'avatar de l'accueil (écran de la pile, bouton retour). | Appliquée (2026-11-23 ; Profil était le 3e onglet avant) |
| NV1 bis | Ordre par plateforme : Billets · Explorer · Découvrir sur Android et web ; Explorer · Billets · Découvrir sur iOS (barre native, maquette de référence). Recherche dans un cercle séparé à droite partout. | Appliquée (2026-11-15) |
| NV2 | L'onglet actif ne se reconnaît jamais à la seule couleur. Android et web : capsule (bulle), couleur violette, icône agrandie sur un halo. iOS : capsule du système et icône violette (`iconColor.selected`, 2026-12-07). Pas de libellé visible (retiré le 2026-11-15) ; il reste lu par les lecteurs d'écran. | Appliquée |
| NV3 | La barre flotte (marges, coins arrondis, ombre, verre) et reste à la largeur d'un téléphone. Sur iOS, c'est la barre native du système (Liquid Glass), qui suit le thème de l'app. | Appliquée |
| NV4 | Le nombre de billets à venir s'affiche en badge sur Billets (plafonné à « 9+ »). | Appliquée |
| NV5 | La recherche est un écran plein, pas un onglet : chaque ouverture repart de ses paramètres. | Appliquée |
| NV6 | Le mode contrôle n'a aucun onglet acheteur ni bouton d'accès (lien d'invitation). | Appliquée |
| NV7 | L'invité n'est jamais arrêté par un mur : l'identification arrive au moment de payer, dans une feuille, sans perdre la sélection. | Appliquée |

## 4. Interactions et retours

| # | Règle | Statut |
|---|---|---|
| IN1 | Tout appui donne un retour visible immédiat (opacité, enfoncement 0,9, ressort). | Appliquée |
| IN2 | Retours haptiques **légers** et rares : sélection d'onglet, franchissement d'onglet en glissant, succès. Pas de son (vibrations seulement en contrôle). | Appliquée |
| IN3 | Un geste a toujours une alternative par appui (croix et voile pour les feuilles, points et lecteur d'écran pour la pile). | Appliquée |
| IN4 | Une feuille se ferme par la croix, le voile, le retour Android ou un glissé vers le bas depuis la poignée. | Appliquée |
| IN5 | Les filtres restent un brouillon jusqu'à validation ; le bouton annonce le nombre de résultats **avant** de fermer. | Appliquée |
| IN6 | Pas de fausse affordance : un bouton visible fonctionne. | Appliquée |

## 5. États

| État | Règle | Statut |
|---|---|---|
| Chargement | Squelettes à la forme de la page, pas de roue qui tourne. | Appliquée |
| Erreur | Dire ce qui se passe et comment reprendre (« Réessayer ») ; jamais de code technique ni de « 404 ». | Appliquée |
| Vide | Gabarit commun `EtatVide` (refonte P2, 2026-12-08) : emblème, titre, une phrase utile, **un bouton de sortie** (Accueil vide et Découvrir vide : « Changer de lieu » ; Notifications : « Explorer les événements » ; Recherche : effacer filtres ou texte ; Billets : « Voir ce qui se passe ce week-end »). Seule exception : « Aucun billet passé » (le sélecteur À venir / Passés est juste au-dessus). **Illustrations à venir** : elles demandent un illustrateur ou des images sous licence. | Appliquée |
| Visiteur | Une invitation discrète, jamais un mur (`EtatBilletsVisiteur`, `CarteCompte`). | Appliquée |
| Désactivé | Opacité 0,45, toujours lisible. | Appliquée |
| Hors ligne (contrôle) | Aucun verdict émis ; bandeau et reprise. | Appliquée |
| Paiement | « Paiement confirmé » seulement sur statut serveur relu. | Appliquée |

## 6. Contenus

| # | Règle | Statut |
|---|---|---|
| T1 | Tutoiement partout. | Appliquée (aucun « vous » relevé) |
| T2 | Pas de tiret cadratin « — » dans les textes affichés : « : », « · » ou une virgule. | Appliquée (seule occurrence dans un commentaire) |
| T3 | Messages d'erreur rédigés côté mobile à partir du **code** d'erreur, avec une action possible. | Appliquée |
| T4 | Libellés au-dessus des champs en majuscules, petits (`label` 12). | Appliquée |
| T5 | Aucune promesse non tenue (pas de « disponible sans réseau », pas de « code renouvelé toutes les 60 s »). | Appliquée |
| T6 | Aucun visuel sans droits en publication (affiches de démonstration, photo `bienvenue-concert.jpg`, archivée dans `src/fonc_obsolete/photos/` le 2026-11-23). | Appliquée en interne ; bloquant pour la publication |

## 7. Accessibilité

| # | Règle | Statut |
|---|---|---|
| AC1 | Une information n'est jamais portée par la couleur seule : forme (verdicts : cercle, carré, octogone, panneau), coche, graisse. | Appliquée |
| AC2 | Rôles, états et libellés sur tous les éléments interactifs ; cibles agrandies par `hitSlop`. | Appliquée |
| AC3 | « Réduire les animations » donne une variante sobre ou immobile. | Partielle (voir [ui_rules.md](ui_rules.md) A5) |
| AC4 | Lisible avec une grande police système. | Partielle (hauteurs fixes) |
| AC5 | Verdict de contrôle lisible à un mètre : couleur pleine, pictogramme, mot géant. | Appliquée |

## 8. Mouvement

| # | Règle | Statut |
|---|---|---|
| M1 | Le mouvement explique (d'où vient l'élément, où il va), il ne décore pas sans raison. Exemple : la bulle d'onglet s'étire dans la direction du trajet. | Appliquée |
| M2 | Ressorts pour ce qui suit le doigt ou change d'état ; durées courtes (100 à 500 ms) pour les fondus et entrées. | Appliquée |
| M3 | Le décor animé (fond « couleur mouvante », reflet du logo) reste lent, discret, désactivable (`FOND_ANIME_ACTIF`) et s'arrête hors écran. | Appliquée |
| M4 | L'écran d'ouverture prolonge la splash native sans saut, raconte la marque en moins de 1 s (le logo plonge vers l'écran dans un halo violet) et ne bloque jamais l'app (départ forcé à 4 s, retrait à 6 s). | Appliquée (`IntroEventX`, 2026-11-15) |
| M5 | Entrées échelonnées : chaque bloc d'un formulaire d'auth arrive 90 ms après le précédent. | Appliquée |
| M6 | Durées et ressorts partagés par une grammaire commune (ex. un ressort « interface », un ressort « geste »). | **Recommandée** |

## 9. Web (site Next.js prévu)

Aucune règle propre au site : il n'existe pas [vérifié]. Orientations de l'audit [doc] : reprendre les tokens en variables CSS, pages correctes à 375 px et 1 440 px, thème clair exclu de la V1, métadonnées et Open Graph. Les règles ci-dessus s'appliquent au Web sauf contre-indication de la plateforme (survol, clavier, largeur) [déduction].
