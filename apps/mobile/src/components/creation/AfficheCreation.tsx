import * as ImagePicker from "expo-image-picker";
import { Pressable, Text, View } from "react-native";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import { Icone } from "@/components/ui/Icone";
import { TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import type { Evenement } from "@eventx/shared/types/evenement";

const TAILLE = 220;

interface Props {
  apercu: Evenement; // l'événement tel qu'il serait créé (titre, couleur, photo)
  onChange: (affiche: string | undefined) => void;
}

/**
 * Couverture de l'événement, en haut du formulaire. Sans photo : l'affiche
 * générée d'EventX (dégradé, titre en grand), qui se met à jour pendant la
 * saisie du nom. Le bouton photo ouvre la galerie (recadrage carré) ; une
 * photo choisie peut être retirée pour revenir à l'affiche générée.
 *
 * SIMULATION : la photo reste une adresse locale du téléphone ; il faudra
 * l'envoyer au serveur le jour où la création y sera branchée.
 */
export function AfficheCreation({ apercu, onChange }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const aUnePhoto = typeof apercu.affiche === "string";

  async function choisirPhoto() {
    // Galerie système : aucune autorisation à demander sur iOS 14+ et
    // Android 13+ (le système ne montre que la photo choisie à l'app)
    const resultat = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!resultat.canceled && resultat.assets[0]) onChange(resultat.assets[0].uri);
  }

  return (
    <View style={styles.cadre}>
      {/* Sans photo, le nom est écrit ici (sur 3 lignes au plus, au-dessus
          des boutons) plutôt que par AfficheEvenement, qui le coupe sur une
          ligne : on doit pouvoir relire ce qu'on tape */}
      <AfficheEvenement evenement={apercu} style={styles.affiche} sansTexte />
      {!aUnePhoto && (
        <Text style={styles.titre} numberOfLines={3}>
          {apercu.titre.toUpperCase()}
        </Text>
      )}
      <View style={styles.boutons}>
        {aUnePhoto && (
          <Pressable
            onPress={() => onChange(undefined)}
            accessibilityRole="button"
            accessibilityLabel="Retirer la photo"
            hitSlop={6}
            style={({ pressed }) => [styles.bouton, pressed && styles.presse]}
          >
            <Icone nom="croix" couleur={COULEURS.blanc} taille={18} />
          </Pressable>
        )}
        <Pressable
          onPress={choisirPhoto}
          accessibilityRole="button"
          accessibilityLabel={aUnePhoto ? "Changer la photo" : "Choisir une photo de couverture"}
          hitSlop={6}
          style={({ pressed }) => [styles.bouton, pressed && styles.presse]}
        >
          <Icone nom="photo" couleur={COULEURS.blanc} taille={20} />
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  cadre: {
    alignSelf: "center",
    width: TAILLE,
    height: TAILLE,
    borderRadius: 24,
    boxShadow: COULEURS.ombreCarte,
  },
  affiche: {
    flex: 1,
    borderRadius: 24,
  },
  titre: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 60,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 22,
    lineHeight: 24,
    letterSpacing: -0.4,
    color: COULEURS.blanc,
  },
  boutons: {
    position: "absolute",
    right: 10,
    bottom: 10,
    flexDirection: "row",
    gap: 8,
  },
  // Toujours sombre : posé sur l'affiche, quel que soit le thème
  bouton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(8, 6, 12, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.18)",
  },
  presse: {
    opacity: 0.7,
  },
}));
