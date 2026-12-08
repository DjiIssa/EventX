import { useEvent } from "expo";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import { useCallback } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { COULEURS } from "@/constants/theme";

// Vidéo libre de droits (Pixabay) : festival de nuit filmé par drone.
// Ré-encodée pour le mobile : 720×1280, 12 s en boucle, H.264, sans son,
// 1,5 Mo (source 10,7 Mo dans assets/images/videos, non embarquée).
const VIDEO = require("@/assets/videos/entree-festival.mp4");
// Première image de la vidéo (34 Ko) : affichée tout de suite, puis en repli
// si la vidéo ne peut pas être lue ou si les animations sont réduites.
const POSTER = require("@/assets/videos/entree-festival-poster.jpg");

// Voile violet de la marque, comme sur la photo de l'ancienne bienvenue
const DEGRADE_TEINTE = [
  "rgba(139, 92, 246, 0.10)",
  "rgba(199, 107, 255, 0.22)",
  "rgba(139, 92, 246, 0.08)",
] as const;

interface Props {
  // "video" : écran d'entrée. "image" : écrans suivants (numéro, code),
  // l'image fixe suffit et évite de décoder une vidéo pendant la saisie.
  mode: "video" | "image";
  // Part de l'écran (en partant du haut) où le média reste bien visible ;
  // en dessous, il se fond dans le noir pour que le texte reste lisible.
  partVisible?: number;
}

/** Fond plein écran des écrans d'authentification : vidéo ou photo de nuit. */
export function FondCinematique({ mode, partVisible = 0.55 }: Props) {
  const reduireAnimations = useReducedMotion();
  const avecVideo = mode === "video" && !reduireAnimations;

  return (
    <View
      style={styles.conteneur}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Image
        source={POSTER}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        priority="high"
        accessible={false}
      />
      {avecVideo && <VideoFond />}
      <LinearGradient colors={DEGRADE_TEINTE} style={StyleSheet.absoluteFill} />
      {/* Haut assombri (barre d'état), puis fondu vers le noir du bas */}
      <LinearGradient
        colors={[
          "rgba(8, 6, 12, 0.55)",
          "rgba(8, 6, 12, 0.05)",
          "rgba(8, 6, 12, 0.7)",
          COULEURS.fondSombre2,
        ]}
        locations={[0, 0.22, partVisible, Math.min(1, partVisible + 0.3)]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

/**
 * Vidéo muette en boucle, posée sur le poster : elle n'apparaît (en fondu)
 * qu'une fois la première image prête, et en cas d'erreur on garde le
 * poster. Elle se met en pause quand l'écran n'est plus affiché.
 */
function VideoFond() {
  const opacite = useSharedValue(0);
  const lecteur = useVideoPlayer(VIDEO, (p) => {
    p.loop = true;
    p.muted = true;
    // Muette : ne coupe pas la musique que l'utilisateur écoute
    p.audioMixingMode = "mixWithOthers";
  });
  const { status } = useEvent(lecteur, "statusChange", { status: lecteur.status });

  useFocusEffect(
    useCallback(() => {
      lecteur.play();
      return () => lecteur.pause();
    }, [lecteur]),
  );

  const styleFondu = useAnimatedStyle(() => ({ opacity: opacite.get() }));

  if (status === "error") return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styleFondu]}>
      <VideoView
        player={lecteur}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
        // TextureView : la vue peut être animée (fondu) sous Android
        surfaceType="textureView"
        onFirstFrameRender={() => opacite.set(withTiming(1, { duration: 700 }))}
        accessible={false}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  conteneur: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COULEURS.fondSombre2,
    overflow: "hidden",
    pointerEvents: "none",
  },
});
