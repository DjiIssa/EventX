import { Pressable, Text } from "react-native";

import { RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  libelle: string;
  onPress: () => void;
  desactive?: boolean;
}

/** Bouton pilule à contour violet (action secondaire mais bien visible). */
export function BoutonSecondaire({
  libelle,
  onPress,
  desactive = false,
}: Props) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: desactive }}
      style={({ pressed }) => [
        styles.conteneur,
        desactive && styles.desactive,
        pressed && styles.presse,
      ]}
    >
      <Text style={styles.libelle}>{libelle}</Text>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    height: 44,
    borderRadius: RAYONS.pilule,
    borderWidth: 1.5,
    borderColor: COULEURS.violetVif,
    alignItems: "center",
    justifyContent: "center",
  },
  desactive: {
    opacity: 0.45,
  },
  presse: {
    opacity: 0.85,
  },
  libelle: {
    fontSize: TAILLES_POLICE.corps,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.violetClair,
  },
}));
