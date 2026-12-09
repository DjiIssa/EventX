import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { View } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { BarreEtat } from "@/components/ui/BarreEtat";
import { LARGEUR_MAX_CONTENU } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  children: ReactNode;
  // Bords protégés. La page événement retire "top" : son affiche passe sous
  // la barre d'état et ses boutons gèrent eux-mêmes la marge.
  bords?: Edge[];
  // Fond teinté par l'affiche (page événement, refonte P2) ; sinon celui du thème
  fond?: string;
}

/** Gabarit des écrans d'achat : fond du thème, colonne de la largeur d'un téléphone. */
export function EcranAchat({ children, bords = ["top", "bottom"], fond }: Props) {
  const styles = useStyles();
  return (
    <SafeAreaView style={[styles.ecran, fond !== undefined && { backgroundColor: fond }]} edges={bords}>
      {/* Sans bord haut, c'est l'affiche (sombre) qui passe sous la barre d'état */}
      {bords.includes("top") ? <BarreEtat /> : <StatusBar style="light" />}
      <View style={styles.colonne}>{children}</View>
    </SafeAreaView>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  colonne: {
    flex: 1,
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
  },
}));
