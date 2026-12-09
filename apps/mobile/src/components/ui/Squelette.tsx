import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { RAYONS } from "@/constants/theme";

const LARGEUR_REFLET = 160;

interface Props {
  style?: StyleProp<ViewStyle>; // taille et arrondi du bloc à imiter
}

/**
 * Bloc gris de chargement traversé par un reflet lumineux, à la place d'un
 * indicateur qui tourne : l'acheteur voit déjà la forme de ce qui arrive.
 */
export function Squelette({ style }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const [largeur, setLargeur] = useState(0);
  const progression = useSharedValue(0);

  useEffect(() => {
    progression.set(
      withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.ease) }), -1),
    );
  }, [progression]);

  const styleReflet = useAnimatedStyle(() => ({
    transform: [
      { translateX: -LARGEUR_REFLET + progression.get() * (largeur + LARGEUR_REFLET * 2) },
    ],
  }));

  return (
    <View
      style={[styles.bloc, style]}
      onLayout={(evenement) => setLargeur(evenement.nativeEvent.layout.width)}
    >
      <Animated.View style={[styles.reflet, styleReflet]}>
        <LinearGradient
          colors={["transparent", COULEURS.refletSquelette, "transparent"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    overflow: "hidden",
    borderRadius: RAYONS.moyen,
    backgroundColor: COULEURS.fondSombre1,
  },
  reflet: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: LARGEUR_REFLET,
  },
}));
