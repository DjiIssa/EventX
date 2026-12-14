import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text } from "react-native";

import { COULEURS, ESPACEMENTS, FOND_AFFICHE, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { photoLocale } from "@/lib/photosLocales";

/**
 * Vignette carrée d'un événement dans « Billets » : sa couleur d'ambiance et
 * son nom en capitales, comme la vignette typographique des listes
 * (`AfficheEvenement vignette`, refonte P1 du 2026-12-08 ; avant : un dégradé
 * seul, qu'on prenait pour une image pas chargée). La vraie affiche viendra
 * quand l'API des billets la fournira (`EvenementDeBillet` n'a pas ce champ).
 * Comme une affiche, elle reste sombre dans les deux thèmes. Avec une photo
 * d'affiche locale (lib/photosLocales, 2026-12-09), la photo seule, comme la
 * vignette des listes.
 */
export function MiniatureAffiche({
  evenementId,
  couleur,
  titre,
  taille = 60,
}: {
  evenementId: string;
  couleur: string;
  titre: string;
  taille?: number;
}) {
  const photo = photoLocale(evenementId);
  if (photo !== undefined) {
    return (
      <Image
        source={photo}
        contentFit="cover"
        contentPosition="top"
        style={[styles.vignette, { width: taille, height: taille, backgroundColor: couleur }]}
        accessible={false}
      />
    );
  }
  // Premier mot seulement, réduit au besoin pour tenir sur une ligne
  // (adjustsFontSizeToFit : iOS et Android ; sur le web, points de suspension)
  const mot = titre.split(" ")[0]?.toUpperCase() ?? "";
  return (
    <LinearGradient
      colors={[couleur, FOND_AFFICHE]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.vignette, { width: taille, height: taille }]}
      accessible={false}
    >
      <Text style={styles.nom} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
        {mot}
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  vignette: {
    borderRadius: RAYONS.moyen,
    justifyContent: "flex-end",
    padding: ESPACEMENTS.sm,
  },
  nom: {
    fontFamily: TYPOGRAPHIE.titresNoir,
    fontSize: TAILLES_POLICE.label,
    color: COULEURS.blanc,
  },
});
