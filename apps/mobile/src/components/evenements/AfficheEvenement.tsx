import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { FOND_AFFICHE, TYPOGRAPHIE } from "@/constants/theme";
import type { Evenement } from "@eventx/shared/types/evenement";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  evenement: Evenement;
  style?: StyleProp<ViewStyle>;
  compacte?: boolean; // vignette : visuel seul, sans texte
  sansTexte?: boolean; // grand format sans les noms (texte posé par-dessus par le parent)
  margeBasTexte?: number; // remonte les noms quand un élément recouvre le bas de l'affiche
  margeDroiteTexte?: number; // laisse la place à un élément posé à droite (pastille de date)
}

/**
 * Affiche de l'événement : la vraie affiche de l'organisateur si elle existe
 * (recadrée pour remplir le cadre, sans texte ajouté : elle porte le sien),
 * sinon une affiche générée (dégradé à sa couleur d'ambiance, texture
 * hachurée, artistes en grand).
 */
export function AfficheEvenement({
  evenement,
  style,
  compacte = false,
  sansTexte = false,
  margeBasTexte,
  margeDroiteTexte,
}: Props) {
  const styles = useStyles();
  const tete = evenement.artistes.length > 0 ? evenement.artistes : [evenement.titre];

  if (evenement.affiche !== undefined) {
    const source =
      typeof evenement.affiche === "string" ? { uri: evenement.affiche } : evenement.affiche;
    return (
      <View
        style={[styles.affiche, style]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Image
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessible={false}
        />
      </View>
    );
  }

  return (
    <View
      style={[styles.affiche, style]}
      // Décorative : le titre et les artistes sont déjà annoncés par la carte
      // ou l'écran qui la contient (libellé d'accessibilité du parent).
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <LinearGradient
        colors={[evenement.couleurAmbiance, FOND_AFFICHE]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Image
        source={require("@/assets/images/motifs/hachures.svg")}
        style={[StyleSheet.absoluteFill, styles.texture]}
        contentFit="cover"
        accessible={false}
      />
      {!compacte && <View style={styles.lumiere} />}

      {!compacte && !sansTexte && (
        <View
          style={[
            styles.texte,
            margeBasTexte !== undefined && { bottom: margeBasTexte },
            margeDroiteTexte !== undefined && { right: margeDroiteTexte },
          ]}
        >
          <Text style={styles.genre} numberOfLines={1}>
            {evenement.genres.join(" · ").toUpperCase()}
          </Text>
          {tete.slice(0, 3).map((nom, index) => (
            <Text
              key={nom}
              style={[styles.nom, index > 0 && styles.nomSecondaire]}
              numberOfLines={1}
            >
              {nom.toUpperCase()}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  affiche: {
    overflow: "hidden",
    backgroundColor: FOND_AFFICHE,
  },
  texture: {
    opacity: 0.35,
  },
  // Projecteur diffus en haut à droite : cœur et ombre de même couleur,
  // pour que le bord du cœur se fonde dans le halo
  lumiere: {
    position: "absolute",
    top: 10,
    right: 40,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    boxShadow: "0px 0px 70px 40px rgba(255, 255, 255, 0.14)",
  },
  texte: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 16,
  },
  genre: {
    marginBottom: 6,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 10,
    letterSpacing: 2,
    color: "rgba(255, 255, 255, 0.75)",
  },
  nom: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 26,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: COULEURS.blanc,
  },
  nomSecondaire: {
    fontSize: 15,
    lineHeight: 19,
    color: "rgba(255, 255, 255, 0.85)",
  },
}));
