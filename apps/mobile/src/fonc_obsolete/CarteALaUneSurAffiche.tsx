import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import { BoutonFavori } from "@/components/evenements/BoutonFavori";
import { PastilleDate } from "@/components/evenements/PastilleDate";
import { Icone } from "@/components/ui/Icone";
import { DEGRADE_ACCENT, PALETTES, RAYONS, TYPOGRAPHIE } from "@/constants/theme";
import { useEffetPression } from "@/hooks/useEffetPression";
import { estComplet, estPresqueComplet, libellePrix } from "@eventx/shared/utils/evenement";
import { formaterMontant } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

// Infos posées sur l'affiche (voile sombre) : couleurs du thème sombre, quel
// que soit le thème du téléphone
const SUR_AFFICHE = PALETTES.sombre;

interface Props {
  evenement: Evenement;
  // Parallaxe : décalage de la carte pendant un balayage (-1 à 1). L'affiche
  // glisse alors un peu moins vite que la carte, comme une vitre devant elle.
  parallaxe?: SharedValue<number>;
}

const AMPLITUDE_PARALLAXE = 28;

/**
 * ARCHIVÉE le 2026-12-07 (accueil allégé, context/design/minimalisme.mp4) :
 * remplacée par la nouvelle CarteALaUne (affiche seule, trois lignes dessous).
 * Voir src/fonc_obsolete/README.md.
 *
 * Carte "À la une" : grande affiche, infos posées dessus sur un voile sombre
 * (date, titre, lieu, prix), et une flèche ronde qui invite à ouvrir.
 * Elle porte déjà prix, date, lieu et rareté, pour que l'acheteur puisse
 * juger sans ouvrir (une seule décision par bloc).
 */
export function CarteALaUneSurAffiche({ evenement, parallaxe }: Props) {
  // Affiche un peu agrandie pour que ses bords ne se voient pas en glissant
  const styleAffiche = useAnimatedStyle(() => ({
    transform: parallaxe
      ? [{ translateX: -parallaxe.get() * AMPLITUDE_PARALLAXE }, { scale: 1.12 }]
      : [],
  }));
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { styleAnime, surPressionDebut, surPressionFin } = useEffetPression();
  const ouvrir = () =>
    router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } });
  const complet = estComplet(evenement);

  // Pas de bouton dans un bouton (invalide sur le web, confus pour les
  // lecteurs d'écran) : la flèche est un visuel de la carte, qui mène au même
  // endroit ; le favori est posé par-dessus, en frère.
  return (
    <Animated.View style={styleAnime}>
      <Pressable
        onPress={ouvrir}
        onPressIn={surPressionDebut}
        onPressOut={surPressionFin}
        accessibilityRole="button"
        accessibilityLabel={`${evenement.titre}, à la une. ${
          complet ? "Voir l'événement" : "Voir les billets"
        }`}
        style={styles.carte}
      >
        <Animated.View style={[StyleSheet.absoluteFill, styleAffiche]}>
          <AfficheEvenement evenement={evenement} sansTexte style={StyleSheet.absoluteFill} />
        </Animated.View>
        <LinearGradient
          colors={["rgba(8, 6, 12, 0)", "rgba(8, 6, 12, 0.55)", "rgba(8, 6, 12, 0.96)"]}
          locations={[0.25, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.haut}>
          <Text style={styles.badge}>À LA UNE</Text>
          {estPresqueComplet(evenement) && (
            <View style={styles.rarete}>
              <View style={styles.pointRarete} />
              <Text style={styles.texteRarete}>
                {formaterMontant(evenement.placesRestantes)} places
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bas}>
          <PastilleDate dateIso={evenement.dateDebut} accent petite />
          <Text style={styles.titre} numberOfLines={2}>
            {evenement.titre}
          </Text>
          <View style={styles.ligneLieu}>
            <Icone nom="epingle" couleur={SUR_AFFICHE.texteSecondaire} taille={14} />
            <Text style={styles.lieu} numberOfLines={1}>
              {evenement.lieu.nom} · {evenement.lieu.quartier}
            </Text>
          </View>

          <View style={styles.lignePrix}>
            <Text style={styles.prix} numberOfLines={1}>
              {complet ? (
                "Complet"
              ) : evenement.prixMinimum > 0 ? (
                <>
                  <Text style={styles.aPartirDe}>à partir de </Text>
                  {libellePrix(evenement)} FCFA
                </>
              ) : (
                "Gratuit"
              )}
            </Text>
            <LinearGradient
              colors={DEGRADE_ACCENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.fleche}
            >
              <Icone nom="flecheDroite" couleur={COULEURS.texteBoutonPrincipal} taille={20} />
            </LinearGradient>
          </View>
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
    height: 300,
    justifyContent: "space-between",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    overflow: "hidden",
  },
  haut: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    paddingRight: 64, // place du favori
  },
  badge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RAYONS.bouton,
    overflow: "hidden",
    backgroundColor: "rgba(8, 6, 12, 0.7)",
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
    letterSpacing: 2,
    color: COULEURS.blanc,
  },
  rarete: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: RAYONS.bouton,
    backgroundColor: "rgba(8, 6, 12, 0.7)",
  },
  pointRarete: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: SUR_AFFICHE.ambre,
  },
  texteRarete: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
    color: SUR_AFFICHE.ambre,
  },
  favori: {
    position: "absolute",
    top: 12,
    right: 12,
  },
  bas: {
    gap: 6,
    padding: 18,
    alignItems: "flex-start",
  },
  titre: {
    marginTop: 6,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.3,
    color: COULEURS.blanc,
  },
  ligneLieu: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  lieu: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 13,
    color: SUR_AFFICHE.texteSecondaire,
  },
  lignePrix: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 4,
  },
  aPartirDe: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 13,
    color: SUR_AFFICHE.texteSecondaire,
  },
  prix: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 17,
    color: COULEURS.blanc,
  },
  fleche: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: `0px 6px 18px ${COULEURS.lueurViolette}`,
  },
}));
