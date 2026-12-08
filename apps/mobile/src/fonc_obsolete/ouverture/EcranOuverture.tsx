import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View, type ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import {
  BANDE,
  BARRE_ENTIERE,
  BRAS_E,
  COULEURS_LOGO,
  CROISEMENT,
  DEBUT_DEGRADE_BANDE,
  FUT_E,
  LOGO,
  MORCEAU_BAS,
  MORCEAU_HAUT,
  RECUL_MORCEAU_BAS,
  RESERVE_BANDE,
  type Point,
  type TraitOriente,
} from "./geometrieLogo";
import { COULEURS } from "@/constants/theme";

/*
 * Écran d'ouverture animé : "la coupe".
 *
 * Le X du monogramme est une bande "/" qui tranche une barre "\" (le morceau
 * bas en est écarté). L'animation raconte cette coupure :
 *   1. deux traits de lumière tracent un X géant sur tout l'écran ;
 *   2. la barre "\" se dessine d'un seul tenant le long de son trait ;
 *   3. la bande "/" la tranche d'un coup de lame, le morceau bas recule ;
 *   4. le E se construit (fût puis bras, le bras haut verrouille la barre) ;
 *   5. reflet le long de la bande, halo bref, le nom monte de son masque ;
 *   6. sortie : l'écran s'ouvre en deux le long de l'axe de la bande.
 *
 * Tout est piloté par deux valeurs partagées animées sur le thread UI :
 * `temps` (horloge de construction, en ms) et `sortie` (0 → 1). Chaque
 * élément dérive sa progression de ces horloges : pas de chaîne de
 * minuteries, pas de rendu React pendant l'animation.
 */

// Chronologie de construction : [début, durée] en ms sur l'horloge `temps`
type Plage = readonly [number, number];

const CHRONO = {
  traitBarre: [0, 320],
  queueTraitBarre: [380, 380],
  traitBande: [70, 320],
  queueTraitBande: [450, 380],
  barre: [180, 290],
  bande: [430, 300],
  recul: [500, 260],
  fut: [560, 220],
  bras: [
    [640, 220],
    [690, 210],
    [740, 200],
  ],
  halo: [700, 250],
  haloRetombe: [950, 400],
  reflet: [900, 450],
  nom: [880, 420],
} as const satisfies Record<string, Plage | readonly Plage[]>;

// Instant où la barre entière est remplacée par ses deux morceaux : la bande
// a alors parcouru ~80 % de sa course et couvre déjà leur jonction.
const COUPE = CHRONO.recul[0];
const FIN_CONSTRUCTION = 1350;
const MAINTIEN = 550; // logo complet et immobile avant la sortie
const DUREE_SORTIE = 650;
const DUREE_SORTIE_SOBRE = 300;
const DEBUT_OUVERTURE = 0.2; // part de la sortie consacrée au trait de coupe

// Garde-fous : l'écran d'ouverture ne doit jamais bloquer l'application
const DELAI_SORTIE_FORCEE = 6000;
const DELAI_FIN_FORCEE = 8000;

const sortieExpo = Easing.out(Easing.exp);
const sortieCubique = Easing.out(Easing.cubic);
const entreeCubique = Easing.in(Easing.cubic);
const douceCubique = Easing.inOut(Easing.cubic);

/** Progression 0 → 1 d'une plage, avec courbe ; exactement 0 et 1 aux bornes. */
function phase(
  t: number,
  [debut, duree]: Plage,
  courbe: (x: number) => number,
): number {
  "worklet";
  const p = (t - debut) / duree;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return courbe(p);
}

// Le plugin worklets transforme ces fonctions en constantes (pas de hoisting) :
// `segment` doit être déclarée avant `tracer`, qui l'appelle.

