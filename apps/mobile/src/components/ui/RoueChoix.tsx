import { useState } from "react";
import { Text, View, type AccessibilityActionEvent } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

export interface OptionRoue {
  valeur: string;
  libelle: string;
}

interface Props {
  options: OptionRoue[];
  valeur: string; // option au centre à l'ouverture de la roue
  // Appelée à chaque cran, dès qu'une autre option passe au centre : le parent
  // peut afficher le choix en direct (ex. drapeau qui change en tournant)
  onChange: (valeur: string) => void;
  accessibilityLabel: string;
}

// Hauteur d'une rangée et nombre de rangées visibles (impair : une au centre)
export const HAUTEUR_RANGEE = 36;
const RANGEES_VISIBLE = 5;
// Espace au-dessus et au-dessous des options, pour que la première et la
// dernière puissent atteindre le centre
const MARGE = HAUTEUR_RANGEE * Math.floor(RANGEES_VISIBLE / 2);

/**
 * Roue de choix unique, effet « engrenage » (référence
 * context/design/GlissementSelecteur.mp4) : les rangées s'inclinent autour du
 * centre, chaque cran vibre. Réservée aux choix uniques de plus de 3 options
 * (décision du 2026-12-07). La roue part de `valeur` à son montage ; elle ne
 * suit pas un changement de `valeur` venu d'ailleurs : la refermer ou la
 * remonter (ex. « Réinitialiser » ferme les roues).
 */
export function RoueChoix({ options, valeur, onChange, accessibilityLabel }: Props) {
  const styles = useStyles();
  const refListe = useAnimatedRef<Animated.ScrollView>();
  const indexValeur = Math.max(
    0,
    options.findIndex((option) => option.valeur === valeur),
  );
  // Position de départ figée au montage : la passer à chaque rendu ferait
  // sauter la liste pendant qu'on la fait tourner
  const [departY] = useState(indexValeur * HAUTEUR_RANGEE);
  // Position de défilement, lue et écrite sur le fil d'interface
  const defilement = useSharedValue(departY);
  const dernierIndex = options.length - 1;

  const surDefilement = useAnimatedScrollHandler({
    onScroll: (evenement) => {
      defilement.set(evenement.contentOffset.y);
    },
  });

  // Appelée sur le fil JS par la réaction ci-dessous
  function signalerCran(index: number) {
    vibrerSelection();
    onChange(options[index].valeur);
  }

  // Un cran = l'option au centre change. La réaction tourne sur le fil
  // d'interface et ne repasse sur le fil JS (vibration, onChange) qu'à ce moment
  useAnimatedReaction(
    () => {
      // Arrondi : l'option la plus proche du centre ; bornée, car iOS laisse
      // la liste dépasser ses bords en rebondissant
      const index = Math.round(defilement.get() / HAUTEUR_RANGEE);
      return Math.min(Math.max(index, 0), dernierIndex);
    },
    (index, precedent) => {
      if (precedent !== null && index !== precedent) {
        scheduleOnRN(signalerCran, index);
      }
    },
  );

  // Lecteur d'écran : balayer vers le haut ou le bas fait tourner d'un cran
  function surActionAccessibilite(evenement: AccessibilityActionEvent) {
    const sens = evenement.nativeEvent.actionName === "increment" ? 1 : -1;
    const cible = Math.min(Math.max(indexValeur + sens, 0), dernierIndex);
    refListe.current?.scrollTo({ y: cible * HAUTEUR_RANGEE, animated: true });
  }

  return (
    <View
      style={styles.cadre}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: options[indexValeur]?.libelle }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={surActionAccessibilite}
    >
      <View style={styles.bandeau} pointerEvents="none" />
      <Animated.ScrollView
        ref={refListe}
        onScroll={surDefilement}
        scrollEventThrottle={16}
        contentOffset={{ x: 0, y: departY }}
        showsVerticalScrollIndicator={false}
        snapToInterval={HAUTEUR_RANGEE}
        decelerationRate="fast"
        // Android : la roue peut défiler à l'intérieur d'une autre liste
        // (le corps d'une FeuilleBas est lui-même un ScrollView)
        nestedScrollEnabled
        contentContainerStyle={styles.contenu}
      >
        {options.map((option, index) => (
          <RangeeRoue
            key={option.valeur}
            option={option}
            index={index}
            defilement={defilement}
          />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

interface PropsRangee {
  option: OptionRoue;
  index: number;
  defilement: SharedValue<number>;
}

// Composant à part : chaque rangée appelle son propre useAnimatedStyle (un
// hook ne peut pas être appelé dans le .map() de RoueChoix)
function RangeeRoue({ option, index, defilement }: PropsRangee) {
  const styles = useStyles();
  const styleAnime = useAnimatedStyle(() => {
    // 0 au centre, +1 une rangée plus bas, -1 une rangée plus haut
    const distance = index - defilement.get() / HAUTEUR_RANGEE;
    const ecart = Math.abs(distance);
    return {
      opacity: interpolate(ecart, [0, 2], [1, 0.3], Extrapolation.CLAMP),
      transform: [
        { perspective: 400 },
        {
          rotateX: `${interpolate(distance, [-2, 0, 2], [50, 0, -50], Extrapolation.CLAMP)}deg`,
        },
        { scale: interpolate(ecart, [0, 2], [1, 0.85], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <Animated.View style={[styles.rangee, styleAnime]}>
      <Text style={styles.libelle} numberOfLines={1}>
        {option.libelle}
      </Text>
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  // Fenêtre de la roue : seules RANGEES_VISIBLE rangées sont visibles
  cadre: {
    height: HAUTEUR_RANGEE * RANGEES_VISIBLE,
  },
  // Rectangle du centre, posé derrière la liste
  bandeau: {
    position: "absolute",
    left: 0,
    right: 0,
    top: MARGE,
    height: HAUTEUR_RANGEE,
    borderRadius: RAYONS.petit,
    borderWidth: 1,
    borderColor: COULEURS.bordureCarte,
    backgroundColor: COULEURS.fondChamp,
  },
  // Marges du haut et du bas, pour que les options extrêmes atteignent le centre
  contenu: {
    paddingVertical: MARGE,
  },
  rangee: {
    height: HAUTEUR_RANGEE,
    justifyContent: "center",
    paddingHorizontal: ESPACEMENTS.md,
  },
  libelle: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
}));
