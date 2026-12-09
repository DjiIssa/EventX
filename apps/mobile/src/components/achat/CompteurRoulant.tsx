import { Pressable, Text, View, type AccessibilityActionEvent } from "react-native";

import { ChiffresRoulants } from "@/components/ui/ChiffresRoulants";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

interface Props {
  valeur: number;
  minimum: number;
  maximum: number;
  onChange: (valeur: number) => void;
  nom: string; // catégorie, pour les lecteurs d'écran
}

/**
 * Grand compteur central « − 2 + » du choix des billets (référence
 * context/design/ParcourAchat.mp4) : un seul compteur pour la catégorie
 * choisie, le chiffre roule à chaque cran, une vibration légère confirme
 * l'appui. Lecteurs d'écran : un seul élément « réglable » (balayer vers le
 * haut ou le bas), plutôt que trois éléments séparés.
 */
export function CompteurRoulant({ valeur, minimum, maximum, onChange, nom }: Props) {
  const styles = useStyles();
  const peutDiminuer = valeur > minimum;
  const peutAugmenter = valeur < maximum;

  function ajuster(variation: 1 | -1) {
    const suivante = valeur + variation;
    if (suivante < minimum || suivante > maximum) return;
    vibrerSelection();
    onChange(suivante);
  }

  function surActionAccessibilite(evenement: AccessibilityActionEvent) {
    if (evenement.nativeEvent.actionName === "increment") ajuster(1);
    if (evenement.nativeEvent.actionName === "decrement") ajuster(-1);
  }

  const libelle = `${valeur} billet${valeur > 1 ? "s" : ""} ${nom}`;

  return (
    <View
      style={styles.compteur}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Nombre de billets"
      accessibilityValue={{ text: libelle }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={surActionAccessibilite}
    >
      <Pressable
        onPress={() => ajuster(-1)}
        disabled={!peutDiminuer}
        hitSlop={10}
        style={({ pressed }) => [
          styles.bouton,
          !peutDiminuer && styles.desactive,
          pressed && styles.presse,
        ]}
      >
        <Text style={styles.symbole}>−</Text>
      </Pressable>

      <View style={styles.zoneValeur}>
        <ChiffresRoulants
          valeur={valeur}
          texte={String(valeur)}
          style={styles.valeur}
          libelle={libelle}
        />
      </View>

      <Pressable
        onPress={() => ajuster(1)}
        disabled={!peutAugmenter}
        hitSlop={10}
        style={({ pressed }) => [
          styles.bouton,
          !peutAugmenter && styles.desactive,
          pressed && styles.presse,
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
    justifyContent: "center",
    gap: ESPACEMENTS.xl,
  },
  bouton: {
    width: 44,
    height: 44,
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  desactive: {
    opacity: 0.3,
  },
  presse: {
    backgroundColor: COULEURS.fondChamp,
  },
  symbole: {
    color: COULEURS.texte,
    fontSize: TAILLES_POLICE.titreSection,
    lineHeight: 24,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
  },
  // Largeur fixe : les boutons ne bougent pas quand le chiffre change
  zoneValeur: {
    width: 56,
    alignItems: "center",
  },
  valeur: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.geant,
    lineHeight: 53,
  },
}));
