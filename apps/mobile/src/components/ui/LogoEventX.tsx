import { Image } from "expo-image";

import { useNomTheme } from "@/hooks/useTheme";

// Proportions du fichier SVG (viewBox 90 x 68)
const RATIO = 90 / 68;

interface Props {
  hauteur: number;
}

/** Monogramme "EX" de la marque (SVG rendu par expo-image), selon le thème. */
export function LogoEventX({ hauteur }: Props) {
  const clair = useNomTheme() === "clair";
  return (
    <Image
      source={
        clair
          ? require("@/assets/images/logo-eventx-clair.svg")
          : require("@/assets/images/logo-eventx.svg")
      }
      style={{ height: hauteur, width: hauteur * RATIO }}
      contentFit="contain"
      accessible={false}
    />
  );
}
