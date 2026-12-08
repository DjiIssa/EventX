import { Pressable, Text, View } from "react-native";

import { TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { formaterMontant } from "@eventx/shared/utils/format";
import type { CategorieBillet } from "@eventx/shared/types/billetterie";

interface Props {
  categorie: CategorieBillet;
  choisie: boolean;
  onChoisir: () => void;
}

// Sous ce seuil de places, on annonce la rareté (factuelle, jamais fabriquée)
const SEUIL_RARETE = 100;

/**
 * Une catégorie de billets, à choix unique (une catégorie par commande,
 * décision produit du 2026-12-07) : rond de sélection, nom, précision, prix.
 * La ligne choisie se reconnaît au rond plein ET au contour, jamais à la
 * seule couleur (défaut relevé sur la référence ParcourAchat.mp4). Les places
 * restantes ne s'affichent que si elles sont rares.
 */
export function LigneCategorie({ categorie, choisie, onChoisir }: Props) {
  const styles = useStyles();
  const epuisee = categorie.placesRestantes <= 0;
  const rare = !epuisee && categorie.placesRestantes < SEUIL_RARETE;
  const prix = `${formaterMontant(categorie.prix)} F`;

  return (
    <Pressable
      onPress={onChoisir}
      disabled={epuisee}
      accessibilityRole="radio"
      accessibilityState={{ checked: choisie, disabled: epuisee }}
      accessibilityLabel={`${categorie.nom}, ${epuisee ? "épuisé" : `${formaterMontant(categorie.prix)} francs CFA`}${rare ? `, plus que ${categorie.placesRestantes} places` : ""}`}
      style={({ pressed }) => [
        styles.ligne,
        choisie && styles.choisie,
        epuisee && styles.epuisee,
        pressed && !choisie && styles.presse,
      ]}
    >
      <View style={[styles.rond, choisie && styles.rondChoisi]}>
        {choisie && <View style={styles.point} />}
      </View>

      <View style={styles.textes}>
        <Text style={styles.nom} numberOfLines={1}>
          {categorie.nom}
        </Text>
        {epuisee ? (
          <Text style={styles.detail}>Épuisé</Text>
        ) : rare ? (
          <Text style={styles.rare}>Plus que {categorie.placesRestantes} places</Text>
        ) : (
          <Text style={styles.detail} numberOfLines={1}>
            {categorie.description}
          </Text>
        )}
      </View>

      {!epuisee && <Text style={styles.prix}>{prix}</Text>}
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COULEURS.separateur,
  },
  choisie: {
    borderColor: COULEURS.violetVif,
  },
  epuisee: {
    opacity: 0.45,
  },
  presse: {
    backgroundColor: COULEURS.fondChamp,
  },
  rond: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: COULEURS.bordureChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  rondChoisi: {
    borderColor: COULEURS.violetVif,
  },
  point: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COULEURS.violetVif,
  },
  textes: {
    flex: 1,
    gap: 2,
  },
  nom: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 16,
    color: COULEURS.texte,
  },
  detail: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 13,
    color: COULEURS.texteSecondaire,
  },
  rare: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 13,
    color: COULEURS.ambre,
  },
  prix: {
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: 15,
    color: COULEURS.texte,
  },
}));
