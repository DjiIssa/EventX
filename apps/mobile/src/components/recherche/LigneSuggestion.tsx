import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, FOND_AFFICHE, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { decouperCorrespondance } from "@eventx/shared/utils/correspondance";

export const TAILLE_VISUEL_SUGGESTION = 46;

interface Props {
  visuel: ReactNode;
  titre: string;
  requete: string; // partie à mettre en gras dans le titre
  sousTitre: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Une ligne des résultats typés (maquette A4) : visuel, titre, détail, chevron. */
export function LigneSuggestion({
  visuel,
  titre,
  requete,
  sousTitre,
  accessibilityLabel,
  onPress,
}: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <Animated.View entering={FadeIn.duration(180)}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.ligne, pressed && styles.lignePressee]}
      >
        {visuel}
        <View style={styles.textes}>
          <Text style={styles.titre} numberOfLines={1}>
            {decouperCorrespondance(titre, requete).map((segment, index) =>
              segment.correspond ? (
                <Text key={index} style={styles.correspondance}>
                  {segment.texte}
                </Text>
              ) : (
                segment.texte
              ),
            )}
          </Text>
          <Text style={styles.sousTitre} numberOfLines={1}>
            {sousTitre}
          </Text>
        </View>
        <Icone nom="chevron" couleur={COULEURS.texteSecondaire} taille={18} />
      </Pressable>
    </Animated.View>
  );
}

/** Artiste : pas encore de photo, un médaillon hachuré à son initiale. */
export function AvatarArtiste({ nom }: { nom: string }) {
  const styles = useStyles();
  return (
    <View style={[styles.visuel, styles.avatar]}>
      <Image
        source={require("@/assets/images/motifs/hachures.svg")}
        style={[StyleSheet.absoluteFill, styles.hachures]}
        contentFit="cover"
        accessible={false}
      />
      <Text style={styles.initiale}>{nom.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

export function PictoLieu() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={[styles.visuel, styles.lieu]}>
      <Icone nom="repere" couleur={COULEURS.violetClair} taille={20} />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.md,
    minHeight: 60,
    paddingVertical: ESPACEMENTS.sm,
    marginHorizontal: -ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.sm,
    borderRadius: RAYONS.moyen,
  },
  lignePressee: {
    backgroundColor: COULEURS.fondChamp,
  },
  textes: {
    flex: 1,
    gap: ESPACEMENTS.xs,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  correspondance: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
  },
  sousTitre: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  visuel: {
    width: TAILLE_VISUEL_SUGGESTION,
    height: TAILLE_VISUEL_SUGGESTION,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  // Médaillon : tient lieu de photo, sombre dans les deux thèmes comme les affiches
  avatar: {
    borderRadius: TAILLE_VISUEL_SUGGESTION / 2,
    backgroundColor: FOND_AFFICHE,
  },
  hachures: {
    opacity: 0.35,
  },
  initiale: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreCarte,
    color: COULEURS.blanc,
  },
  lieu: {
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
  },
}));
