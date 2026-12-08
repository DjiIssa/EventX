import type { GroupeLieu } from "@eventx/shared/utils/carte";
import type { Coordonnees } from "@eventx/shared/types/evenement";

// Même interface que CarteDecouverte.tsx
interface Props {
  groupes: GroupeLieu[];
  cadrage: Coordonnees[];
  ville: string;
  selection: string | null;
  onSelection: (cle: string | null) => void;
  basCommandes: number;
}

/**
 * Web : react-native-maps n'existe que sur iOS et Android, et la carte
 * intégrée d'OpenStreetMap (voir CarteLieu.web.tsx) ne sait pas afficher nos
 * affiches comme marqueurs. Sur le web, Découvrir reste donc en mode liste
 * (`CARTE_DISPONIBLE`) et ce composant n'est jamais rendu. Il existe pour que
 * le web n'importe pas react-native-maps.
 */
export const CARTE_DISPONIBLE = false;

export function CarteDecouverte(_props: Props) {
  return null;
}
