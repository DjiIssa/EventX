import { Text, View } from "react-native";

import { CasesCode } from "@/components/auth/CasesCode";
import { StatutRenvoiCode } from "@/components/auth/StatutRenvoiCode";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { LONGUEUR_CODE_OTP } from "@eventx/shared/types/auth";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  code: string;
  codeEnvoye: boolean;
  envoiEnCours: boolean;
  secondesRestantes: number;
  numeroValide: boolean;
  jetonFocus: number;
  etiquette?: string;
  onChangerCode: (code: string) => void;
  onEnvoyer: () => void;
  // Inscription : le bouton principal ne sert pas à envoyer le code, on
  // affiche donc une action "Recevoir mon code" bien visible. Connexion : le
  // bouton principal s'en charge, rien à ajouter ici avant l'envoi.
  boutonEnvoiExplicite?: boolean;
}

/**
 * Saisie du code de vérification, identique sur Connexion et Inscription :
 * libellé, cases (auto-remplissage SMS), puis statut / renvoi du code.
 */
export function SaisieCode({
  code,
  codeEnvoye,
  envoiEnCours,
  secondesRestantes,
  numeroValide,
  jetonFocus,
  etiquette = "Ton code de vérification",
  onChangerCode,
  onEnvoyer,
  boutonEnvoiExplicite = false,
}: Props) {
  const styles = useStyles();
  const afficherBouton =
    boutonEnvoiExplicite && !codeEnvoye && !envoiEnCours;

  return (
    <View style={styles.bloc}>
      <Text style={styles.etiquette}>{etiquette}</Text>

      <View style={styles.rangee}>
        <CasesCode
          valeur={code}
          longueur={LONGUEUR_CODE_OTP}
          actif={codeEnvoye}
          onChange={onChangerCode}
          jetonFocus={jetonFocus}
        />
        {/* Avec le bouton explicite, le lien "Recevoir mon code" fait doublon */}
        {!afficherBouton && (
          <View style={styles.statut}>
            <StatutRenvoiCode
              codeEnvoye={codeEnvoye}
              envoiEnCours={envoiEnCours}
              secondesRestantes={secondesRestantes}
              numeroValide={numeroValide}
              onEnvoyer={onEnvoyer}
              masquerAvantEnvoi={!boutonEnvoiExplicite}
            />
          </View>
        )}
      </View>

      {afficherBouton && (
        <BoutonSecondaire
          libelle="Recevoir mon code"
          onPress={onEnvoyer}
          desactive={!numeroValide}
        />
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: ESPACEMENTS.sm,
  },
  // Même style que le libellé de ChampTexte
  etiquette: {
    fontSize: TAILLES_POLICE.label,
    fontFamily: TYPOGRAPHIE.interfaceMoyen,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: COULEURS.texteSecondaire,
  },
  // Sur écran étroit, le décompte passe sous les cases au lieu de les écraser
  rangee: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
  },
  statut: {
    flex: 1,
    minWidth: 110,
  },
}));
