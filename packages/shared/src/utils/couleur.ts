// Mélange de couleurs (refonte P2, 2026-12-08) : teinte la page d'un événement
// avec la couleur d'ambiance de son affiche (`Evenement.couleurAmbiance`), comme
// Luma, Shotgun ou DICE. Aucune extraction automatique de l'image : la couleur
// vient de la fiche (serveur, ou choisie à la création).

type Rgb = { r: number; g: number; b: number };

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Lit « #RGB » ou « #RRGGBB » ; null si la chaîne n'est pas une couleur. */
export function lireHex(couleur: string): Rgb | null {
  const trouve = HEX.exec(couleur.trim());
  if (!trouve) return null;
  let hex = trouve[1];
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  const n = parseInt(hex, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function versHex({ r, g, b }: Rgb): string {
  const canal = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
  return `#${canal(r)}${canal(g)}${canal(b)}`.toUpperCase();
}

/**
 * Mélange `dessus` dans `fond` : part = 0 rend `fond`, part = 1 rend `dessus`.
 * Une couleur illisible rend `fond` tel quel (jamais d'erreur à l'écran).
 */
export function melangerCouleurs(fond: string, dessus: string, part: number): string {
  const a = lireHex(fond);
  const b = lireHex(dessus);
  if (!a) return fond;
  if (!b) return versHex(a);
  const t = Math.min(1, Math.max(0, part));
  return versHex({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
}

/** Même couleur avec une opacité, en « rgba(…) » (dégradés vers la teinte). */
export function avecOpacite(couleur: string, opacite: number): string {
  const c = lireHex(couleur);
  if (!c) return couleur;
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${Math.min(1, Math.max(0, opacite))})`;
}

// Parts de la teinte : assez pour reconnaître l'événement, assez peu pour que
// le texte garde son contraste (texte clair sur fond sombre et inversement).
export const PART_AMBIANCE_SOMBRE = 0.16;
export const PART_AMBIANCE_CLAIRE = 0.07;

/** Fond teinté d'une page événement : la palette d'origine, un peu de l'affiche. */
export function fondAmbiance(fondPalette: string, ambiance: string, sombre: boolean): string {
  return melangerCouleurs(fondPalette, ambiance, sombre ? PART_AMBIANCE_SOMBRE : PART_AMBIANCE_CLAIRE);
}
