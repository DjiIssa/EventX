import { router, type Href } from "expo-router";
import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import { PanResponder } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { creerStyles } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";
import { RAYONS } from "@/constants/theme";

// Position et taille d'un onglet dans la barre (mesurées par onLayout)
export interface MesureOnglet {
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
}

interface ContexteBulle {
  deplacerVers: (mesure: MesureOnglet) => void;
  // Onglets mesurés, par route : sert au glissement du doigt sur la barre
  enregistrer: (route: string, mesure: MesureOnglet, actif: boolean) => void;
  ongletSous: (x: number) => { route: string; mesure: MesureOnglet } | null;
  revenirSurActif: () => void;
  x: SharedValue<number>;
  y: SharedValue<number>;
  largeur: SharedValue<number>;
  hauteur: SharedValue<number>;
  etirement: SharedValue<number>;
  visible: SharedValue<number>;
}

const RESSORT = { damping: 15, stiffness: 190, mass: 0.9 };
const DUREE_ETIREMENT = 120;
const FACTEUR_ETIREMENT = 0.4; // fraction de la distance parcourue
const ETIREMENT_MAX = 48;
// Retrait de la capsule active dans la pilule : identique au paddingHorizontal
// de la barre, pour une marge égale des quatre côtés (maquette de référence).
const RETRAIT_CAPSULE = 6;


const ContexteBulleOnglets = createContext<ContexteBulle | null>(null);

/**
 * Porte l'état de la bulle qui glisse sous l'onglet actif. À placer AUTOUR de
 * <Tabs> (et non dedans : seuls TabList et ses triggers sont lus par le routeur).
 */
export function BulleProvider({ children }: { children: ReactNode }) {
  const reduire = useReducedMotion();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const largeur = useSharedValue(0);
  const hauteur = useSharedValue(0);
  const etirement = useSharedValue(0);
  const visible = useSharedValue(0);
  const mesures = useRef(new Map<string, MesureOnglet>());
  const routeActive = useRef<string | null>(null);

  const valeur = useMemo<ContexteBulle>(() => {
    function deplacerVers(mesure: MesureOnglet) {
      y.set(mesure.y);
      hauteur.set(mesure.hauteur);

      // Premier placement, ou « réduire les animations » : on saute à la place
      if (visible.get() === 0 || reduire) {
        x.set(mesure.x);
        largeur.set(mesure.largeur);
        visible.set(1);
        return;
      }

      // Goutte : la bulle s'étire pendant le trajet, puis se resserre
      const distance = Math.abs(mesure.x - x.get());
      x.set(withSpring(mesure.x, RESSORT));
      largeur.set(withSpring(mesure.largeur, RESSORT));
      etirement.set(
        withSequence(
          withTiming(Math.min(distance * FACTEUR_ETIREMENT, ETIREMENT_MAX), {
            duration: DUREE_ETIREMENT,
          }),
          withSpring(0, RESSORT),
        ),
      );
    }
    function enregistrer(route: string, mesure: MesureOnglet, actif: boolean) {
      mesures.current.set(route, mesure);
      if (actif) routeActive.current = route;
    }

    function ongletSous(xDoigt: number) {
      for (const [route, mesure] of mesures.current) {
        if (xDoigt >= mesure.x && xDoigt < mesure.x + mesure.largeur) return { route, mesure };
      }
      return null;
    }

    function revenirSurActif() {
      const mesure = routeActive.current && mesures.current.get(routeActive.current);
      if (mesure) deplacerVers(mesure);
    }

    return {
      deplacerVers,
      enregistrer,
      ongletSous,
      revenirSurActif,
      x,
      y,
      largeur,
      hauteur,
      etirement,
      visible,
    };
  }, [reduire, x, y, largeur, hauteur, etirement, visible]);

  return (
    <ContexteBulleOnglets.Provider value={valeur}>
      {children}
    </ContexteBulleOnglets.Provider>
  );
}

export function useBulleOnglets() {
  return useContext(ContexteBulleOnglets);
}

/**
 * Glisser le doigt horizontalement sur la barre : la bulle suit le doigt
 * d'onglet en onglet, et l'onglet sous le doigt s'ouvre au relâchement.
 * Un simple appui reste géré par les onglets (le glissement ne prend la main
 * qu'après un vrai mouvement horizontal). `decalageGauche` : position de la
 * barre depuis le bord gauche de l'écran.
 */
export function useGlisserOnglets(decalageGauche: number) {
  const bulle = useBulleOnglets();

  return useMemo(() => {
    // Route de l'onglet sous le doigt pendant le geste en cours
    const geste: { cible: string | null } = { cible: null };

    function suivre(pageX: number) {
      const onglet = bulle?.ongletSous(pageX - decalageGauche);
      if (onglet && onglet.route !== geste.cible) {
        // Petit clic à chaque onglet franchi (pas au tout premier contact)
        if (geste.cible !== null) vibrerSelection();
        geste.cible = onglet.route;
        bulle?.deplacerVers(onglet.mesure);
      }
    }

    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, geste) =>
        Math.abs(geste.dx) > 8 && Math.abs(geste.dx) > Math.abs(geste.dy),
      onPanResponderGrant: (evenement) => {
        geste.cible = null;
        suivre(evenement.nativeEvent.pageX);
      },
      onPanResponderMove: (evenement) => suivre(evenement.nativeEvent.pageX),
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: () => {
        if (geste.cible) router.navigate(geste.cible as Href);
        else bulle?.revenirSurActif();
        geste.cible = null;
      },
      onPanResponderTerminate: () => {
        bulle?.revenirSurActif();
        geste.cible = null;
      },
    }).panHandlers;
  }, [bulle, decalageGauche]);
}

/** La bulle elle-même : à poser dans la TabList, avant les onglets (elle reste dessous). */
export function BulleActive() {
  const styles = useStyles();
  const bulle = useBulleOnglets();

  const style = useAnimatedStyle(() => {
    if (!bulle) return { opacity: 0 };
    const etirement = bulle.etirement.get();
    return {
      opacity: bulle.visible.get(),
      top: bulle.y.get() + RETRAIT_CAPSULE,
      height: bulle.hauteur.get() - RETRAIT_CAPSULE * 2,
      left: bulle.x.get() - etirement / 2,
      width: bulle.largeur.get() + etirement,
    };
  });

  if (!bulle) return null;
  return <Animated.View pointerEvents="none" style={[styles.bulle, style]} />;
}

const useStyles = creerStyles((COULEURS) => ({
  bulle: {
    position: "absolute",
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: COULEURS.bordureCarte,
    backgroundColor: COULEURS.bulleOnglet,
  },
}));
