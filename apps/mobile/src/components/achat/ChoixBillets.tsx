import { Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { CompteurRoulant } from "@/components/achat/CompteurRoulant";
import { LigneCategorie } from "@/components/achat/LigneCategorie";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import type { CategorieBillet, OffreBilletterie } from "@eventx/shared/types/billetterie";

interface Props {
  offre: OffreBilletterie;
  categorie: CategorieBillet | null; // choisie (null : aucune encore)
  quantite: number;
  maximum: number;
  onChoisirCategorie: (id: string) => void;
  onChangerQuantite: (quantite: number) => void;
}

/**
 * Étape « Billets » de la feuille d'achat : les catégories en lignes à choix
 * unique, puis un seul grand compteur pour la catégorie choisie. Le compteur
 * n'apparaît qu'après le choix : rien n'est choisi à la place de l'acheteur
 * quand il y a plusieurs catégories. La limite n'est dite qu'une fois
 * atteinte (plus de « 6 billets maximum » affiché en permanence).
 */
export function ChoixBillets({
  offre,
  categorie,
  quantite,
  maximum,
  onChoisirCategorie,
  onChangerQuantite,
}: Props) {
  const styles = useStyles();
  const limiteCommande = maximum === offre.limiteParCommande;

  return (
    <View style={styles.conteneur}>
      <View style={styles.lignes} accessibilityRole="radiogroup">
        {offre.categories.map((c) => (
          <LigneCategorie
            key={c.id}
            categorie={c}
            choisie={c.id === categorie?.id}
            onChoisir={() => onChoisirCategorie(c.id)}
          />
        ))}
      </View>

      {categorie && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.zoneCompteur}>
          <CompteurRoulant
            valeur={quantite}
            minimum={1}
            maximum={maximum}
            onChange={onChangerQuantite}
            nom={categorie.nom}
          />
          {/* Hauteur réservée : la feuille ne saute pas quand la phrase apparaît */}
          <Text style={styles.limite} accessibilityLiveRegion="polite">
            {quantite >= maximum
              ? limiteCommande
                ? `${maximum} billets maximum par commande`
                : `Plus que ${maximum} places dans cette catégorie`
              : " "}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    gap: ESPACEMENTS.ml,
  },
  lignes: {
    gap: ESPACEMENTS.ms,
  },
  zoneCompteur: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingTop: ESPACEMENTS.xs,
  },
  limite: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    color: COULEURS.texteSecondaire,
  },
}));
