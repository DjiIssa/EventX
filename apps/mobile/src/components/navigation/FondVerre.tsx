import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import type { ComponentRef, RefObject } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { creerStyles, useNomTheme } from "@/hooks/useTheme";

// Reflet en haut du verre : la lumière vient d'au-dessus. Blanc dans les
// deux thèmes (invisible sur la teinte claire, sans gêne).
const COULEURS_REFLET = [
  "rgba(255, 255, 255, 0.12)",
  "rgba(255, 255, 255, 0)",
] as const;

// Flou réel hors Android seulement. Sur Android, expo-blur recopie tout
// l'écran à chaque image pour le flouter : saccades constatées le
// 15/11/2026. Android garde le verre simulé (teinte, reflet, liseré).
const FLOU_ACTIF = Platform.OS !== "android";

interface Props {
  /** Ce qu'il faut flouter (le BlurTargetView des écrans). */
  cible: RefObject<ComponentRef<typeof View> | null>;
  /** Arrondi des coins, identique à celui de l'élément habillé. */
  rayon: number;
}

/** Fond en verre dépoli des éléments flottants de la barre d'onglets. */
export function FondVerre({ cible, rayon }: Props) {
  const styles = useStyles();
  const clair = useNomTheme() === "clair";

  return (
    <View style={[styles.conteneur, { borderRadius: rayon }]}>
      {FLOU_ACTIF && (
        <BlurView
          blurTarget={cible}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={40}
          tint={clair ? "light" : "dark"}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View
        style={[styles.teinte, { opacity: FLOU_ACTIF ? 0.55 : 0.88 }]}
      />
      <LinearGradient
        colors={COULEURS_REFLET}
        end={{ x: 0.5, y: 0.6 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.contour, { borderRadius: rayon }]} />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    pointerEvents: "none",
  },
  teinte: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COULEURS.fondBarre,
  },
  contour: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
  },
}));
