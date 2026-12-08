import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, type ReactNode } from "react";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FondCinematique } from "@/components/auth/FondCinematique";
import { ThemeSombreForce } from "@/components/theme/ThemeSombreForce";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonVerre } from "@/components/ui/BoutonVerre";
import { LogoReflet } from "@/components/ui/LogoReflet";
import {
  DEGRADE_ACCENT,
  ESPACEMENTS,
  LARGEUR_MAX_CONTENU,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { useOuvertureTerminee } from "@/hooks/useOuvertureTerminee";
import { creerStyles } from "@/hooks/useTheme";
import { marquerBienvenueVue } from "@/services/premierLancement";

// Entrée du contenu, une fois l'intro animée retirée
const DUREE_ENTREE_MS = 650;
const ECART_ENTREE_MS = 110;
const DECALAGE_ENTREE = 18;

/**
 * A1 : premier lancement, porte d'entrée d'EventX. Vidéo de festival en plein
 * écran et deux parcours visibles d'emblée, d'importance comparable :
 * - « Continuer avec mon numéro » : connexion ou création de compte par code
 *   WhatsApp ;
 * - « Explorer en tant qu'invité » : toute la découverte, sans compte ni
 *   numéro (l'identification n'est demandée qu'au moment de payer).
 * Ouvert par usePremierLancement, une fois par installation et seulement sans
 * session. Toujours sombre (posé sur la vidéo). Si le téléphone demande de
 * réduire les animations : image fixe et contenu immédiat.
 */
export default function EcranBienvenue() {
  return (
    <ThemeSombreForce>
      <Contenu />
    </ThemeSombreForce>
  );
}

function Contenu() {
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // Titre réduit sur les petits écrans pour tenir sur deux lignes
  const tailleTitre = width < 360 ? 36 : 42;

  function explorer() {
    void marquerBienvenueVue();
    // `replace` : le retour arrière ne doit pas ramener à la bienvenue
    router.replace("/");
  }

  function continuerAvecNumero() {
    void marquerBienvenueVue();
    // `push` : fermer la connexion ramène ici. Une fois connecté, l'accueil
    // remplace tout le parcours (retour "/").
    router.push({ pathname: "/connexion", params: { retour: "/" } });
  }

  function connexionEmail() {
    void marquerBienvenueVue();
    router.push({ pathname: "/connexion-email", params: { retour: "/" } });
  }

  return (
    <View style={styles.ecran}>
      <StatusBar style="light" />
      <FondCinematique mode="video" partVisible={0.5} />

      <ScrollView
        contentContainerStyle={[
          styles.defilement,
          {
            paddingTop: marges.top + ESPACEMENTS.md,
            paddingBottom: marges.bottom + ESPACEMENTS.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Entree rang={0}>
          <View style={styles.marque}>
            <LogoReflet hauteur={24} />
            <Text style={styles.nomMarque}>EventX</Text>
          </View>
        </Entree>

        <View>
          <Entree rang={1}>
            <LinearGradient
              colors={DEGRADE_ACCENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.filet}
            />
            <Text
              style={[styles.titre, { fontSize: tailleTitre, lineHeight: tailleTitre * 1.08 }]}
              accessibilityRole="header"
              maxFontSizeMultiplier={1.3}
            >
              Le show peut commencer.
            </Text>
          </Entree>

          {/* Promesse limitée à ce que le paiement garantit (EVT032, EVT033) :
              le billet arrive à la confirmation, pas « dans la seconde ». */}
          <Entree rang={2}>
            <Text style={styles.texte}>
              Concerts, matchs, festivals et soirées en Côte d&apos;Ivoire. Explore
              librement, crée ton compte au moment d&apos;acheter.
            </Text>
          </Entree>

          <Entree rang={3}>
            <View style={styles.actions}>
              <BoutonPrincipal libelle="Continuer avec mon numéro" onPress={continuerAvecNumero} />
              <BoutonVerre
                libelle="Explorer en tant qu'invité"
                onPress={explorer}
                accessibilityHint="Découvre les événements sans créer de compte"
              />
              <Pressable
                onPress={connexionEmail}
                accessibilityRole="link"
                hitSlop={8}
                style={({ pressed }) => [styles.lienEmail, pressed && styles.presse]}
              >
                <Text style={styles.texteLien}>
                  Compte avec mot de passe ?{" "}
                  <Text style={styles.texteLienFort}>Connexion par email</Text>
                </Text>
              </Pressable>
            </View>
          </Entree>
        </View>
      </ScrollView>
    </View>
  );
}

/**
 * Fait apparaître son contenu (fondu et légère montée), dans l'ordre donné
 * par `rang`, dès que l'intro animée a laissé la place.
 */
function Entree({ rang, children }: { rang: number; children: ReactNode }) {
  const reduire = useReducedMotion();
  const ouvertureTerminee = useOuvertureTerminee();
  const progression = useSharedValue(reduire ? 1 : 0);

  useEffect(() => {
    if (!ouvertureTerminee) return;
    progression.set(
      reduire
        ? 1
        : withDelay(
            rang * ECART_ENTREE_MS,
            withTiming(1, { duration: DUREE_ENTREE_MS, easing: Easing.out(Easing.cubic) }),
          ),
    );
  }, [ouvertureTerminee, reduire, rang, progression]);

  const style = useAnimatedStyle(() => ({
    opacity: progression.get(),
    transform: [{ translateY: (1 - progression.get()) * DECALAGE_ENTREE }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  defilement: {
    flexGrow: 1,
    justifyContent: "space-between",
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    paddingHorizontal: ESPACEMENTS.lg,
  },
  marque: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  nomMarque: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 18,
    letterSpacing: -0.3,
    color: COULEURS.blanc,
  },
  filet: {
    width: 28,
    height: 4,
    borderRadius: 2,
    marginBottom: ESPACEMENTS.md,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    letterSpacing: -0.8,
    color: COULEURS.texte,
  },
  texte: {
    marginTop: ESPACEMENTS.md,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.sousTitre,
    lineHeight: 22,
    color: COULEURS.texteSecondaire,
  },
  actions: {
    marginTop: ESPACEMENTS.xl,
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
  },
  lienEmail: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  presse: {
    opacity: 0.7,
  },
  texteLien: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  texteLienFort: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.violetClair,
  },
}));
