import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { EtapeCode } from "@/components/auth/EtapeCode";
import { EtapeNumero } from "@/components/auth/EtapeNumero";
import { EtapeProfil } from "@/components/auth/EtapeProfil";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useSession } from "@/hooks/useSession";
import { creerStyles } from "@/hooks/useTheme";
import { formaterMontant } from "@eventx/shared/utils/format";
import type { EnvoiCode } from "@eventx/shared/types/auth";

interface Props {
  visible: boolean;
  onFermer: () => void;
  // Identité vérifiée et profil complet : l'achat peut reprendre
  onPret: () => void;
  resume?: string; // ex. « 2 billets Standard »
  total?: number; // FCFA, frais compris (vient du serveur)
}

/**
 * Identification juste avant le paiement (écrans B2 à B5 du design) : une
 * feuille par-dessus le choix des billets, qui reste affiché dessous. La
 * sélection n'est donc jamais perdue. Numéro → code WhatsApp → nom et email
 * si le compte est nouveau, puis l'achat reprend là où il en était.
 */
export function FeuilleIdentification({ visible, onFermer, onPret, resume, total }: Props) {
  return (
    <FeuilleBas visible={visible} titre="Plus qu'une étape" onFermer={onFermer}>
      {/* Monté à chaque ouverture : on repart toujours d'un état propre */}
      {visible && (
        <Parcours onFermer={onFermer} onPret={onPret} resume={resume} total={total} />
      )}
    </FeuilleBas>
  );
}

function Parcours({ onFermer, onPret, resume, total }: Omit<Props, "visible">) {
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
      "Pour payer et recevoir tes billets, identifie-toi avec ton numéro. Pas de mot de passe : un code arrive sur WhatsApp. Ta sélection est gardée.",
    code: "Saisis le code pour continuer vers le paiement.",
    profil: "Ton numéro est vérifié. Indique ton nom et ton email pour recevoir tes reçus.",
  } as const;

  return (
    <View style={styles.bloc}>
      <Text style={styles.texte}>{explications[etape]}</Text>

      {resume && total !== undefined && total > 0 && (
        <View style={styles.recap} accessible accessibilityLabel={`${resume}, ${formaterMontant(total)} francs CFA`}>
          <Text style={styles.resume} numberOfLines={2}>
            {resume}
          </Text>
          <Text style={styles.montant}>{formaterMontant(total)} FCFA</Text>
        </View>
      )}

      {etape === "numero" && (
        <EtapeNumero
          numeroInitial={envoi?.telephone}
          onCodeEnvoye={(nouvelEnvoi) => {
            setEnvoi(nouvelEnvoi);
            setEtape("code");
          }}
          onOuvrirConditions={() => {
            onFermer();
            router.push("/conditions");
          }}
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
  texte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  recap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondChamp,
  },
  resume: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
  montant: {
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.bouton,
    color: COULEURS.texte,
  },
}));
