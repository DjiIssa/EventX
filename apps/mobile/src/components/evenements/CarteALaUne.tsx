import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import { BoutonFavori } from "@/components/evenements/BoutonFavori";
import { TYPOGRAPHIE } from "@/constants/theme";
import { useEffetPression } from "@/hooks/useEffetPression";
import { creerStyles } from "@/hooks/useTheme";
import { formaterDateCarte } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

// Hauteur totale de la carte, partagée avec PileALaUne et le squelette de l'Accueil
export const HAUTEUR_CARTE_A_LA_UNE = 330;
export const RAYON_CARTE_A_LA_UNE = 26;

interface Props {
  evenement: Evenement;
  // Parallaxe : décalage de la carte pendant un balayage (-1 à 1). L'affiche
  // glisse alors un peu moins vite que la carte, comme une vitre devant elle.
  parallaxe?: SharedValue<number>;
}

const AMPLITUDE_PARALLAXE = 28;

/**
 * Carte « À la une » (accueil allégé du 2026-12-07, principes de
 * context/design/minimalisme.mp4) : l'affiche seule en haut, sans rien posé
 * dessus (les affiches portent déjà beaucoup de texte), puis trois lignes :
 * date, titre, lieu. Prix, places restantes et billets se lisent sur la page
 * de l'événement. Le favori reste en coin. L'ancienne carte (infos sur
 * l'affiche, prix, flèche) est archivée : src/fonc_obsolete/CarteALaUneSurAffiche.tsx.
 */
export function CarteALaUne({ evenement, parallaxe }: Props) {
  const styles = useStyles();
  const { styleAnime, surPressionDebut, surPressionFin } = useEffetPression();
  // Affiche un peu agrandie pour que ses bords ne se voient pas en glissant
  const styleAffiche = useAnimatedStyle(() => ({
    transform: parallaxe
      ? [{ translateX: -parallaxe.get() * AMPLITUDE_PARALLAXE }, { scale: 1.12 }]
      : [],
  }));

  const date = formaterDateCarte(evenement.dateDebut);
  const ouvrir = () =>
    router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } });

  // Le favori est posé par-dessus, en frère du Pressable : pas de bouton dans
  // un bouton (invalide sur le web, confus pour les lecteurs d'écran)
  return (
    <Animated.View style={styleAnime}>
      <Pressable
        onPress={ouvrir}
        onPressIn={surPressionDebut}
        onPressOut={surPressionFin}
        accessibilityRole="button"
        accessibilityLabel={`${evenement.titre}, ${date}, ${evenement.lieu.nom}`}
        style={styles.carte}
      >
        <View style={styles.cadreAffiche}>
          <Animated.View style={[StyleSheet.absoluteFill, styleAffiche]}>
            <AfficheEvenement evenement={evenement} sansTexte style={StyleSheet.absoluteFill} />
          </Animated.View>
        </View>

        <View style={styles.infos}>
          <Text style={styles.date} numberOfLines={1}>
            {date}
          </Text>
          <Text style={styles.titre} numberOfLines={1}>
            {evenement.titre}
          </Text>
          <Text style={styles.lieu} numberOfLines={1}>
            {evenement.lieu.nom}
          </Text>
        </View>
      </Pressable>

      <View style={styles.favori}>
        <BoutonFavori evenementId={evenement.id} titreEvenement={evenement.titre} />
      </View>
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    height: HAUTEUR_CARTE_A_LA_UNE,
    borderRadius: RAYON_CARTE_A_LA_UNE,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    overflow: "hidden",
  },
  // L'affiche prend toute la place que les trois lignes laissent
  cadreAffiche: {
    flex: 1,
    overflow: "hidden",
  },
  infos: {
    gap: 3,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 16,
  },
  date: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 13,
    lineHeight: 18,
    color: COULEURS.texteSecondaire,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: COULEURS.texte,
  },
  lieu: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 14,
    lineHeight: 19,
    color: COULEURS.texteSecondaire,
  },
  favori: {
    position: "absolute",
    top: 12,
    right: 12,
  },
}));
