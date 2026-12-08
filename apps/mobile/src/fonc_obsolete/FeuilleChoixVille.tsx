import { useEffect, useMemo } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icone } from "@/components/ui/Icone";
import { LARGEUR_MAX_CONTENU, TYPOGRAPHIE } from "@/constants/theme";
import { usePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { villesDuPays } from "@eventx/shared/utils/localisation";
import { vibrerLeger, vibrerSelection } from "@/lib/vibration";

// Provisoire (2026-12-07) : villes de Côte d'Ivoire seulement, en attendant
// la feuille Localisation (pays puis ville, en roue) qui remplacera celle-ci
const VILLES = villesDuPays("CI");

interface Props {
  visible: boolean;
  onFermer: () => void;
}

// Glissement vers le bas au-delà duquel la feuille se ferme (ou geste rapide)
const SEUIL_FERMETURE = 110;
const VITESSE_FERMETURE = 800; // points par seconde
const HAUTEUR_SORTIE = 700;

/**
 * Feuille du bas pour choisir la ville dont l'Accueil montre les événements.
 * Elle se ferme en touchant le fond, ou en balayant vers le bas comme un
 * rideau (depuis la feuille ou depuis le fond) : elle suit le doigt, puis part
 * si le geste est assez long ou rapide, sinon elle revient en place.
 * Geste géré par react-native-gesture-handler (fil natif), plus fiable que
 * PanResponder dans une Modal sur téléphone.
 */
export function FeuilleChoixVille({ visible, onFermer }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const { localisation, changerLocalisation } = usePreferencesAcheteur();
  const ville = localisation.ville;
  const decalage = useSharedValue(0); // déplacement vers le bas, en points

  // Feuille remise en place à chaque ouverture
  useEffect(() => {
    if (visible) decalage.set(0);
  }, [visible, decalage]);

  function choisir(nouvelle: string) {
    vibrerSelection();
    changerLocalisation({ pays: "CI", ville: nouvelle });
    onFermer();
  }

  const glissement = useMemo(
    () =>
      Gesture.Pan()
        // S'active seulement vers le bas, après 10 points : un appui sur une
        // ville reste un appui, un geste horizontal ne fait rien
        .activeOffsetY(10)
        .failOffsetX([-25, 25])
        .onUpdate((geste) => {
          decalage.set(Math.max(0, geste.translationY));
        })
        .onEnd((geste) => {
          if (geste.translationY > SEUIL_FERMETURE || geste.velocityY > VITESSE_FERMETURE) {
            scheduleOnRN(vibrerLeger);
            decalage.set(
              withTiming(HAUTEUR_SORTIE, { duration: 220 }, (fini) => {
                if (fini) scheduleOnRN(onFermer);
              }),
            );
          } else {
            decalage.set(withSpring(0, { damping: 18, stiffness: 220 }));
          }
        }),
    [decalage, onFermer],
  );

  const styleFeuille = useAnimatedStyle(() => ({
    transform: [{ translateY: decalage.get() }],
  }));

  // Le fond s'éclaircit à mesure que la feuille descend
  const styleFond = useAnimatedStyle(() => ({
    opacity: interpolate(decalage.get(), [0, 400], [1, 0], "clamp"),
  }));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onFermer}>
      {/* Une Modal est une fenêtre à part : elle a besoin de sa propre racine
          de gestes (obligatoire sur Android) */}
      <GestureHandlerRootView style={styles.racineGestes}>
        <GestureDetector gesture={glissement}>
          <View style={styles.conteneur}>
            {/* Toucher le haut assombri ferme la feuille */}
            <Animated.View style={[styles.fond, styleFond]}>
              <Pressable
                style={styles.toucheFond}
                onPress={onFermer}
                accessibilityRole="button"
                accessibilityLabel="Fermer le choix de la ville"
              />
            </Animated.View>
            <Animated.View
              style={[styles.feuille, { paddingBottom: marges.bottom + 16 }, styleFeuille]}
            >
              {/* Poignée : indique qu'on peut tirer la feuille vers le bas */}
              <View style={styles.zonePoignee}>
                <View style={styles.poignee} />
              </View>
              <Text style={styles.titre} accessibilityRole="header">
                Choisir une ville
              </Text>
              <Text style={styles.aide}>
                L&apos;Accueil et Découvrir afficheront les événements de cette ville.
              </Text>

              <View style={styles.liste} accessibilityRole="radiogroup">
                {VILLES.map((nom) => {
                  const active = nom === ville;
                  return (
                    <Pressable
                      key={nom}
                      onPress={() => choisir(nom)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: active }}
                      style={({ pressed }) => [
                        styles.ligne,
                        active && styles.ligneActive,
                        pressed && styles.lignePressee,
                      ]}
                    >
                      <Icone
                        nom="epingle"
                        couleur={active ? COULEURS.violetClair : COULEURS.texteSecondaire}
                        taille={18}
                      />
                      <Text style={[styles.nom, active && styles.nomActif]}>{nom}</Text>
                      {active && <View style={styles.point} />}
                    </Pressable>
                  );
                })}
              </View>
            </Animated.View>
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    flex: 1,
    justifyContent: "flex-end",
  },
  fond: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(8, 6, 12, 0.55)",
  },
  racineGestes: {
    flex: 1,
  },
  toucheFond: {
    flex: 1,
  },
  zonePoignee: {
    alignItems: "center",
    paddingTop: 2,
    paddingBottom: 10,
  },
  feuille: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingTop: 10,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: COULEURS.fondSombre2,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COULEURS.separateur,
  },
  poignee: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: COULEURS.bordureChamp,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    color: COULEURS.texte,
  },
  aide: {
    marginBottom: 8,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 14,
    color: COULEURS.texteSecondaire,
  },
  liste: {
    gap: 8,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
  },
  ligneActive: {
    borderColor: COULEURS.bordureCarte,
    backgroundColor: COULEURS.bulleOnglet,
  },
  lignePressee: {
    opacity: 0.8,
  },
  nom: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 15,
    color: COULEURS.texte,
  },
  nomActif: {
    color: COULEURS.violetClair,
  },
  point: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COULEURS.violetClair,
  },
}));
