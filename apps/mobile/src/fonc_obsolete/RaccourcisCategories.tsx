import { LinearGradient } from "expo-linear-gradient";
import { Pressable, ScrollView, Text, View } from "react-native";

import { Icone, type NomIcone } from "@/components/ui/Icone";
import { DEGRADE_ACCENT, TYPOGRAPHIE } from "@/constants/theme";
import type { CategorieEvenement } from "@eventx/shared/types/evenement";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

const CATEGORIES: { id: CategorieEvenement; libelle: string; icone: NomIcone }[] = [
  { id: "concert", libelle: "Concerts", icone: "musique" },
  { id: "festival", libelle: "Festivals", icone: "festival" },
  { id: "sport", libelle: "Sport", icone: "sport" },
  { id: "humour", libelle: "Humour", icone: "humour" },
  { id: "theatre", libelle: "Théâtre", icone: "theatre" },
];

interface Props {
  selection: CategorieEvenement | null;
  // null : plus de filtre (un second appui sur la catégorie active la retire)
  onChange: (categorie: CategorieEvenement | null) => void;
}

/** Raccourcis ronds de l'Accueil : filtrent les événements par catégorie. */
export function RaccourcisCategories({ selection, onChange }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.liste}
      // La rangée déborde jusqu'aux bords de l'écran
      style={styles.defilement}
    >
      {CATEGORIES.map((categorie) => {
        const active = selection === categorie.id;
        return (
          <Pressable
            key={categorie.id}
            onPress={() => {
              vibrerSelection();
              onChange(active ? null : categorie.id);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Filtrer : ${categorie.libelle}`}
            style={styles.raccourci}
          >
            {active ? (
              <LinearGradient
                colors={DEGRADE_ACCENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.rond, styles.rondActif]}
              >
                <Icone nom={categorie.icone} couleur={COULEURS.texteBoutonPrincipal} taille={24} />
              </LinearGradient>
            ) : (
              <View style={styles.rond}>
                <Icone nom={categorie.icone} couleur={COULEURS.violetClair} taille={24} />
              </View>
            )}
            <Text style={[styles.libelle, active && styles.libelleActif]}>
              {categorie.libelle}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const TAILLE_ROND = 58;

const useStyles = creerStyles((COULEURS) => ({
  defilement: {
    marginHorizontal: -20,
  },
  liste: {
    gap: 18,
    paddingHorizontal: 20,
  },
  raccourci: {
    alignItems: "center",
    gap: 8,
  },
  rond: {
    width: TAILLE_ROND,
    height: TAILLE_ROND,
    borderRadius: TAILLE_ROND / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
    boxShadow: COULEURS.ombreCarte,
  },
  rondActif: {
    borderColor: "transparent",
    boxShadow: `0px 6px 20px ${COULEURS.lueurViolette}`,
  },
  libelle: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 12,
    color: COULEURS.texteSecondaire,
  },
  libelleActif: {
    color: COULEURS.texte,
  },
}));
