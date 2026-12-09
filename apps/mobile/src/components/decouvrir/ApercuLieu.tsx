import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";

import { LigneEvenement } from "@/components/evenements/LigneEvenement";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import type { GroupeLieu } from "@eventx/shared/utils/carte";
import { estComplet, estPresqueComplet } from "@eventx/shared/utils/evenement";
import { formaterDateCourte, formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

interface Props {
  groupe: GroupeLieu;
  bas: number; // distance au bas de l'écran (au-dessus de la barre d'onglets)
  onFermer: () => void;
}

/**
 * Aperçu du lieu touché sur la carte de Découvrir : nom du lieu, puis ses
 * événements (lignes habituelles) ; toucher une ligne ouvre l'événement.
 * Fermeture : croix, ou appui ailleurs sur la carte (géré par la carte).
 */
export function ApercuLieu({ groupe, bas, onFermer }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { lieu } = groupe.evenements[0];
  const nombre = groupe.evenements.length;

  function signalDe(evenement: Evenement) {
    if (estComplet(evenement)) return { texte: "Complet", couleur: COULEURS.erreur };
    if (estPresqueComplet(evenement)) return { texte: "Bientôt complet", couleur: COULEURS.ambre };
    return undefined;
  }

  return (
    <Animated.View
      entering={FadeInDown.duration(260)}
      exiting={FadeOutDown.duration(180)}
      style={[styles.panneau, { bottom: bas }]}
    >
      <View style={styles.enTete}>
        <View style={styles.titres}>
          <Text style={styles.lieu} numberOfLines={1} accessibilityRole="header">
            {lieu.nom}
          </Text>
          <Text style={styles.sousTitre} numberOfLines={1}>
            {lieu.quartier} · {nombre} événement{nombre > 1 ? "s" : ""}
          </Text>
        </View>
        <Pressable
          onPress={onFermer}
          accessibilityRole="button"
          accessibilityLabel="Fermer l'aperçu"
          hitSlop={10}
          style={styles.fermer}
        >
          <Icone nom="croix" couleur={COULEURS.texteSecondaire} taille={18} />
        </Pressable>
      </View>

      <ScrollView style={styles.liste} contentContainerStyle={styles.contenuListe} bounces={false}>
        {groupe.evenements.map((evenement) => (
          <LigneEvenement
            key={evenement.id}
            evenement={evenement}
            signal={signalDe(evenement)}
            quand={`${formaterDateCourte(evenement.dateDebut)} · ${formaterHeure(evenement.dateDebut)}`}
          />
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  panneau: {
    position: "absolute",
    left: 16,
    right: 16,
    maxWidth: LARGEUR_MAX_CONTENU - 32,
    alignSelf: "center",
    paddingTop: ESPACEMENTS.md,
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: `0px 12px 32px ${COULEURS.ombreBarre}`,
  },
  enTete: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
    marginBottom: ESPACEMENTS.ms,
  },
  titres: {
    flex: 1,
    gap: ESPACEMENTS.xxs,
  },
  lieu: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreCarte,
    color: COULEURS.texte,
  },
  sousTitre: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  fermer: {
    width: 32,
    height: 32,
    borderRadius: RAYONS.pilule,
    backgroundColor: COULEURS.fondChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  liste: {
    // Au-delà de deux lignes, l'aperçu défile au lieu de couvrir la carte
    maxHeight: 250,
  },
  contenuListe: {
    gap: ESPACEMENTS.md,
    paddingBottom: ESPACEMENTS.md,
  },
}));
