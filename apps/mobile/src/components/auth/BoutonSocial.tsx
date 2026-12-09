import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

const PROFONDEUR_BOUTON = 4; // hauteur du socle visible sous la face, en px

type Variante = "apple" | "google";

const VARIANTES = {
  apple: {
    libelle: "Continuer avec Apple",
    icone: require("@/assets/images/icones/apple.svg"),
    couleurSocle: "#5C5C66",
  },
  google: {
    libelle: "Continuer avec Google",
    icone: require("@/assets/images/icones/google.svg"),
    couleurSocle: "#2B2340",
  },
} as const;

/**
 * Bouton "touche 3D" : la face repose sur un socle plus sombre et s'y
 * enfonce en basculant légèrement vers l'arrière quand on appuie.
 * Affiché seulement quand la connexion sociale est active
 * (constants/fonctionnalites.ts).
 */
export function BoutonSocial({
  variante,
  onPress,
}: {
  variante: Variante;
  onPress: () => void;
}) {
  const styles = useStyles();
  const { libelle, icone, couleurSocle } = VARIANTES[variante];

  // 0 = relâché, 1 = enfoncé. `get` / `set` plutôt que `.value` : requis
  // par Reanimated avec le React Compiler (activé dans app.json).
  const enfoncement = useSharedValue(0);

  const styleFace = useAnimatedStyle(() => ({
    transform: [
      { perspective: 600 },
      { translateY: enfoncement.get() * PROFONDEUR_BOUTON },
      { rotateX: `${enfoncement.get() * 8}deg` },
    ],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => enfoncement.set(withTiming(1, { duration: 90 }))}
      onPressOut={() => enfoncement.set(withSpring(0, { damping: 12 }))}
      accessibilityRole="button"
      style={styles.touche}
    >
      <View style={[styles.socle, { backgroundColor: couleurSocle }]} />

      <Animated.View
        style={[
          styles.face,
          variante === "apple" ? styles.faceApple : styles.faceGoogle,
          styleFace,
        ]}
      >
        <Image source={icone} style={styles.icone} contentFit="contain" />
        <Text style={styles.texte}>{libelle}</Text>
      </Animated.View>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  touche: {
    paddingBottom: PROFONDEUR_BOUTON,
  },
  socle: {
    position: "absolute",
    top: PROFONDEUR_BOUTON,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: RAYONS.pilule,
  },
  face: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.ms,
    height: 50,
    borderRadius: RAYONS.pilule,
  },
  faceApple: {
    backgroundColor: "#000000",
    borderWidth: 1.5,
    borderColor: COULEURS.blanc,
  },
  faceGoogle: {
    // Fond opaque : sinon le socle se verrait à travers la face
    backgroundColor: COULEURS.fondSombre2,
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
  },
  icone: {
    width: 20,
    height: 20,
  },
  texte: {
    fontSize: TAILLES_POLICE.sousTitre,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.blanc,
  },
}));
