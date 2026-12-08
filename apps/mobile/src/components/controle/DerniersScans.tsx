import { ScrollView, StyleSheet, Text, View } from "react-native";

import { BoutonRetour } from "@/components/ui/BoutonRetour";
import {
  COULEURS,
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { COULEURS_VERDICT } from "@/constants/verdicts";
import type { ScanRecent, VerdictControle } from "@eventx/shared/types/controle";

// Un mot ET un symbole par verdict : jamais la couleur seule
const LIBELLES: Record<VerdictControle["type"], { mot: string; symbole: string; couleur: string }> = {
  valide: { mot: "Valide", symbole: "✓", couleur: COULEURS_VERDICT.valide },
  "deja-scanne": { mot: "Déjà scanné", symbole: "⧉", couleur: COULEURS_VERDICT.dejaScanne },
  refuse: { mot: "Refusé", symbole: "✕", couleur: COULEURS_VERDICT.refuse },
  "autre-porte": { mot: "Autre porte", symbole: "→", couleur: COULEURS_VERDICT.autrePorte },
};

/** Les derniers scans de la session, du plus récent au plus ancien. */
export function DerniersScans({
  scans,
  onRetour,
}: {
  scans: ScanRecent[];
  onRetour: () => void;
}) {
  return (
    <View style={styles.ecran}>
      <View style={styles.entete}>
        <BoutonRetour onPress={onRetour} />
        <Text style={styles.titre} accessibilityRole="header">
          Derniers scans
        </Text>
      </View>

      {scans.length === 0 ? (
        <Text style={styles.vide}>Aucun scan pour le moment.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.liste}>
          {scans.map((scan) => {
            const { mot, symbole, couleur } = LIBELLES[scan.verdict];
            return (
              <View key={scan.id} style={styles.ligne} accessible accessibilityLabel={`${scan.heure}, ${mot}, ${scan.code}`}>
                <View style={[styles.pastille, { backgroundColor: couleur }]}>
                  <Text style={styles.symbole}>{symbole}</Text>
                </View>
                <View style={styles.textes}>
                  <Text style={styles.mot}>{mot}</Text>
                  <Text style={styles.code}>{scan.code}</Text>
                </View>
                <Text style={styles.heure}>{scan.heure}</Text>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.md,
  },
  entete: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
  },
  titre: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  vide: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  liste: {
    gap: ESPACEMENTS.sm,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    padding: ESPACEMENTS.sm + ESPACEMENTS.xs,
    borderRadius: RAYONS.champ - 4,
    backgroundColor: "#221B2E",
  },
  pastille: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  symbole: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 18,
  },
  textes: {
    flex: 1,
  },
  mot: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.corps,
  },
  code: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
  },
  heure: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: TAILLES_POLICE.label,
  },
});
