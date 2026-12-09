import { StyleSheet, View } from "react-native";

import { Icone, type NomIcone } from "@/components/ui/Icone";
import type { CategorieEvenement } from "@eventx/shared/types/evenement";

// Vignette sans affiche : le pictogramme de la catégorie, pour qu'elle ne
// ressemble pas à une image qui n'a pas chargé (2026-12-07)
const ICONE_CATEGORIE: Record<CategorieEvenement, NomIcone> = {
  concert: "musique",
  festival: "festival",
  sport: "sport",
  humour: "humour",
  theatre: "theatre",
  conference: "calendrier",
};

/**
 * ARCHIVÉ le 2026-12-08 (voir README). Extrait de
 * components/evenements/LigneEvenement.tsx : pictogramme blanc centré, posé
 * sur la vignette générée quand l'événement n'a pas d'affiche.
 */
export function PictogrammeCategorie({
  categorie,
  taille,
}: {
  categorie: CategorieEvenement;
  taille: number; // côté de la vignette
}) {
  return (
    <View style={[styles.pictogramme, { width: taille, height: taille }]} pointerEvents="none">
      <Icone nom={ICONE_CATEGORIE[categorie]} couleur="rgba(255, 255, 255, 0.85)" taille={30} />
    </View>
  );
}

const styles = StyleSheet.create({
  pictogramme: {
    position: "absolute",
    top: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
