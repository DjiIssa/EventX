import { useEffect, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  Easing,
  LinearTransition,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

// Glissé vers le bas au-delà duquel (ou à cette vitesse) la feuille se ferme
const SEUIL_FERMETURE = 90;
const VITESSE_FERMETURE = 900;

interface Props {
  visible: boolean;
  titre: string;
  onFermer: () => void;
  children: ReactNode;
  pied?: ReactNode; // actions fixes sous le contenu qui défile
  // La hauteur suit le contenu en douceur (feuille à étapes : achat)
  animerHauteur?: boolean;
}

/**
 * Feuille qui monte du bas de l'écran (maquettes A3, A7) : poignée, titre,
 * bouton fermer, contenu défilant, actions fixes en bas. Se ferme par la
 * croix, un toucher sur le voile, le retour Android ou un glissé vers le bas
 * depuis la poignée (la poignée n'est donc pas qu'un décor).
 */
export function FeuilleBas({
  visible,
  titre,
  onFermer,
  children,
  pied,
  animerHauteur = false,
}: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const decalage = useSharedValue(0);

  // Une feuille fermée par glissé repart de sa position normale
  useEffect(() => {
    if (visible) decalage.set(0);
  }, [visible, decalage]);

  const glisser = Gesture.Pan()
    .onUpdate((evenement) => {
      decalage.set(Math.max(0, evenement.translationY));
    })
    .onEnd((evenement) => {
      if (evenement.translationY > SEUIL_FERMETURE || evenement.velocityY > VITESSE_FERMETURE) {
        scheduleOnRN(onFermer);
      } else {
        decalage.set(withSpring(0, { damping: 18 }));
      }
    });

  const styleGlisse = useAnimatedStyle(() => ({
    transform: [{ translateY: decalage.get() }],
  }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onFermer}>
      <GestureHandlerRootView style={styles.racine}>
        <Pressable
          style={styles.voile}
          onPress={onFermer}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
        />

        {/* La feuille remonte au-dessus du clavier (champs de saisie, ex.
            identification avant paiement) */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          pointerEvents="box-none"
        >
          <Animated.View
            entering={SlideInDown.duration(320).easing(Easing.out(Easing.cubic))}
            layout={
              animerHauteur
                ? LinearTransition.duration(260).easing(Easing.out(Easing.cubic))
                : undefined
            }
            style={[
              styles.feuille,
              // Le contenu de la nouvelle étape ne déborde pas pendant que
              // la feuille change de taille
              animerHauteur && styles.rogner,
              { maxHeight: height * 0.88, paddingBottom: marges.bottom + ESPACEMENTS.md },
              styleGlisse,
            ]}
            accessibilityViewIsModal
          >
            <GestureDetector gesture={glisser}>
              <View style={styles.zoneGlisse}>
                <View style={styles.poignee} />
                <View style={styles.enTete}>
                  <Text style={styles.titre} accessibilityRole="header">
                    {titre}
                  </Text>
                  <Pressable
                    onPress={onFermer}
                    accessibilityRole="button"
                    accessibilityLabel="Fermer"
                    hitSlop={8}
                    style={({ pressed }) => [styles.fermer, pressed && styles.presse]}
                  >
                    <Icone nom="croix" couleur={COULEURS.texte} taille={18} />
                  </Pressable>
                </View>
              </View>
            </GestureDetector>

            <ScrollView
              style={styles.corps}
              contentContainerStyle={styles.contenuCorps}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>

            {pied && <View style={styles.pied}>{pied}</View>}
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  racine: {
    flex: 1,
    justifyContent: "flex-end",
  },
  // Voile sombre dans les deux thèmes : la feuille se détache du contenu
  voile: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(8, 6, 12, 0.72)",
  },
  feuille: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    borderTopLeftRadius: RAYONS.carte,
    borderTopRightRadius: RAYONS.carte,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    // Ombre du thème : franche en sombre, légère en clair (refonte P1)
    boxShadow: `0px -12px 40px ${COULEURS.ombreBarre}`,
  },
  rogner: {
    overflow: "hidden",
  },
  zoneGlisse: {
    paddingTop: ESPACEMENTS.ms,
    paddingHorizontal: ESPACEMENTS.ml,
  },
  poignee: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: RAYONS.pilule,
    backgroundColor: COULEURS.bordureChamp,
  },
  enTete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.md,
    paddingBottom: ESPACEMENTS.sm,
  },
  titre: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titreSection,
    color: COULEURS.texte,
  },
  fermer: {
    width: 36,
    height: 36,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.separateur,
  },
  presse: {
    opacity: 0.7,
  },
  corps: {
    flexGrow: 0,
  },
  contenuCorps: {
    paddingHorizontal: ESPACEMENTS.ml,
    paddingBottom: ESPACEMENTS.md,
  },
  pied: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.md,
    paddingHorizontal: ESPACEMENTS.ml,
    paddingTop: ESPACEMENTS.md,
    borderTopWidth: 1,
    borderTopColor: COULEURS.separateur,
  },
}));
