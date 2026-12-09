import { Pressable, StyleSheet, Text } from "react-native";

import { COULEURS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";

interface Props {
  libelle: string;
  onPress: () => void;
  accessibilityHint?: string;
}

/**
 * Bouton pilule translucide (« verre ») posé sur une vidéo ou une photo
 * sombre : même taille que le bouton principal, pour une importance
 * comparable, mais moins appuyé. Toujours sur fond sombre, d'où les couleurs
 * fixes (texte blanc).
 */
export function BoutonVerre({ libelle, onPress, accessibilityHint }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.bouton, pressed && styles.presse]}
    >
      <Text style={styles.libelle}>{libelle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    height: 52,
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.32)",
    backgroundColor: "rgba(255, 255, 255, 0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  presse: {
    backgroundColor: "rgba(255, 255, 255, 0.18)",
  },
  libelle: {
    fontSize: TAILLES_POLICE.bouton,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.blanc,
  },
});
