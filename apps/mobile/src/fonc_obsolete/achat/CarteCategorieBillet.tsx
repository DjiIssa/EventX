import { Text, View } from "react-native";

import { CompteurBillets } from "./CompteurBillets";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { formaterMontant } from "@eventx/shared/utils/format";
import type { CategorieBillet } from "@eventx/shared/types/billetterie";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  categorie: CategorieBillet;
  quantite: number;
  limiteAtteinte: boolean;
  onAjuster: (variation: 1 | -1) => void;
}

// Sous ce seuil de places, on annonce la rareté (factuelle, jamais fabriquée)
const SEUIL_RARETE = 100;

/** Une catégorie de billets : nom, prix, places restantes et compteur. */
export function CarteCategorieBillet({
  categorie,
  quantite,
  limiteAtteinte,
  onAjuster,
}: Props) {
  const styles = useStyles();
  const epuisee = categorie.placesRestantes <= 0;
  const peutAugmenter =
    !epuisee &&
    !limiteAtteinte &&
    quantite < categorie.placesRestantes;

  if (epuisee) {
    return (
      <View style={[styles.carte, styles.epuisee]}>
        <View style={styles.identite}>
          <Text style={styles.nomEpuise}>{categorie.nom}</Text>
          <Text style={styles.detail}>
            Épuisé{categorie.alerteDisponible ? " · alerte disponible" : ""}
          </Text>
        </View>
        {/* « M'alerter » demande un compte et des notifications : pas encore
            branché, donc non affiché (pas de fausse affordance). */}
      </View>
    );
  }

  return (
    <View style={[styles.carte, quantite > 0 && styles.choisie]}>
      <View style={styles.ligne}>
        <View style={styles.identite}>
          <Text style={styles.nom}>{categorie.nom}</Text>
          <Text style={styles.detail}>{categorie.description}</Text>
        </View>
        <Text style={styles.prix}>{formaterMontant(categorie.prix)} F</Text>
      </View>

      <View style={styles.ligne}>
        <Text
          style={[
            styles.restantes,
            categorie.placesRestantes < SEUIL_RARETE && styles.rare,
          ]}
        >
          {formaterMontant(categorie.placesRestantes)} restantes
        </Text>
        <CompteurBillets
          nom={categorie.nom}
          valeur={quantite}
          peutAugmenter={peutAugmenter}
          onAjuster={onAjuster}
        />
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
  },
  choisie: {
    borderColor: COULEURS.violetVif,
    boxShadow: `0px 0px 18px ${COULEURS.lueurViolette}`,
  },
  epuisee: {
    borderStyle: "dashed",
    opacity: 0.7,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.md,
  },
  identite: {
    flex: 1,
  },
  nom: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  nomEpuise: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  detail: {
    marginTop: 2,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  prix: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  restantes: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
  },
  rare: {
    color: COULEURS.ambre,
  },
}));

