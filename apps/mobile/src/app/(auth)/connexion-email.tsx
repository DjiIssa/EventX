import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard, Pressable, Text } from "react-native";

import { EtapeCodeEmail } from "@/components/auth/EtapeCodeEmail";
import { GabaritAuth } from "@/components/auth/GabaritAuth";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useOperationAuth } from "@/hooks/useOperationAuth";
import { useSession } from "@/hooks/useSession";
import { creerStyles } from "@/hooks/useTheme";
import { messageErreurAuth } from "@eventx/shared/utils/messagesErreurAuth";
import { terminerAuthentification } from "@/lib/retour";
import { emailEstValide, normaliserEmail } from "@eventx/shared/utils/validation";
import { connecter } from "@/services/auth";

/**
 * Connexion email + mot de passe. Si le backend répond 202, il a envoyé un
 * code par email : l'utilisateur n'est PAS connecté tant qu'il ne l'a pas
 * saisi (`EtapeCodeEmail`). Lien vers la création d'un compte par email.
 */
export default function EcranConnexionEmail() {
  const styles = useStyles();
  const session = useSession();
  const { retour } = useLocalSearchParams<{ retour?: string }>();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [etape, setEtape] = useState<"identifiants" | "codeEmail">("identifiants");

  const operation = useOperationAuth();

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

    if (resultat.statut === "connecte") await terminer();
    else setEtape("codeEmail");
  }

  if (etape === "codeEmail") {
    return (
      <GabaritAuth
        titre="Vérifie ton email"
        sousTitre={`Pour ta sécurité, nous avons envoyé un code à ${emailNormalise}.`}
        onRetour={() => setEtape("identifiants")}
      >
        <EtapeCodeEmail
          email={emailNormalise}
          motDePasse={motDePasse}
          onConnecte={terminer}
        />
      </GabaritAuth>
    );
  }

  return (
    <GabaritAuth
      titre="Connexion par email"
      sousTitre="Avec l'email et le mot de passe de ton compte EventX."
    >
      <ChampTexte
        etiquette="Email"
        value={email}
        onChangeText={(valeur) => {
          setEmail(valeur);
          operation.effacerErreur();
        }}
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
        onChangeText={(valeur) => {
          setMotDePasse(valeur);
          operation.effacerErreur();
        }}
        placeholder="Ton mot de passe"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={seConnecter}
      />

      {operation.erreur && (
        <Text style={styles.texteErreur} accessibilityRole="alert">
          {messageErreurAuth(operation.erreur)}
        </Text>
      )}

      <BoutonPrincipal
        libelle={operation.enCours ? "Connexion…" : "Se connecter"}
        onPress={seConnecter}
        desactive={!identifiantsValides || operation.enCours}
      />

      <Pressable
        onPress={() => router.push({ pathname: "/inscription-email", params: { retour } })}
        accessibilityRole="link"
        hitSlop={8}
        style={styles.lien}
      >
        <Text style={styles.texteLien}>
          Pas encore de compte ? <Text style={styles.texteLienFort}>Crée-le</Text>
        </Text>
      </Pressable>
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
  lien: {
    minHeight: 44,
    justifyContent: "center",
    marginTop: ESPACEMENTS.xs,
  },
  texteLien: {
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  texteLienFort: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.violetClair,
  },
}));
