import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, Text, View } from "react-native";

import { ChampTelephone } from "@/components/auth/ChampTelephone";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useOperationAuth } from "@/hooks/useOperationAuth";
import { creerStyles } from "@/hooks/useTheme";
import { messageErreurAuth } from "@eventx/shared/utils/messagesErreurAuth";
import {
  formaterNumero,
  numeroEstComplet,
  numeroMobileValide,
  versE164,
} from "@eventx/shared/utils/telephone";
import { demanderCodeTelephone } from "@/services/auth";
import { INDICATIF_PAYS_DEFAUT, type CanalCode, type EnvoiCode } from "@eventx/shared/types/auth";

interface Props {
  // Numéro déjà connu (ex. « Modifier le numéro ») : pré-rempli
  numeroInitial?: string;
  onCodeEnvoye: (envoi: EnvoiCode) => void;
  // Dans une feuille, ouvrir les conditions doit d'abord fermer la feuille
  onOuvrirConditions?: () => void;
}

/**
 * Étape 1 de la connexion par numéro : mobile ivoirien, puis envoi du code
 * par WhatsApp. Si WhatsApp échoue, le SMS est proposé.
 */
export function EtapeNumero({ numeroInitial = "", onCodeEnvoye, onOuvrirConditions }: Props) {
  const styles = useStyles();
  const [numero, setNumero] = useState(formaterNumero(numeroInitial));
  const operation = useOperationAuth();

  const valide = numeroMobileValide(numero);
  // Numéro complet mais fixe : on le dit tout de suite, sans attendre l'envoi
  const pasUnMobile = numeroEstComplet(numero) && !valide;

  async function envoyer(canal: CanalCode) {
    if (!valide || operation.enCours) return;
    Keyboard.dismiss();
    const envoi = await operation.executer((signal) =>
      demanderCodeTelephone(versE164(numero), canal, signal),
    );
    if (envoi) onCodeEnvoye(envoi);
  }

  return (
    <View style={styles.bloc}>
      <ChampTelephone
        telephone={{ indicatif: INDICATIF_PAYS_DEFAUT, numero }}
        onChangeNumero={(valeur) => {
          setNumero(valeur);
          operation.effacerErreur();
        }}
        aide={
          pasUnMobile
            ? "Saisis un numéro de mobile (01, 05 ou 07) : WhatsApp n'existe pas sur un fixe."
            : "Tu recevras un code à 6 chiffres sur WhatsApp."
        }
        autoFocus={!numeroInitial}
        onSubmitEditing={() => envoyer("whatsapp")}
      />

      {operation.erreur && (
        <Text style={styles.erreur} accessibilityRole="alert">
          {messageErreurAuth(operation.erreur)}
        </Text>
      )}

      <BoutonPrincipal
        libelle={operation.enCours ? "Envoi du code…" : "Recevoir mon code"}
        onPress={() => envoyer("whatsapp")}
        desactive={!valide || operation.enCours}
      />

      {/* WhatsApp indisponible : le même code peut partir par SMS */}
      {operation.erreur?.code === "envoiImpossible" && (
        <Text
          style={styles.lien}
          onPress={() => envoyer("sms")}
          accessibilityRole="button"
        >
          Recevoir le code par SMS
        </Text>
      )}

      <Text style={styles.mention}>
        En continuant, tu acceptes les{" "}
        <Text
          style={styles.lienMention}
          onPress={onOuvrirConditions ?? (() => router.push("/conditions"))}
          accessibilityRole="link"
        >
          conditions d&apos;utilisation
        </Text>{" "}
        d&apos;EventX. Ton numéro sert à te connecter et à retrouver tes billets.
      </Text>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: ESPACEMENTS.md,
  },
  erreur: {
    color: COULEURS.erreur,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
  },
  lien: {
    textAlign: "center",
    paddingVertical: ESPACEMENTS.sm,
    color: COULEURS.violetClair,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
  },
  mention: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    lineHeight: 18,
    color: COULEURS.texteSecondaire,
  },
  lienMention: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.texte,
    textDecorationLine: "underline",
  },
}));
