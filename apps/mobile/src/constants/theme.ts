/**
 * Design system EventX. Plus figé depuis le 2026-12-08 : refonte design
 * finale validée étape par étape par l'utilisateur (voir AGENTS.md §8).
 */

// Palette sombre : la palette officielle, celle des maquettes
const PALETTE_SOMBRE = {
  violetClair: "#C76BFF",
  violetVif: "#8B5CF6",
  fondSombre1: "#1B1226", // fond secondaire (blocs, squelettes)
  fondSombre2: "#08060C", // fond des écrans

  // Dérivées observées sur les maquettes (PowerPoint), pas dans le PDF design
  // system mais nécessaires pour reproduire fidèlement les écrans : à valider
  // en équipe si une teinte détonne à l'usage.
  blanc: "#FFFFFF", // vrai blanc, quel que soit le thème (texte posé sur une affiche)
  texte: "#FFFFFF", // texte principal (blanc en sombre, presque noir en clair)
  texteSecondaire: "#A79DB8", // libellés type "NUMÉRO DE TÉLÉPHONE", sous-titres
  bordureChamp: "#3A2E4D", // contour des inputs au repos
  bordureChampActif: "#8B5CF6", // contour au focus (violetVif)
  fondChamp: "#150F20", // fond des inputs / cases OTP
  fondCarte: "#110C19", // fond des cartes d'événement (visible avant l'affiche)

  // Dérivées des maquettes "carte" Connexion / Inscription
  bordureCarte: "rgba(139, 92, 246, 0.45)", // contour violet de la carte
  lueurViolette: "rgba(139, 92, 246, 0.35)", // halo carte / case OTP active
  separateur: "rgba(255, 255, 255, 0.08)", // traits sous les onglets, pied de carte
  bordureBoutonContour: "rgba(255, 255, 255, 0.18)", // "Continuer avec Google"
  erreur: "#F87171",

  // Couleurs d'état observées sur l'ensemble du PowerPoint
  ambre: "#F5B544", // rareté factuelle, avertissements ("84 places", "92 % vendu")
  bulleOnglet: "rgba(139, 92, 246, 0.22)", // bulle qui glisse sous l'onglet actif
  papierBillet: "#F4F1F8", // seul écran clair de l'app : le billet, comme un objet officiel
  texteSurPapier: "#6B6478", // libellés secondaires sur le billet
  // Encre du billet (refonte P3) : jeton propre, pour ne plus dépendre du
  // texte des boutons (passé en blanc en P1, ce qui effaçait le billet)
  encreBillet: "#1B1226",
  // Bouton qui ressort le plus (« Afficher le QR ») : clair sur fond sombre
  fondBoutonContraste: "#F4F1F8",
  texteBoutonContraste: "#1B1226",
  fondAmbre: "rgba(245, 181, 68, 0.1)", // bandeau d'avertissement (blocage des places)
  vert: "#4ADE80", // positif : "DANS 3 JOURS", "EN LIGNE", scan validé
  // Violet plein de l'action principale et de la sélection (refonte P1,
  // 2026-12-08 : plus de dégradé). Texte blanc dessus : contraste 6,2:1
  accent: "#7C3AED",
  texteBoutonPrincipal: "#FFFFFF", // texte posé sur `accent`

  // Barre d'onglets flottante et reflet des squelettes de chargement
  fondBarre: "rgba(20, 15, 28, 0.96)",
  ombreBarre: "rgba(0, 0, 0, 0.55)",
  refletSquelette: "rgba(255, 255, 255, 0.06)",
  // Ombre des cartes et champs : seulement en clair (en sombre, les bordures suffisent)
  ombreCarte: "0px 0px 0px 0px rgba(0, 0, 0, 0)",
};

export type Couleurs = typeof PALETTE_SOMBRE;

// Palette claire : blanc dominant, gris neutres pour le texte et les
// bordures, le violet EventX seulement en accent (boutons, liens, sélection).
// Le violet clair est foncé pour rester lisible sur fond blanc ; le dégradé
// des boutons ne change pas.
const PALETTE_CLAIRE: Couleurs = {
  violetClair: "#7C3AED",
  violetVif: "#8B5CF6",
  fondSombre1: "#F3F2F6", // gris très pâle (blocs, squelettes)
  fondSombre2: "#FFFFFF", // fond des écrans : blanc

  blanc: "#FFFFFF",
  texte: "#15121C", // presque noir, légèrement chaud
  texteSecondaire: "#6B6777", // gris neutre
  bordureChamp: "#E7E5EC",
  bordureChampActif: "#8B5CF6",
  fondChamp: "#F7F6F9", // champs et pastilles : gris presque blanc
  fondCarte: "#FFFFFF",

  bordureCarte: "rgba(124, 58, 237, 0.30)",
  lueurViolette: "rgba(139, 92, 246, 0.20)",
  separateur: "rgba(21, 18, 28, 0.07)",
  bordureBoutonContour: "rgba(21, 18, 28, 0.14)",
  erreur: "#DC2626",

  ambre: "#B4690E",
  // Le billet garde son papier clair, posé sur le fond blanc avec une ombre
  papierBillet: "#F4F1F8",
  texteSurPapier: "#6B6478",
  encreBillet: "#1B1226",
  // Sur fond blanc, le bouton qui ressort devient foncé
  fondBoutonContraste: "#15121C",
  texteBoutonContraste: "#FFFFFF",
  bulleOnglet: "rgba(124, 58, 237, 0.09)",
  fondAmbre: "rgba(245, 181, 68, 0.14)",
  vert: "#16A34A",
  accent: "#7C3AED",
  texteBoutonPrincipal: "#FFFFFF",

  fondBarre: "rgba(255, 255, 255, 0.97)",
  ombreBarre: "rgba(21, 18, 28, 0.08)",
  refletSquelette: "rgba(255, 255, 255, 0.8)",
  // Refonte P1 (2026-12-08) : ombre à peine visible, le filet (bordure) fait
  // le travail ; l'ancienne (0px 6px 18px -8px, 14 %) alourdissait le blanc
  ombreCarte: "0px 1px 2px rgba(21, 18, 28, 0.06)",
};

