import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import { MARQUES_PAIEMENT } from "@/constants/moyensPaiement";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import type { MoyenPaiement } from "@eventx/shared/types/billetterie";

interface Props {
  moyen: MoyenPaiement;
  nomCourt: string; // sous la tuile : « Orange », « Wave »…
  choisi: boolean;
  onChoisir: () => void;
}

/**
 * Un moyen de paiement en tuile (référence ParcourAchat.mp4 : une tuile par
 * moyen, côte à côte) : le logo de l'opérateur, reconnu d'un coup d'œil, et
 * son nom court dessous. La tuile choisie a un contour violet épais ET un nom
 * en gras : jamais la seule couleur.
 */
export function TuileMoyenPaiement({ moyen, nomCourt, choisi, onChoisir }: Props) {
  const styles = useStyles();
  const marque = MARQUES_PAIEMENT[moyen.id];

  return (
    <Pressable
      onPress={onChoisir}
      accessibilityRole="radio"
      accessibilityState={{ checked: choisi }}
      accessibilityLabel={moyen.libelle}
      style={styles.tuile}
    >
      <View style={[styles.cadre, choisi && styles.cadreChoisi]}>
        <View style={[styles.logo, { backgroundColor: marque.fond }]}>
          {marque.logo ? (
            // Logo officiel ; décoratif : le nom est lu par le libellé
            <Image
              source={marque.logo}
              style={styles.image}
              contentFit="contain"
              accessible={false}
            />
          ) : (
            <Text style={[styles.abreviation, { color: marque.texte }]}>
              {moyen.abreviation}
            </Text>
          )}
        </View>
      </View>
      <Text style={[styles.nom, choisi && styles.nomChoisi]} numberOfLines={1}>
        {nomCourt}
      </Text>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  tuile: {
    flex: 1,
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  // Le contour est dessiné autour du logo, avec un jour : il ne touche pas
  // les couleurs de marque
  cadre: {
    padding: ESPACEMENTS.xs,
    borderRadius: RAYONS.carte,
    borderWidth: 2,
    borderColor: "transparent",
  },
  cadreChoisi: {
    borderColor: COULEURS.violetVif,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: RAYONS.moyen,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  abreviation: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  nom: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    color: COULEURS.texteSecondaire,
  },
  nomChoisi: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    color: COULEURS.texte,
  },
}));
