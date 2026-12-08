import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

import { Icone } from "@/components/ui/Icone";
import { DEGRADE_ACCENT, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

// Bouton replié : un rond de 56 (taille d'un bouton flottant Material 3)
const TAILLE = 56;
const TAILLE_ICONE = 24;
// Marge intérieure gauche, qui centre l'icône dans le rond une fois replié
const MARGE_ICONE = (TAILLE - TAILLE_ICONE) / 2;
const ECART = 8; // entre l'icône et le texte
const MARGE_DROITE = 20; // après le texte, quand le bouton est déplié

interface Props {
  // 0 : déplié (« + Créer un événement »), 1 : replié (« + » seul)
  replie: SharedValue<number>;
  onPress: () => void;
}

/**
 * Bouton flottant de création, en bas à droite de l'Accueil, au-dessus de la
 * barre d'onglets (décision du 2026-12-08 : la barre du haut est déjà chargée).
 * Déplié en haut de l'écran, il se replie en « + » dès qu'on fait défiler
 * vers le bas et se déplie en remontant (bouton flottant étendu de
 * Material 3). Le parent pilote `replie` depuis son défilement.
 *
 * Largeur animée : celle du texte est mesurée une fois (elle dépend de la
 * taille de police choisie sur le téléphone), puis le bouton passe de
 * TAILLE à TAILLE + texte. Le texte reste à sa largeur naturelle et se fait
 * rogner : il ne se replie jamais sur deux lignes pendant l'animation.
 */
export function BoutonCreerEvenement({ replie, onPress }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const [largeurTexte, setLargeurTexte] = useState(0);

  const styleBouton = useAnimatedStyle(() => {
    if (largeurTexte === 0) return {};
    const deplie = MARGE_ICONE + TAILLE_ICONE + ECART + largeurTexte + MARGE_DROITE;
    return { width: interpolate(replie.get(), [0, 1], [deplie, TAILLE]) };
  });

  // Le texte s'efface dans la première moitié du repli, avant d'être rogné
  const styleTexte = useAnimatedStyle(() => ({
    opacity: interpolate(replie.get(), [0, 0.5], [1, 0], "clamp"),
  }));

  return (
    <Animated.View style={[styles.ombre, styleBouton]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Créer un événement"
        style={({ pressed }) => [styles.bouton, pressed && styles.presse]}
      >
        <LinearGradient
          colors={DEGRADE_ACCENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.contenu}>
          <Icone nom="plus" couleur={COULEURS.texteBoutonPrincipal} taille={TAILLE_ICONE} />
          <Animated.Text
            style={[styles.texte, styleTexte]}
            numberOfLines={1}
            onLayout={(evenement) => {
              if (largeurTexte === 0) setLargeurTexte(evenement.nativeEvent.layout.width);
            }}
          >
            Créer un événement
          </Animated.Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ombre: {
    height: TAILLE,
    borderRadius: TAILLE / 2,
    boxShadow: `0px 10px 24px -8px ${COULEURS.lueurViolette}, 0px 4px 12px rgba(0, 0, 0, 0.25)`,
  },
  bouton: {
    flex: 1,
    borderRadius: TAILLE / 2,
    overflow: "hidden",
  },
  presse: {
    opacity: 0.85,
  },
  contenu: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: ECART,
    paddingLeft: MARGE_ICONE,
    // Même largeur dépliée avant la mesure (largeur naturelle) qu'après
    // (largeur animée) : pas de saut au premier repli
    paddingRight: MARGE_DROITE,
  },
  // Largeur naturelle gardée (flexShrink 0) : le bouton rogne, le texte ne
  // passe jamais à la ligne
  texte: {
    flexShrink: 0,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 15,
    color: COULEURS.texteBoutonPrincipal,
  },
}));
