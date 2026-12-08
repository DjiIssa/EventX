import { Text, View } from "react-native";

import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { formaterDecompte } from "@eventx/shared/hooks/useDecompte";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  secondesRestantes: number | null;
}

/** « Tes places sont gardées encore 09:41 » : le temps là où il compte (paiement). */
export function BandeauReservation({ secondesRestantes }: Props) {
  const styles = useStyles();
  if (secondesRestantes === null) return null;
  const termine = secondesRestantes === 0;

  return (
    <View
      style={styles.bandeau}
      accessibilityRole="timer"
      accessibilityLabel={
        termine
          ? "Le temps de réservation est écoulé"
          : `Tes places sont gardées encore ${formaterDecompte(secondesRestantes)}`
      }
    >
      <Text style={styles.texte}>
        {termine ? "Le temps de réservation est écoulé" : "Tes places sont gardées encore"}
      </Text>
      {!termine && (
        <Text style={styles.decompte}>{formaterDecompte(secondesRestantes)}</Text>
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bandeau: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.sm + ESPACEMENTS.xs,
    borderRadius: RAYONS.champ - 4,
    borderWidth: 1,
    borderColor: COULEURS.ambre,
    backgroundColor: COULEURS.fondAmbre,
  },
  texte: {
    flex: 1,
    color: COULEURS.ambre,
    fontFamily: TYPOGRAPHIE.interfaceMoyen,
    fontSize: TAILLES_POLICE.corps,
  },
  decompte: {
    color: COULEURS.ambre,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
}));
