import { Text, View } from "react-native";

import {
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
  type Couleurs,
} from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterDateCourte } from "@eventx/shared/utils/format";
import type { GroupeBillets, StatutGroupeBillets } from "@eventx/shared/types/billets";

// Le tampon porte l'état par la FORME (plein, rouge, pointillé) ET par un mot :
// jamais par la couleur seule (le design l'exige, point P8). La couleur est un
// jeton du thème, résolu dans le composant.
const TAMPONS: Record<
  Exclude<StatutGroupeBillets, "valide">,
  { libelle: string; couleur: keyof Couleurs; pointille: boolean; symbole: string }
> = {
  utilise: { libelle: "Utilisés", couleur: "texte", pointille: false, symbole: "✓" },
  annule: { libelle: "Annulé", couleur: "erreur", pointille: false, symbole: "⊘" },
  "non-utilise": {
    libelle: "Non utilisé",
    couleur: "texteSecondaire",
    pointille: true,
    symbole: "○",
  },
};

/** Billet d'un événement passé : date, titre, résumé et tampon d'état. */
export function CarteBilletPasse({ groupe }: { groupe: GroupeBillets }) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const statut = groupe.statut === "valide" ? "non-utilise" : groupe.statut;
  const tampon = TAMPONS[statut];
  const couleurTampon = COULEURS[tampon.couleur];

  return (
    <View
      style={styles.carte}
      accessible
      accessibilityLabel={`${groupe.evenement.titre}, ${tampon.libelle}`}
    >
      <View style={styles.ligne}>
        <Text style={styles.date}>{formaterDateCourte(groupe.evenement.dateDebut)}</Text>
        <View
          style={[
            styles.tampon,
            { borderColor: couleurTampon },
            tampon.pointille && styles.tamponPointille,
          ]}
        >
          <Text style={[styles.texteTampon, { color: couleurTampon }]}>
            {tampon.symbole} {tampon.libelle}
          </Text>
        </View>
      </View>

      <Text style={styles.titre}>{groupe.evenement.titre}</Text>
      <Text style={styles.resume}>{groupe.resume}</Text>
      {groupe.detailScan && <Text style={styles.detail}>{groupe.detailScan}</Text>}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    gap: ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  date: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
  },
  tampon: {
    paddingHorizontal: ESPACEMENTS.ms,
    paddingVertical: ESPACEMENTS.xs,
    borderRadius: RAYONS.petit,
    borderWidth: 1.5,
  },
  tamponPointille: {
    borderStyle: "dashed",
  },
  texteTampon: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.label,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  resume: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  detail: {
    marginTop: ESPACEMENTS.xs,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
}));
