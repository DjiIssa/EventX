import { Text, View } from "react-native";

import { ChampTexte } from "@/components/ui/ChampTexte";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { formaterNumero } from "@eventx/shared/utils/telephone";
import type { NumeroTelephone } from "@eventx/shared/types/auth";
import { creerStyles } from "@/hooks/useTheme";

const DRAPEAU_COTE_IVOIRE = ["#F77F00", "#FFFFFF", "#009E60"] as const;

interface Props {
  telephone: NumeroTelephone;
  onChangeNumero: (numero: string) => void;
  aide?: string;
  verrouille?: boolean; // numéro lié au compte créé : plus modifiable
  autoFocus?: boolean;
  onSubmitEditing?: () => void;
}

/**
 * Champ "Numéro de téléphone" avec drapeau et indicatif. +225 uniquement au
 * lancement (Côte d'Ivoire) : la règle pays vit dans lib/telephone.ts.
 */
export function ChampTelephone({
  telephone,
  onChangeNumero,
  aide,
  verrouille = false,
  autoFocus,
  onSubmitEditing,
}: Props) {
  const styles = useStyles();
  return (
    <ChampTexte
      editable={!verrouille}
      etiquette="Numéro de téléphone"
      aide={aide}
      value={telephone.numero}
      onChangeText={(valeur) => onChangeNumero(formaterNumero(valeur))}
      placeholder="07 58 42 19 03"
      keyboardType="phone-pad"
      autoComplete="tel"
      textContentType="telephoneNumber"
      autoFocus={autoFocus}
      returnKeyType="done"
      onSubmitEditing={onSubmitEditing}
      gauche={
        // Indicatif fixe : seul +225 est géré. Pas de chevron, il suggérerait
        // un menu de pays qui n'existe pas (audit UX-02).
        <View style={styles.indicatif}>
          <View style={styles.drapeau}>
            {DRAPEAU_COTE_IVOIRE.map((couleur) => (
              <View
                key={couleur}
                style={[styles.bandeDrapeau, { backgroundColor: couleur }]}
              />
            ))}
          </View>
          <Text style={styles.texteIndicatif}>{telephone.indicatif}</Text>
          <View style={styles.separateur} />
        </View>
      }
    />
  );
}

const useStyles = creerStyles((COULEURS) => ({
  indicatif: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  drapeau: {
    flexDirection: "row",
    width: 22,
    height: 15,
    borderRadius: 3, // hors échelle : coin du drapeau
    overflow: "hidden",
  },
  bandeDrapeau: {
    flex: 1,
  },
  texteIndicatif: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  separateur: {
    width: 1,
    height: 24,
    marginLeft: ESPACEMENTS.xs,
    backgroundColor: COULEURS.bordureChamp,
  },
}));
