import { StyleSheet, Text, View } from "react-native";

import { COULEURS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import type { VerdictControle } from "@eventx/shared/types/controle";

const TAILLE = 96;

/**
 * Pictogramme de chaque verdict, reconnaissable par sa FORME même sans voir la
 * couleur : cercle = valide, carré arrondi = déjà scanné, octogone = refusé,
 * panneau = autre porte.
 */
export function PictoVerdict({
  type,
  couleurFond,
}: {
  type: VerdictControle["type"];
  couleurFond: string; // couleur du verdict, pour le symbole posé sur la forme blanche
}) {
  if (type === "valide") {
    return (
      <View style={[styles.forme, styles.cercle]} accessible={false}>
        <Text style={[styles.symbole, { color: couleurFond }]}>✓</Text>
      </View>
    );
  }
  if (type === "refuse") {
    // Octogone régulier : deux carrés identiques, l'un tourné de 45°
    return (
      <View style={styles.zone} accessible={false}>
        <View style={[styles.carreOctogone]} />
        <View style={[styles.carreOctogone, styles.tourne]} />
        <Text style={[styles.symbole, styles.centre, { color: couleurFond }]}>✕</Text>
      </View>
    );
  }
  if (type === "deja-scanne") {
    return (
      <View style={[styles.forme, styles.carreArrondi]} accessible={false}>
        <Text style={[styles.symbole, { color: couleurFond }]}>✕</Text>
      </View>
    );
  }
  return (
    <View style={[styles.forme, styles.panneau]} accessible={false}>
      <Text style={[styles.symbole, { color: couleurFond }]}>→</Text>
    </View>
  );
}

const COTE_OCTOGONE = TAILLE * 0.72;

const styles = StyleSheet.create({
  zone: {
    width: TAILLE,
    height: TAILLE,
    alignItems: "center",
    justifyContent: "center",
  },
  forme: {
    width: TAILLE,
    height: TAILLE,
    backgroundColor: COULEURS.blanc,
    alignItems: "center",
    justifyContent: "center",
  },
  cercle: {
    borderRadius: TAILLE / 2,
  },
  carreArrondi: {
    borderRadius: RAYONS.carte,
  },
  panneau: {
    height: TAILLE * 0.7,
    borderRadius: RAYONS.moyen,
  },
  carreOctogone: {
    position: "absolute",
    width: COTE_OCTOGONE,
    height: COTE_OCTOGONE,
    backgroundColor: COULEURS.blanc,
  },
  tourne: {
    transform: [{ rotate: "45deg" }],
  },
  centre: {
    position: "absolute",
  },
  symbole: {
    fontSize: TAILLES_POLICE.geant,
    lineHeight: 49,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
  },
});
