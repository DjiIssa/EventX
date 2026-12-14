import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import { RAYONS } from "@/constants/theme";
import type { Evenement } from "@eventx/shared/types/evenement";

// Motif de base : 10 affiches posées dans une tuile de 720 x 372 pt (mesures
// relevées sur context/design/Inscription.mp4, adaptées). La tuile est
// répétée deux fois côte à côte : quand la première est sortie à gauche, la
// seconde occupe exactement sa place de départ, et la boucle reprend sans
// saut visible. Aucune affiche ne dépasse le bord droit de la tuile (x +
// taille < 720), sinon elle chevaucherait la tuile suivante.
const LARGEUR_TUILE = 720;
const HAUTEUR_TUILE = 372; // bas de la plus basse affiche (362) + une marge
const EMPLACEMENTS = [
  { x: 12, y: 24, taille: 118, rotation: -6 },
  { x: 150, y: 112, taille: 94, rotation: 5 },
  { x: 40, y: 196, taille: 108, rotation: 4 },
  { x: 176, y: 236, taille: 126, rotation: -4 },
  { x: 290, y: 30, taille: 112, rotation: 6 },
  { x: 318, y: 178, taille: 100, rotation: -5 },
  { x: 432, y: 92, taille: 130, rotation: 3 },
  { x: 560, y: 16, taille: 104, rotation: -7 },
  { x: 584, y: 196, taille: 118, rotation: 5 },
  { x: 456, y: 262, taille: 96, rotation: -3 },
] as const;

// Dérive lente vers la gauche, comme la référence : environ 16 pt/s
const DUREE_TUILE_MS = (LARGEUR_TUILE / 16) * 1000;

interface Props {
  evenements: Evenement[];
  hauteur: number; // hauteur disponible : la tuile s'y adapte
}

/**
 * Collage d'affiches qui dérive sans fin vers la gauche (écran d'entrée).
 * Affiches de l'app telles qu'elles sont (photo locale ou affiche générée),
 * en vignette carrée, cadre blanc et légère rotation, comme des photos
 * posées sur une table. Purement décoratif : masqué aux lecteurs d'écran.
 * Immobile si le téléphone demande de réduire les animations.
 */
export function CollageAffiches({ evenements, hauteur }: Props) {
  const reduire = useReducedMotion();
  const decalage = useSharedValue(0);
  const echelle = hauteur / HAUTEUR_TUILE;
  const largeur = LARGEUR_TUILE * echelle;

  useEffect(() => {
    if (reduire) return;
    // 0 → -largeur d'une tuile, en vitesse constante, puis retour instantané
    // à 0 (withRepeat sans aller-retour) : invisible car les deux tuiles sont
    // identiques.
    decalage.set(0);
    decalage.set(
      withRepeat(
        withTiming(-largeur, { duration: DUREE_TUILE_MS, easing: Easing.linear }),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(decalage);
  }, [reduire, largeur, decalage]);

  const styleDerive = useAnimatedStyle(() => ({
    transform: [{ translateX: decalage.get() }],
  }));

  if (evenements.length === 0) return null;

  return (
    <View
      style={[styles.cadre, { height: hauteur }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <Animated.View style={[styles.bande, { width: largeur * 2 }, styleDerive]}>
        {[0, 1].map((tuile) => (
          <View key={tuile} style={{ width: largeur, height: hauteur }}>
            {EMPLACEMENTS.map((place, index) => {
              const evenement = evenements[index % evenements.length];
              const taille = place.taille * echelle;
              return (
                <View
                  key={index}
                  style={[
                    styles.carte,
                    {
                      left: place.x * echelle,
                      top: place.y * echelle,
                      width: taille,
                      height: taille,
                      transform: [{ rotate: `${place.rotation}deg` }],
                    },
                  ]}
                >
                  <AfficheEvenement evenement={evenement} vignette style={styles.affiche} />
                </View>
              );
            })}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  cadre: {
    overflow: "hidden",
  },
  bande: {
    flexDirection: "row",
  },
  carte: {
    position: "absolute",
    padding: 3, // hors échelle : cadre de photo
    borderRadius: RAYONS.petit,
    // Cadre blanc des « photos posées » : vrai blanc, l'écran est toujours sombre
    backgroundColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  affiche: {
    flex: 1,
    borderRadius: RAYONS.petit - 3,
  },
});
