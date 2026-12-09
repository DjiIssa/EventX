import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useFondAmbiance } from "@/hooks/useFondAmbiance";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { libelleStatut } from "@eventx/shared/utils/creation";
import type { Evenement } from "@eventx/shared/types/evenement";

interface Props {
  evenement: Evenement;
  onInviter: () => void;
  onModifier: () => void;
}

/**
 * Bas de la page d'un événement, pour son créateur (à la place de la barre
 * d'achat) : son statut, « Inviter » (partage du lien) et « Modifier ».
 * Les autres actions de CreaEvent.mp4 (annoncer, gérer les invités,
 * enregistrer les entrées) attendent le serveur.
 */
export function BarreOrganisateur({ evenement, onInviter, onModifier }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const fond = useFondAmbiance(evenement.couleurAmbiance);
  const statut = libelleStatut(evenement);
  const enAttente = evenement.creation?.statut === "en_attente";

  return (
    <View style={[styles.barre, { backgroundColor: fond }]}>
      <LinearGradient
        colors={[`${fond}00`, fond]}
        style={styles.fondu}
        pointerEvents="none"
      />
      {statut && (
        <View style={styles.statut}>
          <View style={[styles.point, { backgroundColor: enAttente ? COULEURS.ambre : COULEURS.vert }]} />
          <Text style={styles.texteStatut}>
            Tu organises cet événement · {statut}
          </Text>
        </View>
      )}
      <View style={styles.ligne}>
        <View style={styles.bouton}>
          <BoutonSecondaire libelle="Inviter" onPress={onInviter} />
        </View>
        <View style={styles.bouton}>
          <BoutonPrincipal libelle="Modifier" onPress={onModifier} />
        </View>
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  fondu: {
    position: "absolute",
    top: -28,
    left: 0,
    right: 0,
    height: 28,
  },
  barre: {
    gap: ESPACEMENTS.ms,
    paddingHorizontal: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.ms,
    paddingBottom: ESPACEMENTS.md,
    borderTopWidth: 1,
    borderTopColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondSombre2,
  },
  statut: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  point: {
    width: 8,
    height: 8,
    borderRadius: RAYONS.pilule,
  },
  texteStatut: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  ligne: {
    flexDirection: "row",
    gap: ESPACEMENTS.md,
  },
  bouton: {
    flex: 1,
  },
}));
