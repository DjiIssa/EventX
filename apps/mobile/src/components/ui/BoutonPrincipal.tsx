import { LinearGradient } from "expo-linear-gradient";
import { Pressable, Text } from "react-native";

import { DEGRADE_ACCENT, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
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
      <LinearGradient
        colors={DEGRADE_ACCENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.degrade}
      >
        <Text style={styles.libelle}>{libelle}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    borderRadius: RAYONS.bouton,
  },
  degrade: {
    height: 52,
    borderRadius: RAYONS.bouton,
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
