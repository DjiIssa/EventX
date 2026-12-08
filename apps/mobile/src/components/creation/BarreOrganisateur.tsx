import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { ESPACEMENTS, TYPOGRAPHIE } from "@/constants/theme";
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
  const statut = libelleStatut(evenement);
  const enAttente = evenement.creation?.statut === "en_attente";

  return (
    <View style={styles.barre}>
      <LinearGradient
        colors={[`${COULEURS.fondSombre2}00`, COULEURS.fondSombre2]}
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
    gap: ESPACEMENTS.sm + 2,
    paddingHorizontal: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.sm + ESPACEMENTS.xs,
    paddingBottom: ESPACEMENTS.md,
    borderTopWidth: 1,
    borderTopColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondSombre2,
  },
  statut: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  point: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  texteStatut: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 13,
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
