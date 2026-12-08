import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "react-native";

import { FOND_AFFICHE } from "@/constants/theme";

/**
 * Vignette carrée d'un événement dans « Billets » : dégradé à sa couleur
 * d'ambiance, en attendant les vraies affiches fournies par les organisateurs.
 * Comme une affiche, elle reste sombre dans les deux thèmes.
 */
export function MiniatureAffiche({
  couleur,
  taille = 60,
}: {
  couleur: string;
  taille?: number;
}) {
  return (
    <LinearGradient
      colors={[couleur, FOND_AFFICHE]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.vignette, { width: taille, height: taille }]}
      accessible={false}
    />
  );
}

const styles = StyleSheet.create({
  vignette: {
    borderRadius: 12,
  },
});
