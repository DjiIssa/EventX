/**
 * Couleurs pleine page des verdicts de contrôle. Hors palette du design
 * system (vert, orange, rouge, bleu) : justifié, un verdict doit se lire à
 * un mètre. Blanc sur vert = 5,4:1 (annoncé par le design). Le verdict n'est
 * jamais porté par la couleur seule : pictogramme, mot et vibration distincts.
 */
export const COULEURS_VERDICT = {
  valide: "#0B7A45",
  dejaScanne: "#F5A524",
  refuse: "#B8202B",
  autrePorte: "#1E5BB8",
  encre: "#130F1B", // fond du mode contrôle
} as const;
