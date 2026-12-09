import { Pressable, Text, View } from "react-native";

import { RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  libelle: string;
  onPress: () => void;
  desactive?: boolean;
}

/** Bouton pilule en dégradé violet (action principale d'un écran). */
export function BoutonPrincipal({ libelle, onPress, desactive = false }: Props) {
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
      {/* violetClair à gauche → violetVif à droite, comme sur le PowerPoint */}
      <View
        style={styles.degrade}
      >
        <Text style={styles.libelle}>{libelle}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    borderRadius: RAYONS.pilule,
  },
  degrade: {
    backgroundColor: COULEURS.accent,
    height: 52,
    borderRadius: RAYONS.pilule,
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
    fontSize: TAILLES_POLICE.bouton,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    color: COULEURS.texteBoutonPrincipal,
  },
}));
