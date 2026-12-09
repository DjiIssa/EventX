import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown, useReducedMotion } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { FondCinematique } from "@/components/auth/FondCinematique";
import { ThemeSombreForce } from "@/components/theme/ThemeSombreForce";
import { BoutonRetour } from "@/components/ui/BoutonRetour";
import { LogoReflet } from "@/components/ui/LogoReflet";
import {
  ESPACEMENTS,
  LARGEUR_MAX_CONTENU,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  titre: string;
  sousTitre?: ReactNode;
  children: ReactNode;
  // Pas de retour possible (ex. profil à compléter : le compte existe déjà)
  sansRetour?: boolean;
  onRetour?: () => void;
}

/**
 * Gabarit des écrans d'authentification (numéro, code, profil, email) :
 * photo de nuit en haut qui se fond dans le noir, logo, puis titre et
 * formulaire en bas, à portée de pouce. Toujours sombre (ThemeSombreForce).
 * Le contenu entre en fondu montant, sauf si les animations sont réduites.
 */
export function GabaritAuth(props: Props) {
  return (
    <ThemeSombreForce>
      <Contenu {...props} />
    </ThemeSombreForce>
  );
}

function Contenu({ titre, sousTitre, children, sansRetour = false, onRetour }: Props) {
  const styles = useStyles();
  const reduire = useReducedMotion();
  const entree = (rang: number) =>
    reduire ? undefined : FadeInDown.duration(500).delay(80 + rang * 90);

  return (
    <View style={styles.ecran}>
      <StatusBar style="light" />
      <FondCinematique mode="image" partVisible={0.42} />

      <SafeAreaView style={styles.remplir} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={styles.remplir}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.barreHaut}>
            {sansRetour ? <View style={styles.placeRetour} /> : <BoutonRetour surImage onPress={onRetour} />}
            <View style={styles.marque}>
              <LogoReflet hauteur={20} />
              <Text style={styles.nomMarque}>EventX</Text>
            </View>
            <View style={styles.placeRetour} />
          </View>

          <ScrollView
            contentContainerStyle={styles.defilement}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View entering={entree(0)}>
              <Text style={styles.titre} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
                {titre}
              </Text>
              {sousTitre ? <Text style={styles.sousTitre}>{sousTitre}</Text> : null}
            </Animated.View>

            <Animated.View entering={entree(1)} style={styles.formulaire}>
              {children}
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  remplir: {
    flex: 1,
  },
  barreHaut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.sm,
  },
  placeRetour: {
    width: 40,
  },
  marque: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  nomMarque: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.sousTitre,
    letterSpacing: -0.3,
    color: COULEURS.blanc,
  },
  // Le formulaire se pose en bas de l'écran, sous la photo
  defilement: {
    flexGrow: 1,
    justifyContent: "flex-end",
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    paddingHorizontal: ESPACEMENTS.lg,
    paddingTop: ESPACEMENTS.xxl * 2,
    paddingBottom: ESPACEMENTS.lg,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titre,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: COULEURS.texte,
  },
  sousTitre: {
    marginTop: ESPACEMENTS.sm,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.sousTitre,
    lineHeight: 23,
    color: COULEURS.texteSecondaire,
  },
  formulaire: {
    marginTop: ESPACEMENTS.lg,
    gap: ESPACEMENTS.md,
  },
}));
