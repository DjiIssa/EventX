import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { messagePartage, partagerAilleurs, partagerSurWhatsApp } from "@/lib/partage";
import type { Evenement } from "@eventx/shared/types/evenement";

interface Props {
  visible: boolean;
  onFermer: () => void;
  evenement: Evenement;
  titre?: string; // « Partager » par défaut, « Inviter » pour son créateur
}

/**
 * Partage d'un événement, WhatsApp en premier (refonte P3, 2026-12-08) :
 * l'ordre des applications de la feuille du système ne se règle pas, d'où
 * cette étape. Le message est montré tel qu'il partira (rien de caché).
 */
export function FeuillePartage({ visible, onFermer, evenement, titre = "Partager" }: Props) {
  const styles = useStyles();
  const message = messagePartage(evenement);

  function puis(action: (texte: string) => void) {
    onFermer();
    action(message);
  }

  return (
    <FeuilleBas
      visible={visible}
      titre={titre}
      onFermer={onFermer}
      pied={
        <View style={styles.boutons}>
          <BoutonPrincipal libelle="Envoyer sur WhatsApp" onPress={() => puis(partagerSurWhatsApp)} />
          <BoutonSecondaire libelle="Autres applications" onPress={() => puis(partagerAilleurs)} />
        </View>
      }
    >
      <View style={styles.apercu} accessibilityLabel={`Message : ${message}`}>
        <Text style={styles.message}>{message}</Text>
      </View>
    </FeuilleBas>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  apercu: {
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.moyen,
    backgroundColor: COULEURS.fondChamp,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
  },
  message: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texte,
  },
  // Le pied de FeuilleBas est une ligne : la colonne de boutons la remplit
  boutons: {
    flex: 1,
    gap: ESPACEMENTS.sm,
  },
}));
