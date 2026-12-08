/**
 * Design system EventX, figé et définitif (voir doc "Design system").
 * Toute déviation repasse par une validation d'équipe.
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
  // Bouton qui ressort le plus (« Afficher le QR ») : clair sur fond sombre
  fondBoutonContraste: "#F4F1F8",
  texteBoutonContraste: "#1B1226",
  fondAmbre: "rgba(245, 181, 68, 0.1)", // bandeau d'avertissement (blocage des places)
  vert: "#4ADE80", // positif : "DANS 3 JOURS", "EN LIGNE", scan validé
  texteBoutonPrincipal: "#1B1226", // texte sombre sur le dégradé des boutons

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
  // Sur fond blanc, le bouton qui ressort devient foncé
  fondBoutonContraste: "#15121C",
  texteBoutonContraste: "#FFFFFF",
  bulleOnglet: "rgba(124, 58, 237, 0.09)",
  fondAmbre: "rgba(245, 181, 68, 0.14)",
  vert: "#16A34A",
  texteBoutonPrincipal: "#1B1226",

  fondBarre: "rgba(255, 255, 255, 0.97)",
  ombreBarre: "rgba(21, 18, 28, 0.10)",
  refletSquelette: "rgba(255, 255, 255, 0.8)",
  ombreCarte: "0px 6px 18px -8px rgba(21, 18, 28, 0.14)",
};

export const PALETTES = { sombre: PALETTE_SOMBRE, clair: PALETTE_CLAIRE } as const;
export type NomTheme = keyof typeof PALETTES;

// Palette sombre figée : réservée aux éléments qui restent sombres dans les
// deux thèmes (écran d'ouverture). Les écrans passent par useCouleurs() /
// creerStyles() (hooks/useTheme.ts), qui suivent le thème du téléphone.
export const COULEURS = PALETTE_SOMBRE;

// Fond des affiches générées : toujours sombre, le texte posé dessus est blanc
export const FOND_AFFICHE = PALETTE_SOMBRE.fondSombre1;

// Dégradé utilisé sur les boutons principaux (violetClair → violetVif)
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
  interfaceExtraGras: "PlusJakartaSans-ExtraBold", // 800 : grands titres
  technique: "SpaceMono", // codes, montants techniques, références, méta
  techniqueGras: "SpaceMono-Bold",
} as const;

export const TAILLES_POLICE = {
  titre: 28,
  sousTitre: 15,
  label: 12,
  bouton: 16,
  corps: 14,
} as const;

// Rayons et espacements communs aux écrans du parcours acheteur
export const RAYONS = {
  champ: 16,
  bouton: 999, // boutons pilule, comme sur les maquettes
  carte: 20,
} as const;

export const ESPACEMENTS = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Largeur maximale du contenu : l'app est pensée pour un téléphone (402 px
// sur les maquettes) ; sur grand écran (web) elle reste centrée à cette taille.
export const LARGEUR_MAX_CONTENU = 520;
