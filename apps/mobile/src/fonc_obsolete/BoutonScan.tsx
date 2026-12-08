import { LinearGradient } from "expo-linear-gradient";
import type { TabTriggerSlotProps } from "expo-router/ui";
import { useEffect, type ComponentRef, type Ref } from "react";
import { Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { Icone } from "@/components/ui/Icone";
import { DEGRADE_ACCENT } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

/*
 * OBSOLÈTE (sorti de `components/navigation/BoutonsOnglets.tsx` le 2026-11-22) :
 * le scan n'a plus de bouton dans la barre acheteur, sa route `(tabs)/scan`
 * reste déclarée. Pour le réutiliser : le rendre comme slot d'un `TabTrigger`
 * (`<TabTrigger name="scan" href="/scan" asChild><BoutonScan /></TabTrigger>`).
 * À corriger avant réemploi : il ne respecte pas « réduire les animations »
 * (le halo respire en boucle ; tester `useReducedMotion()`).
 */

// Même retypage que dans BoutonsOnglets : expo-router 58 type le ref en
// RefAttributes<View>, incompatible avec les types stricts de RN 0.88.
type PropsSlot = Omit<TabTriggerSlotProps, "ref"> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
};

const TAILLE_SCAN = 58;

/**
 * Bouton central "Scan" : geste le plus fréquent le jour J, mis en avant par
 * un halo violet qui respire lentement.
 */
export function BoutonScan({ isFocused, ...props }: PropsSlot) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const respiration = useSharedValue(0);

  useEffect(() => {
    respiration.set(withRepeat(withTiming(1, { duration: 1800 }), -1, true));
  }, [respiration]);

  const styleHalo = useAnimatedStyle(() => ({
    opacity: 0.35 + respiration.get() * 0.35,
    transform: [{ scale: 1 + respiration.get() * 0.12 }],
  }));

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel="Scanner un billet"
      style={styles.zoneScan}
    >
      <Animated.View style={[styles.halo, styleHalo]} />
      <LinearGradient
        colors={DEGRADE_ACCENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.boutonScan}
      >
        <Icone nom="scan" couleur={COULEURS.texteBoutonPrincipal} taille={28} />
      </LinearGradient>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  zoneScan: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  halo: {
    position: "absolute",
    width: TAILLE_SCAN,
    height: TAILLE_SCAN,
    borderRadius: TAILLE_SCAN / 2,
    backgroundColor: COULEURS.violetVif,
    boxShadow: `0px 0px 24px 6px ${COULEURS.violetVif}`,
  },
  boutonScan: {
    width: TAILLE_SCAN,
    height: TAILLE_SCAN,
    borderRadius: TAILLE_SCAN / 2,
    alignItems: "center",
    justifyContent: "center",
  },
}));
