import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { BackHandler, Platform, Pressable, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CollageAffiches } from "@/components/entree/CollageAffiches";
import { PanneauConnexion } from "@/components/entree/PanneauConnexion";
import { ThemeSombreForce } from "@/components/theme/ThemeSombreForce";
import { Icone } from "@/components/ui/Icone";
import { LogoReflet } from "@/components/ui/LogoReflet";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { EVENEMENTS_DEMO } from "@/donnees/demonstration";
import { useOuvertureTerminee } from "@/hooks/useOuvertureTerminee";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

// Part de l'écran occupée par le collage (référence : un peu plus de la moitié)
const PART_COLLAGE = 0.56;
const TAILLE_FLECHE = 56;
const DUREE_APPARITION_MS = 650;
// Ressort de l'ouverture : franc, sans rebond marqué (référence : ≈ 0,6 s)
const RESSORT = { damping: 24, stiffness: 210, mass: 1 };

/**
 * Écran d'entrée (2026-12-14, d'après context/design/Inscription.mp4, app
 * Luma : parcours repris, identité EventX gardée). Toujours sombre (décision
 * de l'utilisateur), comme la bienvenue et la connexion.
 *
 * Étape 1 : accroche (collage d'affiches qui dérive, logo, titre, flèche).
 * Étape 2 : la flèche ouvre les choix. L'accroche devient une carte arrondie
 * qui remonte juste assez pour garder le titre visible, et le panneau
 * (PanneauConnexion) monte dessous. Toucher la carte, ou le bouton retour
 * d'Android, referme. Avec « réduire les animations » : changement immédiat.
 */
export default function EcranEntree() {
  return (
    <ThemeSombreForce>
      <Contenu />
    </ThemeSombreForce>
  );
}