/** Portion [a, b] (fractions de la longueur) d'un trait orienté. */
function segment(
  rotation: string,
  longueur: number,
  a: number,
  b: number,
): [{ rotate: string }, { translateX: number }, { scaleX: number }] {
  "worklet";
  const echelle = Math.max(b - a, 0.001);
  return [
    { rotate: rotation },
    { translateX: ((a + b) / 2 - 0.5) * longueur },
    { scaleX: echelle },
  ];
}

/** Trait dessiné depuis son origine (bord gauche local) : segment [0, s]. */
function tracer(
  rotation: string,
  longueur: number,
  s: number,
): [{ rotate: string }, { translateX: number }, { scaleX: number }] {
  "worklet";
  return segment(rotation, longueur, 0, s);
}

// --- Mise en page --------------------------------------------------------------

interface Moitie {
  conteneur: ViewStyle;
  interieur: ViewStyle;
  fuite: Point; // déplacement total pendant la sortie, en px écran
}

interface MiseEnPage {
  echelle: number; // px par unité du viewBox
  logo: Point; // coin haut gauche du monogramme, en px écran
  croisement: Point; // croisement du X, en px écran
  longueurTrait: number; // traits de lumière, assez longs pour traverser l'écran
  policeNom: number;
  hauteurNom: number;
  hautNom: number;
  moities: { haut: Moitie; bas: Moitie };
}

function calculerMiseEnPage(largeur: number, hauteur: number): MiseEnPage {
  const echelle = Math.min(Math.max((largeur * 0.4) / LOGO.largeur, 1.1), 2.2);
  const policeNom = Math.round(16 * echelle);
  const hauteurNom = Math.round(policeNom * 1.35);
  const ecart = Math.round(11 * echelle);
  const hauteurGroupe = LOGO.hauteur * echelle + ecart + hauteurNom;

  const logo = {
    x: (largeur - LOGO.largeur * echelle) / 2,
    y: (hauteur - hauteurGroupe) / 2,
  };
  const croisement = {
    x: logo.x + CROISEMENT.x * echelle,
    y: logo.y + CROISEMENT.y * echelle,
  };
  const diagonale = Math.hypot(largeur, hauteur);

  return {
    echelle,
    logo,
    croisement,
    longueurTrait: diagonale * 1.2,
    policeNom,
    hauteurNom,
    hautNom: logo.y + LOGO.hauteur * echelle + ecart,
    moities: {
      haut: calculerMoitie(-1, croisement, largeur, hauteur, diagonale),
      bas: calculerMoitie(1, croisement, largeur, hauteur, diagonale),
    },
  };
}

/**
 * Demi-écran découpé le long de l'axe de la bande : un conteneur tourné de
 * l'angle de la bande, dont un bord passe par le croisement du X, rogne une
 * copie de la scène contre-tournée pour rester droite à l'écran.
 */
function calculerMoitie(
  cote: -1 | 1,
  coupe: Point,
  largeur: number,
  hauteur: number,
  d: number,
): Moitie {
  const theta = BANDE.angle;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  // Normale à la coupe, côté "bas" (vers le bas à droite)
  const normale = { x: -sin, y: cos };
  // 1 px de recouvrement côté "bas" : pas de liseré visible sur la coupe
  const recul = d / 2 - (cote === 1 ? 1 : 0);
  const centre = {
    x: coupe.x + cote * normale.x * recul,
    y: coupe.y + cote * normale.y * recul,
  };
  // Position de la scène dans le repère (non tourné) du conteneur, telle
  // qu'après les deux rotations elle retombe exactement sur l'écran
  const vx = largeur / 2 - centre.x;
  const vy = hauteur / 2 - centre.y;

  return {
    conteneur: {
      position: "absolute",
      left: centre.x - d,
      top: centre.y - d / 2,
      width: 2 * d,
      height: d,
      overflow: "hidden",
    },
    interieur: {
      position: "absolute",
      left: d - largeur / 2 + (vx * cos + vy * sin),
      top: d / 2 - hauteur / 2 + (-vx * sin + vy * cos),
      width: largeur,
      height: hauteur,
      transform: [{ rotate: `${-theta}rad` }],
    },
    // Chaque moitié s'écarte de la coupe en glissant le long de la lame
    fuite: {
      x: cote * (normale.x * d - cos * d * 0.2),
      y: cote * (normale.y * d - sin * d * 0.2),
    },
  };
}

