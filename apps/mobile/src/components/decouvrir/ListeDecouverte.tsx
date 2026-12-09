import { ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { LigneEvenement } from "@/components/evenements/LigneEvenement";
import { SqueletteLigneEvenement } from "@/components/evenements/SqueletteLigneEvenement";
import { EtatErreur } from "@/components/ui/EtatRequete";
import { EtatVide } from "@/components/ui/EtatVide";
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
  onChangerLieu: () => void; // sortie de l'état vide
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
  onChangerLieu,
}: Props) {
  const styles = useStyles();
  return (
    <ScrollView
      contentContainerStyle={[styles.contenu, { paddingTop: haut, paddingBottom: bas }]}
      showsVerticalScrollIndicator={false}
    >
      {note ? <Text style={styles.note}>{note}</Text> : null}
      {/* Squelettes à la forme des lignes (refonte P1) */}
      {premierChargement && (
        <View style={styles.squelettes}>
          {[0, 1, 2, 3].map((index) => (
            <SqueletteLigneEvenement key={index} />
          ))}
        </View>
      )}
      {erreur && <EtatErreur message={erreur} onReessayer={onReessayer} />}
      {vide && (
        <EtatVide
          cadre
          icone="carte"
          titre={`Aucun événement à ${ville} pour le moment`}
          message="Essaie une autre ville ou tout un pays."
          action={{ libelle: "Changer de lieu", onPress: onChangerLieu }}
        />
      )}

      {evenements.map((evenement, index) => (
        <Animated.View
          key={evenement.id}
          entering={FadeInDown.delay(index * DELAI_CASCADE_MS).duration(450)}
        >
          <LigneEvenement
            evenement={evenement}
            quand={`${formaterDateCourte(evenement.dateDebut)} · ${formaterHeure(evenement.dateDebut)}`}
          />
        </Animated.View>
      ))}
    </ScrollView>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  squelettes: {
    gap: ESPACEMENTS.md,
  },
  contenu: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    gap: ESPACEMENTS.md,
    paddingHorizontal: ESPACEMENTS.ml,
  },
  note: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
}));
