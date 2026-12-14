import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Keyboard, Text, type TextInputInstance } from "react-native";

import { ChampTelephone } from "@/components/auth/ChampTelephone";
import { EtapeCodeEmail } from "@/components/auth/EtapeCodeEmail";
import { GabaritAuth } from "@/components/auth/GabaritAuth";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useOperationAuth } from "@/hooks/useOperationAuth";
import { useSession } from "@/hooks/useSession";
import { creerStyles } from "@/hooks/useTheme";
import { terminerAuthentification } from "@/lib/retour";
import { connecter, inscrireParEmail } from "@/services/auth";
import { INDICATIF_PAYS_DEFAUT, type ErreurAffichee } from "@eventx/shared/types/auth";
import { messageErreurAuth } from "@eventx/shared/utils/messagesErreurAuth";
import { numeroMobileValide, versE164 } from "@eventx/shared/utils/telephone";
import { emailEstValide, normaliserEmail } from "@eventx/shared/utils/validation";

// Règle du serveur (MinimumLengthValidator, config/settings.py). Le mobile ne
// fait que guider : le serveur refuse aussi les mots de passe courants ou
// trop proches du nom ou de l'email.
const LONGUEUR_MIN_MOT_DE_PASSE = 12;

/**
 * Création d'un compte par email (étape 3 de l'écran d'entrée, 2026-12-14).
 * 1. `auth/inscription/` crée le compte (CLIENT, aucun rôle envoyé) ;
 * 2. `auth/connexion/` répond 202 et envoie un code à l'email ;
 * 3. `EtapeCodeEmail` : le code vérifie l'email et connecte.
 * Le serveur exige un numéro (unique) : mobile ivoirien, en E.164.
 */
