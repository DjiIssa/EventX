import { Pressable, type StyleProp, type ViewStyle } from "react-native";

import { Icone, type NomIcone } from "@/components/ui/Icone";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

export const TAILLE_BOUTON_CARTE = 48;

interface Props {
  icone: NomIcone;
  libelle: string; // lu par les lecteurs d'écran (bouton icône seule)
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Bouton rond posé sur la carte de Découvrir (recentrer, liste ou carte) :
 * fond de la barre d'onglets, presque opaque, liseré et ombre. Pas de vrai
 * flou : au-dessus d'une carte, il saccaderait sur Android (voir FondVerre).
 */
export function BoutonCarte({ icone, libelle, onPress, style }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <Pressable
      onPress={() => {
        vibrerSelection();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      hitSlop={6}
      style={({ pressed }) => [styles.bouton, pressed && styles.presse, style]}
    >
      <Icone nom={icone} couleur={COULEURS.texte} taille={22} />
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bouton: {
    width: TAILLE_BOUTON_CARTE,
    height: TAILLE_BOUTON_CARTE,
    borderRadius: TAILLE_BOUTON_CARTE / 2,
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
    backgroundColor: COULEURS.fondBarre,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: `0px 8px 22px ${COULEURS.ombreBarre}`,
  },
  presse: {
    transform: [{ scale: 0.92 }],
  },
}));
