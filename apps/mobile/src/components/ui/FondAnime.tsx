import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { FOND_ANIME_ACTIF } from "@/constants/fonctionnalites";
import { useCouleurs, useNomTheme } from "@/hooks/useTheme";

// Palette EventX et ses nuances : chaque halo passe d'une couleur à l'autre
const VIOLET_CLAIR = "#C76BFF";
const VIOLET_VIF = "#8B5CF6";
const VIOLET_PROFOND = "#5B21B6";
const MAUVE = "#A855F7";
const NUIT = "#1E0B3B"; // zone sombre qui circule : donne du contraste au mélange

interface Halo {
  couleurs: [string, string]; // le halo glisse en continu de l'une à l'autre
  taille: number;
  gauche: number; // position de départ, en points
  haut: number;
  amplitudeX: number; // amplitude du déplacement horizontal (de part et d'autre)
  amplitudeY: number;
  // Durées différentes en X, en Y et pour la « respiration » : le halo décrit
  // une courbe qui ne se répète presque jamais, au lieu d'un aller-retour
  dureeX: number;
  dureeY: number;
  dureeCouleur: number;
}

// Thème sombre : mélange contrasté, avec une zone nuit qui circule
const HALOS_SOMBRES: Halo[] = [
  {
    couleurs: [VIOLET_CLAIR, MAUVE],
    taille: 300,
    gauche: -60,
    haut: -70,
    amplitudeX: 90,
    amplitudeY: 50,
    dureeX: 9000,
    dureeY: 12300,
    dureeCouleur: 6000,
  },
  {
    couleurs: [VIOLET_PROFOND, NUIT],
    taille: 320,
    gauche: 140,
    haut: -20,
    amplitudeX: 100,
    amplitudeY: 70,
    dureeX: 11000,
    dureeY: 8300,
    dureeCouleur: 7500,
  },
  {
    couleurs: [VIOLET_VIF, VIOLET_CLAIR],
    taille: 340,
    gauche: 20,
    haut: 160,
    amplitudeX: 80,
    amplitudeY: 55,
    dureeX: 13000,
    dureeY: 10100,
    dureeCouleur: 8500,
  },
];

// Thème clair : tout est blanc, seule une bande fondue et mouvante colore
// le haut de l'écran. Violet de marque et indigo, sans mauve ni rose.
// Les halos restent dans le haut (départ au-dessus de l'écran, petit
// déplacement vertical) et glissent surtout de gauche à droite.
const INDIGO = "#6366F1";
const HALOS_CLAIRS: Halo[] = [
  {
    couleurs: [VIOLET_VIF, INDIGO],
    taille: 260,
    gauche: -80,
    haut: -150,
    amplitudeX: 120,
    amplitudeY: 25,
    dureeX: 10000,
    dureeY: 13700,
    dureeCouleur: 7000,
  },
  {
    couleurs: [INDIGO, VIOLET_PROFOND],
    taille: 280,
    gauche: 170,
    haut: -160,
    amplitudeX: 110,
    amplitudeY: 25,
    dureeX: 12300,
    dureeY: 9100,
    dureeCouleur: 8200,
  },
  {
    couleurs: [VIOLET_PROFOND, VIOLET_VIF],
    taille: 240,
    gauche: 60,
    haut: -130,
    amplitudeX: 130,
    amplitudeY: 20,
    dureeX: 14100,
    dureeY: 11300,
    dureeCouleur: 9400,
  },
];

// Hauteur de la bande colorée en thème clair : seulement le haut de l'écran
const HAUTEUR_BANDE_CLAIRE = 220;

interface Props {
  hauteur?: number; // hauteur de la zone colorée en haut de l'écran
  // "legere" : halos plus pâles (Accueil). Le mouvement reste bien visible.
  intensite?: "normale" | "legere";
}

// Opacité des halos selon l'intensité et le thème. En clair, le blanc domine :
// les halos ne colorent qu'une bande en haut de l'écran.
const OPACITES = {
  normale: { sombre: 0.85, clair: 0.22 },
  legere: { sombre: 0.65, clair: 0.2 },
} as const;

