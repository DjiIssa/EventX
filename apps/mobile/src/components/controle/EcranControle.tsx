import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COULEURS_VERDICT } from "@/constants/verdicts";
import { LARGEUR_MAX_CONTENU } from "@/constants/theme";

/** Gabarit du mode contrôle : fond encre propre, aucun onglet acheteur. */
export function EcranControle({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.ecran} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <View style={styles.colonne}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS_VERDICT.encre,
  },
  colonne: {
    flex: 1,
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
  },
});
