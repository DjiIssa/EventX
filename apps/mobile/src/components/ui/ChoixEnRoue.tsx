import { Pressable, Text, View } from "react-native";

import { Icone } from "@/components/ui/Icone";
import { RoueChoix, type OptionRoue } from "@/components/ui/RoueChoix";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

interface Props {
  titre: string;
  options: OptionRoue[];
  valeur: string;
  onChange: (valeur: string) => void;
  ouvert: boolean; // le parent n'ouvre qu'une roue à la fois
  onBasculer: () => void;
}

/**
 * Ligne « titre · choix actuel › » qui déplie une RoueChoix sous elle. Sert
 * aux choix uniques de plus de 3 options dans les feuilles (filtres).
 */
export function ChoixEnRoue({ titre, options, valeur, onChange, ouvert, onBasculer }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const libelle = options.find((option) => option.valeur === valeur)?.libelle ?? "";

  function basculer() {
    vibrerSelection();
    onBasculer();
  }

  return (
    <View style={styles.bloc}>
      <Pressable
        onPress={basculer}
        accessibilityRole="button"
        accessibilityLabel={`${titre} : ${libelle}`}
        accessibilityState={{ expanded: ouvert }}
        style={({ pressed }) => [styles.ligne, pressed && styles.presse]}
      >
        <Text style={styles.titre}>{titre}</Text>
        <Text style={styles.valeur} numberOfLines={1}>
          {libelle}
        </Text>
        <View style={ouvert && styles.chevronOuvert}>
          <Icone nom="chevronDroite" couleur={COULEURS.texteSecondaire} taille={16} />
        </View>
      </Pressable>
      {ouvert && (
        <RoueChoix
          options={options}
          valeur={valeur}
          onChange={onChange}
          accessibilityLabel={titre}
        />
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: ESPACEMENTS.sm,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
    paddingVertical: ESPACEMENTS.ms,
  },
  presse: {
    opacity: 0.7,
  },
  titre: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  valeur: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.violetClair,
  },
  chevronOuvert: {
    transform: [{ rotate: "90deg" }],
  },
}));
