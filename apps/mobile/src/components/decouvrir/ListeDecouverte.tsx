import { router } from "expo-router";
import { ScrollView, Text } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { LigneEvenement } from "@/components/evenements/LigneEvenement";
import { EtatChargement, EtatErreur } from "@/components/ui/EtatRequete";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { formaterDateCourte, formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

const DELAI_CASCADE_MS = 70;

interface Props {
  evenements: Evenement[];
  ville: string;
  premierChargement: boolean;
  vide: boolean; // chargement fini, sans erreur, aucun événement
  erreur: string | null;
  onReessayer: () => void;
  haut: number; // place laissée à la barre du haut de l'écran
  bas: number; // place laissée à la barre d'onglets
  note?: string; // ex. sur le web : la carte n'existe que dans l'app
}

/**
 * Mode liste de Découvrir : tous les événements de la ville, y compris ceux
 * sans position exacte (absents de la carte). Seul mode sur le web.
 */
export function ListeDecouverte({
  evenements,
  ville,
  premierChargement,
  vide,
  erreur,
  onReessayer,
  haut,
  bas,
  note,
}: Props) {
  const styles = useStyles();
  return (
    <ScrollView
      contentContainerStyle={[styles.contenu, { paddingTop: haut, paddingBottom: bas }]}
      showsVerticalScrollIndicator={false}
    >
      {note ? <Text style={styles.note}>{note}</Text> : null}
      {premierChargement && <EtatChargement />}
      {erreur && <EtatErreur message={erreur} onReessayer={onReessayer} />}
      {vide && <Text style={styles.note}>Aucun événement à {ville} pour le moment.</Text>}

      {evenements.map((evenement, index) => (
        <Animated.View
          key={evenement.id}
          entering={FadeInDown.delay(index * DELAI_CASCADE_MS).duration(450)}
        >
          <LigneEvenement
            evenement={evenement}
            quand={`${formaterDateCourte(evenement.dateDebut)} · ${formaterHeure(evenement.dateDebut)}`}
            onPress={() =>
              router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } })
            }
          />
        </Animated.View>
      ))}
    </ScrollView>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  contenu: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    gap: ESPACEMENTS.md,
    paddingHorizontal: 20,
  },
  note: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
}));
