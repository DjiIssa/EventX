import { Pressable, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Icone } from "@/components/ui/Icone";
import { usePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import { useCouleurs } from "@/hooks/useTheme";
import { vibrerLeger } from "@/lib/vibration";
import { RAYONS } from "@/constants/theme";

interface Props {
  evenementId: string;
  titreEvenement: string; // pour le libellé d'accessibilité
}

/**
 * Cœur rond posé sur une affiche. Le favori est gardé sur le téléphone et
 * retrouvé dans le Profil (FournisseurPreferencesAcheteur).
 */
export function BoutonFavori({ evenementId, titreEvenement }: Props) {
  const COULEURS = useCouleurs();
  const { estFavori, basculerFavori } = usePreferencesAcheteur();
  const favori = estFavori(evenementId);
  const echelle = useSharedValue(1);

  const styleCoeur = useAnimatedStyle(() => ({
    transform: [{ scale: echelle.get() }],
  }));

  function basculer() {
    vibrerLeger();
    basculerFavori(evenementId);
    echelle.set(withSequence(withTiming(1.3, { duration: 110 }), withSpring(1)));
  }

  return (
    <Pressable
      onPress={basculer}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityState={{ selected: favori }}
      accessibilityLabel={
        favori
          ? `Retirer ${titreEvenement} des favoris`
          : `Ajouter ${titreEvenement} aux favoris`
      }
      style={styles.bouton}
    >
      <Animated.View style={styleCoeur}>
        <Icone
          nom={favori ? "coeurPlein" : "coeur"}
          couleur={favori ? COULEURS.violetClair : COULEURS.blanc}
          taille={18}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    width: 38,
    height: 38,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(8, 6, 12, 0.6)",
  },
});