function Contenu() {
  const styles = useStyles();
  const COULEURS = useCouleurs();
  const marges = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduire = useReducedMotion();
  const ouvertureTerminee = useOuvertureTerminee();

  const hauteurCollage = Math.round(height * PART_COLLAGE);
  // Titre réduit sur les petits écrans pour tenir sur trois lignes
  const tailleTitre = width < 360 ? TAILLES_POLICE.titre : TAILLES_POLICE.grandTitre;

  // Mesures prises à l'affichage : hauteur du panneau, bas du titre
  const [hauteurPanneau, setHauteurPanneau] = useState(0);
  const [hautContenu, setHautContenu] = useState(0);
  const [basTitreDansContenu, setBasTitreDansContenu] = useState(0);
  const [ouvert, setOuvert] = useState(false);

  // Carte ouverte : elle s'arrête au-dessus du panneau ; son contenu remonte
  // juste assez pour que le titre reste entier, avec une marge sous lui.
  const hauteurCarteOuverte = height - hauteurPanneau;
  const basTitre = hautContenu + basTitreDansContenu;
  const remontee = Math.max(0, basTitre + ESPACEMENTS.xl - hauteurCarteOuverte);

  // 0 = accroche seule, 1 = choix affichés
  const progression = useSharedValue(0);

  function ouvrir() {
    setOuvert(true);
    progression.set(reduire ? 1 : withSpring(1, RESSORT));
  }

  function fermer() {
    setOuvert(false);
    progression.set(reduire ? 0 : withSpring(0, RESSORT));
  }

  // Android : le bouton retour referme les choix au lieu de quitter l'écran
  // (n'existe que sur Android : ailleurs, il signale une erreur)
  useEffect(() => {
    if (!ouvert || Platform.OS !== "android") return;
    const abonnement = BackHandler.addEventListener("hardwareBackPress", () => {
      setOuvert(false);
      progression.set(reduire ? 0 : withSpring(0, RESSORT));
      return true;
    });
    return () => abonnement.remove();
  }, [ouvert, reduire, progression]);

  // Apparition du contenu une fois l'intro animée retirée
  const apparition = useSharedValue(reduire ? 1 : 0);
  useEffect(() => {
    if (!ouvertureTerminee) return;
    apparition.set(
      reduire
        ? 1
        : withTiming(1, { duration: DUREE_APPARITION_MS, easing: Easing.out(Easing.cubic) }),
    );
  }, [ouvertureTerminee, reduire, apparition]);

  // Flèche qui « respire » pour inviter au toucher (référence : elle pulse)
  const pulsation = useSharedValue(1);
  useEffect(() => {
    if (reduire) return;
    pulsation.set(
      withRepeat(
        withSequence(
          withTiming(1.08, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
      ),
    );
    return () => cancelAnimation(pulsation);
  }, [reduire, pulsation]);

  // La carte se raccourcit (son contenu garde sa taille : seul le cadre
  // change, rien n'est remis en page) et s'arrondit en bas.
  const styleCarte = useAnimatedStyle(() => {
    const p = progression.get();
    return {
      height: interpolate(p, [0, 1], [height, hauteurCarteOuverte]),
      borderBottomLeftRadius: p * RAYONS.carte,
      borderBottomRightRadius: p * RAYONS.carte,
    };
  });
  const styleInterieur = useAnimatedStyle(() => ({
    transform: [{ translateY: -remontee * progression.get() }],
  }));
  const styleContenu = useAnimatedStyle(() => ({
    opacity: apparition.get(),
    transform: [{ translateY: (1 - apparition.get()) * 18 }],
  }));
  const styleCollage = useAnimatedStyle(() => ({ opacity: apparition.get() }));
  // La flèche s'efface dès le début de l'ouverture
  const styleFleche = useAnimatedStyle(() => ({
    opacity: interpolate(progression.get(), [0, 0.4], [1, 0], "clamp"),
    transform: [{ scale: pulsation.get() }],
  }));
  const stylePoignee = useAnimatedStyle(() => ({
    opacity: interpolate(progression.get(), [0.6, 1], [0, 1], "clamp"),
  }));
  const stylePanneau = useAnimatedStyle(() => ({
    opacity: interpolate(progression.get(), [0.2, 1], [0, 1], "clamp"),
    transform: [{ translateY: (1 - progression.get()) * 48 }],
  }));

  return (
    <View style={styles.ecran}>
      <StatusBar style="light" />

      {/* Panneau : sous la carte, mesuré dès l'affichage, invisible fermé */}
      <Animated.View
        style={[styles.panneau, stylePanneau]}
        pointerEvents={ouvert ? "auto" : "none"}
        accessibilityElementsHidden={!ouvert}
        importantForAccessibility={ouvert ? "auto" : "no-hide-descendants"}
      >
        <PanneauConnexion
          margeBas={marges.bottom}
          onLayout={(e) => setHauteurPanneau(e.nativeEvent.layout.height)}
        />
      </Animated.View>

      <Animated.View style={[styles.carte, styleCarte]}>
        <Animated.View style={[{ height }, styleInterieur]}>
          <Animated.View style={styleCollage}>
            <CollageAffiches evenements={EVENEMENTS_DEMO} hauteur={hauteurCollage} />
            {/* Fondu vers le fond : le collage se pose sous le titre sans bord net */}
            <LinearGradient
              colors={["transparent", COULEURS.fondSombre2]}
              style={styles.fondu}
              pointerEvents="none"
            />
          </Animated.View>

          <Animated.View
            style={[styles.contenu, styleContenu]}
            onLayout={(e) => setHautContenu(e.nativeEvent.layout.y)}
          >
            <View style={styles.marque}>
              <LogoReflet hauteur={20} />
              <Text style={styles.nomMarque}>EventX</Text>
            </View>

            <Text
              style={[styles.titre, { fontSize: tailleTitre, lineHeight: tailleTitre * 1.08 }]}
              accessibilityRole="header"
              maxFontSizeMultiplier={1.3}
              onLayout={(e) => {
                const { y, height: h } = e.nativeEvent.layout;
                setBasTitreDansContenu(y + h);
              }}
            >
              Tes plus belles soirées{"\n"}
              <Text style={styles.titreAccent}>commencent ici</Text>
            </Text>

            <Animated.View style={styleFleche} pointerEvents={ouvert ? "none" : "auto"}>
              <Pressable
                onPress={ouvrir}
                accessibilityRole="button"
                accessibilityLabel="Commencer"
                accessibilityHint="Affiche les façons de te connecter ou d'explorer"
                accessibilityElementsHidden={ouvert}
                hitSlop={12}
                style={({ pressed }) => [styles.fleche, pressed && styles.presse]}
              >
                <View style={styles.flecheVersLeBas}>
                  <Icone nom="flecheDroite" couleur={COULEURS.texteBoutonPrincipal} taille={24} />
                </View>
              </Pressable>
            </Animated.View>
          </Animated.View>
        </Animated.View>

        {/* Carte ouverte : un toucher la referme (poignée en bas, comme une feuille) */}
        {ouvert && (
          <Pressable
            style={styles.zoneFermer}
            onPress={fermer}
            accessibilityRole="button"
            accessibilityLabel="Revenir à l'accueil d'EventX"
          />
        )}
        <Animated.View style={[styles.poignee, stylePoignee]} pointerEvents="none" />
      </Animated.View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  // Fond sous la carte : un cran plus clair que la carte, pour que son bord
  // arrondi se lise (la référence pose une carte blanche sur du gris)
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondCarte,
  },
  panneau: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
  },
  carte: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
    backgroundColor: COULEURS.fondSombre2,
    borderBottomWidth: 1,
    borderColor: COULEURS.separateur,
  },
  fondu: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 120, // hors échelle : longueur du fondu sous le collage
  },
  contenu: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    alignItems: "center",
    // Le texte suit directement le collage (le fondu les relie), comme la
    // référence ; l'espace libre reste en bas, sous la flèche
    justifyContent: "flex-start",
    paddingTop: ESPACEMENTS.md,
    paddingHorizontal: ESPACEMENTS.lg,
    gap: ESPACEMENTS.lg,
  },
  marque: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  nomMarque: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texteSecondaire,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.titres,
    letterSpacing: -0.8,
    textAlign: "center",
    color: COULEURS.texte,
  },
  // Seule ligne en couleur, comme la référence ; violet plein (jamais de
  // dégradé, refonte P1), dans sa version claire pour rester lisible sur le
  // fond sombre.
  titreAccent: {
    color: COULEURS.violetClair,
  },
  fleche: {
    width: TAILLE_FLECHE,
    height: TAILLE_FLECHE,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.accent,
  },
  flecheVersLeBas: {
    transform: [{ rotate: "90deg" }],
  },
  presse: {
    opacity: 0.8,
  },
  zoneFermer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  poignee: {
    position: "absolute",
    bottom: ESPACEMENTS.sm,
    alignSelf: "center",
    width: 36,
    height: 4, // hors échelle : poignée de feuille
    borderRadius: RAYONS.pilule,
    backgroundColor: COULEURS.bordureChamp,
  },
}));
