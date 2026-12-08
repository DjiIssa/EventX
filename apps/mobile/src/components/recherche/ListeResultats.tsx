import type { ReactElement } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";

import { CarteEvenementLigne } from "@/components/evenements/CarteEvenementLigne";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { LogoEventX } from "@/components/ui/LogoEventX";
import { Squelette } from "@/components/ui/Squelette";
import { ESPACEMENTS, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import type { Evenement } from "@eventx/shared/types/evenement";
import type { ResultatsRecherche } from "@eventx/shared/types/recherche";

// Seules les premières cartes entrent en cascade, le reste arrive d'un bloc
const CARTES_EN_CASCADE = 6;

interface Props {
  resultats: {
    donnees: ResultatsRecherche | null;
    chargement: boolean;
    erreur: string | null;
    recharger: () => void;
  };
  enTete: ReactElement;
  margeBas: number;
  // Actions de l'état vide, proposées seulement si elles changent quelque chose
  onEffacerFiltres?: () => void;
  onEffacerTexte?: () => void;
}

/**
 * Liste des événements trouvés (maquette A6), virtualisée. L'en-tête défile
 * avec la liste pour laisser la place aux cartes sur petit écran.
 */
export function ListeResultats({
  resultats,
  enTete,
  margeBas,
  onEffacerFiltres,
  onEffacerTexte,
}: Props) {
  const styles = useStyles();
  const { donnees, chargement, erreur, recharger } = resultats;

  let etat: ReactElement;
  if (erreur) {
    etat = (
      <View style={styles.etat}>
        <Text style={styles.texteEtat}>{erreur}</Text>
        <View style={styles.actions}>
          <BoutonPrincipal libelle="Réessayer" onPress={recharger} />
        </View>
      </View>
    );
  } else if (!donnees) {
    etat = (
      <View style={styles.squelettes}>
        {[0, 1, 2].map((index) => (
          <Squelette key={index} style={styles.squelette} />
        ))}
      </View>
    );
  } else {
    etat = (
      <View style={[styles.etat, styles.vide]}>
        <LogoEventX hauteur={36} />
        <Text style={styles.titreEtat}>Rien ne correspond… pour l&apos;instant</Text>
        <Text style={styles.texteEtat}>
          {onEffacerFiltres
            ? "Élargis tes filtres pour voir plus d'événements."
            : "Essaie un autre nom d'artiste, de salle ou de quartier."}
        </Text>
        <View style={styles.actions}>
          {onEffacerFiltres && (
            <BoutonSecondaire libelle="Effacer les filtres" onPress={onEffacerFiltres} />
          )}
          {onEffacerTexte && (
            <BoutonSecondaire libelle="Effacer la recherche" onPress={onEffacerTexte} />
          )}
        </View>
      </View>
    );
  }

  return (
    <Animated.FlatList<Evenement>
      data={erreur ? [] : (donnees?.evenements ?? [])}
      keyExtractor={(evenement) => evenement.id}
      renderItem={({ item, index }) => (
        <Animated.View
          entering={FadeInDown.delay(Math.min(index, CARTES_EN_CASCADE) * 50).duration(300)}
        >
          <CarteEvenementLigne evenement={item} />
        </Animated.View>
      )}
      itemLayoutAnimation={LinearTransition.duration(220)}
      ItemSeparatorComponent={Separateur}
      ListHeaderComponent={enTete}
      ListEmptyComponent={etat}
      // Anciens résultats atténués pendant qu'une nouvelle recherche répond
      style={chargement && donnees ? styles.enCours : undefined}
      contentContainerStyle={[styles.contenu, { paddingBottom: margeBas }]}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      initialNumToRender={8}
      windowSize={7}
    />
  );
}

function Separateur() {
  const styles = useStyles();
  return <View style={styles.separateur} />;
}

const useStyles = creerStyles((COULEURS) => ({
  contenu: {
    paddingHorizontal: 20,
  },
  enCours: {
    opacity: 0.6,
  },
  separateur: {
    height: 12,
  },
  squelettes: {
    gap: 12,
  },
  squelette: {
    height: 108,
    borderRadius: 20,
  },
  etat: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingVertical: ESPACEMENTS.xl,
  },
  vide: {
    marginTop: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COULEURS.bordureChamp,
  },
  titreEtat: {
    marginTop: ESPACEMENTS.sm,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 18,
    color: COULEURS.texte,
    textAlign: "center",
  },
  texteEtat: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 14,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
    textAlign: "center",
  },
  actions: {
    alignSelf: "stretch",
    gap: ESPACEMENTS.sm,
    marginTop: ESPACEMENTS.md,
  },
}));
