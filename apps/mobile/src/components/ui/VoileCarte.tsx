import { StyleSheet } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";

import { Squelette } from "@/components/ui/Squelette";

interface Props {
  pret: boolean; // la carte a signalé onMapReady
}

/**
 * Voile posé sur une carte pendant son chargement (refonte P0, 2026-12-08) :
 * avant ses premières tuiles, la carte native montre un rectangle blanc, même
 * en thème sombre. On le cache sous un squelette aux couleurs de l'app, qui
 * s'efface en fondu une fois la carte prête. Le court délai laisse aux tuiles
 * le temps de se dessiner (onMapReady arrive un peu avant elles).
 * À placer en dernier enfant d'un conteneur positionné, au-dessus de la carte.
 */
export function VoileCarte({ pret }: Props) {
  if (pret) return null;
  return (
    <Animated.View
      pointerEvents="none"
      exiting={FadeOut.delay(250).duration(300)}
      style={StyleSheet.absoluteFill}
    >
      <Squelette style={styles.plein} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  plein: {
    flex: 1,
    borderRadius: 0,
  },
});
