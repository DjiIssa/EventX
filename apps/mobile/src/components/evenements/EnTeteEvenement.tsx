import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  type SharedValue,
} from "react-native-reanimated";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import {
  ESPACEMENTS,
  FOND_AFFICHE,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { estPresqueComplet } from "@eventx/shared/utils/evenement";
import { formaterMontant } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

const LIBELLES_CATEGORIE: Record<Evenement["categorie"], string> = {
  concert: "CONCERT",
  festival: "FESTIVAL",
  sport: "SPORT",
  humour: "HUMOUR",
  theatre: "THÉÂTRE",
  conference: "CONFÉRENCE",
};

interface Props {
  evenement: Evenement;
  hauteur: number; // affiche + marge de la barre d'état
  defilement: SharedValue<number>; // position de défilement de la page
}

/**
 * Haut de la page événement : l'affiche occupe tout le haut de l'écran, le
 * titre est posé dessus, dans un fondu vers le fond de la page. L'affiche
 * défile un peu moins vite que le contenu (profondeur), sauf si
 * « réduire les animations » est actif. Les actions (retour, partage,
 * favori) vivent dans la barre fixe, BarreHautEvenement.
 */
export function EnTeteEvenement({ evenement, hauteur, defilement }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const reduire = useReducedMotion();
  const presqueComplet = estPresqueComplet(evenement);

  const styleAffiche = useAnimatedStyle(() => {
    if (reduire) return {};
    const y = defilement.get();
    return { transform: [{ translateY: y > 0 ? y * 0.45 : 0 }] };
  });

  // Le titre s'efface à mesure qu'il passe sous la barre, qui le reprend
  const styleTexte = useAnimatedStyle(() => ({
    opacity: interpolate(
      defilement.get(),
      [0, hauteur * 0.55],
      [1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <View style={[styles.conteneur, { height: hauteur }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styleAffiche]}>
        <AfficheEvenement evenement={evenement} style={StyleSheet.absoluteFill} compacte />
        {/* Lumière réservée à l'affiche générée : sur une photo, ce serait un voile */}
        {evenement.affiche === undefined && <View style={styles.projecteur} />}
      </Animated.View>

      {/* Haut assombri : les boutons restent lisibles sur une affiche claire */}
      <LinearGradient
        colors={["rgba(8, 6, 12, 0.55)", "transparent"]}
        style={styles.voileHaut}
        pointerEvents="none"
      />
      {/* Fondu vers le fond de la page, dans la teinte du thème (fondSombre2
          est un hex à 6 chiffres : on lui ajoute l'opacité en suffixe) */}
      <LinearGradient
        colors={[`${COULEURS.fondSombre2}00`, `${COULEURS.fondSombre2}B3`, COULEURS.fondSombre2]}
        locations={[0, 0.55, 1]}
        style={styles.voileBas}
        pointerEvents="none"
      />

      <Animated.View style={[styles.texte, styleTexte]}>
        {/* Catégorie et genres sur une seule ligne discrète (pastilles retirées
            le 2026-12-07 : moins de couches posées sur l'affiche) */}
        <Text style={styles.surtitre} numberOfLines={1}>
          {[LIBELLES_CATEGORIE[evenement.categorie], ...evenement.genres].join(" · ").toUpperCase()}
        </Text>
        <Text style={styles.titre} accessibilityRole="header">
          {evenement.titre}
        </Text>
        {evenement.organisateur && (
          <Text style={styles.organisateur}>Organisé par {evenement.organisateur}</Text>
        )}
        {/* Rareté factuelle (chiffre serveur), jamais fabriquée */}
        {presqueComplet && (
          <View style={styles.rarete}>
            <View style={styles.pointRarete} />
            <Text style={styles.texteRarete}>
              Plus que {formaterMontant(evenement.placesRestantes)} places
            </Text>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    overflow: "hidden",
    backgroundColor: FOND_AFFICHE,
  },
  // Projecteur de scène diffus (même principe que la lumière d'AfficheEvenement,
  // à plus grande échelle) : neutre, il éclaire toutes les couleurs d'ambiance
  projecteur: {
    position: "absolute",
    top: "16%",
    right: "14%",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    boxShadow: "0px 0px 110px 80px rgba(255, 255, 255, 0.12)",
  },
  voileHaut: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  voileBas: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "65%",
  },
  texte: {
    position: "absolute",
    left: ESPACEMENTS.md,
    right: ESPACEMENTS.md,
    bottom: ESPACEMENTS.md,
    gap: ESPACEMENTS.sm,
  },
  surtitre: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titre + 2,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  organisateur: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  rarete: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.sm + ESPACEMENTS.xs,
    paddingVertical: 5,
    borderRadius: RAYONS.bouton,
    backgroundColor: COULEURS.fondAmbre,
  },
  pointRarete: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COULEURS.ambre,
  },
  texteRarete: {
    color: COULEURS.ambre,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
  },
}));
