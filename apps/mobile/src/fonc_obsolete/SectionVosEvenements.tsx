import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { Icone } from "@/components/ui/Icone";
import { TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

/**
 * Haut de l'Accueil : les événements que l'utilisateur a CRÉÉS (modèle de la
 * référence Luma, précisé le 2026-11-23), pas ceux auxquels il participe :
 * ses billets restent dans l'onglet Billets.
 * La création d'événements n'existe pas encore (bouton « + » prévu plus tard,
 * rôle organisateur à définir avec le backend) : la section n'affiche donc
 * que son état vide, sans évoquer de bouton qui n'existe pas. Les lignes
 * réutiliseront `LigneEvenement` avec l'étiquette « Organisateur ».
 * L'ancienne version (billets à venir) est archivée dans
 * `src/fonc_obsolete/SectionVosEvenementsBillets.tsx`.
 * ARCHIVÉE le 2026-12-07 (accueil allégé) : un état vide en tête de l'accueil
 * pour une fonctionnalité qui n'existe pas encore. Voir le README.
 */
export function SectionVosEvenements() {
  const COULEURS = useCouleurs();
  const styles = useStyles();

  return (
    <Animated.View entering={FadeInDown.duration(450)} style={styles.section}>
      {/* Pas encore de liste complète où mener : titre simple, sans chevron */}
      <Text style={styles.titre} accessibilityRole="header">
        Vos événements
      </Text>

      <View style={styles.vide}>
        <View style={styles.tuile}>
          <Icone nom="calendrier" couleur={COULEURS.texteSecondaire} taille={28} />
        </View>
        <Text style={styles.message}>
          Tu n&apos;as encore créé aucun événement. Explore ceux qui se
          passent autour de toi ci-dessous.
        </Text>
      </View>
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  section: {
    gap: 14,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    color: COULEURS.texte,
  },
  vide: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  tuile: {
    width: 72,
    height: 72,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 14,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
}));
