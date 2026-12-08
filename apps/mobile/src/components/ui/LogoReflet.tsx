import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

// Version claire du logo (lettres blanches) : il est posé sur une photo sombre
const LOGO = require("@/assets/images/logo-eventx.svg");
const HALO = require("@/assets/images/motifs/halo-doux.png");
const RATIO = 90 / 68; // proportions du SVG (viewBox 90 x 68)

// Un reflet toutes les 3 s : passage rapide, puis pause
const INTERVALLE_MS = 3000;
const DUREE_PASSAGE_MS = 750;

// Le reflet est fait de deux bandes centrées : une large et douce, une fine
// et vive. Plus doux qu'une seule bande à bord net.
const BANDES = [
  { largeur: 18, opacite: 0.35 },
  { largeur: 7, opacite: 0.85 },
] as const;
const MARGE = BANDES[0].largeur; // le reflet entre et sort hors du logo

interface Props {
  hauteur: number;
}

/**
 * Logo EventX avec un reflet de lumière qui le traverse toutes les 3 s, et
 * une lueur violette brève derrière lui au même moment.
 * Le reflet est une copie blanche du logo vue à travers une fente qui
 * glisse : il n'éclaire que le dessin du logo, jamais le fond (aucun masque
 * à installer). Immobile si le téléphone demande de réduire les animations.
 */
export function LogoReflet({ hauteur }: Props) {
  const reduire = useReducedMotion();
  const largeur = hauteur * RATIO;
  const progression = useSharedValue(0);

  useEffect(() => {
    if (reduire) return;
    progression.set(
      withRepeat(
        withSequence(
          withDelay(
            INTERVALLE_MS - DUREE_PASSAGE_MS,
            withTiming(1, { duration: DUREE_PASSAGE_MS, easing: Easing.inOut(Easing.quad) }),
          ),
          withTiming(0, { duration: 0 }),
        ),
        -1,
      ),
    );
    return () => cancelAnimation(progression);
  }, [reduire, progression]);

  // Lueur : monte puis redescend pendant le passage du reflet
  const styleHalo = useAnimatedStyle(() => ({
    opacity: Math.sin(progression.get() * Math.PI) * 0.55,
  }));

  const tailleHalo = hauteur * 2.6;

  return (
    <View
      style={{ width: largeur, height: hauteur }}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.halo,
          {
            width: tailleHalo,
            height: tailleHalo,
            left: (largeur - tailleHalo) / 2,
            top: (hauteur - tailleHalo) / 2,
          },
          styleHalo,
        ]}
      >
        <Image source={HALO} tintColor="#C76BFF" style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Image source={LOGO} style={StyleSheet.absoluteFill} contentFit="contain" />

      {!reduire &&
        BANDES.map((bande) => (
          <Bande
            key={bande.largeur}
            largeurBande={bande.largeur}
            opacite={bande.opacite}
            largeurLogo={largeur}
            hauteur={hauteur}
            progression={progression}
          />
        ))}
    </View>
  );
}

/** Fente qui glisse sur le logo et laisse voir une copie blanche de celui-ci. */
function Bande({
  largeurBande,
  opacite,
  largeurLogo,
  hauteur,
  progression,
}: {
  largeurBande: number;
  opacite: number;
  largeurLogo: number;
  hauteur: number;
  progression: SharedValue<number>;
}) {
  // Position du bord gauche de la fente, centrée sur le trajet du reflet
  const styleFente = useAnimatedStyle(() => {
    const centre = -MARGE + progression.get() * (largeurLogo + 2 * MARGE);
    return { transform: [{ translateX: centre - largeurBande / 2 }] };
  });

  // La copie se décale à l'inverse : elle reste alignée sur le vrai logo
  const styleCopie = useAnimatedStyle(() => {
    const centre = -MARGE + progression.get() * (largeurLogo + 2 * MARGE);
    return { transform: [{ translateX: -(centre - largeurBande / 2) }] };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.fente, { width: largeurBande, height: hauteur, opacity: opacite }, styleFente]}
    >
      <Animated.View style={[{ width: largeurLogo, height: hauteur }, styleCopie]}>
        <Image
          source={LOGO}
          tintColor="#FFFFFF"
          style={StyleSheet.absoluteFill}
          contentFit="contain"
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  halo: {
    position: "absolute",
  },
  fente: {
    position: "absolute",
    top: 0,
    left: 0,
    overflow: "hidden",
  },
});
