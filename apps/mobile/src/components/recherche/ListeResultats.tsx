import { router } from "expo-router";
import type { ReactElement } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";

import { CarteEvenementLigne } from "@/components/evenements/CarteEvenementLigne";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { EtatVide } from "@/components/ui/EtatVide";
import { Squelette } from "@/components/ui/Squelette";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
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
    // Gabarit commun (refonte P2) : la sortie la plus utile en bouton, l'autre
    // en lien ; sans filtre ni texte, le catalogue est vide : retour à l'accueil
    const effacerFiltres = onEffacerFiltres && { libelle: "Effacer les filtres", onPress: onEffacerFiltres };
    const effacerTexte = onEffacerTexte && { libelle: "Effacer la recherche", onPress: onEffacerTexte };
    etat = (
      <EtatVide
        cadre
        style={styles.vide}
        icone="loupe"
        titre="Rien ne correspond… pour l'instant"
        message={
          onEffacerFiltres
            ? "Élargis tes filtres pour voir plus d'événements."
            : "Essaie un autre nom d'artiste, de salle ou de quartier."
        }
        action={
          effacerFiltres ??
          effacerTexte ?? { libelle: "Retour à l'accueil", onPress: () => router.navigate("/") }
        }
        actionSecondaire={effacerFiltres ? effacerTexte : undefined}
      />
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
    paddingHorizontal: ESPACEMENTS.ml,
  },
  enCours: {
    opacity: 0.6,
  },
  separateur: {
    height: 12,
  },
  squelettes: {
    gap: ESPACEMENTS.ms,
  },
  squelette: {
    height: 108,
    borderRadius: RAYONS.carte,
  },
  etat: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingVertical: ESPACEMENTS.xl,
  },
  vide: {
    marginTop: ESPACEMENTS.sm,
  },
  texteEtat: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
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
