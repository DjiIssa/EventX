import { router } from "expo-router";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { LigneEvenement, type SignalLigne } from "@/components/evenements/LigneEvenement";
import { TYPOGRAPHIE, type Couleurs } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterDateCourte, formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

interface Props {
  evenements: Evenement[];
}

// Où en est l'événement, pour son créateur
function signalStatut(evenement: Evenement, couleurs: Couleurs): SignalLigne | undefined {
  const creation = evenement.creation;
  if (!creation) return undefined;
  if (creation.statut === "en_attente") return { texte: "En attente", couleur: couleurs.ambre };
  if (creation.statut === "refuse") return { texte: "Refusé", couleur: couleurs.erreur };
  if (creation.visibilite === "prive") return { texte: "Privé", couleur: couleurs.texteSecondaire };
  return { texte: "En ligne", couleur: couleurs.vert };
}

/**
 * Haut de l'Accueil : les événements que l'utilisateur a créés (modèle de la
 * référence Luma, 2026-11-23), avec leur statut (en attente de vérification,
 * privé, en ligne). Absente tant qu'il n'en a créé aucun : pas d'état vide
 * en tête de l'accueil (accueil allégé du 2026-12-07 ; l'ancienne version
 * vide est archivée dans fonc_obsolete/SectionVosEvenements.tsx).
 */
export function SectionVosEvenements({ evenements }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  if (evenements.length === 0) return null;

  return (
    <Animated.View entering={FadeInDown.duration(450)} style={styles.section}>
      <Text style={styles.titre} accessibilityRole="header">
        Vos événements
      </Text>
      <View style={styles.lignes}>
        {evenements.map((evenement) => (
          <LigneEvenement
            key={evenement.id}
            evenement={evenement}
            etiquette="Organisateur"
            quand={`${formaterDateCourte(evenement.dateDebut)} · ${formaterHeure(evenement.dateDebut)}`}
            signal={signalStatut(evenement, COULEURS)}
            onPress={() =>
              router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } })
            }
          />
        ))}
      </View>
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  section: {
    gap: 12,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 18,
    color: COULEURS.texte,
  },
  lignes: {
    gap: 16,
  },
}));
