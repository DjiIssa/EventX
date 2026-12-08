import { Linking, Pressable, Text, View } from "react-native";

import { CarteLieu } from "@/components/evenements/CarteLieu";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { coordonneesLieu, lienItineraire } from "@eventx/shared/utils/evenement";
import type { Lieu } from "@eventx/shared/types/evenement";

function ouvrirItineraire(lieu: Lieu) {
  // En cas d'échec (aucune app ni navigateur), l'adresse reste lisible à l'écran
  Linking.openURL(lienItineraire(lieu)).catch(() => {});
}

/**
 * Bloc « Lieu » de la page événement : vraie carte centrée sur le lieu
 * (zoom et déplacement), puis le lien d'itinéraire. Sans position fiable,
 * aucune carte n'est affichée (jamais de point inventé) : l'itinéraire
 * cherche alors l'adresse.
 */
export function ApercuLieu({ lieu }: { lieu: Lieu }) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const coordonnees = coordonneesLieu(lieu);

  return (
    <View style={styles.carte}>
      {coordonnees && <CarteLieu coordonnees={coordonnees} nomLieu={lieu.nom} />}

      <Pressable
        onPress={() => ouvrirItineraire(lieu)}
        accessibilityRole="link"
        accessibilityLabel={`Itinéraire vers ${lieu.nom}, ${lieu.quartier}`}
        accessibilityHint="Ouvre ton application de cartes"
        style={({ pressed }) => [
          styles.pied,
          coordonnees && styles.piedSousCarte,
          pressed && styles.presse,
        ]}
      >
        <View style={styles.textes}>
          <Text style={styles.action}>Voir l&apos;itinéraire</Text>
          {/* Seule précision utile : quand l'itinéraire part de l'adresse. « S'ouvre
              dans ton application de cartes » a été retiré le 2026-12-07 (évident) */}
          {!coordonnees && (
            <Text style={styles.indice}>
              Position exacte non communiquée : recherche par adresse
            </Text>
          )}
        </View>
        <Icone nom="chevron" couleur={COULEURS.violetClair} taille={18} />
      </Pressable>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    overflow: "hidden",
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
  },
  pied: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.md,
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.sm + ESPACEMENTS.xs,
  },
  piedSousCarte: {
    borderTopWidth: 1,
    borderTopColor: COULEURS.separateur,
  },
  presse: {
    opacity: 0.7,
  },
  textes: {
    flex: 1,
  },
  action: {
    color: COULEURS.violetClair,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
  },
  indice: {
    marginTop: 2,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
}));
