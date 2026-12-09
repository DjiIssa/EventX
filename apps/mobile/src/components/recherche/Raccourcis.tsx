import { ScrollView, Text, View } from "react-native";

import { PuceAction } from "@/components/recherche/Puces";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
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
    paddingHorizontal: ESPACEMENTS.ml,
    paddingTop: ESPACEMENTS.lg,
    paddingBottom: ESPACEMENTS.xxl,
  },
  aide: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  groupe: {
    gap: ESPACEMENTS.ms,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.5,
    color: COULEURS.texteSecondaire,
  },
  puces: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: ESPACEMENTS.sm,
  },
}));
