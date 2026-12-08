import { Pressable, Text, View } from "react-native";

import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

interface Props {
  nom: string; // catégorie, pour les libellés d'accessibilité
  valeur: number;
  peutAugmenter: boolean;
  onAjuster: (variation: 1 | -1) => void;
}

/** Stepper « − 2 + » d'une catégorie : supprime l'écran « combien de billets ? ». */
export function CompteurBillets({ nom, valeur, peutAugmenter, onAjuster }: Props) {
  const styles = useStyles();
  const peutDiminuer = valeur > 0;

  return (
    <View style={styles.compteur}>
      <Pressable
        onPress={() => {
          vibrerSelection();
          onAjuster(-1);
        }}
        disabled={!peutDiminuer}
        accessibilityRole="button"
        accessibilityLabel={`Retirer un billet ${nom}`}
        accessibilityState={{ disabled: !peutDiminuer }}
        hitSlop={6}
        style={[styles.bouton, !peutDiminuer && styles.desactive]}
      >
        <Text style={styles.symbole}>−</Text>
      </Pressable>

      <Text
        style={styles.valeur}
        accessibilityLabel={`${valeur} billet${valeur > 1 ? "s" : ""} ${nom}`}
      >
        {valeur}
      </Text>

      <Pressable
        onPress={() => {
          vibrerSelection();
          onAjuster(1);
        }}
        disabled={!peutAugmenter}
        accessibilityRole="button"
        accessibilityLabel={`Ajouter un billet ${nom}`}
        accessibilityState={{ disabled: !peutAugmenter }}
        hitSlop={6}
        style={[
          styles.bouton,
          valeur > 0 && styles.actif,
          !peutAugmenter && styles.desactive,
        ]}
      >
        <Text style={styles.symbole}>+</Text>
      </Pressable>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  compteur: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
  },
  bouton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  actif: {
    borderColor: COULEURS.violetVif,
    backgroundColor: COULEURS.violetVif,
  },
  desactive: {
    opacity: 0.35,
  },
  symbole: {
    color: COULEURS.texte,
    fontSize: 18,
    lineHeight: 20,
    fontFamily: TYPOGRAPHIE.interfaceGras,
  },
  valeur: {
    minWidth: 18,
    textAlign: "center",
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
}));