/**
 * Fond « couleur mouvante » : trois halos flous de la palette flottent en
 * haut de l'écran (trajets lents et irréguliers, légère respiration,
 * changement de teinte), puis se fondent dans le fond uni.
 * Optimisé : les halos sont une image floue déjà calculée (halo-doux.png,
 * teintée), et l'animation s'arrête quand l'écran n'est pas affiché.
 * Purement décoratif (ignoré par les lecteurs d'écran, ne capte aucun
 * toucher). Immobile si le téléphone demande de réduire les animations.
 * Désactivable d'un coup avec FOND_ANIME_ACTIF.
 */
export function FondAnime({ hauteur = 560, intensite = "normale" }: Props) {
  const COULEURS = useCouleurs();
  const clair = useNomTheme() === "clair";
  // Anime seulement l'écran affiché (les onglets restent montés en arrière-plan)
  const [visible, setVisible] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setVisible(true);
      return () => setVisible(false);
    }, []),
  );

  if (!FOND_ANIME_ACTIF) return null;

  const opacite = OPACITES[intensite][clair ? "clair" : "sombre"];

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      // En clair, simple bande en haut : le reste de l'écran est blanc
      style={[styles.zone, { height: clair ? HAUTEUR_BANDE_CLAIRE : hauteur }]}
    >
      {(clair ? HALOS_CLAIRS : HALOS_SOMBRES).map((halo, index) => (
        <HaloAnime key={index} halo={halo} opacite={opacite} anime={visible} />
      ))}
      {/* Fondu vers le fond de l'écran : le contenu du bas reste sur fond uni */}
      <LinearGradient
        colors={[`${COULEURS.fondSombre2}00`, `${COULEURS.fondSombre2}99`, COULEURS.fondSombre2]}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const IMAGE_HALO = require("@/assets/images/motifs/halo-doux.png");
// L'image est un disque très flou : on l'affiche plus grande que le halo voulu
const AGRANDISSEMENT = 1.9;
const DOUX = Easing.inOut(Easing.sin);

// Va-et-vient sans fin de 0 à 1, en douceur
function osciller(valeur: SharedValue<number>, duree: number) {
  valeur.set(withRepeat(withTiming(1, { duration: duree, easing: DOUX }), -1, true));
}

function HaloAnime({ halo, opacite, anime }: { halo: Halo; opacite: number; anime: boolean }) {
  const reduire = useReducedMotion();
  const axeX = useSharedValue(0.5);
  const axeY = useSharedValue(0.5);
  const respiration = useSharedValue(0.5);
  const teinte = useSharedValue(0);

  useEffect(() => {
    const valeurs = [axeX, axeY, respiration, teinte];
    if (reduire || !anime) {
      valeurs.forEach((valeur) => cancelAnimation(valeur));
      return;
    }
    osciller(axeX, halo.dureeX);
    osciller(axeY, halo.dureeY);
    osciller(respiration, (halo.dureeX + halo.dureeY) * 0.65);
    osciller(teinte, halo.dureeCouleur);
  }, [
    axeX,
    axeY,
    respiration,
    teinte,
    halo.dureeX,
    halo.dureeY,
    halo.dureeCouleur,
    reduire,
    anime,
  ]);

  const styleTrajet = useAnimatedStyle(() => ({
    transform: [
      // De -amplitude à +amplitude autour de la position de départ
      { translateX: (axeX.get() * 2 - 1) * halo.amplitudeX },
      { translateY: (axeY.get() * 2 - 1) * halo.amplitudeY },
      { scale: 0.92 + respiration.get() * 0.16 },
    ],
  }));

  // Seconde couleur posée sur la première : son opacité fait varier la teinte
  const styleSecondeCouleur = useAnimatedStyle(() => ({
    opacity: teinte.get(),
  }));

  const taille = halo.taille * AGRANDISSEMENT;
  const decalage = (taille - halo.taille) / 2;

  return (
    <Animated.View
      style={[
        styles.halo,
        {
          width: taille,
          height: taille,
          left: halo.gauche - decalage,
          top: halo.haut - decalage,
          opacity: opacite,
        },
        styleTrajet,
      ]}
    >
      <Image
        source={IMAGE_HALO}
        tintColor={halo.couleurs[0]}
        style={StyleSheet.absoluteFill}
        accessible={false}
      />
      <Animated.View style={[StyleSheet.absoluteFill, styleSecondeCouleur]}>
        <Image
          source={IMAGE_HALO}
          tintColor={halo.couleurs[1]}
          style={StyleSheet.absoluteFill}
          accessible={false}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  zone: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
  },
  halo: {
    position: "absolute",
  },
});
