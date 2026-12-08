/**
 * Pictogrammes des moyens de paiement. Couleurs de marque des opérateurs
 * (justifiées : reconnaissance immédiate, pas de couleur du design system).
 *
 * `logo` : logo officiel de l'opérateur, en PNG à fond transparent (carré,
 * 160 × 160 px minimum pour rester net à 40 px sur écran dense), rangé dans
 * `assets/images/moyens-paiement/`. Tant qu'un logo n'est pas fourni, l'écran
 * affiche l'abréviation sur la couleur de marque. Les logos viennent des
 * opérateurs (charte graphique officielle) : ne pas les redessiner.
 */
import type { ImageProps } from "expo-image";

import type { MoyenPaiementId } from "@eventx/shared/types/billetterie";

export interface MarquePaiement {
  fond: string;
  texte: string;
  logo?: ImageProps["source"]; // affiché avec expo-image
}

export const MARQUES_PAIEMENT: Record<MoyenPaiementId, MarquePaiement> = {
  orange: {
    fond: "#FF7900",
    texte: "#000000",
    logo: require("@/assets/images/moyens-paiement/orange.png"),
  },
  wave: {
    fond: "#1DC8F2",
    texte: "#FFFFFF",
    logo: require("@/assets/images/moyens-paiement/wave.png"),
  },
  mtn: {
    fond: "#FFCC00",
    texte: "#000000",
    logo: require("@/assets/images/moyens-paiement/mtn.png"),
  },
  moov: {
    fond: "#0062CC",
    texte: "#FFFFFF",
    logo: require("@/assets/images/moyens-paiement/moov.png"),
  },
  carte: { fond: "#2B2340", texte: "#FFFFFF" },
};