export const PALETTES = { sombre: PALETTE_SOMBRE, clair: PALETTE_CLAIRE } as const;
export type NomTheme = keyof typeof PALETTES;

// Palette sombre figée : réservée aux éléments qui restent sombres dans les
// deux thèmes (écran d'ouverture). Les écrans passent par useCouleurs() /
// creerStyles() (hooks/useTheme.ts), qui suivent le thème du téléphone.
export const COULEURS = PALETTE_SOMBRE;

// Fond des affiches générées : toujours sombre, le texte posé dessus est blanc
export const FOND_AFFICHE = PALETTE_SOMBRE.fondSombre1;

// Ancien dégradé des boutons principaux (violetClair → violetVif). Plus
// utilisé par l'app depuis le 2026-12-08 (violet plein : COULEURS.accent) ;
// gardé pour le code archivé dans fonc_obsolete/.
export const DEGRADE_ACCENT = [
  COULEURS.violetClair,
  COULEURS.violetVif,
] as const;

// Typographies (graisses 400 à 800 pour Plus Jakarta Sans). Une famille par
// graisse : avec une police personnalisée, `fontWeight` ne choisit pas la
// bonne graisse (surtout sur Android) : utiliser ces noms, jamais fontWeight.
// Chargées au démarrage par app/_layout.tsx (voir constants/polices.ts).
export const TYPOGRAPHIE = {
  interface: "PlusJakartaSans", // 400 : textes courants
  interfaceMoyen: "PlusJakartaSans-Medium", // 500
  interfaceDemiGras: "PlusJakartaSans-SemiBold", // 600 : libellés, boutons
  interfaceGras: "PlusJakartaSans-Bold", // 700 : titres de cartes
  interfaceExtraGras: "PlusJakartaSans-ExtraBold", // 800
  // Archivo (refonte P2, 2026-12-08) : TOUS les titres (écran, section,
  // événement) et le texte des affiches générées. Plus Jakarta reste la voix
  // de l'interface. Deux voix nettes, comme RA ou Shotgun.
  titres: "Archivo-ExtraBold", // 800
  titresNoir: "Archivo-Black", // 900 : noms sur les affiches générées
  // Space Mono : codes et références SEULEMENT (code du billet, code reçu,
  // référence de commande, mode contrôle). Méta, dates, montants : Plus
  // Jakarta (chiffres tabulaires pour les montants). Refonte P0, 2026-12-08.
  technique: "SpaceMono",
  techniqueGras: "SpaceMono-Bold",
} as const;

// Échelle typographique (refonte P1, 2026-12-08) : 12 · 14 · 16 · 18 · 22 ·
// 28 · 36, plus 44 pour les très grands chiffres. Toute taille de police passe
// par ces jetons. Hors échelle, chacun commenté sur place : 8 et 10 (date et
// badge minuscules), 11 (étiquettes des marqueurs de carte).
export const TAILLES_POLICE = {
  label: 12, // méta, étiquettes, dates des listes (minimum lisible)
  corps: 14, // texte courant, liens
  sousTitre: 16, // titres de lignes, saisies, textes mis en avant
  bouton: 16,
  titreCarte: 18, // titre d'un événement dans une liste ou une carte
  titreSection: 22, // titres de section (« Ce week-end »), titres de feuilles
  titre: 28, // titre d'écran
  grandTitre: 36,
  geant: 44, // compteur de billets, verdicts du contrôle
} as const;

// Quatre rayons seulement (refonte P1, 2026-12-08). Cercles et pilules :
// `pilule` (un rayon trop grand est ramené à la moitié du côté). Hors
// échelle, commentés sur place : filets de 3 px, marqueurs de carte (9).
const RAYON_PETIT = 8; // étiquettes, tampons, petites pastilles carrées
const RAYON_MOYEN = 14; // champs, vignettes, tuiles, boutons carrés
const RAYON_CARTE = 20; // cartes, feuilles, grands blocs
const RAYON_PILULE = 999;

export const RAYONS = {
  petit: RAYON_PETIT,
  moyen: RAYON_MOYEN,
  carte: RAYON_CARTE,
  pilule: RAYON_PILULE,
  // Anciens noms, gardés pour le code archivé (fonc_obsolete/)
  champ: RAYON_MOYEN,
  bouton: RAYON_PILULE,
} as const;

// Grille de 4 (refonte P1, 2026-12-08) : toute marge, tout retrait et tout
// écart passe par ces jetons (les anciennes valeurs 6, 10, 14, 18 ont été
// arrondies au palier voisin). Seul 1 px reste libre (décalages de filet).
export const ESPACEMENTS = {
  xxs: 2,
  xs: 4,
  sm: 8,
  ms: 12,
  md: 16,
  ml: 20, // marge latérale des écrans
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Largeur maximale du contenu : l'app est pensée pour un téléphone (402 px
// sur les maquettes) ; sur grand écran (web) elle reste centrée à cette taille.
export const LARGEUR_MAX_CONTENU = 520;
