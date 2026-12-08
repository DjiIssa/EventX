import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { LigneEvenement, signalRarete } from "@/components/evenements/LigneEvenement";
import { Icone } from "@/components/ui/Icone";
import { TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { grouperParJour } from "@eventx/shared/utils/evenement";
import { formaterEnTeteJour } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

// Écart entre deux lignes qui entrent en cascade (même rythme que l'Accueil)
const DELAI_CASCADE_MS = 70;

interface Props {
  evenements: Evenement[];
  ville: string;
  decalage: number; // rang de la première ligne dans la cascade de l'écran
}

/**
 * « Sélectionné pour vous » (remplace « Prochains événements », 2026-11-23) :
 * les événements à venir de la ville, regroupés par jour (« 24 novembre /
 * mardi »). Le titre mène à la liste complète filtrable (écran Recherche).
 * Plus de sous-titre de ville depuis le 2026-12-07 : il répétait l'en-tête ;
 * la ville reste dans le libellé lu par les lecteurs d'écran.
 */
export function SectionSelection({ evenements, ville, decalage }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  if (evenements.length === 0) return null;

  const groupes = grouperParJour(evenements);
  // Rang de la première ligne de chaque groupe dans la cascade de l'écran
  const debuts = groupes.map(
    (_, index) =>
      decalage + groupes.slice(0, index).reduce((total, g) => total + g.evenements.length, 0),
  );

  return (
    <View style={styles.section}>
      <Pressable
        onPress={() => router.push("/recherche")}
        accessibilityRole="button"
        accessibilityLabel={`Sélectionné pour vous à ${ville} : voir tout`}
        hitSlop={8}
        style={styles.enTete}
      >
        <View style={styles.ligneTitre}>
          <Text style={styles.titre} accessibilityRole="header">
            Sélectionné pour vous
          </Text>
          <Icone nom="chevronDroite" couleur={COULEURS.texteSecondaire} taille={18} />
        </View>
      </Pressable>

      {groupes.map((groupe, indexGroupe) => {
        const { date, jour } = formaterEnTeteJour(groupe.dateIso);
        return (
          <View key={groupe.cle} style={styles.groupe}>
            <Text style={styles.jour} accessibilityRole="header">
              {date}
              <Text style={styles.jourSemaine}> / {jour}</Text>
            </Text>
            {groupe.evenements.map((evenement, index) => (
              <Animated.View
                key={evenement.id}
                entering={FadeInDown.delay(
                  (debuts[indexGroupe] + index) * DELAI_CASCADE_MS,
                ).duration(450)}
              >
                <LigneEvenement
                  evenement={evenement}
                  signal={signalRarete(evenement, COULEURS)}
                  onPress={() =>
                    router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } })
                  }
                />
              </Animated.View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  section: {
    gap: 18,
  },
  enTete: {
    alignSelf: "flex-start",
    gap: 2,
  },
  ligneTitre: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    color: COULEURS.texte,
  },
  groupe: {
    gap: 16,
  },
  jour: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 16,
    color: COULEURS.texte,
  },
  jourSemaine: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    color: COULEURS.texteSecondaire,
  },
}));
