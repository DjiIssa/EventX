import { create } from "qrcode";

/**
 * Calcul du QR code d'un billet : génération 100 % locale, aucune requête.
 * Le QR ne contient qu'un jeton signé renvoyé par le serveur : ce n'est pas
 * une preuve de validité, seul le serveur tranche. Le style du dessin
 * (points ronds, couleurs) ne change jamais ce contenu.
 * L'ancien calcul en segments (QR carré) est archivé dans
 * `src/fonc_obsolete/CodeQrCarre.tsx`.
 */

export interface PointQr {
  ligne: number;
  colonne: number;
  accent: boolean; // point coloré (décoratif, toujours d'une couleur sombre)
}

export interface MotifQr {
  taille: number; // nombre de modules par côté
  points: PointQr[]; // modules sombres, hors des trois repères de position
}

// Un repère de position (les trois « yeux » des coins) mesure 7 × 7 modules
export const TAILLE_REPERE = 7;

// Vrai si le module appartient à l'un des trois repères (haut-gauche,
// haut-droite, bas-gauche) : ils sont dessinés à part, en rond
function dansUnRepere(ligne: number, colonne: number, taille: number): boolean {
  const haut = ligne < TAILLE_REPERE;
  const bas = ligne >= taille - TAILLE_REPERE;
  const gauche = colonne < TAILLE_REPERE;
  const droite = colonne >= taille - TAILLE_REPERE;
  return (haut && gauche) || (haut && droite) || (bas && gauche);
}

/**
 * Modules sombres du QR, un par un, pour un dessin en points. Correction
 * d'erreurs « M » (15 %), comme le QR carré d'avant : mesuré le 2026-11-23
 * avec le décodeur ZXing (jetons de 37 à 270 caractères, 220 px, avec et sans
 * flou), le dessin en points se lit exactement aussi bien que les carrés. Le
 * niveau « Q » ajoutait des modules (77 × 77 au lieu de 65 × 65 pour un long
 * jeton) et se lisait MOINS bien sous le flou, à taille égale.
 */
export function motifQr(texte: string): MotifQr {
  const { modules } = create(texte, { errorCorrectionLevel: "M" });
  const taille = modules.size;
  const points: PointQr[] = [];

  for (let ligne = 0; ligne < taille; ligne++) {
    for (let colonne = 0; colonne < taille; colonne++) {
      if (modules.get(ligne, colonne) !== 1) continue; // module clair
      if (dansUnRepere(ligne, colonne, taille)) continue;
      // Environ 1 point sur 25 en couleur, toujours aux mêmes places
      // (pas de hasard : le même billet doit toujours avoir le même dessin)
      const accent = (ligne * 31 + colonne * 17) % 25 === 0;
      points.push({ ligne, colonne, accent });
    }
  }
  return { taille, points };
}
