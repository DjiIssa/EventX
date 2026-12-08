import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ClavierCode } from "@/components/controle/ClavierCode";
import { BoutonRetour } from "@/components/ui/BoutonRetour";
import {
  COULEURS,
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { COULEURS_VERDICT } from "@/constants/verdicts";
import {
  codeBilletComplet,
  formaterCodeBillet,
  LONGUEUR_CODE_BILLET,
  nettoyerSaisie,
} from "@eventx/shared/utils/codeBillet";

interface Props {
  onRetour: () => void;
  onVerifier: (code: string) => void;
}

/**
 * Secours pour un écran fêlé ou un QR illisible : le contrôleur tape les 8
 * caractères sous le QR, les tirets se placent seuls. Le verdict qui suit est
 * le même que pour un scan (il vient du serveur).
 */
export function SaisieManuelle({ onRetour, onVerifier }: Props) {
  const [saisie, setSaisie] = useState("");
  const complet = codeBilletComplet(saisie);
  const restant = LONGUEUR_CODE_BILLET - saisie.length;

  return (
    <View style={styles.ecran}>
      <View style={styles.entete}>
        <BoutonRetour onPress={onRetour} />
        <Text style={styles.titre} accessibilityRole="header">
          Code du billet
        </Text>
      </View>

      <Text style={styles.aide}>
        Les 8 caractères sous le QR. Les lettres ambiguës (O, I, L) ne sont jamais utilisées.
      </Text>

      <View
        style={styles.champ}
        accessible
        accessibilityLabel={`Code saisi : ${formaterCodeBillet(saisie)}`}
        accessibilityLiveRegion="polite"
      >
        <Text style={styles.code}>
          {formaterCodeBillet(saisie)}
          <Text style={styles.reste}>{"_".repeat(restant)}</Text>
        </Text>
      </View>

      <View style={styles.espace} />

      <ClavierCode
        onCaractere={(c) => setSaisie((precedent) => nettoyerSaisie(precedent + c))}
        onEffacer={() => setSaisie((precedent) => precedent.slice(0, -1))}
      />

      <Pressable
        onPress={() => complet && onVerifier(saisie)}
        disabled={!complet}
        accessibilityRole="button"
        accessibilityState={{ disabled: !complet }}
        style={[styles.verifier, !complet && styles.verifierInactif]}
      >
        <Text style={[styles.texteVerifier, !complet && styles.texteVerifierInactif]}>
          Vérifier
        </Text>
      </Pressable>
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
  aide: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    lineHeight: 17,
  },
  champ: {
    minHeight: 60,
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: RAYONS.champ - 4,
    backgroundColor: COULEURS.blanc,
    alignItems: "center",
    justifyContent: "center",
  },
  code: {
    color: COULEURS_VERDICT.encre,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.titre - 6,
    letterSpacing: 2,
  },
  reste: {
    color: COULEURS.texteSecondaire,
  },
  espace: {
    flex: 1,
  },
  verifier: {
    height: 56,
    borderRadius: RAYONS.carte - 4,
    backgroundColor: COULEURS.blanc,
    alignItems: "center",
    justifyContent: "center",
  },
  verifierInactif: {
    backgroundColor: "#3A3347",
  },
  texteVerifier: {
    color: COULEURS_VERDICT.encre,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  texteVerifierInactif: {
    color: COULEURS.texteSecondaire,
  },
});
