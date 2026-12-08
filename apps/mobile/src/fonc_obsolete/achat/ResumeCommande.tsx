import { Text, View } from "react-native";

import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { formaterMontant } from "@eventx/shared/utils/format";
import type { Devis } from "@eventx/shared/types/billetterie";
import { creerStyles } from "@/hooks/useTheme";

/**
 * Détail du devis : lignes, frais de service, total « frais compris ». Les
 * montants viennent du serveur ; ils sont figés avant tout choix de paiement.
 */
export function ResumeCommande({ devis }: { devis: Devis }) {
  const styles = useStyles();
  return (
    <View style={styles.carte}>
      {devis.lignes.map((ligne) => (
        <View key={ligne.libelle} style={styles.ligne}>
          <Text style={styles.libelle}>{ligne.libelle}</Text>
          <Text style={styles.montant}>{formaterMontant(ligne.montant)} F</Text>
        </View>
      ))}
      <View style={styles.ligne}>
        <Text style={styles.libelle}>Frais de service</Text>
        <Text style={styles.montant}>{formaterMontant(devis.fraisService)} F</Text>
      </View>

      <View style={[styles.ligne, styles.total]}>
        <Text style={styles.libelleTotal}>Total</Text>
        <Text style={styles.montantTotal}>{formaterMontant(devis.total)} FCFA</Text>
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
  },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: ESPACEMENTS.md,
  },
  libelle: {
    flex: 1,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  montant: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: TAILLES_POLICE.corps,
  },
  total: {
    marginTop: ESPACEMENTS.xs,
    paddingTop: ESPACEMENTS.sm + ESPACEMENTS.xs,
    borderTopWidth: 1,
    borderTopColor: COULEURS.separateur,
  },
  libelleTotal: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  montantTotal: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.bouton,
  },
}));
