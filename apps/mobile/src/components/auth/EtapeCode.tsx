import { useState } from "react";
import { Keyboard, Pressable, Text, View } from "react-native";

import { CasesCode } from "@/components/auth/CasesCode";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { formaterDecompte, useDecompte } from "@eventx/shared/hooks/useDecompte";
import { useOperationAuth } from "@/hooks/useOperationAuth";
import { creerStyles } from "@/hooks/useTheme";
import { messageErreurAuth } from "@eventx/shared/utils/messagesErreurAuth";
import { masquerNumero } from "@eventx/shared/utils/telephone";
import { vibrerSucces } from "@/lib/vibration";
import { demanderCodeTelephone, verifierCodeTelephone } from "@/services/auth";
import {
  LONGUEUR_CODE_OTP,
  type CanalCode,
  type EnvoiCode,
  type ResultatVerificationTelephone,
} from "@eventx/shared/types/auth";

interface Props {
  envoi: EnvoiCode;
  onModifierNumero: () => void;
  onVerifie: (resultat: ResultatVerificationTelephone) => void;
}

const NOM_CANAL: Record<CanalCode, string> = { whatsapp: "WhatsApp", sms: "SMS" };

/**
 * Étape 2 : saisie du code reçu. Vérification automatique au 6e chiffre,
 * renvoi après le délai donné par le serveur, repli SMS, essais restants.
 * Le code n'est jamais vérifié ici : seul le serveur le compare.
 */
export function EtapeCode({ envoi, onModifierNumero, onVerifie }: Props) {
  const styles = useStyles();
  const [code, setCode] = useState("");
  const [canal, setCanal] = useState<CanalCode>(envoi.canal);
  const [renvoiEnCours, setRenvoiEnCours] = useState(false);
  const [confirmationRenvoi, setConfirmationRenvoi] = useState<string | null>(null);
  // Le code vient d'être envoyé : le délai avant renvoi court déjà
  const { secondesRestantes, demarrer } = useDecompte(envoi.renvoiDansSecondes);

  const operation = useOperationAuth((erreur) => {
    // Un code refusé ou mort ne sert plus : on repart sur des cases vides
    if (erreur.code === "codeIncorrect" || erreur.code === "codeExpire") setCode("");
    // Renvoi refusé (trop tôt, trop souvent) : le décompte suit le serveur
    if (erreur.code === "tropDeTentatives" && erreur.delaiSecondes) {
      demarrer(erreur.delaiSecondes);
    }
  });

  async function verifier(codeASoumettre: string) {
    if (operation.enCours || codeASoumettre.length !== LONGUEUR_CODE_OTP) return;
    Keyboard.dismiss();
    const resultat = await operation.executer((signal) =>
      verifierCodeTelephone(envoi.telephone, codeASoumettre, signal),
    );
    if (resultat) {
      vibrerSucces();
      onVerifie(resultat);
    }
  }

  function changerCode(valeur: string) {
    setCode(valeur);
    setConfirmationRenvoi(null);
    operation.effacerErreur();
    if (valeur.length === LONGUEUR_CODE_OTP) void verifier(valeur);
  }

  async function renvoyer(nouveauCanal: CanalCode) {
    if (renvoiEnCours || secondesRestantes > 0) return;
    setConfirmationRenvoi(null);
    const nouvelEnvoi = await operation.executer(
      (signal) => demanderCodeTelephone(envoi.telephone, nouveauCanal, signal),
      setRenvoiEnCours,
    );
    if (!nouvelEnvoi) return;
    setCode("");
    setCanal(nouvelEnvoi.canal);
    demarrer(nouvelEnvoi.renvoiDansSecondes);
    setConfirmationRenvoi(`Nouveau code envoyé par ${NOM_CANAL[nouvelEnvoi.canal]}.`);
  }

  return (
    <View style={styles.bloc}>
      <View style={styles.destinataire}>
        <Text style={styles.texte}>
          Code envoyé par {NOM_CANAL[canal]} au{" "}
          <Text style={styles.numero}>{masquerNumero(envoi.telephone)}</Text>
        </Text>
        <Pressable onPress={onModifierNumero} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.lien}>Modifier le numéro</Text>
        </Pressable>
      </View>

      <View style={styles.cases}>
        <CasesCode
          valeur={code}
          longueur={LONGUEUR_CODE_OTP}
          actif
          onChange={changerCode}
          jetonFocus={operation.jetonFocus}
        />
      </View>

      {operation.erreur && (
        <Text style={styles.erreur} accessibilityRole="alert">
          {messageErreurAuth(operation.erreur)}
        </Text>
      )}
      {confirmationRenvoi && !operation.erreur && (
        <Text style={styles.confirmation} accessibilityLiveRegion="polite">
          {confirmationRenvoi}
        </Text>
      )}

      <BoutonPrincipal
        libelle={operation.enCours ? "Vérification…" : "Valider"}
        onPress={() => verifier(code)}
        desactive={code.length !== LONGUEUR_CODE_OTP || operation.enCours}
      />

      <View style={styles.renvoi} accessibilityLiveRegion="polite">
        {renvoiEnCours ? (
          <Text style={styles.texte}>Envoi d&apos;un nouveau code…</Text>
        ) : secondesRestantes > 0 ? (
          <Text style={styles.texte}>
            Pas reçu ? Nouveau code dans{" "}
            <Text style={styles.decompte}>{formaterDecompte(secondesRestantes)}</Text>
          </Text>
        ) : (
          <>
            <Text style={styles.texte}>Pas reçu ?</Text>
            <Pressable onPress={() => renvoyer("whatsapp")} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.lien}>Renvoyer sur WhatsApp</Text>
            </Pressable>
            <Text style={styles.texte}>·</Text>
            <Pressable onPress={() => renvoyer("sms")} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.lien}>Recevoir par SMS</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: ESPACEMENTS.md,
  },
  destinataire: {
    gap: ESPACEMENTS.xs,
  },
  texte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  numero: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    color: COULEURS.texte,
  },
  cases: {
    alignItems: "flex-start",
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.violetClair,
  },
  erreur: {
    color: COULEURS.erreur,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
  },
  confirmation: {
    color: COULEURS.vert,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  renvoi: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.sm,
    minHeight: 44,
  },
  decompte: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.texte,
    fontVariant: ["tabular-nums"],
  },
}));