/** Boîte (non tournée) d'un trait orienté, en px dans le repère du logo. */
function boiteTrait(t: TraitOriente, echelle: number, marge = 0): ViewStyle {
  const longueur = (t.longueur + 2 * marge) * echelle;
  const epaisseur = (t.epaisseur + 2 * marge) * echelle;
  const cx = (t.debut.x + (Math.cos(t.angle) * t.longueur) / 2) * echelle;
  const cy = (t.debut.y + (Math.sin(t.angle) * t.longueur) / 2) * echelle;
  return {
    position: "absolute",
    left: cx - longueur / 2,
    top: cy - epaisseur / 2,
    width: longueur,
    height: epaisseur,
  };
}

/** Trait de lumière plein écran centré sur `centre`. */
function boiteLigne(centre: Point, longueur: number): ViewStyle {
  return {
    position: "absolute",
    left: centre.x - longueur / 2,
    top: centre.y - EPAISSEUR_LIGNE / 2,
    width: longueur,
    height: EPAISSEUR_LIGNE,
  };
}

const EPAISSEUR_LIGNE = 2;
const ROTATION_BANDE = `${BANDE.angle}rad`;
const ROTATION_BARRE = `${MORCEAU_HAUT.angle}rad`;

// La tête du trait est blanche, la traîne s'évanouit : effet de comète
const COULEURS_LIGNE = [
  "rgba(199, 107, 255, 0)",
  "rgba(199, 107, 255, 0.85)",
  "#FFFFFF",
] as const;
const POSITIONS_LIGNE = [0, 0.8, 1] as const;

const COULEURS_REFLET = [
  "rgba(255, 255, 255, 0)",
  "rgba(255, 255, 255, 0.55)",
  "rgba(255, 255, 255, 0)",
] as const;

// --- Composant ------------------------------------------------------------------

interface Props {
  /** Appelé une fois la sortie terminée : le parent démonte l'écran. */
  onTerminee: () => void;
  /**
   * Passe à `false` tant qu'une initialisation indispensable (session,
   * polices…) n'est pas terminée : le logo reste alors affiché après sa
   * construction, dans la limite de DELAI_SORTIE_FORCEE.
   */
  pret?: boolean;
}

/**
 * Introduction animée affichée par-dessus la navigation au démarrage. Elle
 * prend le relais de la splash native (même fond uni) puis s'ouvre sur
 * l'application, qui s'initialise normalement en dessous.
 */
