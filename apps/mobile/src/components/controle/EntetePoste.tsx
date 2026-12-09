import { StyleSheet, Text, View } from "react-native";

import {
  COULEURS,
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { COULEURS_VERDICT } from "@/constants/verdicts";

interface Props {
  porte: string;
  titre: string;
  sousTitre: string; // ex. "Porte B · Carré Or, VIP"
  enLigne: boolean;
}

/**
 * En-tête du scanner : la lettre de la porte est l'élément le plus gros, c'est
 * elle qu'on vérifie quand on change de poste. Le badge dit la limite réelle.
 */
export function EntetePoste({ porte, titre, sousTitre, enLigne }: Props) {
  return (
    <View style={styles.entete}>
      <View style={styles.porte} accessibilityLabel={`Porte ${porte}`}>
        <Text style={styles.lettre}>{porte}</Text>
      </View>
      <View style={styles.textes}>
        <Text style={styles.titre} numberOfLines={1}>
          {titre}
        </Text>
        <Text style={styles.sousTitre} numberOfLines={1}>
          {sousTitre}
        </Text>
      </View>
      <View
        style={[styles.badge, enLigne ? styles.badgeEnLigne : styles.badgeHorsLigne]}
        accessibilityLabel={enLigne ? "En ligne" : "Hors ligne"}
      >
        <Text style={[styles.texteBadge, !enLigne && styles.texteBadgeHorsLigne]}>{enLigne ? "● En ligne" : "Hors ligne"}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  entete: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
  },
  porte: {
    width: 52,
    height: 52,
    borderRadius: RAYONS.moyen,
    backgroundColor: COULEURS.blanc,
    alignItems: "center",
    justifyContent: "center",
  },
  lettre: {
    color: COULEURS_VERDICT.encre,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titre,
  },
  textes: {
    flex: 1,
  },
  titre: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  sousTitre: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  badge: {
    paddingHorizontal: ESPACEMENTS.ms,
    paddingVertical: ESPACEMENTS.xs,
    borderRadius: RAYONS.pilule,
  },
  badgeEnLigne: {
    backgroundColor: "rgba(74, 222, 128, 0.22)",
  },
  badgeHorsLigne: {
    backgroundColor: COULEURS.ambre,
  },
  texteBadgeHorsLigne: {
    color: COULEURS_VERDICT.encre,
  },
  texteBadge: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.label,
  },
});
