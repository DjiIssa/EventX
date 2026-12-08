import { StatusBar } from "expo-status-bar";

import { useNomTheme } from "@/hooks/useTheme";

/** Barre d'état (heure, batterie) lisible sur le fond du thème affiché. */
export function BarreEtat() {
  return <StatusBar style={useNomTheme() === "clair" ? "dark" : "light"} />;
}
