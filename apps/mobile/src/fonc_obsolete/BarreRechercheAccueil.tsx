import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { Icone } from "@/components/ui/Icone";
import { DEGRADE_ACCENT, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

/**
 * OBSOLÈTE (retiré de l'Accueil le 2026-11-22) : faux champ « Rechercher un
 * événement… » qui ouvre l'écran Recherche en mode saisie, et bouton Filtres
 * qui l'ouvre sur le panneau de filtres. Vivait en bas de `EnTeteAccueil`.
 * Remplacé par le cercle Recherche de la barre d'onglets.
 * Pour le réutiliser : le placer sous la ligne ville / notifications / avatar.
 */
export function BarreRechercheAccueil() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={styles.ligne}>
      <Pressable
        onPress={() => router.push({ pathname: "/recherche", params: { saisie: "1" } })}
        accessibilityRole="search"
        style={styles.recherche}
      >
        <Icone nom="loupe" couleur={COULEURS.texteSecondaire} taille={18} />
        <Text style={styles.texteRecherche}>Rechercher un événement…</Text>
      </Pressable>
      <Pressable
        onPress={() => router.push({ pathname: "/recherche", params: { filtres: "1" } })}
        accessibilityRole="button"
        accessibilityLabel="Filtres"
      >
        <LinearGradient
          colors={DEGRADE_ACCENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.filtres}
        >
          <Icone nom="filtres" couleur={COULEURS.texteBoutonPrincipal} taille={20} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const TAILLE_BOUTON = 50;

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  recherche: {
    flex: 1,
    height: TAILLE_BOUTON,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondChamp,
    boxShadow: COULEURS.ombreCarte,
  },
  texteRecherche: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 15,
    color: COULEURS.texteSecondaire,
  },
  filtres: {
    width: TAILLE_BOUTON,
    height: TAILLE_BOUTON,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
}));
