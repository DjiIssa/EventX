import { Pressable, Text } from "react-native";

import { TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { formaterDecompte } from "@eventx/shared/hooks/useDecompte";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  codeEnvoye: boolean;
  envoiEnCours: boolean;
  secondesRestantes: number;
  numeroValide: boolean;
  onEnvoyer: () => void;
  // Connexion : le 1er envoi passe par le bouton principal, rien à afficher
  masquerAvantEnvoi?: boolean;
}

/**
 * "Recevoir mon code" → "Nouveau code dans 00:24" → "Renvoyer le code".
 */
export function StatutRenvoiCode({
  codeEnvoye,
  envoiEnCours,
  secondesRestantes,
  numeroValide,
  onEnvoyer,
  masquerAvantEnvoi = false,
}: Props) {
  const styles = useStyles();
  if (!codeEnvoye && masquerAvantEnvoi) return null;

  if (envoiEnCours) {
    return <Text style={styles.texte}>Envoi du code…</Text>;
  }

  if (!codeEnvoye) {
    return (
      <Lien libelle="Recevoir mon code" onPress={onEnvoyer} desactive={!numeroValide} />
    );
  }

  if (secondesRestantes > 0) {
    return (
      <Text style={styles.texte}>
        Nouveau code dans{" "}
        <Text style={styles.decompte}>{formaterDecompte(secondesRestantes)}</Text>
      </Text>
    );
  }

  return <Lien libelle="Renvoyer le code" onPress={onEnvoyer} />;
}

function Lien({
  libelle,
  onPress,
  desactive = false,
}: {
  libelle: string;
  onPress: () => void;
  desactive?: boolean;
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: desactive }}
      hitSlop={8}
    >
      <Text style={[styles.lien, desactive && styles.lienDesactive]}>
        {libelle}
      </Text>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  texte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  decompte: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras, // chiffres tabulaires : la largeur ne saute pas
    color: COULEURS.texte,
    fontVariant: ["tabular-nums"],
  },
  lien: {
    fontSize: TAILLES_POLICE.corps,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.violetClair,
  },
  lienDesactive: {
    color: COULEURS.texteSecondaire,
    opacity: 0.6,
  },
}));
