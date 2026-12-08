import { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  useWindowDimensions,
  type AccessibilityActionEvent,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import {
  CarteALaUne,
  HAUTEUR_CARTE_A_LA_UNE,
  RAYON_CARTE_A_LA_UNE,
} from "@/components/evenements/CarteALaUne";
import { LARGEUR_MAX_CONTENU } from "@/constants/theme";
import { creerStyles, useNomTheme } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";
import type { Evenement } from "@eventx/shared/types/evenement";

const HAUTEUR_CARTE = HAUTEUR_CARTE_A_LA_UNE;
const RAYON_CARTE = RAYON_CARTE_A_LA_UNE;
const IMAGE_HALO = require("@/assets/images/motifs/halo-doux.png");
// Ombre portée en thème clair : encre de la palette, très diffuse
const OMBRE_CLAIRE = "#15121C";
const DEPASSEMENT = 16; // ce qui dépasse des cartes de derrière, de chaque côté
const SEUIL_BALAYAGE = 80; // points à parcourir pour changer de carte
const VITESSE_BALAYAGE = 650; // ou geste rapide (points par seconde)
const RESSORT = { damping: 17, stiffness: 170, mass: 0.9 };

// Place d'une carte selon son rang : 0 = devant, 1 = derrière à droite,
// -1 = derrière à gauche, 2 = encore derrière à droite. Au-delà : cachée.
// Les cartes de derrière s'ouvrent en éventail (inclinaison) et sont
// assombries, pour que celle de devant ressorte.
function placement(rang: number, largeur: number) {
  const decalage = largeur * 0.05 + DEPASSEMENT; // compense la réduction d'échelle
  switch (rang) {
    case 0:
      return { x: 0, echelle: 1, opacite: 1, inclinaison: 0, ombre: 0 };
    case 1:
      return { x: decalage, echelle: 0.9, opacite: 1, inclinaison: 4, ombre: 0.45 };
    case -1:
      return { x: -decalage, echelle: 0.9, opacite: 1, inclinaison: -4, ombre: 0.45 };
    case 2:
      return { x: decalage * 1.7, echelle: 0.82, opacite: 0.9, inclinaison: 7, ombre: 0.65 };
    default:
      return { x: 0, echelle: 0.8, opacite: 0, inclinaison: 0, ombre: 0.65 };
  }
}

interface Props {
  evenements: Evenement[];
}

/**
 * « À la une » en pile de cartes superposées : la carte de devant, les
 * suivantes qui dépassent derrière, à droite et à gauche. On balaie la carte
 * de devant à gauche (suivante) ou à droite (précédente) ; un appui ouvre
 * l'événement. Pas de points de pagination (retirés le 2026-12-07, archivés
 * dans src/fonc_obsolete/PointsALaUne.tsx) : les cartes qui dépassent derrière
 * disent déjà qu'il y en a d'autres. Lecteurs d'écran : la pile est
 * « réglable » (balayer vers le haut / le bas pour changer).
 */
export function PileALaUne({ evenements }: Props) {
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const [actuelle, setActuelle] = useState(0);
  const nombre = evenements.length;
  // Largeur d'une carte : contenu de l'écran (marges 20) moins les dépassements
  const largeurCarte = Math.min(width, LARGEUR_MAX_CONTENU) - 40 - DEPASSEMENT * 2;

  // Revient à la première carte si la liste change (ville, catégorie)
  const cle = evenements.map((e) => e.id).join("|");
  const [clePrecedente, setClePrecedente] = useState(cle);
  if (cle !== clePrecedente) {
    setClePrecedente(cle);
    setActuelle(0);
  }

  function changer(sens: 1 | -1) {
    vibrerSelection();
    setActuelle((precedente) => (precedente + sens + nombre) % nombre);
  }

  function surActionAccessibilite(evenement: AccessibilityActionEvent) {
    if (evenement.nativeEvent.actionName === "increment") changer(1);
    if (evenement.nativeEvent.actionName === "decrement") changer(-1);
  }

  if (nombre === 0) return null;

  return (
    <View
      accessible={nombre > 1}
      accessibilityRole={nombre > 1 ? "adjustable" : undefined}
      accessibilityLabel={nombre > 1 ? "Événements à la une" : undefined}
      accessibilityValue={
        nombre > 1
          ? { text: `${evenements[actuelle].titre}, ${actuelle + 1} sur ${nombre}` }
          : undefined
      }
      accessibilityActions={nombre > 1 ? [{ name: "increment" }, { name: "decrement" }] : undefined}
      onAccessibilityAction={surActionAccessibilite}
    >
      <View style={styles.pile}>
        {evenements.map((evenement, index) => {
          // Rang de la carte par rapport à celle de devant, dans [-1, nombre - 2]
          let rang = (index - actuelle + nombre) % nombre;
          if (rang === nombre - 1 && nombre >= 3) rang = -1;
          return (
            <CarteDeLaPile
              key={evenement.id}
              evenement={evenement}
              rang={rang}
              largeur={largeurCarte}
              peutBalayer={nombre > 1}
              onSuivante={() => changer(1)}
              onPrecedente={() => changer(-1)}
            />
          );
        })}
      </View>
    </View>
  );
}

function CarteDeLaPile({
  evenement,
  rang,
  largeur,
  peutBalayer,
  onSuivante,
  onPrecedente,
}: {
  evenement: Evenement;
  rang: number;
  largeur: number;
  peutBalayer: boolean;
  onSuivante: () => void;
  onPrecedente: () => void;
}) {
  const styles = useStyles();
  const reduire = useReducedMotion();
  const cible = placement(rang, largeur);
  const x = useSharedValue(cible.x);
  const echelle = useSharedValue(cible.echelle);
  const opacite = useSharedValue(cible.opacite);
  const inclinaison = useSharedValue(cible.inclinaison);
  const ombre = useSharedValue(cible.ombre);
  const devant = rang === 0;
  const clair = useNomTheme() === "clair";

  // Chaque changement de rang : la carte glisse vers sa nouvelle place
  useEffect(() => {
    const anime = (valeur: number) =>
      reduire ? withTiming(valeur, { duration: 0 }) : withSpring(valeur, RESSORT);
    const fondu = (valeur: number) => withTiming(valeur, { duration: reduire ? 0 : 260 });
    x.set(anime(cible.x));
    echelle.set(anime(cible.echelle));
    inclinaison.set(anime(cible.inclinaison));
    opacite.set(fondu(cible.opacite));
    ombre.set(fondu(cible.ombre));
    // Dépendances primitives : l'objet `cible` est recréé à chaque rendu,
    // l'animation ne doit repartir que si la place change vraiment
  }, [
    cible.x,
    cible.echelle,
    cible.inclinaison,
    cible.opacite,
    cible.ombre,
    reduire,
    x,
    echelle,
    inclinaison,
    opacite,
    ombre,
  ]);

  // Décalage de la carte rapporté à sa largeur (-1 à 1) : parallaxe de l'affiche
  const parallaxe = useDerivedValue(() =>
    devant && !reduire ? Math.max(-1, Math.min(1, x.get() / largeur)) : 0,
  );

  // Geste traité sur le fil d'animation (pas sur le fil JavaScript) : la
  // carte suit le doigt sans à-coups même si l'app est occupée ailleurs
  const balayage = Gesture.Pan()
    .enabled(devant && peutBalayer)
    // Horizontal seulement : le défilement vertical de l'Accueil reste libre
    .activeOffsetX([-12, 12])
    .failOffsetY([-14, 14])
    .onUpdate((geste) => {
      x.set(geste.translationX);
    })
    .onEnd((geste) => {
      const versGauche =
        geste.translationX < -SEUIL_BALAYAGE || geste.velocityX < -VITESSE_BALAYAGE;
      const versDroite = geste.translationX > SEUIL_BALAYAGE || geste.velocityX > VITESSE_BALAYAGE;
      if (versGauche || versDroite) {
        // La carte part sur le côté, puis passe derrière les autres
        x.set(
          withTiming((versGauche ? -1 : 1) * largeur * 1.15, { duration: 200 }, (fini) => {
            if (fini) scheduleOnRN(versGauche ? onSuivante : onPrecedente);
          }),
        );
      } else {
        x.set(withSpring(0, RESSORT));
      }
    });

  const style = useAnimatedStyle(() => ({
    opacity: opacite.get(),
    transform: [
      { translateX: x.get() },
      { scale: echelle.get() },
      // Éventail derrière, et légère inclinaison pendant le balayage
      { rotate: `${inclinaison.get() + (devant ? (x.get() / largeur) * 8 : 0)}deg` },
    ],
  }));

  const styleOmbre = useAnimatedStyle(() => ({ opacity: ombre.get() }));

  return (
    <GestureDetector gesture={balayage}>
      <Animated.View
        pointerEvents={devant ? "auto" : "none"}
        importantForAccessibility={devant ? "auto" : "no-hide-descendants"}
        accessibilityElementsHidden={!devant}
        style={[
          styles.carte,
          {
            width: largeur,
            zIndex: 10 - Math.abs(rang) * 2 - (rang < 0 ? 1 : 0),
          },
          style,
        ]}
      >
        {/* Sous la carte de devant : halo à la couleur de l'affiche en sombre,
            simple ombre douce et neutre en clair (plus sobre sur fond blanc).
            Image floue teintée : bien plus léger qu'une ombre calculée. */}
        {devant && (
          <Image
            source={IMAGE_HALO}
            tintColor={clair ? OMBRE_CLAIRE : evenement.couleurAmbiance}
            style={[styles.haloCouleur, clair && styles.ombreClaire]}
            accessible={false}
          />
        )}
        <View style={styles.cadre}>
          <CarteALaUne evenement={evenement} parallaxe={parallaxe} />

          {/* Cartes de derrière assombries */}
          <Animated.View pointerEvents="none" style={[styles.voile, styleOmbre]} />

          {/* Liseré lumineux et brillance en haut : effet verre */}
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(255, 255, 255, 0.12)", "rgba(255, 255, 255, 0)"]}
            locations={[0, 0.35]}
            style={StyleSheet.absoluteFill}
          />
          <View pointerEvents="none" style={styles.lisere} />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  pile: {
    height: HAUTEUR_CARTE,
    alignItems: "center",
  },
  carte: {
    position: "absolute",
    top: 0,
    borderRadius: RAYON_CARTE,
  },
  haloCouleur: {
    position: "absolute",
    left: "-12%",
    right: "-12%",
    top: "35%",
    height: "85%",
    opacity: 0.75,
  },
  ombreClaire: {
    left: "-4%",
    right: "-4%",
    top: "45%",
    height: "70%",
    opacity: 0.22,
  },
  cadre: {
    borderRadius: RAYON_CARTE,
    overflow: "hidden",
  },
  voile: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#08060C",
  },
  lisere: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: RAYON_CARTE,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
  },
}));
