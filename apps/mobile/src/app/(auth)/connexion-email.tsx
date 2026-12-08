import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard, Text } from "react-native";

import { GabaritAuth } from "@/components/auth/GabaritAuth";
import { SaisieCode } from "@/components/auth/SaisieCode";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useDecompte } from "@eventx/shared/hooks/useDecompte";
import { useOperationAuth } from "@/hooks/useOperationAuth";
import { useSession } from "@/hooks/useSession";
import { creerStyles } from "@/hooks/useTheme";
import { messageErreurAuth } from "@eventx/shared/utils/messagesErreurAuth";
import { terminerAuthentification } from "@/lib/retour";
import { emailEstValide, normaliserEmail } from "@eventx/shared/utils/validation";
import { connecter, verifierCodeConnexion } from "@/services/auth";
import { DUREE_RENVOI_SECONDES, LONGUEUR_CODE_OTP } from "@eventx/shared/types/auth";

/**
 * Connexion email + mot de passe, pour les comptes créés avant la connexion
 * par numéro. Si le backend répond 202, il a envoyé un code par email :
 * l'utilisateur n'est PAS connecté tant qu'il ne l'a pas saisi.
 */
export default function EcranConnexionEmail() {
  const styles = useStyles();
  const session = useSession();
  const { retour } = useLocalSearchParams<{ retour?: string }>();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [etape, setEtape] = useState<"identifiants" | "codeEmail">("identifiants");
  const [code, setCode] = useState("");
  const { secondesRestantes, demarrer } = useDecompte();

  const operation = useOperationAuth((erreur) => {
    // Un code refusé ne sert plus : on repart sur des cases vides
    if (erreur.code === "codeIncorrect") setCode("");
  });

  const identifiantsValides = emailEstValide(email) && motDePasse.length > 0;
  const emailNormalise = normaliserEmail(email);

  async function terminer() {
    await session.actualiser();
    terminerAuthentification(retour);
  }

  async function seConnecter() {
    if (!identifiantsValides || operation.enCours) return;

    Keyboard.dismiss();
    // `executer` ne renvoie rien en cas d'erreur (affichée) ou si l'écran a
    // été quitté : la navigation ci-dessous ne se déclenche alors pas.
    const resultat = await operation.executer((signal) =>
      connecter(emailNormalise, motDePasse, signal),
    );
    if (!resultat) return;

    if (resultat.statut === "connecte") {
      await terminer();
    } else {
      setCode("");
      setEtape("codeEmail");
      demarrer(DUREE_RENVOI_SECONDES);
    }
  }

  async function verifierCode(codeASoumettre: string) {
    if (operation.enCours) return;

    Keyboard.dismiss();
    const reussi = await operation.executer((signal) =>
      verifierCodeConnexion(emailNormalise, codeASoumettre, signal).then(() => true),
    );
    if (reussi) await terminer();
  }

  function changerCode(valeur: string) {
    const chiffres = valeur.replace(/\D/g, "").slice(0, LONGUEUR_CODE_OTP);
    setCode(chiffres);
    operation.effacerErreur();
    // Dernier chiffre saisi : on vérifie tout de suite
    if (chiffres.length === LONGUEUR_CODE_OTP) verifierCode(chiffres);
  }

  // Renvoyer le code = se reconnecter : le backend génère alors un nouveau code
  async function renvoyerCode() {
    const resultat = await operation.executer((signal) =>
      connecter(emailNormalise, motDePasse, signal),
    );
    if (resultat?.statut === "verificationEmailRequise") {
      setCode("");
      demarrer(DUREE_RENVOI_SECONDES);
    } else if (resultat?.statut === "connecte") {
      await terminer();
    }
  }

  function modifierIdentifiants() {
    setEtape("identifiants");
    setCode("");
    operation.effacerErreur();
  }

  const erreur = operation.erreur && (
    <Text style={styles.texteErreur} accessibilityRole="alert">
      {messageErreurAuth(operation.erreur)}
    </Text>
  );

  if (etape === "codeEmail") {
    return (
      <GabaritAuth
        titre="Vérifie ton email"
        sousTitre={`Pour ta sécurité, nous avons envoyé un code à ${emailNormalise}.`}
        onRetour={modifierIdentifiants}
      >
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

        {erreur}

        <BoutonPrincipal
          libelle={operation.enCours ? "Vérification…" : "Valider le code"}
          onPress={() => verifierCode(code)}
          desactive={code.length !== LONGUEUR_CODE_OTP || operation.enCours}
        />
      </GabaritAuth>
    );
  }

  return (
    <GabaritAuth
      titre="Connexion par email"
      sousTitre="Pour les comptes créés avec un mot de passe."
    >
      <ChampTexte
        etiquette="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="aya@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
      />

      <ChampTexte
        etiquette="Mot de passe"
        value={motDePasse}
        onChangeText={setMotDePasse}
        placeholder="Ton mot de passe"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={seConnecter}
      />

      {erreur}

      <BoutonPrincipal
        libelle={operation.enCours ? "Connexion…" : "Se connecter"}
        onPress={seConnecter}
        desactive={!identifiantsValides || operation.enCours}
      />
    </GabaritAuth>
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
