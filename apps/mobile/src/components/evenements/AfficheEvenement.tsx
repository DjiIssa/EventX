import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { ESPACEMENTS, FOND_AFFICHE, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import type { Evenement } from "@eventx/shared/types/evenement";
import { creerStyles } from "@/hooks/useTheme";
import { photoLocale } from "@/lib/photosLocales";

interface Props {
  evenement: Evenement;
  style?: StyleProp<ViewStyle>;
  compacte?: boolean; // visuel seul, sans texte (ex. fond de l'en-tête d'un événement)
  vignette?: boolean; // petit carré des listes : nom de tête en capitales, sans texture
  entiere?: boolean; // vraie affiche montrée en entier (sur un fond flou d'elle-même), jamais rognée
  sansTexte?: boolean; // grand format sans les noms (texte posé par-dessus par le parent)
  margeBasTexte?: number; // remonte les noms quand un élément recouvre le bas de l'affiche
  margeDroiteTexte?: number; // laisse la place à un élément posé à droite (pastille de date)
}

/**
 * Affiche de l'événement : la vraie affiche de l'organisateur si elle existe
 * (recadrée pour remplir le cadre, sans texte ajouté : elle porte le sien),
 * sinon une affiche générée (dégradé à sa couleur d'ambiance, texture
 * hachurée, artistes en grand). En vignette, l'affiche générée est
 * typographique (façon RA, Shotgun) : la tête d'affiche en capitales sur sa
 * couleur, sans texture, lisible à 84 pt. Elle remplace le pictogramme de
 * catégorie (refonte P0, 2026-12-08), qu'on ne distinguait pas d'un chargement.
 *
 * Affiche composée (2026-12-09) : sans vraie affiche mais avec une photo
 * LOCALE (lib/photosLocales, jamais publiée), la photo remplace le dégradé :
 * même mise en page, photo dans ses vraies couleurs (aucun voile), fondu
 * sombre en bas pour que les noms restent lisibles. C'est la page qui prend
 * la couleur de la photo (couleur mesurée, lib/photosLocales).
 */
export function AfficheEvenement({
  evenement,
  style,
  compacte = false,
  vignette = false,
  entiere = false,
  sansTexte = false,
  margeBasTexte,
  margeDroiteTexte,
}: Props) {
  const styles = useStyles();
  const tete = evenement.artistes.length > 0 ? evenement.artistes : [evenement.titre];
  const photo = evenement.affiche === undefined ? photoLocale(evenement.id) : undefined;

  if (evenement.affiche !== undefined) {
    const source =
      typeof evenement.affiche === "string" ? { uri: evenement.affiche } : evenement.affiche;
    return (
      <View
        style={[styles.affiche, style]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {/* En entier (refonte P1) : l'affiche porte souvent son texte jusqu'aux
            bords ; rognée, elle perd la date ou le nom. Le vide autour est
            rempli par la même image floutée et assombrie. */}
        {entiere && (
          <>
            <Image
              source={source}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              blurRadius={30}
              accessible={false}
            />
            <View style={styles.voileFlou} />
          </>
        )}
        <Image
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit={entiere ? "contain" : "cover"}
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
      {photo !== undefined ? (
        <>
          {/* Cadrée en haut : les visages restent dans le cadre des cartes larges */}
          <Image
            source={photo}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition="top"
            transition={200}
            accessible={false}
          />
          {!compacte && (
            <LinearGradient
              colors={["transparent", FOND_AFFICHE]}
              locations={[vignette ? 0.3 : 0.4, 1]}
              style={StyleSheet.absoluteFill}
            />
          )}
        </>
      ) : (
        <>
          <LinearGradient
            colors={[evenement.couleurAmbiance, FOND_AFFICHE]}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {!vignette && (
            <Image
              source={require("@/assets/images/motifs/hachures.svg")}
              style={[StyleSheet.absoluteFill, styles.texture]}
              contentFit="cover"
              accessible={false}
            />
          )}
          {!compacte && !vignette && <View style={styles.lumiere} />}
        </>
      )}

      {/* Vignette photo : l'image suffit, le titre est écrit à côté dans la
          ligne (un nom de 84 pt se couperait au milieu des mots sur la photo) */}
      {vignette && photo === undefined && (
        <Text style={styles.nomVignette} numberOfLines={3}>
          {tete[0].toUpperCase()}
        </Text>
      )}

      {!compacte && !vignette && !sansTexte && (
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
  voileFlou: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(8, 6, 12, 0.35)",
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
    borderRadius: RAYONS.pilule,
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
    marginBottom: ESPACEMENTS.sm,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 1,
    color: "rgba(255, 255, 255, 0.75)",
  },
  nom: {
    fontFamily: TYPOGRAPHIE.titresNoir,
    fontSize: TAILLES_POLICE.titre,
    lineHeight: 30,
    letterSpacing: -0.5,
    color: COULEURS.blanc,
  },
  // Calé en bas à gauche comme le nom d'une affiche ; 3 lignes au plus
  nomVignette: {
    position: "absolute",
    left: 8,
    right: 8,
    bottom: 8,
    fontFamily: TYPOGRAPHIE.titresNoir,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 15,
    letterSpacing: -0.2,
    color: COULEURS.blanc,
  },
  nomSecondaire: {
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.sousTitre,
    lineHeight: 20,
    color: "rgba(255, 255, 255, 0.85)",
  },
}));