export default function EcranInscriptionEmail() {
  const styles = useStyles();
  const session = useSession();
  const { retour } = useLocalSearchParams<{ retour?: string }>();
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [numero, setNumero] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  // Compte créé mais pas encore connecté (ex. réseau coupé juste après) :
  // un nouvel envoi ne recrée pas le compte, il se connecte seulement.
  const [compteCree, setCompteCree] = useState(false);
  const [etape, setEtape] = useState<"formulaire" | "codeEmail">("formulaire");

  const refEmail = useRef<TextInputInstance>(null);
  const refMotDePasse = useRef<TextInputInstance>(null);
  const refConfirmation = useRef<TextInputInstance>(null);

  const operation = useOperationAuth();
  const emailNormalise = normaliserEmail(email);

  const motDePasseValide =
    motDePasse.length >= LONGUEUR_MIN_MOT_DE_PASSE && !/^\d+$/.test(motDePasse);
  const confirmationFausse = confirmation.length > 0 && confirmation !== motDePasse;
  const formulaireValide =
    nom.trim().length >= 2 &&
    emailEstValide(email) &&
    numeroMobileValide(numero) &&
    motDePasseValide &&
    confirmation === motDePasse;

  function modifier(setter: (valeur: string) => void) {
    return (valeur: string) => {
      setter(valeur);
      operation.effacerErreur();
    };
  }

  async function terminer() {
    await session.actualiser();
    terminerAuthentification(retour);
  }

  async function creerCompte() {
    if (!formulaireValide || operation.enCours) return;

    Keyboard.dismiss();
    const resultat = await operation.executer(async (signal) => {
      if (!compteCree) {
        await inscrireParEmail(
          { nom: nom.trim(), email: emailNormalise, telephone: versE164(numero), motDePasse },
          signal,
        );
        setCompteCree(true);
      }
      return connecter(emailNormalise, motDePasse, signal);
    });
    if (!resultat) return;

    if (resultat.statut === "connecte") await terminer();
    else setEtape("codeEmail");
  }

  if (etape === "codeEmail") {
    return (
      <GabaritAuth
        titre="Vérifie ton email"
        sousTitre={`Dernière étape : saisis le code envoyé à ${emailNormalise}.`}
        onRetour={() => setEtape("formulaire")}
      >
        <EtapeCodeEmail email={emailNormalise} motDePasse={motDePasse} onConnecte={terminer} />
      </GabaritAuth>
    );
  }

  return (
    <GabaritAuth
      titre={compteCree ? "Ton compte est créé" : "Crée ton compte"}
      sousTitre={
        compteCree
          ? "Il reste à vérifier ton email pour l'utiliser."
          : "Avec ton email et un mot de passe. On te demande aussi ton numéro de mobile."
      }
    >
      <ChampTexte
        etiquette="Nom"
        value={nom}
        onChangeText={modifier(setNom)}
        editable={!compteCree}
        placeholder="Aya Koné"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => refEmail.current?.focus()}
      />

      <ChampTexte
        ref={refEmail}
        etiquette="Email"
        value={email}
        onChangeText={modifier(setEmail)}
        editable={!compteCree}
        placeholder="aya@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        // Pas de « suivant » : le champ du numéro n'expose pas de ref
        returnKeyType="done"
      />

      <ChampTelephone
        telephone={{ indicatif: INDICATIF_PAYS_DEFAUT, numero }}
        onChangeNumero={modifier(setNumero)}
        verrouille={compteCree}
        aide={
          numero.length > 0 && !numeroMobileValide(numero)
            ? "Saisis un numéro de mobile complet (01, 05 ou 07 suivi de 8 chiffres)."
            : "Tu pourras aussi te connecter avec ce numéro."
        }
        onSubmitEditing={() => refMotDePasse.current?.focus()}
      />

      <ChampTexte
        ref={refMotDePasse}
        etiquette="Mot de passe"
        value={motDePasse}
        onChangeText={modifier(setMotDePasse)}
        editable={!compteCree}
        aide={`${LONGUEUR_MIN_MOT_DE_PASSE} caractères au moins, pas seulement des chiffres.`}
        placeholder="Ton mot de passe"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => refConfirmation.current?.focus()}
      />

      <ChampTexte
        ref={refConfirmation}
        etiquette="Confirmation du mot de passe"
        value={confirmation}
        onChangeText={modifier(setConfirmation)}
        editable={!compteCree}
        aide={confirmationFausse ? "Les deux mots de passe ne correspondent pas." : undefined}
        placeholder="Le même mot de passe"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={creerCompte}
      />

      {operation.erreur && (
        <Text style={styles.texteErreur} accessibilityRole="alert">
          {messageInscription(operation.erreur)}
        </Text>
      )}

      <BoutonPrincipal
        libelle={
          operation.enCours
            ? compteCree
              ? "Envoi du code…"
              : "Création…"
            : compteCree
              ? "Recevoir le code"
              : "Créer mon compte"
        }
        onPress={creerCompte}
        desactive={!formulaireValide || operation.enCours}
      />

      <Text style={styles.conditions}>
        En créant ton compte, tu acceptes les{" "}
        <Text
          style={styles.lien}
          accessibilityRole="link"
          onPress={() => router.push("/conditions")}
        >
          conditions d&apos;utilisation
        </Text>{" "}
        d&apos;EventX.
      </Text>
    </GabaritAuth>
  );
}

/**
 * Messages propres à l'inscription : le serveur nomme les champs refusés
 * (jamais ses phrases). Un mot de passe trop faible arrive dans
 * `non_field_errors` (validate_password appelé dans `validate`).
 */
function messageInscription(erreur: ErreurAffichee): string {
  if (erreur.code !== "donneesInvalides" || !erreur.champs?.length) {
    return messageErreurAuth(erreur);
  }
  const messages: string[] = [];
  if (erreur.champs.includes("email")) {
    messages.push("Cet email a déjà un compte : connecte-toi, ou utilise un autre email.");
  }
  if (erreur.champs.includes("telephone")) {
    messages.push("Ce numéro a déjà un compte : connecte-toi avec ton numéro.");
  }
  if (erreur.champs.includes("password") || erreur.champs.includes("non_field_errors")) {
    messages.push(
      "Ce mot de passe est trop courant ou trop proche de ton nom ou de ton email. Choisis-en un autre.",
    );
  }
  if (erreur.champs.includes("nom")) messages.push("Vérifie ton nom.");
  return messages.length > 0 ? messages.join("\n") : messageErreurAuth(erreur);
}

const useStyles = creerStyles((COULEURS) => ({
  texteErreur: {
    color: COULEURS.erreur,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
  },
  conditions: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    lineHeight: 17,
    textAlign: "center",
    color: COULEURS.texteSecondaire,
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.violetClair,
  },
}));
