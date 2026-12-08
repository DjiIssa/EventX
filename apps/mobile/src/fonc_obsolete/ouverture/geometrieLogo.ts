/**
 * Géométrie du monogramme EventX, reconstruite à l'identique à partir de
 * assets/images/logo-eventx.svg (viewBox 90 x 68) pour pouvoir animer chaque
 * trait séparément. Toutes les coordonnées sont en unités du viewBox.
 *
 * Construction relevée dans le SVG :
 * - le E est une union de rectangles (fût de 16 de large, bras de 12 de haut) ;
 * - le X est fait de deux traits de 13,06 d'épaisseur inclinés à ±50° :
 *   - la "bande" / (dégradé violet), coupée à l'horizontale sur la ligne de
 *     base (y = 68) et détourée d'une réserve sombre de 2,5 ;
 *   - la "barre" \ (indigo), interrompue là où la bande la tranche : le
 *     morceau haut passe sous la bande, le morceau bas en est écarté.
 *
 * Si le fichier SVG officiel change, ces valeurs doivent être relevées à
 * nouveau.
 */

export interface Point {
  x: number;
  y: number;
}

/** Rectangle orienté : son axe local x va de `debut` vers l'autre extrémité. */
export interface TraitOriente {
  debut: Point;
  longueur: number;
  epaisseur: number;
  angle: number; // radians, sens horaire (repère écran)
}

export interface RectangleDroit {
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
}

export const LOGO = { largeur: 90, hauteur: 68 } as const;

// Couleurs relevées dans le SVG (pas toutes présentes dans le design system)
export const COULEURS_LOGO = {
  lettre: "#EEEBF7",
  barre: "#6D5CE8",
  bandeDebut: "#9B5CF6",
  bandeFin: "#C76BFF",
} as const;

export const RESERVE_BANDE = 2.5; // stroke-width 5 / 2 autour de la bande

function milieu(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function angleEntre(a: Point, b: Point): number {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

function avancer(p: Point, angle: number, d: number): Point {
  return { x: p.x + Math.cos(angle) * d, y: p.y + Math.sin(angle) * d };
}

// --- Bande "/" : polygon 25,68 42,68 89.6,11.4 79.6,3 -----------------------
const BANDE_HAUT = milieu({ x: 79.6, y: 3 }, { x: 89.6, y: 11.4 });
const ANGLE_BANDE = angleEntre({ x: 42, y: 68 }, { x: 89.6, y: 11.4 }); // ≈ -50°
// Assez longue pour dépasser la ligne de base, où elle est rognée à l'horizontale
const LONGUEUR_BANDE = 88;

export const BANDE: TraitOriente = {
  debut: avancer(BANDE_HAUT, ANGLE_BANDE, -LONGUEUR_BANDE),
  longueur: LONGUEUR_BANDE,
  epaisseur: distance({ x: 79.6, y: 3 }, { x: 89.6, y: 11.4 }),
  angle: ANGLE_BANDE,
};

// --- Barre "\" : deux polygones alignés sur le même axe ---------------------
const BARRE_DEBUT = milieu({ x: 33, y: 11.2 }, { x: 43, y: 2.8 });
const MORCEAU_HAUT_FIN = milieu({ x: 55.5, y: 38 }, { x: 65.5, y: 29.6 });
const MORCEAU_BAS_DEBUT = milieu({ x: 76.1, y: 42.3 }, { x: 66.15, y: 50.7 });
const MORCEAU_BAS_FIN = milieu({ x: 87.05, y: 55.3 }, { x: 77.1, y: 63.7 });
const ANGLE_BARRE = angleEntre(BARRE_DEBUT, MORCEAU_HAUT_FIN); // ≈ +50°
const EPAISSEUR_BARRE = distance({ x: 33, y: 11.2 }, { x: 43, y: 2.8 });

/**
 * Écart entre la réserve de la bande et le morceau bas, mesuré le long de
 * la barre (≈ (8,45 − 2,5) / sin 80°). L'animation part de la barre entière
 * et fait "reculer" le morceau bas de cette distance quand la bande la
 * tranche : c'est l'origine narrative de la coupure du logo.
 */
export const RECUL_MORCEAU_BAS = 6;

export const MORCEAU_HAUT: TraitOriente = {
  debut: BARRE_DEBUT,
  longueur: distance(BARRE_DEBUT, MORCEAU_HAUT_FIN),
  epaisseur: EPAISSEUR_BARRE,
  angle: ANGLE_BARRE,
};

export const MORCEAU_BAS: TraitOriente = {
  debut: MORCEAU_BAS_DEBUT,
  longueur: distance(MORCEAU_BAS_DEBUT, MORCEAU_BAS_FIN),
  epaisseur: EPAISSEUR_BARRE,
  angle: ANGLE_BARRE,
};

/** Barre "\" d'un seul tenant, avant d'être tranchée par la bande. */
export const BARRE_ENTIERE: TraitOriente = {
  debut: BARRE_DEBUT,
  longueur: distance(BARRE_DEBUT, MORCEAU_BAS_FIN) - RECUL_MORCEAU_BAS,
  epaisseur: EPAISSEUR_BARRE,
  angle: ANGLE_BARRE,
};

// --- E : path M0 0H38V12H16V28H32V40H16V56H40V68H0Z -------------------------
// Les bras mordent de 0,5 sur le fût pour éviter un liseré d'anticrénelage
// entre deux vues de même couleur.
const RECOUVREMENT = 0.5;

export const FUT_E: RectangleDroit = { x: 0, y: 0, largeur: 16, hauteur: 68 };

export const BRAS_E: readonly RectangleDroit[] = [
  { x: 16 - RECOUVREMENT, y: 0, largeur: 22 + RECOUVREMENT, hauteur: 12 },
  { x: 16 - RECOUVREMENT, y: 28, largeur: 16 + RECOUVREMENT, hauteur: 12 },
  { x: 16 - RECOUVREMENT, y: 56, largeur: 24 + RECOUVREMENT, hauteur: 12 },
];

// --- Croisement des deux axes du X ------------------------------------------
function intersection(a: Point, angleA: number, b: Point, angleB: number) {
  const da = { x: Math.cos(angleA), y: Math.sin(angleA) };
  const db = { x: Math.cos(angleB), y: Math.sin(angleB) };
  const t =
    ((b.x - a.x) * db.y - (b.y - a.y) * db.x) / (da.x * db.y - da.y * db.x);
  return avancer(a, angleA, t);
}

/** Point où l'axe de la bande coupe celui de la barre (≈ 61,4 ; 34,8). */
export const CROISEMENT = intersection(
  BANDE_HAUT,
  ANGLE_BANDE,
  BARRE_DEBUT,
  ANGLE_BARRE,
);

/**
 * Position du dégradé le long de la bande où commence la partie visible
 * (au-dessus de la ligne de base) : le dégradé du SVG part de ce bord.
 */
export const DEBUT_DEGRADE_BANDE =
  1 - (LOGO.hauteur - BANDE_HAUT.y) / Math.sin(-ANGLE_BANDE) / LONGUEUR_BANDE;
