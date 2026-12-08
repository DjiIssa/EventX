import { Image } from "expo-image";

import { DRAPEAUX } from "@/donnees/drapeaux";
import type { CodePays } from "@eventx/shared/donnees/pays";

interface Props {
  pays: CodePays;
  taille?: number; // diamètre en points
}

/**
 * Drapeau rond d'un pays (SVG de circle-flags, embarqué : visible hors
 * connexion, identique sur iOS, Android et le web). Purement décoratif : le
 * nom du pays est toujours écrit à côté.
 */
export function Drapeau({ pays, taille = 24 }: Props) {
  return (
    <Image
      source={DRAPEAUX[pays]}
      style={{ width: taille, height: taille, borderRadius: taille / 2 }}
      contentFit="cover"
      accessible={false}
    />
  );
}
