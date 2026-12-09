import { Pressable, Text } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";

import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface PropsOption {
  libelle: string;
  selectionnee: boolean;
  onPress: () => void;
  // "case" : plusieurs choix possibles ; "choix" : un seul (re-toucher l'annule)
  mode: "case" | "choix";
}

/**
 * Option du panneau de filtres. Sélection = fond clair + coche, pas
 * seulement une couleur (maquette A7) : lisible aussi sans voir les teintes.
 */
export function PuceOption({ libelle, selectionnee, onPress, mode }: PropsOption) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={mode === "case" ? "checkbox" : "radio"}
      accessibilityState={{ checked: selectionnee }}
      accessibilityLabel={libelle}
      style={({ pressed }) => [
        styles.puce,
        selectionnee && styles.puceSelectionnee,
        pressed && styles.presse,
      ]}
    >
      {selectionnee && (
        <Icone nom="coche" couleur={COULEURS.fondSombre1} taille={15} />
      )}
      <Text style={[styles.libelle, selectionnee && styles.libelleSelectionne]}>
        {libelle}
      </Text>
    </Pressable>
  );
}

/** Raccourci : une action directe, pas un choix à cocher. */
export function PuceAction({ libelle, onPress }: { libelle: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.puce, pressed && styles.presse]}
    >
      <Text style={styles.libelle}>{libelle}</Text>
    </Pressable>
  );
}

/** Filtre appliqué, retirable d'un toucher (maquette A6 : « Concerts × »). */
export function PuceRetirable({ libelle, onRetirer }: { libelle: string; onRetirer: () => void }) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} layout={LinearTransition}>
      <Pressable
        onPress={onRetirer}
        accessibilityRole="button"
        accessibilityLabel={`Retirer le filtre ${libelle}`}
        hitSlop={4}
        style={({ pressed }) => [styles.puce, styles.puceActive, pressed && styles.presse]}
      >
        <Text style={[styles.libelle, styles.libelleActif]}>{libelle}</Text>
        <Icone nom="croix" couleur={COULEURS.violetClair} taille={14} />
      </Pressable>
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  puce: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    // minHeight et non height : le libellé suit la taille de police système (UI-04)
    minHeight: 38,
    paddingVertical: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
  },
  // Contraste inversé : fond blanc et texte sombre en thème sombre, l'inverse en clair
  puceSelectionnee: {
    borderColor: COULEURS.texte,
    backgroundColor: COULEURS.texte,
  },
  puceActive: {
    paddingRight: ESPACEMENTS.ms,
    borderColor: COULEURS.violetVif,
    backgroundColor: COULEURS.bulleOnglet,
  },
  presse: {
    opacity: 0.75,
  },
  libelle: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
  libelleSelectionne: {
    color: COULEURS.fondSombre1,
  },
  libelleActif: {
    color: COULEURS.texte,
  },
}));
