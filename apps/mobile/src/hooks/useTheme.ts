import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import {
  StyleSheet,
  useColorScheme,
  type ImageStyle,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { PALETTES, type Couleurs, type NomTheme } from "@/constants/theme";

// Choix de l'utilisateur (Profil > Apparence) : suivre le téléphone, ou forcer
export type PreferenceTheme = "systeme" | "clair" | "sombre";

export interface ValeurContexteTheme {
  preference: PreferenceTheme;
  changerPreference: (preference: PreferenceTheme) => void;
}

// Valeur par défaut : suit le téléphone (utile hors du fournisseur, ex. tests)
export const ContexteTheme = createContext<ValeurContexteTheme>({
  preference: "systeme",
  changerPreference: () => {},
});

/** Préférence de thème et moyen de la changer (voir FournisseurTheme). */
export function usePreferenceTheme(): ValeurContexteTheme {
  return useContext(ContexteTheme);
}

// Aucun événement à écouter : seul compte le passage hydratation → client
const sansAbonnement = () => () => {};

/**
 * Thème affiché : celui choisi dans le Profil, ou celui du téléphone
 * (app.json : userInterfaceStyle "automatic") si le choix est « Système ».
 * Sombre par défaut si le système ne dit rien.
 */
export function useNomTheme(): NomTheme {
  const { preference } = useContext(ContexteTheme);
  const systeme: NomTheme = useColorScheme() === "light" ? "clair" : "sombre";
  const nom = preference === "systeme" ? systeme : preference;
  // Web (rendu statique) : la page est pré-générée avec le thème clair et
  // React ne corrige pas les classes CSS à l'hydratation. Pendant
  // l'hydratation on rend comme le HTML pré-généré, puis le vrai thème.
  // Sur téléphone il n'y a pas d'hydratation : le vrai thème tout de suite.
  const monte = useSyncExternalStore(sansAbonnement, () => true, () => false);
  return monte ? nom : "clair";
}

export function useCouleurs(): Couleurs {
  return PALETTES[useNomTheme()];
}

// Équivalent de l'ancien StyleSheet.NamedStyles, retiré de l'API TypeScript
// de React Native 0.88 (SDK 58)
type StylesNommes<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Remplace StyleSheet.create pour des styles qui dépendent du thème :
 *   const useStyles = creerStyles((COULEURS) => ({ ... }));
 *   puis, dans le composant : const styles = useStyles();
 * Les deux variantes sont créées une seule fois chacune, à la demande.
 */
export function creerStyles<T extends StylesNommes<T>>(
  fabrique: (couleurs: Couleurs) => T,
): () => T {
  const cache: Partial<Record<NomTheme, T>> = {};
  return function useStyles() {
    const nom = useNomTheme();
    return useMemo(() => {
      cache[nom] ??= StyleSheet.create(fabrique(PALETTES[nom]));
      return cache[nom];
    }, [nom]);
  };
}
