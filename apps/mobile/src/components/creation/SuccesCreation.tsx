import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterDateLongue, formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

const TAILLE_COCHE = 84;
const NOMBRE_ECLATS = 12;
const RAYON_ECLATS = 74;

interface Props {
  evenement: Evenement;
  modification: boolean; // « Modifications enregistrées » au lieu de « Événement créé »
  onVoir: () => void;
  onInviter: () => void;
}

/**
 * Fin de la création (CreaEvent.mp4, adapté) : une coche qui rebondit dans
 * une gerbe de points aux couleurs d'EventX, le résumé, puis ce que devient
 * l'événement : en attente de vérification s'il est public, en ligne s'il
 * est privé. Avec « réduire les animations », Reanimated saute les
 * animations (réglage par défaut) : tout s'affiche directement.
 */
export function SuccesCreation({ evenement, modification, onVoir, onInviter }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const apparition = useSharedValue(0);
  const eclat = useSharedValue(0);

  useEffect(() => {
    apparition.set(withSpring(1, { damping: 11, stiffness: 160 }));
    eclat.set(withDelay(80, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) })));
  }, [apparition, eclat]);

  const styleCoche = useAnimatedStyle(() => ({
    transform: [{ scale: apparition.get() }],
  }));

  const creation = evenement.creation;
  const enAttente = creation?.statut === "en_attente";
  const statut = enAttente
    ? {
        titre: "En attente de vérification",
        texte:
          "Il apparaîtra dans l'Accueil et Découvrir une fois vérifié par l'équipe EventX. En attendant, tu le retrouves dans « Tes événements ».",
      }
    : creation?.visibilite === "prive"
      ? {
          titre: "Privé · en ligne",
          texte: "Il n'apparaît dans aucune liste : partage son lien aux personnes que tu veux inviter.",
        }
      : {
          titre: "En ligne",
          // La Recherche ne lit pas les événements créés (services/recherche.ts)
          texte: "Il est visible dans l'Accueil et Découvrir.",
        };
  const couleursEclats = [COULEURS.violetClair, COULEURS.violetVif, COULEURS.ambre, COULEURS.vert];

  return (
    <View style={styles.ecran}>
      <View style={styles.haut}>
        <View style={styles.zoneCoche}>
          {Array.from({ length: NOMBRE_ECLATS }, (_, index) => (
            <Eclat
              key={index}
              index={index}
              progression={eclat}
              couleur={couleursEclats[index % couleursEclats.length]}
            />
          ))}
          <Animated.View style={[styles.coche, styleCoche]}>
            <Icone nom="coche" couleur={COULEURS.blanc} taille={44} />
          </Animated.View>
        </View>

        <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.textes}>
          <Text style={styles.surtitre}>
            {modification ? "Modifications enregistrées" : "Événement créé !"}
          </Text>
          <Text style={styles.titre} accessibilityRole="header">
            {evenement.titre}
          </Text>
          <View style={styles.infos}>
            <View style={styles.info}>
              <Icone nom="calendrier" couleur={COULEURS.texteSecondaire} taille={16} />
              <Text style={styles.texteInfo}>
                {formaterDateLongue(evenement.dateDebut)} à {formaterHeure(evenement.dateDebut)}
              </Text>
            </View>
            <View style={styles.info}>
              <Icone nom="repere" couleur={COULEURS.texteSecondaire} taille={16} />
              <Text style={styles.texteInfo}>{evenement.lieu.nom}</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(400).duration(400)}
          style={[styles.statut, enAttente && styles.statutAttente]}
        >
          <Text style={[styles.titreStatut, enAttente && styles.titreStatutAttente]}>
            {statut.titre}
          </Text>
          <Text style={styles.texteStatut}>{statut.texte}</Text>
        </Animated.View>
      </View>

      <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.actions}>
        <BoutonPrincipal libelle="Voir la page de l'événement" onPress={onVoir} />
        <BoutonSecondaire libelle="Inviter" onPress={onInviter} />
      </Animated.View>
    </View>
  );
}

/** Un point de la gerbe : part du centre, file vers l'extérieur et s'efface. */
function Eclat({
  index,
  progression,
  couleur,
}: {
  index: number;
  progression: SharedValue<number>;
  couleur: string;
}) {
  const styles = useStyles();
  const angle = (index / NOMBRE_ECLATS) * Math.PI * 2;
  // Rayons un peu inégaux : une gerbe, pas un cercle parfait
  const rayon = RAYON_ECLATS * (index % 2 === 0 ? 1 : 0.82);

  const style = useAnimatedStyle(() => {
    const p = progression.get();
    return {
      opacity: interpolate(p, [0, 0.15, 0.75, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: Math.cos(angle) * rayon * p },
        { translateY: Math.sin(angle) * rayon * p },
        { scale: interpolate(p, [0, 1], [0.4, 1]) },
      ],
    };
  });

  return <Animated.View style={[styles.eclat, { backgroundColor: couleur }, style]} />;
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    justifyContent: "space-between",
    gap: ESPACEMENTS.lg,
  },
  haut: {
    alignItems: "center",
    gap: ESPACEMENTS.lg,
  },
  zoneCoche: {
    width: RAYON_ECLATS * 2 + 20,
    height: RAYON_ECLATS * 2 + 20,
    alignItems: "center",
    justifyContent: "center",
  },
  coche: {
    width: TAILLE_COCHE,
    height: TAILLE_COCHE,
    borderRadius: TAILLE_COCHE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.vert,
    boxShadow: `0px 10px 30px -8px ${COULEURS.vert}`,
  },
  eclat: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: RAYONS.pilule,
  },
  textes: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  surtitre: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titre,
    textAlign: "center",
    color: COULEURS.texte,
  },
  infos: {
    marginTop: ESPACEMENTS.sm,
    gap: ESPACEMENTS.sm,
    alignItems: "center",
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  texteInfo: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  statut: {
    alignSelf: "stretch",
    gap: ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    backgroundColor: COULEURS.fondChamp,
  },
  statutAttente: {
    backgroundColor: COULEURS.fondAmbre,
  },
  titreStatut: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.vert,
  },
  titreStatutAttente: {
    color: COULEURS.ambre,
  },
  texteStatut: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texte,
  },
  actions: {
    gap: ESPACEMENTS.sm,
  },
}));
