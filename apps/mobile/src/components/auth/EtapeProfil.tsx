import { useRef, useState } from "react";
import { Keyboard, Text, View, type TextInputInstance } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useOperationAuth } from "@/hooks/useOperationAuth";
import { useSession } from "@/hooks/useSession";
import { creerStyles } from "@/hooks/useTheme";
import { messageErreurAuth } from "@eventx/shared/utils/messagesErreurAuth";
import { emailEstValide, normaliserEmail } from "@eventx/shared/utils/validation";
import { completerProfil } from "@/services/auth";
import type { ProfilUtilisateur } from "@eventx/shared/types/auth";

interface Props {
  onTermine: (profil: ProfilUtilisateur) => void;
  libelleBouton?: string;
}

/**
 * Étape 3, à la création du compte : nom et email. Le compte existe déjà
 * (créé par la vérification du numéro) ; cette étape le complète.
 */
export function EtapeProfil({ onTermine, libelleBouton = "Créer mon compte" }: Props) {
  const styles = useStyles();
  const session = useSession();
  const [nom, setNom] = useState(session.profil?.nom ?? "");
  const [email, setEmail] = useState(session.profil?.email ?? "");
  const champEmail = useRef<TextInputInstance>(null);
  const operation = useOperationAuth();

  const valide = nom.trim().length >= 2 && emailEstValide(email);

  async function terminer() {
    if (!valide || operation.enCours) return;
    Keyboard.dismiss();
    const profil = await operation.executer((signal) =>
      completerProfil({ nom: nom.trim(), email: normaliserEmail(email) }, signal),
    );
    if (!profil) return;
    session.mettreAJourProfil(profil);
    onTermine(profil);
  }

  return (
    <View style={styles.bloc}>
      <ChampTexte
        etiquette="Nom complet"
        value={nom}
        onChangeText={(valeur) => {
          setNom(valeur);
          operation.effacerErreur();
        }}
        placeholder="Aya Koné"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={() => champEmail.current?.focus()}
        submitBehavior="submit"
      />
      <ChampTexte
        ref={champEmail}
        etiquette="Email"
        aide="Pour t'envoyer tes reçus et confirmations de commande."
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
        returnKeyType="done"
        onSubmitEditing={terminer}
      />

      {operation.erreur && (
        <Text style={styles.erreur} accessibilityRole="alert">
          {messageErreurAuth(operation.erreur)}
        </Text>
      )}

      <BoutonPrincipal
        libelle={operation.enCours ? "Un instant…" : libelleBouton}
        onPress={terminer}
        desactive={!valide || operation.enCours}
      />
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
}));
