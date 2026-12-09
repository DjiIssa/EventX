import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COULEURS, ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { CHIFFRES_CODE, LETTRES_CODE } from "@eventx/shared/utils/codeBillet";

interface Props {
  onCaractere: (caractere: string) => void;
  onEffacer: () => void;
}

// Touches de 56 px de haut : utilisables avec un pouce et des gants
const HAUTEUR_TOUCHE = 56;

/**
 * Clavier du code de billet : chiffres, ou lettres via « ABC » (sans les
 * lettres ambiguës O, I, L, jamais utilisées dans les codes).
 */
export function ClavierCode({ onCaractere, onEffacer }: Props) {
  const [lettres, setLettres] = useState(false);

  const caracteres: readonly string[] = lettres ? LETTRES_CODE : CHIFFRES_CODE;
  // Le « 0 » rejoint le bas du pavé de chiffres, comme sur un clavier numérique
  const grille = lettres ? caracteres : [...caracteres.slice(0, 9)];

  return (
    <View style={styles.clavier}>
      <View style={styles.grille}>
        {grille.map((c) => (
          <Touche key={c} libelle={c} petite={lettres} onPress={() => onCaractere(c)} />
        ))}
        {!lettres && (
          <>
            <Touche libelle="ABC" petite onPress={() => setLettres(true)} />
            <Touche libelle="0" onPress={() => onCaractere("0")} />
            <Touche libelle="⌫" accessibilite="Effacer" onPress={onEffacer} />
          </>
        )}
        {lettres && (
          <>
            <Touche libelle="123" petite onPress={() => setLettres(false)} />
            <Touche libelle="⌫" accessibilite="Effacer" onPress={onEffacer} />
          </>
        )}
      </View>
    </View>
  );
}

function Touche({
  libelle,
  petite = false,
  accessibilite,
  onPress,
}: {
  libelle: string;
  petite?: boolean;
  accessibilite?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilite ?? libelle}
      style={({ pressed }) => [styles.touche, petite && styles.toucheEtroite, pressed && styles.pressee]}
    >
      <Text style={[styles.texte, petite && styles.textePetit]}>{libelle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  clavier: {
    gap: ESPACEMENTS.sm,
  },
  grille: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: ESPACEMENTS.sm,
  },
  touche: {
    flexBasis: "31%",
    flexGrow: 1,
    height: HAUTEUR_TOUCHE,
    borderRadius: RAYONS.moyen,
    backgroundColor: "#2B2438",
    alignItems: "center",
    justifyContent: "center",
  },
  toucheEtroite: {
    flexBasis: "13%",
  },
  pressee: {
    backgroundColor: COULEURS.bordureChamp,
  },
  texte: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.titreSection,
  },
  textePetit: {
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texteSecondaire,
  },
});