export function EcranOuverture({ onTerminee, pret = true }: Props) {
  const { width, height } = useWindowDimensions();
  const mise = calculerMiseEnPage(width, height);
  const reduire = useReducedMotion();

  const temps = useSharedValue(0);
  const sortie = useSharedValue(0);
  const [construit, setConstruit] = useState(false);
  // Posé par le minuteur de secours : si l'initialisation traîne, on sort
  // quand même.
  const [sortieForcee, setSortieForcee] = useState(false);
  const demarre = useRef(false);
  const sortieLancee = useRef(false);

  // Dernière version de `onTerminee` sans relancer les effets à chaque rendu
  const onTermineeRef = useRef(onTerminee);
  useEffect(() => {
    onTermineeRef.current = onTerminee;
  });

  // La sortie est demandée dès que l'animation est construite et l'app prête
  // (ou par le minuteur de secours). Dérivé du rendu : pas de setState dans
  // un effet.
  const sortieDemandee = (construit && pret) || sortieForcee;
  const scinde = sortieDemandee && !reduire;

  // Démarre au premier layout : la scène est montée, on peut retirer la
  // splash native (même couleur de fond, la relève est invisible).
  function demarrer() {
    if (demarre.current) return;
    demarre.current = true;
    requestAnimationFrame(() => {
      SplashScreen.hideAsync().catch(() => {});
    });

    if (reduire) {
      temps.set(FIN_CONSTRUCTION);
      setConstruit(true);
      return;
    }
    temps.set(
      withTiming(
        FIN_CONSTRUCTION,
        {
          duration: FIN_CONSTRUCTION,
          easing: Easing.linear,
          reduceMotion: ReduceMotion.Never,
        },
        (fini) => {
          if (fini) scheduleOnRN(setConstruit, true);
        },
      ),
    );
  }

  // Lance l'animation de sortie (une seule fois)
  useEffect(() => {
    if (!sortieDemandee || sortieLancee.current) return;
    sortieLancee.current = true;

    const terminer = () => onTermineeRef.current();
    // `reduceMotion: Never` : la variante sobre est gérée ici, sinon
    // Reanimated sauterait directement à la fin et couperait le fondu.
    sortie.set(
      withDelay(
        MAINTIEN,
        withTiming(
          1,
          {
            duration: reduire ? DUREE_SORTIE_SOBRE : DUREE_SORTIE,
            easing: Easing.linear,
            reduceMotion: ReduceMotion.Never,
          },
          (fini) => {
            if (fini) scheduleOnRN(terminer);
          },
        ),
        ReduceMotion.Never,
      ),
    );
  }, [sortieDemandee, reduire, sortie]);

  // Une seule fois au montage : si l'initialisation traîne, on sort quand
  // même ; si l'animation elle-même échoue, on démonte l'écran et on retire
  // la splash native.
  useEffect(() => {
    const secours = setTimeout(() => setSortieForcee(true), DELAI_SORTIE_FORCEE);
    const finForcee = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
      onTermineeRef.current();
    }, DELAI_FIN_FORCEE);
    return () => {
      clearTimeout(secours);
      clearTimeout(finForcee);
      cancelAnimation(temps);
      cancelAnimation(sortie);
    };
  }, [temps, sortie]);

  const styleRacine = useAnimatedStyle(() => ({
    opacity: reduire ? 1 - sortie.get() : 1,
  }));

  // La scène entière s'efface quand les moitiés commencent à s'écarter : le
  // trait de coupe recouvre alors déjà leur jointure.
  const styleSceneEntiere = useAnimatedStyle(() => ({
    opacity: !reduire && sortie.get() >= DEBUT_OUVERTURE ? 0 : 1,
  }));

  const styleCoupe = useAnimatedStyle(() => {
    const p = sortie.get();
    const tete = phase(p, [0, DEBUT_OUVERTURE], sortieCubique);
    return {
      opacity:
        reduire || tete === 0
          ? 0
          : 1 - phase(p, [DEBUT_OUVERTURE, 0.3], douceCubique),
      transform: tracer(ROTATION_BANDE, mise.longueurTrait, tete),
    };
  });

  // Bloque les touchers jusqu'au démontage (la sortie dure moins d'une seconde)
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styleRacine]}
      onLayout={demarrer}
      accessible
      accessibilityLabel="EventX"
    >
      <StatusBar style="light" />

      {/* Les moitiés ne servent qu'à la sortie : montées pendant le maintien,
          sous la scène entière, elles n'alourdissent pas la construction. */}
      {scinde && (
        <>
          <MoitieEcran moitie={mise.moities.haut} sortie={sortie}>
            <Scene mise={mise} temps={temps} />
          </MoitieEcran>
          <MoitieEcran moitie={mise.moities.bas} sortie={sortie}>
            <Scene mise={mise} temps={temps} />
          </MoitieEcran>
        </>
      )}

      <Animated.View style={[StyleSheet.absoluteFill, styleSceneEntiere]}>
        <Scene mise={mise} temps={temps} />
      </Animated.View>

      <Animated.View
        style={[
          boiteLigne(mise.croisement, mise.longueurTrait),
          styles.sansToucher,
          styleCoupe,
        ]}
      >
        <LinearGradient
          colors={COULEURS_LIGNE}
          locations={POSITIONS_LIGNE}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </Animated.View>
  );
}

