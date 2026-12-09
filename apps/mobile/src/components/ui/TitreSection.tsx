import { Text, View, type StyleProp, type ViewStyle } from "react-native";

import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  children: string;
  style?: StyleProp<ViewStyle>; // marges autour du titre
}

/**
 * Titre de section EventX (refonte P2, 2026-12-08) : le marqueur, une barre
 * inclinée reprise du trait montant du « X » du logo (comme le « / » de RA ou
 * le « ✦ » de Shotgun : une signature, pas une décoration au hasard), puis le
 * titre en Archivo. Seule exception à « violet = action ou sélection » :
 * le marqueur est la marque elle-même.
 */
export function TitreSection({ children, style }: Props) {
  const styles = useStyles();
  return (
    <View style={[styles.ligne, style]}>
      <View style={styles.marqueur} accessible={false} />
      <Text style={styles.titre} accessibilityRole="header">
        {children}
      </Text>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    flexShrink: 1,
  },
  // Même pente que la bande du logo, adoucie pour rester lisible à 18 pt
  marqueur: {
    width: 5,
    height: 18,
    borderRadius: 1, // hors échelle : arêtes franches, comme le logo
    backgroundColor: COULEURS.accent,
    transform: [{ skewX: "-24deg" }],
  },
  titre: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titreSection,
    letterSpacing: -0.4,
    color: COULEURS.texte,
  },
}));
