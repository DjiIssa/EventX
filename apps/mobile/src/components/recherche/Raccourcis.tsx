import { ScrollView, Text, View } from "react-native";

import { PuceAction } from "@/components/recherche/Puces";
import { ESPACEMENTS, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { LONGUEUR_MINIMALE_RECHERCHE, RACCOURCIS } from "@eventx/shared/utils/recherche";
import type { FiltresRecherche } from "@eventx/shared/types/recherche";

interface Props {
  saisieCommencee: boolean; // une lettre tapée, pas encore assez pour chercher
  onChoisir: (filtres: FiltresRecherche) => void;
}

/** Avant la 2e lettre : de quoi chercher, et des raccourcis d'un toucher. */
export function Raccourcis({ saisieCommencee, onChoisir }: Props) {
  const styles = useStyles();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={styles.contenu}
    >
      <Text style={styles.aide} accessibilityLiveRegion="polite">
        {saisieCommencee
          ? `Encore une lettre : la recherche démarre à ${LONGUEUR_MINIMALE_RECHERCHE} caractères.`
          : "Cherche un artiste, une salle, un quartier ou un genre."}
      </Text>

      <View style={styles.groupe}>
        <Text style={styles.titre} accessibilityRole="header">
          RACCOURCIS
        </Text>
        <View style={styles.puces}>
          {RACCOURCIS.map((raccourci) => (
            <PuceAction
              key={raccourci.libelle}
              libelle={raccourci.libelle}
              onPress={() => onChoisir(raccourci.filtres)}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  contenu: {
    gap: ESPACEMENTS.lg,
    paddingHorizontal: 20,
    paddingTop: ESPACEMENTS.lg,
    paddingBottom: ESPACEMENTS.xxl,
  },
  aide: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 14,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  groupe: {
    gap: 12,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 10,
    letterSpacing: 2,
    color: COULEURS.texteSecondaire,
  },
  puces: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: ESPACEMENTS.sm,
  },
}));