function MoitieEcran({
  moitie,
  sortie,
  children,
}: {
  moitie: Moitie;
  sortie: SharedValue<number>;
  children: ReactNode;
}) {
  const { fuite } = moitie;
  const style = useAnimatedStyle(() => {
    const q = phase(
      sortie.get(),
      [DEBUT_OUVERTURE, 1 - DEBUT_OUVERTURE],
      entreeCubique,
    );
    return {
      transform: [
        { translateX: fuite.x * q },
        { translateY: fuite.y * q },
        { rotate: ROTATION_BANDE },
      ],
    };
  });

  return (
    <Animated.View style={[moitie.conteneur, style]}>
      <View style={moitie.interieur}>{children}</View>
    </Animated.View>
  );
}

/**
 * Scène complète (fond, traits, logo, nom) : rendue en entier pendant la
 * construction, puis dupliquée dans chaque moitié pour la sortie.
 */
function Scene({ mise, temps }: { mise: MiseEnPage; temps: SharedValue<number> }) {
  const { echelle, longueurTrait, hauteurNom } = mise;
  const longueurBande = BANDE.longueur * echelle;
  const longueurReserve = (BANDE.longueur + 2 * RESERVE_BANDE) * echelle;
  const longueurBarre = BARRE_ENTIERE.longueur * echelle;
  const largeurReflet = 16 * echelle;
  const reculPx = RECUL_MORCEAU_BAS * echelle;
  const hauteurFut = FUT_E.hauteur * echelle;
  const largeursBras = BRAS_E.map((bras) => bras.largeur * echelle);

  // 1. Le X géant : chaque trait file d'un bord à l'autre puis s'éteint
  const styleTraitBarre = useAnimatedStyle(() => {
    const t = temps.get();
    const tete = phase(t, CHRONO.traitBarre, sortieCubique);
    const queue = phase(t, CHRONO.queueTraitBarre, entreeCubique);
    return {
      opacity: tete > queue ? 1 : 0,
      transform: segment(ROTATION_BARRE, longueurTrait, queue, tete),
    };
  });
  const styleTraitBande = useAnimatedStyle(() => {
    const t = temps.get();
    const tete = phase(t, CHRONO.traitBande, sortieCubique);
    const queue = phase(t, CHRONO.queueTraitBande, entreeCubique);
    return {
      opacity: tete > queue ? 1 : 0,
      transform: segment(ROTATION_BANDE, longueurTrait, queue, tete),
    };
  });

  // 2. La barre "\" se dessine d'un seul tenant…
  const styleBarreEntiere = useAnimatedStyle(() => {
    const t = temps.get();
    const s = phase(t, CHRONO.barre, sortieCubique);
    return {
      opacity: s > 0 && t < COUPE ? 1 : 0,
      transform: tracer(ROTATION_BARRE, longueurBarre, s),
    };
  });
  // …puis, tranchée, laisse place à ses deux morceaux ; le bas recule
  const styleMorceauHaut = useAnimatedStyle(() => ({
    opacity: temps.get() >= COUPE ? 1 : 0,
    transform: [{ rotate: ROTATION_BARRE }],
  }));
  const styleMorceauBas = useAnimatedStyle(() => {
    const t = temps.get();
    const r = phase(t, CHRONO.recul, sortieExpo);
    return {
      opacity: t >= COUPE ? 1 : 0,
      transform: [
        { rotate: ROTATION_BARRE },
        { translateX: -reculPx * (1 - r) },
      ],
    };
  });

  // 3. Le coup de lame : la bande et sa réserve sombre filent vers le haut
  const styleReserve = useAnimatedStyle(() => {
    const s = phase(temps.get(), CHRONO.bande, sortieExpo);
    return {
      opacity: s > 0 ? 1 : 0,
      transform: tracer(ROTATION_BANDE, longueurReserve, s),
    };
  });
  const styleBande = useAnimatedStyle(() => {
    const s = phase(temps.get(), CHRONO.bande, sortieExpo);
    return {
      opacity: s > 0 ? 1 : 0,
      transform: tracer(ROTATION_BANDE, longueurBande, s),
    };
  });

  // 4. Le E : le fût monte de la ligne de base, les bras jaillissent
  const styleFut = useAnimatedStyle(() => {
    const s = Math.max(phase(temps.get(), CHRONO.fut, sortieExpo), 0.001);
    return {
      opacity: s > 0.001 ? 1 : 0,
      transform: [{ translateY: ((1 - s) * hauteurFut) / 2 }, { scaleY: s }],
    };
  });
  const styleBras0 = useStyleBras(temps, CHRONO.bras[0], largeursBras[0]);
  const styleBras1 = useStyleBras(temps, CHRONO.bras[1], largeursBras[1]);
  const styleBras2 = useStyleBras(temps, CHRONO.bras[2], largeursBras[2]);
  const stylesBras = [styleBras0, styleBras1, styleBras2];

  // 5. Accentuation : halo bref, reflet le long de la bande, nom
  const styleHalo = useAnimatedStyle(() => {
    const t = temps.get();
    return {
      opacity:
        0.55 * phase(t, CHRONO.halo, sortieCubique) -
        0.25 * phase(t, CHRONO.haloRetombe, douceCubique),
    };
  });
  const styleReflet = useAnimatedStyle(() => {
    const r = phase(temps.get(), CHRONO.reflet, douceCubique);
    return {
      opacity: r > 0 && r < 1 ? 1 : 0,
      transform: [
        { translateX: -largeurReflet + r * (longueurBande + largeurReflet) },
      ],
    };
  });
  const styleNom = useAnimatedStyle(() => {
    const n = phase(temps.get(), CHRONO.nom, sortieCubique);
    return {
      opacity: Math.min(1, n * 1.5),
      transform: [{ translateY: (1 - n) * hauteurNom }],
    };
  });

  const tailleHalo = 150 * echelle;
  // La bande et sa réserve sont rognées à l'horizontale sur la ligne de base
  // (y = 68), comme dans le SVG : d'où ce conteneur qui ne déborde qu'en bas.
  const debordRognage = 10 * echelle;

  return (
    <View style={styles.scene}>
      <Animated.View
        style={[
          styles.halo,
          {
            left: mise.logo.x + (LOGO.largeur / 2) * echelle - tailleHalo / 2,
            top: mise.logo.y + (LOGO.hauteur / 2) * echelle - tailleHalo / 2,
            width: tailleHalo,
            height: tailleHalo,
          },
          styleHalo,
        ]}
      >
        <Image
          source={require("./logo-glow.png")}
          style={StyleSheet.absoluteFill}
          tintColor={COULEURS.violetVif}
          contentFit="contain"
        />
      </Animated.View>

      <Animated.View
        style={[boiteLigne(mise.croisement, longueurTrait), styleTraitBarre]}
      >
        <LinearGradient
          colors={COULEURS_LIGNE}
          locations={POSITIONS_LIGNE}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View
        style={[boiteLigne(mise.croisement, longueurTrait), styleTraitBande]}
      >
        <LinearGradient
          colors={COULEURS_LIGNE}
          locations={POSITIONS_LIGNE}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <View
        style={[
          styles.logo,
          {
            left: mise.logo.x,
            top: mise.logo.y,
            width: LOGO.largeur * echelle,
            height: LOGO.hauteur * echelle,
          },
        ]}
      >
        {/* Ordre d'empilement du SVG : barre, E, morceau bas, réserve, bande */}
        <Animated.View
          style={[boiteTrait(BARRE_ENTIERE, echelle), styles.barre, styleBarreEntiere]}
        />
        <Animated.View
          style={[boiteTrait(MORCEAU_HAUT, echelle), styles.barre, styleMorceauHaut]}
        />

        <Animated.View
          style={[styles.lettre, rectanglePx(FUT_E, echelle), styleFut]}
        />
        {BRAS_E.map((bras, i) => (
          <Animated.View
            key={i}
            style={[styles.lettre, rectanglePx(bras, echelle), stylesBras[i]]}
          />
        ))}

        <Animated.View
          style={[boiteTrait(MORCEAU_BAS, echelle), styles.barre, styleMorceauBas]}
        />

        <View
          style={[
            styles.rognage,
            {
              left: -debordRognage,
              top: -debordRognage,
              width: (LOGO.largeur + 20) * echelle,
              height: LOGO.hauteur * echelle + debordRognage,
            },
          ]}
        >
          <View style={{ position: "absolute", left: debordRognage, top: debordRognage }}>
            <Animated.View
              style={[
                boiteTrait(BANDE, echelle, RESERVE_BANDE),
                styles.reserve,
                { borderRadius: RESERVE_BANDE * echelle },
                styleReserve,
              ]}
            />
            <Animated.View style={[boiteTrait(BANDE, echelle), styles.bande, styleBande]}>
              <LinearGradient
                colors={[COULEURS_LOGO.bandeDebut, COULEURS_LOGO.bandeFin]}
                locations={[DEBUT_DEGRADE_BANDE, 1]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />
              <Animated.View
                style={[styles.reflet, { width: largeurReflet }, styleReflet]}
              >
                <LinearGradient
                  colors={COULEURS_REFLET}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </Animated.View>
          </View>
        </View>
      </View>

      <View style={[styles.masqueNom, { top: mise.hautNom, height: hauteurNom }]}>
        <Animated.Text
          style={[
            styles.nom,
            { fontSize: mise.policeNom, lineHeight: hauteurNom },
            styleNom,
          ]}
          allowFontScaling={false}
        >
          EventX
        </Animated.Text>
      </View>
    </View>
  );
}

/** Bras du E : jaillit du fût vers la droite. */
function useStyleBras(temps: SharedValue<number>, plage: Plage, largeur: number) {
  return useAnimatedStyle(() => {
    const s = Math.max(phase(temps.get(), plage, sortieExpo), 0.001);
    return {
      opacity: s > 0.001 ? 1 : 0,
      transform: [{ translateX: (-(1 - s) * largeur) / 2 }, { scaleX: s }],
    };
  });
}

function rectanglePx(
  r: { x: number; y: number; largeur: number; hauteur: number },
  echelle: number,
): ViewStyle {
  return {
    position: "absolute",
    left: r.x * echelle,
    top: r.y * echelle,
    width: r.largeur * echelle,
    height: r.hauteur * echelle,
  };
}

const styles = StyleSheet.create({
  sansToucher: {
    pointerEvents: "none",
  },
  scene: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COULEURS.fondSombre2,
  },
  halo: {
    position: "absolute",
  },
  logo: {
    position: "absolute",
  },
  lettre: {
    backgroundColor: COULEURS_LOGO.lettre,
  },
  barre: {
    backgroundColor: COULEURS_LOGO.barre,
  },
  rognage: {
    position: "absolute",
    overflow: "hidden",
  },
  reserve: {
    backgroundColor: COULEURS.fondSombre2,
  },
  bande: {
    overflow: "hidden",
  },
  reflet: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
  },
  masqueNom: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    overflow: "hidden",
  },
  nom: {
    fontWeight: "800",
    letterSpacing: -0.5,
    color: COULEURS.blanc,
  },
});
