import { router } from "expo-router";
import type { ComponentRef, RefObject } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { HAUTEUR_BARRE_ONGLETS } from "@/components/navigation/BoutonsOnglets";
import { FondVerre } from "@/components/navigation/FondVerre";
import { Icone } from "@/components/ui/Icone";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

// Espace entre la pilule et le cercle (maquette de référence)
export const ECART_BOUTON_RECHERCHE = 12;

// Même hauteur que la pilule : les deux formes s'alignent
const TAILLE = HAUTEUR_BARRE_ONGLETS;

// Même ressort que l'enfoncement des onglets (BoutonsOnglets)
const RESSORT = { damping: 18, stiffness: 320 };

interface Props {
  /** Ce que le verre floute (sur iOS et web). */
  cible: RefObject<ComponentRef<typeof View> | null>;
  /** Position dans l'écran, fournie par la barre. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Cercle Recherche, séparé de la pilule des onglets. Ce n'est pas un onglet :
 * il ouvre l'écran de recherche (pile racine) avec le champ déjà actif.
 */
export function BoutonRechercheOnglet({ cible, style }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const reduire = useReducedMotion();
  const pression = useSharedValue(1);

  const styleAnime = useAnimatedStyle(() => ({
    transform: [{ scale: pression.get() }],
  }));

  return (
    <Animated.View style={[styles.cercle, style, styleAnime]}>
      <FondVerre cible={cible} rayon={TAILLE / 2} />
      <Pressable
        onPressIn={() => {
          vibrerSelection();
          if (!reduire) pression.set(withSpring(0.9, RESSORT));
        }}
        onPressOut={() => pression.set(withSpring(1, RESSORT))}
        onPress={() =>
          router.push({ pathname: "/recherche", params: { saisie: "1" } })
        }
        accessibilityRole="button"
        accessibilityLabel="Rechercher un événement"
        style={styles.zone}
      >
        <Icone nom="loupe" couleur={COULEURS.texte} taille={24} />
      </Pressable>
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  cercle: {
    position: "absolute",
    width: TAILLE,
    height: TAILLE,
    borderRadius: TAILLE / 2,
    boxShadow: `0px 10px 30px ${COULEURS.ombreBarre}`,
  },
  zone: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
}));
