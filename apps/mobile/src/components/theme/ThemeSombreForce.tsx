import { useMemo, type ReactNode } from "react";

import { ContexteTheme, usePreferenceTheme } from "@/hooks/useTheme";

/**
 * Force la palette sombre pour tout ce qu'il contient, quel que soit le thème
 * choisi. Réservé aux écrans posés sur une vidéo ou une photo de nuit
 * (bienvenue, connexion) : comme l'écran d'ouverture, ils restent sombres.
 * Les composants partagés (champs, cases du code, boutons) suivent alors
 * automatiquement, sans variante « sur image ».
 */
export function ThemeSombreForce({ children }: { children: ReactNode }) {
  const { changerPreference } = usePreferenceTheme();
  const valeur = useMemo(
    () => ({ preference: "sombre" as const, changerPreference }),
    [changerPreference],
  );
  return <ContexteTheme.Provider value={valeur}>{children}</ContexteTheme.Provider>;
}
