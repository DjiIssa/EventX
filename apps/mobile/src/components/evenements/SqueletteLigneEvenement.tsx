import { View } from "react-native";

import { TAILLE_VIGNETTE_LIGNE } from "@/components/evenements/LigneEvenement";
import { Squelette } from "@/components/ui/Squelette";
import { ESPACEMENTS, RAYONS } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

/**
 * Chargement d'une `LigneEvenement`, à sa forme (refonte P1, 2026-12-08) :
 * vignette carrée, surtitre, titre, ligne heure et lieu. Sert à l'Accueil et
 * à la liste de Découvrir.
 */
export function SqueletteLigneEvenement() {
  const styles = useStyles();
  return (
    <View style={styles.ligne}>
      <Squelette style={styles.vignette} />
      <View style={styles.textes}>
        <Squelette style={styles.surtitre} />
        <Squelette style={styles.titre} />
        <Squelette style={styles.detail} />
      </View>
    </View>
  );
}

const useStyles = creerStyles(() => ({
  ligne: {
    flexDirection: "row",
    gap: ESPACEMENTS.md,
  },
  vignette: {
    width: TAILLE_VIGNETTE_LIGNE,
    height: TAILLE_VIGNETTE_LIGNE,
    borderRadius: RAYONS.moyen,
  },
  textes: {
    flex: 1,
    gap: ESPACEMENTS.sm,
    paddingTop: ESPACEMENTS.xxs,
  },
  surtitre: {
    width: "40%",
    height: 12,
    borderRadius: RAYONS.pilule,
  },
  titre: {
    width: "85%",
    height: 18,
    borderRadius: RAYONS.petit,
  },
  detail: {
    width: "60%",
    height: 14,
    borderRadius: RAYONS.pilule,
  },
}));
