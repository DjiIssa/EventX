import { useState } from "react";
import { Keyboard, Text } from "react-native";

import { SaisieCode } from "@/components/auth/SaisieCode";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useDecompte } from "@eventx/shared/hooks/useDecompte";
import { useOperationAuth } from "@/hooks/useOperationAuth";
import { creerStyles } from "@/hooks/useTheme";
import { messageErreurAuth } from "@eventx/shared/utils/messagesErreurAuth";
import { connecter, verifierCodeConnexion } from "@/services/auth";
import { DUREE_RENVOI_SECONDES, LONGUEUR_CODE_OTP } from "@eventx/shared/types/auth";

interface Props {
  email: string; // déjà normalisé
  motDePasse: string; // sert seulement à redemander un code
  onConnecte: () => Promise<void>;
}

/**
 * Saisie du code envoyé par email après un 202 de `auth/connexion/`
 * (connexion d'un compte non vérifié, ou juste après l'inscription).
 * Le code vient d'être envoyé au montage : le délai avant renvoi court déjà.
 * Renvoyer le code = se reconnecter : le serveur génère alors un nouveau code.
 * Le code n'est jamais vérifié ici : seul le serveur le compare.
 */
export function EtapeCodeEmail({ email, motDePasse, onConnecte }: Props) {
  const styles = useStyles();
  const [code, setCode] = useState("");
  const { secondesRestantes, demarrer } = useDecompte(DUREE_RENVOI_SECONDES);

  const operation = useOperationAuth((erreur) => {
    // Un code refusé ne sert plus : on repart sur des cases vides
    if (erreur.code === "codeIncorrect") setCode("");
  });

  async function verifierCode(codeASoumettre: string) {
    if (operation.enCours) return;

    Keyboard.dismiss();
    const reussi = await operation.executer((signal) =>
      verifierCodeConnexion(email, codeASoumettre, signal).then(() => true),
    );
    if (reussi) await onConnecte();
  }

  function changerCode(valeur: string) {
    const chiffres = valeur.replace(/\D/g, "").slice(0, LONGUEUR_CODE_OTP);
    setCode(chiffres);
    operation.effacerErreur();
    // Dernier chiffre saisi : on vérifie tout de suite
    if (chiffres.length === LONGUEUR_CODE_OTP) verifierCode(chiffres);
  }

  async function renvoyerCode() {
    const resultat = await operation.executer((signal) =>
      connecter(email, motDePasse, signal),
    );
    if (resultat?.statut === "verificationEmailRequise") {
      setCode("");
      demarrer(DUREE_RENVOI_SECONDES);
    } else if (resultat?.statut === "connecte") {
      // Email vérifié entre-temps (autre appareil) : connexion directe
      await onConnecte();
    }
  }

  return (
    <>
      <SaisieCode
        etiquette="Code reçu par email"
        code={code}
        codeEnvoye
        envoiEnCours={operation.enCours && code.length === 0}
        secondesRestantes={secondesRestantes}
        numeroValide
        jetonFocus={operation.jetonFocus}
        onChangerCode={changerCode}
        onEnvoyer={renvoyerCode}
      />

      {operation.erreur && (
        <Text style={styles.texteErreur} accessibilityRole="alert">
          {messageErreurAuth(operation.erreur)}
        </Text>
      )}

      <BoutonPrincipal
        libelle={operation.enCours ? "Vérification…" : "Valider le code"}
        onPress={() => verifierCode(code)}
        desactive={code.length !== LONGUEUR_CODE_OTP || operation.enCours}
      />
    </>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  texteErreur: {
    color: COULEURS.erreur,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
  },
}));
