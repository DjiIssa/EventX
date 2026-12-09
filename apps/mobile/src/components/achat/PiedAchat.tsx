import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ChiffresRoulants } from "@/components/ui/ChiffresRoulants";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { formaterMontant } from "@eventx/shared/utils/format";

interface Ligne {
  libelle: string;
  montant: number;
}

interface Props {
  lignes?: Ligne[]; // détail au-dessus du total (paiement : billets, frais)
  libelleTotal: string; // « Sous-total » (billets) ou « Total » (paiement)
  total: number | null; // null : rien à afficher encore
  bouton: string;
  onPress: () => void;
  desactive: boolean;
  mention?: string;
  erreur?: string | null;
}

/**
 * Pied fixe de la feuille d'achat : le montant qui roule quand il change,
 * puis le bouton. Il ne défile jamais : le montant et l'action restent
 * visibles quel que soit le contenu au-dessus.
 */
export function PiedAchat({
  lignes,
  libelleTotal,
  total,
  bouton,
  onPress,
  desactive,
  mention,
  erreur,
}: Props) {
  const styles = useStyles();

  return (
    <View style={styles.pied}>
      {lignes?.map((ligne) => (
        <View key={ligne.libelle} style={styles.ligne}>
          <Text style={styles.libelle}>{ligne.libelle}</Text>
          <Text style={styles.montantLigne}>{formaterMontant(ligne.montant)} FCFA</Text>
        </View>
      ))}

      {total !== null && (
        <View style={styles.ligne}>
          <Text style={styles.libelleTotal}>{libelleTotal}</Text>
          <View style={styles.montantTotal}>
            <ChiffresRoulants
              valeur={total}
              texte={formaterMontant(total)}
              style={styles.chiffres}
              libelle={`${libelleTotal} : ${formaterMontant(total)} francs CFA`}
            />
            <Text style={styles.devise} importantForAccessibility="no">
              {" "}
              FCFA
            </Text>
          </View>
        </View>
      )}

      {erreur && (
        <Text style={styles.erreur} accessibilityRole="alert">
          {erreur}
        </Text>
      )}
      <BoutonPrincipal libelle={bouton} onPress={onPress} desactive={desactive} />
      {mention && <Text style={styles.mention}>{mention}</Text>}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  pied: {
    flex: 1,
    gap: ESPACEMENTS.ms,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.md,
  },
  libelle: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  montantLigne: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
    fontVariant: ["tabular-nums"],
  },
  libelleTotal: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  montantTotal: {
    flexDirection: "row",
    alignItems: "center",
  },
  chiffres: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreSection,
    lineHeight: 29,
    color: COULEURS.texte,
    fontVariant: ["tabular-nums"],
  },
  devise: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  erreur: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.erreur,
  },
  mention: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    lineHeight: 17,
    color: COULEURS.texteSecondaire,
    textAlign: "center",
  },
}));
