import {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

/**
 * Effet "carte en relief" : au toucher la carte s'enfonce légèrement et
 * bascule vers l'arrière, puis revient avec un petit rebond. Même famille
 * d'effet que les boutons Apple / Google de la connexion.
 * À brancher sur onPressIn / onPressOut d'un Pressable entourant un Animated.View.
 */
export function useEffetPression(intensite = 1) {
  // 0 = relâché, 1 = enfoncé (`get` / `set` : requis avec le React Compiler)
  const enfoncement = useSharedValue(0);

  const styleAnime = useAnimatedStyle(() => ({
    transform: [
      { perspective: 800 },
      { scale: 1 - enfoncement.get() * 0.025 * intensite },
      { rotateX: `${enfoncement.get() * 4 * intensite}deg` },
    ],
  }));

  return {
    styleAnime,
    surPressionDebut: () => enfoncement.set(withTiming(1, { duration: 120 })),
    surPressionFin: () => enfoncement.set(withSpring(0, { damping: 14 })),
  };
}
