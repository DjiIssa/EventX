import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import { router } from "expo-router";
import { Platform, Pressable } from "react-native";

import { Icone } from "@/components/ui/Icone";
import { RAYONS } from "@/constants/theme";
import { useTransparenceReduite } from "@/hooks/useTransparenceReduite";
import { creerStyles, useCouleurs, useNomTheme } from "@/hooks/useTheme";

// Vrai verre seulement sur iOS 26 et plus (les deux fonctions renvoient faux
// ailleurs) ; la seconde écarte des bêtas d'iOS 26 sans l'API, qui plantaient.
// Calculé une fois : cela ne change pas pendant que l'app tourne.
const VERRE_DISPONIBLE =
  Platform.OS === "ios" && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

interface Props {
  // Par défaut : revient à l'écran précédent, ou à l'accueil s'il n'y en a pas
  onPress?: () => void;
  surImage?: boolean; // posé sur une affiche ou une photo sombre
}

/**
 * Bouton « ← » des en-têtes. Sur iOS 26 : rond en Liquid Glass, comme les
 * boutons du système (2026-12-08). Ailleurs, ou si « Réduire la
 * transparence » est actif : carré de la maquette (rond translucide sur une
 * affiche).
 */
export function BoutonRetour({ onPress, surImage = false }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const nomTheme = useNomTheme();
  const transparenceReduite = useTransparenceReduite();

  function retourner() {
    if (onPress) onPress();
    else if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  const icone = (
    <Icone nom="flecheGauche" couleur={surImage ? COULEURS.blanc : COULEURS.texte} taille={20} />
  );

  if (VERRE_DISPONIBLE && !transparenceReduite) {
    return (
      <Pressable
        onPress={retourner}
        accessibilityRole="button"
        accessibilityLabel="Retour"
        hitSlop={8}
      >
        {/* isInteractive : le verre réagit lui-même au toucher (reflet,
            léger grossissement), d'où l'absence de style « pressé ».
            colorScheme : le verre suit le thème de l'app et non celui du
            téléphone ; toujours sombre sur une image. */}
        <GlassView
          isInteractive
          colorScheme={surImage || nomTheme === "sombre" ? "dark" : "light"}
          style={[styles.verre, surImage && styles.verreSurImage]}
        >
          {icone}
        </GlassView>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={retourner}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={8}
      style={[styles.bouton, surImage && styles.surImage]}
    >
      {icone}
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bouton: {
    width: 40,
    height: 40,
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    alignItems: "center",
    justifyContent: "center",
  },
  // Rond sur une affiche, comme les boutons partage et favori voisins
  surImage: {
    width: 38,
    height: 38,
    borderRadius: RAYONS.pilule,
    borderColor: "transparent",
    backgroundColor: "rgba(8, 6, 12, 0.6)",
  },
  // Même emprise que le carré (40) : les en-têtes ne bougent pas
  verre: {
    width: 40,
    height: 40,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
  },
  verreSurImage: {
    width: 38,
    height: 38,
    borderRadius: RAYONS.pilule,
  },
}));
