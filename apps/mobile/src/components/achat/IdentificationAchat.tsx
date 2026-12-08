import { useState } from "react";
import { Text, View } from "react-native";

import { EtapeCode } from "@/components/auth/EtapeCode";
import { EtapeNumero } from "@/components/auth/EtapeNumero";
import { EtapeProfil } from "@/components/auth/EtapeProfil";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useSession } from "@/hooks/useSession";
import { creerStyles } from "@/hooks/useTheme";
import type { EnvoiCode } from "@eventx/shared/types/auth";

interface Props {
  resume: string; // ex. « 2 × Carré Or »
  onOuvrirConditions: () => void;
  // Identité vérifiée et profil complet : l'achat peut reprendre
  onPret: () => void;
}

/**
 * Identification juste avant le paiement (écrans B2 à B5 du design), comme
 * une étape de la feuille d'achat : numéro → code WhatsApp → nom et email si
 * le compte est nouveau, puis l'achat reprend. La sélection n'est jamais
 * perdue. Reprend le parcours de l'ancienne FeuilleIdentification (archivée
 * le 2026-12-07 dans src/fonc_obsolete/achat/), sans le montant : les frais
 * ne s'affichent qu'au paiement (décision produit du 2026-12-07).
 */
export function IdentificationAchat({ resume, onOuvrirConditions, onPret }: Props) {
  const styles = useStyles();
  const session = useSession();
  // Déjà connecté mais profil incomplet (app fermée pendant la création) :
  // on reprend directement à l'étape du nom et de l'email
  const [etape, setEtape] = useState<"numero" | "code" | "profil">(
    session.statut === "connecte" ? "profil" : "numero",
  );
  const [envoi, setEnvoi] = useState<EnvoiCode | null>(null);

  const explications = {
    numero:
      "Pour payer et recevoir tes billets, identifie-toi avec ton numéro. Pas de mot de passe : un code arrive sur WhatsApp.",
    code: "Saisis le code pour continuer vers le paiement.",
    profil: "Ton numéro est vérifié. Indique ton nom et ton email pour recevoir tes reçus.",
  } as const;

  return (
    <View style={styles.bloc}>
      <Text style={styles.resume}>{resume}</Text>
      <Text style={styles.texte}>{explications[etape]}</Text>

      {etape === "numero" && (
        <EtapeNumero
          numeroInitial={envoi?.telephone}
          onCodeEnvoye={(nouvelEnvoi) => {
            setEnvoi(nouvelEnvoi);
            setEtape("code");
          }}
          onOuvrirConditions={onOuvrirConditions}
        />
      )}

      {etape === "code" && envoi && (
        <EtapeCode
          envoi={envoi}
          onModifierNumero={() => setEtape("numero")}
          onVerifie={({ profil }) => {
            session.ouvrirSession(profil);
            if (profil.profilComplet) onPret();
            else setEtape("profil");
          }}
        />
      )}

      {etape === "profil" && (
        <EtapeProfil libelleBouton="Continuer vers le paiement" onTermine={onPret} />
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: ESPACEMENTS.md,
  },
  resume: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
  texte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
}));
