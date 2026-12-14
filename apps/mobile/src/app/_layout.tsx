import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useMemo, useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { IntroEventX } from "@/components/ouverture/IntroEventX";
import { FournisseurPreferencesAcheteur } from "@/components/preferences/FournisseurPreferencesAcheteur";
import { FournisseurSession } from "@/components/session/FournisseurSession";
import { FournisseurTheme } from "@/components/theme/FournisseurTheme";
import { POLICES_A_CHARGER } from "@/constants/polices";
import { ContexteOuvertureTerminee } from "@/hooks/useOuvertureTerminee";
import { usePremierLancement } from "@/hooks/usePremierLancement";
import { useCouleurs, useNomTheme } from "@/hooks/useTheme";

// La splash native (fond uni, voir app.json) reste affichée jusqu'à ce que
// l'écran d'ouverture animé soit monté : c'est lui qui la retire. Un échec ici
// laisse seulement la splash se masquer d'elle-même.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [policesChargees, erreurPolices] = useFonts(POLICES_A_CHARGER);

  // Monté une seule fois par lancement : l'état survit aux changements de
  // route et au retour au premier plan, l'intro ne se rejoue donc pas.
  const [ouvertureVisible, setOuvertureVisible] = useState(true);

  // Premier lancement : ouvre l'écran de bienvenue à la place de l'accueil.
  // L'intro attend cette décision pour s'ouvrir directement sur le bon écran.
  const premierLancementDecide = usePremierLancement();

  // La splash native reste affichée tant que les polices ne sont pas prêtes.
  // En cas d'échec de chargement, l'app démarre quand même (police système).
  if (!policesChargees && !erreurPolices) return null;

  return (
    <FournisseurTheme>
      {/* État invité / connecté, lu une fois au démarrage (voir useSession) */}
      <FournisseurSession>
        <FournisseurPreferencesAcheteur>
          {/* Racine des gestes (balayages de la pile « À la une », etc.) :
              obligatoire pour react-native-gesture-handler */}
          <GestureHandlerRootView style={styles.racine}>
            <ContexteOuvertureTerminee.Provider value={!ouvertureVisible}>
              <Navigation />
            </ContexteOuvertureTerminee.Provider>
            {ouvertureVisible && (
              <IntroEventX
                pret={premierLancementDecide}
                onTerminee={() => setOuvertureVisible(false)}
              />
            )}
          </GestureHandlerRootView>
        </FournisseurPreferencesAcheteur>
      </FournisseurSession>
    </FournisseurTheme>
  );
}

// Tous les écrans dessinent leur propre en-tête, comme sur les maquettes.
// Composant à part : il doit être sous FournisseurTheme pour lire le thème.
// Les écrans d'authentification ((auth)/…) sont dans cette pile, sans pile
// imbriquée : terminerAuthentification (lib/retour.ts) peut ainsi tous les
// retirer d'un coup après la connexion.
function Navigation() {
  const COULEURS = useCouleurs();
  const sombre = useNomTheme() === "sombre";

  // Thème de la navigation (React Navigation) aux couleurs de l'app. Sans
  // lui, les conteneurs natifs des écrans gardent le fond blanc par défaut :
  // sur iOS 26, la barre d'onglets en verre flashait en blanc à chaque
  // changement d'onglet et prenait une teinte claire même en thème sombre
  // (doc Expo « Native tabs », Common problems ; corrigé le 2026-12-14).
  const themeNavigation = useMemo(() => {
    const base = sombre ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: COULEURS.accent,
        background: COULEURS.fondSombre2,
        card: COULEURS.fondSombre2,
        text: COULEURS.texte,
      },
    };
  }, [sombre, COULEURS]);

  return (
    <ThemeProvider value={themeNavigation}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COULEURS.fondSombre2 },
        }}
      >
        {/* Création d'événement (2026-12-08) : fenêtre au-dessus de l'écran
            (feuille sur iOS, glissée depuis le bas sur Android) */}
        <Stack.Screen
          name="creer-evenement"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
      </Stack>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  racine: {
    flex: 1,
  },
});
