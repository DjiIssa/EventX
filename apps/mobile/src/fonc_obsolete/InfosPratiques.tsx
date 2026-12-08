// ARCHIVÉ le 2026-12-07 : section « Infos pratiques » extraite de
// components/evenements/BlocsInfosEvenement.tsx. Trois cases sur quatre
// affichaient « Selon organisateur » (aucune donnée) et la quatrième
// (Ouverture) répétait la ligne « Portes … · Début … ». Voir le README du
// dossier pour la réactiver quand l'API fournira ces champs.
import { Text, View } from "react-native";

import { Icone, type NomIcone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

// Champs pratiques que l'organisateur devra renseigner à la création de
// l'événement (voir le bilan du design). Tant que l'API ne les fournit pas :
const SELON_ORGANISATEUR = "Selon organisateur";

export function InfosPratiques({ evenement }: { evenement: Evenement }) {
  const styles = useStyles();
  return (
    <View>
      <Text style={styles.titreSection} accessibilityRole="header">
        Infos pratiques
      </Text>
      <View style={styles.grille}>
        <Info
          icone="horloge"
          etiquette="Ouverture"
          valeur={formaterHeure(evenement.ouverturePortes)}
        />
        <Info icone="identite" etiquette="Âge minimum" valeur={SELON_ORGANISATEUR} />
        <Info icone="accessibilite" etiquette="Accès PMR" valeur={SELON_ORGANISATEUR} />
        <Info icone="interdit" etiquette="Objets interdits" valeur={SELON_ORGANISATEUR} />
      </View>
    </View>
  );
}

function Info({
  icone,
  etiquette,
  valeur,
}: {
  icone: NomIcone;
  etiquette: string;
  valeur: string;
}) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={styles.info} accessible accessibilityLabel={`${etiquette} : ${valeur}`}>
      <Icone nom={icone} couleur={COULEURS.violetClair} taille={18} />
      <Text style={styles.etiquetteInfo}>{etiquette}</Text>
      <Text style={styles.valeurInfo}>{valeur}</Text>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  titreSection: {
    marginBottom: ESPACEMENTS.sm + ESPACEMENTS.xs,
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton + 2,
  },
  grille: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: ESPACEMENTS.sm,
  },
  info: {
    flexGrow: 1,
    flexBasis: "47%",
    gap: ESPACEMENTS.xs,
    padding: ESPACEMENTS.sm + ESPACEMENTS.xs,
    borderRadius: RAYONS.champ - 4,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  etiquetteInfo: {
    marginTop: ESPACEMENTS.xs,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  valeurInfo: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
  },
}));
