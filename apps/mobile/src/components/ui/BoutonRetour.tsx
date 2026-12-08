import { router } from "expo-router";
import { Pressable } from "react-native";

import { Icone } from "@/components/ui/Icone";
import { RAYONS } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface Props {
  // Par défaut : revient à l'écran précédent, ou à l'accueil s'il n'y en a pas
  onPress?: () => void;
  surImage?: boolean; // fond translucide quand posé sur une affiche
}

/** Bouton carré « ← » des en-têtes de la maquette. */
export function BoutonRetour({ onPress, surImage = false }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  function retourner() {
    if (onPress) onPress();
    else if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <Pressable
      onPress={retourner}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={8}
      style={[styles.bouton, surImage && styles.surImage]}
    >
      <Icone nom="flecheGauche" couleur={surImage ? COULEURS.blanc : COULEURS.texte} taille={20} />
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bouton: {
    width: 40,
    height: 40,
    borderRadius: RAYONS.champ - 4,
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
    borderRadius: 19,
    borderColor: "transparent",
    backgroundColor: "rgba(8, 6, 12, 0.6)",
  },
}));
