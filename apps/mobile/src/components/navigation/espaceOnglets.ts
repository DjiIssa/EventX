import { Platform } from "react-native";

import { HAUTEUR_BARRE_ONGLETS } from "@/components/navigation/BoutonsOnglets";

/**
 * Hauteur que la barre d'onglets recouvre en bas d'un écran à onglets, à
 * réserver sous le contenu (ou sous les commandes flottantes).
 * - iOS : barre native flottante, posée par-dessus l'écran.
 * - Web : barre maison flottante, posée par-dessus l'écran.
 * - Android : barre native Material (2026-12-08). L'écran s'arrête déjà
 *   au-dessus d'elle, marge système comprise : rien à réserver.
 *
 * `ecart` : distance entre la barre flottante et le bord bas (ignorée sur
 * Android).
 */
export function espaceBarreOnglets(margeBas: number, ecart = 0): number {
  if (Platform.OS === "android") return 0;
  return HAUTEUR_BARRE_ONGLETS + margeBas + ecart;
}
