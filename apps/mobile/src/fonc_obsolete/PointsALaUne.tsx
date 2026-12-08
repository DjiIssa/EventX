import { View } from "react-native";

import { creerStyles } from "@/hooks/useTheme";

interface Props {
  ids: string[]; // identifiants des événements de la pile, dans l'ordre
  actuelle: number; // index de la carte de devant
}

/**
 * ARCHIVÉ le 2026-12-07 (accueil allégé, context/design/minimalisme.mp4) :
 * points de pagination sous la pile « À la une », extraits de
 * components/evenements/PileALaUne.tsx. Ils doublaient les cartes visibles
 * derrière, qui disent déjà qu'il y en a d'autres. Voir le README.
 */
export function PointsALaUne({ ids, actuelle }: Props) {
  const styles = useStyles();
  if (ids.length <= 1) return null;

  return (
    <View style={styles.points} importantForAccessibility="no-hide-descendants">
      {ids.map((id, index) => (
        <View key={id} style={[styles.point, index === actuelle && styles.pointActif]} />
      ))}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  points: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 14,
  },
  point: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COULEURS.bordureChamp,
  },
  pointActif: {
    width: 20,
    backgroundColor: COULEURS.violetClair,
  },
}));
