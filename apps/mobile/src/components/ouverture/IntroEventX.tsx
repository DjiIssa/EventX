import { useEffect, useRef, useState } from "react";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { COULEURS } from "@/constants/theme";
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

// Largeur du logo en points. Le splash natif (app.json) utilisera la même
// valeur : c'est ce qui rend la relève invisible.

export const LARGEUR_LOGO = 120;

// Proportions du SVG (viewBox 90 x 68)
const RATIO_LOGO = 90 / 68;
// Halo : tache blanche déjà floutée (aucun flou calculé en direct), teintée
const IMAGE_HALO = require("@/assets/images/motifs/halo-doux.png");
const TAILLE_HALO = LARGEUR_LOGO * 2.6;
const TAILLE_HALO_FUCHSIA = LARGEUR_LOGO * 1.5;

// Touche de fuchsia propre à l'intro (absente du design system)
const FUCHSIA = "#D946EF";

// Garde-fous : l'intro ne doit jamais bloquer l'app
const ATTENTE_MAX = 4000; // ms : `pret` tarde, on lance quand même
const FIN_FORCEE_MS = 6000; // ms depuis l'apparition : l'intro est retirée quoi qu'il arrive

interface Props {
  onTerminee: () => void;
  pret?: boolean;
}

export function IntroEventX({ onTerminee, pret = true }: Props) {
  const echelle = useSharedValue(1);
  const opaciteFond = useSharedValue(1);
  const opaciteLogo = useSharedValue(1);
  const intensiteHalo = useSharedValue(0);
  const [affichee, setAffichee] = useState(false);
  const [attenteDepassee, setAttenteDepassee] = useState(false);
  const [finForcee, setFinForcee] = useState(false);
  const lancee = useRef(false);
  // Réglage « réduire les animations » du téléphone
  const reduire = useReducedMotion();

  // Dérivée à chaque rendu : la scène est à l'écran ET l'app est prête
  const peutDemarrer = affichee && (pret || attenteDepassee);

  const styleHalo = useAnimatedStyle(() => ({
    opacity: intensiteHalo.get(),
  }));

  const styleVoile = useAnimatedStyle(() => ({
    opacity: opaciteFond.get(),
  }));

  const styleLogo = useAnimatedStyle(() => ({
    opacity: opaciteLogo.get(),
    transform: [{ scale: echelle.get() }],
  }));

  // ① Premier affichage : on retire le splash natif et on le note
  function surAffichage() {
    SplashScreen.hide();
    setAffichee(true);
  }

  // ② Lancement : une seule fois, dès que la scène est affichée et l'app prête
  useEffect(() => {
    if (!peutDemarrer || lancee.current) return;
    lancee.current = true;
    // Variante sobre : un simple fondu, sans zoom ni halo
    if (reduire) {
      const fondu = { duration: 250, reduceMotion: ReduceMotion.Never };
      opaciteLogo.set(withTiming(0, fondu));
      opaciteFond.set(
        withTiming(0, fondu, (fini) => {
          if (fini) scheduleOnRN(onTerminee);
        }),
      );
      return;
    }

    echelle.set(
      withSequence(
        withTiming(1.12, { duration: 280, easing: Easing.out(Easing.cubic) }),
        withTiming(0.92, { duration: 140, easing: Easing.inOut(Easing.cubic) }),
        withTiming(10, { duration: 380, easing: Easing.in(Easing.cubic) }),
      ),
    );
    opaciteFond.set(
      withDelay(
        420,
        withTiming(0, { duration: 380 }, (fini) => {
          if (fini) scheduleOnRN(onTerminee);
        }),
      ),
    );
    opaciteLogo.set(withDelay(520, withTiming(0, { duration: 280 })));
    intensiteHalo.set(
      withTiming(1, { duration: 420, easing: Easing.out(Easing.quad) }),
    );
  }, [
    peutDemarrer,
    reduire,
    onTerminee,
    echelle,
    opaciteFond,
    opaciteLogo,
    intensiteHalo,
  ]);

  // ③ Minuteries de secours : posées au montage, nettoyées au démontage
  useEffect(() => {
    const attente = setTimeout(() => setAttenteDepassee(true), ATTENTE_MAX);
    const secours = setTimeout(() => setFinForcee(true), FIN_FORCEE_MS);
    return () => {
      clearTimeout(attente);
      clearTimeout(secours);
      cancelAnimation(echelle);
      cancelAnimation(opaciteFond);
      cancelAnimation(opaciteLogo);
      cancelAnimation(intensiteHalo);
    };
  }, [echelle, opaciteFond, opaciteLogo, intensiteHalo]);

  // ④ Fin forcée : l'animation n'a pas abouti à temps
  useEffect(() => {
    if (!finForcee) return;
    SplashScreen.hide();
    onTerminee();
  }, [finForcee, onTerminee]);

  return (
    <View
      style={styles.racine}
      onLayout={surAffichage}
      accessible
      accessibilityLabel="EventX"
    >
      <Animated.View style={[styles.voile, styleVoile]} />
      <Animated.View style={styleLogo}>
        <Animated.View style={[styles.halos, styleHalo]}>
          <Image
            source={IMAGE_HALO}
            tintColor={COULEURS.violetVif}
            style={styles.haloViolet}
          />
          <Image
            source={IMAGE_HALO}
            tintColor={FUCHSIA}
            style={styles.haloFuchsia}
          />
        </Animated.View>

        <Image
          source={require("@/assets/images/logo-eventx.svg")}
          style={styles.logo}
          contentFit="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  racine: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  voile: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COULEURS.fondSombre2,
  },
  logo: {
    width: LARGEUR_LOGO,
    height: LARGEUR_LOGO / RATIO_LOGO,
  },
  halos: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  haloViolet: {
    position: "absolute",
    width: TAILLE_HALO,
    height: TAILLE_HALO,
  },
  haloFuchsia: {
    position: "absolute",
    width: TAILLE_HALO_FUCHSIA,
    height: TAILLE_HALO_FUCHSIA,
    opacity: 0.6,
    transform: [{ translateX: 18 }, { translateY: 14 }],
  },
});
