import { fondAmbiance } from "@eventx/shared/utils/couleur";

import { useCouleurs, useNomTheme } from "@/hooks/useTheme";

/**
 * Fond de la page d'un événement teinté par la couleur de son affiche
 * (refonte P2, 2026-12-08) : sombre, un fond nuit dans la teinte ; clair, un
 * blanc à peine coloré. Chaque morceau de la page (fond, fondus, barres)
 * l'appelle avec la même couleur, pour que tout reste raccord.
 * Rend un hex à 6 chiffres : on peut lui ajouter une opacité en suffixe.
 */
export function useFondAmbiance(
  couleurAmbiance: string | undefined,
  // "page" : fond d'écran ; "carte" : fond d'une carte (À la une)
  surface: "page" | "carte" = "page",
): string {
  const COULEURS = useCouleurs();
  const sombre = useNomTheme() === "sombre";
  const base = surface === "carte" ? COULEURS.fondCarte : COULEURS.fondSombre2;
  if (!couleurAmbiance) return base;
  return fondAmbiance(base, couleurAmbiance, sombre);
}
