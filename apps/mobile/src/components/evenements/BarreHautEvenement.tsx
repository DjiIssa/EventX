import { useState } from "react";
import { Pressable, Share, Text, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { BoutonFavori } from "@/components/evenements/BoutonFavori";
import { BarreEtat } from "@/components/ui/BarreEtat";
import { BoutonRetour } from "@/components/ui/BoutonRetour";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import type { Evenement } from "@eventx/shared/types/evenement";

export const HAUTEUR_BARRE_HAUT = 56;

// Distance de défilement pendant laquelle la barre passe de transparente à opaque
const PLAGE_FONDU = 72;

interface Props {
  evenement: Evenement;
  hauteurAffiche: number; // la barre devient opaque quand l'affiche est passée
  defilement: SharedValue<number>;
}

/**
 * Barre fixe de la page événement. Transparente sur l'affiche, elle prend un
 * fond et le titre de l'événement une fois l'affiche passée : retour, partage
 * et favori restent à portée de pouce pendant tout le défilement.
 */
export function BarreHautEvenement({ evenement, hauteurAffiche, defilement }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const fin = hauteurAffiche - marges.top - HAUTEUR_BARRE_HAUT;
  const debut = fin - PLAGE_FONDU;

  const styleFond = useAnimatedStyle(() => ({
    opacity: interpolate(defilement.get(), [debut, fin], [0, 1], Extrapolation.CLAMP),
  }));

  // Barre d'état : claire sur l'affiche (EcranAchat), puis celle du thème
  // une fois la barre devenue opaque (sinon blanc sur blanc en thème clair)
  const [barreOpaque, setBarreOpaque] = useState(false);
  useAnimatedReaction(
    () => defilement.get() > debut + PLAGE_FONDU / 2,
    (opaque, avant) => {
      if (opaque !== avant) scheduleOnRN(setBarreOpaque, opaque);
    },
  );

  function partager() {
    // Aucun lien public n'existe encore : on partage le nom de l'événement.
    // Le partage porte sur l'événement, jamais sur un billet.
    Share.share({ message: evenement.titre }).catch(() => {});
  }

  return (
    <View
      style={[styles.barre, { paddingTop: marges.top, height: marges.top + HAUTEUR_BARRE_HAUT }]}
      // Les zones vides laissent passer le geste de défilement
      pointerEvents="box-none"
    >
      {barreOpaque && <BarreEtat />}
      <Animated.View style={[styles.fond, styleFond]} pointerEvents="none" />

      <View style={styles.contenu} pointerEvents="box-none">
        <BoutonRetour surImage />
        {/* Doublon visuel du titre de la page : masqué aux lecteurs d'écran */}
        <Animated.View
          style={[styles.zoneTitre, styleFond]}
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
            onPress={partager}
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
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    paddingHorizontal: ESPACEMENTS.md,
  },
  zoneTitre: {
    flex: 1,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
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
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(8, 6, 12, 0.6)",
  },
  presse: {
    opacity: 0.7,
  },
}));
