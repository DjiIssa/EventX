import { Pressable, Text, View } from "react-native";

import {
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

export type PeriodeBillets = "a-venir" | "passes";

interface Props {
  periode: PeriodeBillets;
  nombreAVenir: number;
  nombrePasses: number;
  onChanger: (periode: PeriodeBillets) => void;
}

/** Bascule « À venir · 2 / Passés · 3 ». */
export function SelecteurPeriode({
  periode,
  nombreAVenir,
  nombrePasses,
  onChanger,
}: Props) {
  const styles = useStyles();
  const options: { cle: PeriodeBillets; libelle: string }[] = [
    { cle: "a-venir", libelle: `À venir · ${nombreAVenir}` },
    { cle: "passes", libelle: `Passés · ${nombrePasses}` },
  ];

  return (
    <View style={styles.piste} accessibilityRole="tablist">
      {options.map(({ cle, libelle }) => {
        const actif = cle === periode;
        return (
          <Pressable
            key={cle}
            onPress={() => onChanger(cle)}
            accessibilityRole="tab"
            accessibilityState={{ selected: actif }}
            style={[styles.option, actif && styles.optionActive]}
          >
            <Text style={[styles.texte, actif && styles.texteActif]}>{libelle}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  piste: {
    flexDirection: "row",
    padding: ESPACEMENTS.xs,
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  option: {
    flex: 1,
    alignItems: "center",
    paddingVertical: ESPACEMENTS.ms,
    borderRadius: RAYONS.moyen,
  },
  optionActive: {
    backgroundColor: COULEURS.fondSombre1,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
  },
  texte: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
  },
  texteActif: {
    color: COULEURS.texte,
  },
}));
