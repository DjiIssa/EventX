import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputInstance } from "react-native";

import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

export const LARGEUR_CASE = 40;
export const ECART_CASES = ESPACEMENTS.sm;

interface Props {
  valeur: string;
  longueur: number;
  actif: boolean; // saisie possible (un code a été envoyé)
  onChange: (code: string) => void;
  // Change pour redonner le focus (ex. après un code incorrect)
  jetonFocus?: number;
}

/**
 * Une case par chiffre du code SMS. La saisie réelle passe par un TextInput
 * transparent posé sur les cases (clavier numérique, collage, auto-remplissage
 * du code reçu par SMS).
 */
export function CasesCode({
  valeur,
  longueur,
  actif,
  onChange,
  jetonFocus = 0,
}: Props) {
  const styles = useStyles();
  const saisieRef = useRef<TextInputInstance>(null);
  const [enFocus, setEnFocus] = useState(false);

  // Ouvre le clavier dès que le code vient d'être envoyé, et le rouvre quand
  // l'écran le demande (code incorrect : on repart sur des cases vides)
  useEffect(() => {
    if (actif) saisieRef.current?.focus();
  }, [actif, jetonFocus]);

  return (
    <View style={[styles.rangee, !actif && styles.inactif]}>
      {Array.from({ length: longueur }, (_, index) => {
        const estCurseur = actif && enFocus && index === valeur.length;

        return (
          <View
            key={index}
            style={[styles.case, estCurseur && styles.caseActive]}
          >
            <Text style={styles.chiffre}>{valeur[index] ?? ""}</Text>
          </View>
        );
      })}

      <TextInput
        ref={saisieRef}
        value={valeur}
        onChangeText={(texte) =>
          onChange(texte.replace(/\D/g, "").slice(0, longueur))
        }
        editable={actif}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={longueur}
        caretHidden
        // Curseur toujours en fin de saisie, même si on touche la 1re case
        selection={{ start: valeur.length, end: valeur.length }}
        onFocus={() => setEnFocus(true)}
        onBlur={() => setEnFocus(false)}
        accessibilityLabel="Code de vérification"
        style={styles.saisieTransparente}
      />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  rangee: {
    flexDirection: "row",
    gap: ECART_CASES,
  },
  inactif: {
    opacity: 0.45,
  },
  case: {
    width: LARGEUR_CASE,
    height: 52,
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  caseActive: {
    borderWidth: 2,
    borderColor: COULEURS.bordureChampActif,
    boxShadow: `0px 0px 12px ${COULEURS.lueurViolette}`,
  },
  chiffre: {
    fontSize: TAILLES_POLICE.titreSection,
    fontFamily: TYPOGRAPHIE.techniqueGras, // chiffres du code : Space Mono
    color: COULEURS.texte,
  },
  saisieTransparente: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
  },
}));
