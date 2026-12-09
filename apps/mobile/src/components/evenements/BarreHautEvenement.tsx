import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { BoutonFavori } from "@/components/evenements/BoutonFavori";
import { FeuillePartage } from "@/components/evenements/FeuillePartage";
import { BarreEtat } from "@/components/ui/BarreEtat";
import { BoutonRetour } from "@/components/ui/BoutonRetour";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useFondAmbiance } from "@/hooks/useFondAmbiance";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import type { Evenement } from "@eventx/shared/types/evenement";

export const HAUTEUR_BARRE_HAUT = 56;

// Distance de défilement pendant laquelle la barre passe de transparente à opaque
const PLAGE_FONDU = 72;

interface Props {
  evenement: Evenement;
  hauteurAffiche: number; // la barre devient opaque quand l'affiche est passée
  defilement: SharedValue<number>;
  positionTitre: SharedValue<number>; // haut du grand titre dans la page (0 : pas encore mesuré)
}

/**
 * Barre fixe de la page événement. Transparente sur l'affiche, elle prend un
 * fond et le titre de l'événement au moment où le grand titre passe dessous
 * (refonte P3, principe du grand titre d'iOS) : le petit titre monte en
 * apparaissant, sans moment où la page n'a plus de titre. Retour, partage et
 * favori restent à portée de pouce pendant tout le défilement.
 */
export function BarreHautEvenement({ evenement, hauteurAffiche, defilement, positionTitre }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const fond = useFondAmbiance(evenement.couleurAmbiance);
  const marges = useSafeAreaInsets();
  const reduire = useReducedMotion();
  // Repli tant que le titre n'est pas mesuré : la fin de l'affiche
  const finAffiche = hauteurAffiche - marges.top - HAUTEUR_BARRE_HAUT;

  // Défilement auquel le haut du grand titre touche le bas de la barre
  function seuilTitre() {
    "worklet";
    const position = positionTitre.get();
    return position > 0 ? position - marges.top - HAUTEUR_BARRE_HAUT : finAffiche;
  }

  // Le fond devient opaque juste avant le passage : le titre de la barre ne
  // s'affiche jamais sur l'affiche (illisible en thème clair)
  const styleFond = useAnimatedStyle(() => {
    const seuil = seuilTitre();
    return {
      opacity: interpolate(defilement.get(), [seuil - PLAGE_FONDU, seuil], [0, 1], Extrapolation.CLAMP),
    };
  });

  const styleTitre = useAnimatedStyle(() => {
    const seuil = seuilTitre();
    const y = defilement.get();
    return {
      opacity: interpolate(y, [seuil - 16, seuil + 16], [0, 1], Extrapolation.CLAMP),
      transform: reduire
        ? []
        : [{ translateY: interpolate(y, [seuil - 16, seuil + 24], [16, 0], Extrapolation.CLAMP) }],
    };
  });

  // Barre d'état : claire sur l'affiche (EcranAchat), puis celle du thème
  // une fois la barre devenue opaque (sinon blanc sur blanc en thème clair)
  const [barreOpaque, setBarreOpaque] = useState(false);
  useAnimatedReaction(
    () => defilement.get() > seuilTitre() - PLAGE_FONDU / 2,
    (opaque, avant) => {
      if (opaque !== avant) scheduleOnRN(setBarreOpaque, opaque);
    },
  );

  // Partage : WhatsApp d'abord, puis les autres applications (FeuillePartage)
  const [partage, setPartage] = useState(false);

  return (
    <View
      style={[styles.barre, { paddingTop: marges.top, height: marges.top + HAUTEUR_BARRE_HAUT }]}
      // Les zones vides laissent passer le geste de défilement
      pointerEvents="box-none"
    >
      {barreOpaque && <BarreEtat />}
      <Animated.View
        style={[styles.fond, { backgroundColor: fond }, styleFond]}
        pointerEvents="none"
      />

      <View style={styles.contenu} pointerEvents="box-none">
        <BoutonRetour surImage />
        {/* Doublon visuel du titre de la page : masqué aux lecteurs d'écran */}
        <Animated.View
          style={[styles.zoneTitre, styleTitre]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
        >
          <Text style={styles.titre} numberOfLines={1}>
            {evenement.titre}
          </Text>
        </Animated.View>
        <View style={styles.actions}>
          <Pressable
            onPress={() => setPartage(true)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Partager ${evenement.titre}`}
            style={({ pressed }) => [styles.rond, pressed && styles.presse]}
          >
            <Icone nom="partage" couleur={COULEURS.blanc} taille={18} />
          </Pressable>
          <BoutonFavori evenementId={evenement.id} titreEvenement={evenement.titre} />
        </View>
      </View>
      <FeuillePartage visible={partage} onFermer={() => setPartage(false)} evenement={evenement} />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  barre: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  fond: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondSombre2,
    boxShadow: COULEURS.ombreCarte,
  },
  contenu: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
    paddingHorizontal: ESPACEMENTS.md,
  },
  zoneTitre: {
    flex: 1,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  rond: {
    width: 38,
    height: 38,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(8, 6, 12, 0.6)",
  },
  presse: {
    opacity: 0.7,
  },
}));
