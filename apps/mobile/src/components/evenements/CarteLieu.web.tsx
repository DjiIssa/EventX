import { View } from "react-native";

import { creerStyles } from "@/hooks/useTheme";
import type { Coordonnees } from "@eventx/shared/types/evenement";

// Demi-largeur de la zone affichée, en degrés (≈ 900 m de haut, comme sur mobile)
const DEMI_ECART = 0.004;

interface Props {
  coordonnees: Coordonnees;
  nomLieu: string;
}

/**
 * Version web de la carte du lieu : react-native-maps n'existe que sur iOS
 * et Android. On intègre la carte officielle d'OpenStreetMap (sans clé,
 * zoom et déplacement inclus, attribution affichée par OSM). Pour un fort
 * trafic web, passer à un fournisseur de tuiles avec contrat (politique
 * d'usage d'OSM).
 */
export function CarteLieu({ coordonnees, nomLieu }: Props) {
  const styles = useStyles();
  const { latitude, longitude } = coordonnees;
  const zone = [
    longitude - DEMI_ECART,
    latitude - DEMI_ECART,
    longitude + DEMI_ECART,
    latitude + DEMI_ECART,
  ]
    .map((valeur) => valeur.toFixed(6))
    .join(",");
  const adresse =
    "https://www.openstreetmap.org/export/embed.html" +
    `?bbox=${encodeURIComponent(zone)}&layer=mapnik` +
    `&marker=${encodeURIComponent(`${latitude},${longitude}`)}`;

  return (
    <View style={styles.conteneur}>
      <iframe
        src={adresse}
        title={`Carte autour de ${nomLieu}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        style={{ width: "100%", height: "100%", border: 0, display: "block" }}
      />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    height: 200,
    backgroundColor: COULEURS.fondChamp,
  },
}));
