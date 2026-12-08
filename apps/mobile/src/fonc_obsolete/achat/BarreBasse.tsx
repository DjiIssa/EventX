import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  libelle: string;
  onPress: () => void;
  desactive?: boolean;
  // Contenu au-dessus du bouton : récapitulatif, prix, mention de remboursement
  haut?: ReactNode;
  // Petite mention sous le bouton (ex. « Tu recevras une demande… »)
  mention?: string;
}

/**
 * Barre d'achat collée en bas, sur fond opaque : aucune ligne du contenu qui
 * défile ne passe dessous (le prix et le bouton restent lisibles).
 */
export function BarreBasse({ libelle, onPress, desactive, haut, mention }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.barre}>
      {haut}
      <BoutonPrincipal libelle={libelle} onPress={onPress} desactive={desactive} />
      {mention && <Text style={styles.mention}>{mention}</Text>}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  barre: {
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    paddingHorizontal: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.md,
    paddingBottom: ESPACEMENTS.md,
    borderTopWidth: 1,
    borderTopColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondSombre2,
  },
  mention: {
    textAlign: "center",
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
}));
