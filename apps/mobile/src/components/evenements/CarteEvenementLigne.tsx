import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import { PastilleDate } from "@/components/evenements/PastilleDate";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useEffetPression } from "@/hooks/useEffetPression";
import { estComplet, estPresqueComplet, libellePrix } from "@eventx/shared/utils/evenement";
import { formaterDelaiRelatif, formaterJourHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface Props {
  evenement: Evenement;
}

/** Carte compacte des listes de l'Accueil ("Ce week-end", "Prochainement"). */
export function CarteEvenementLigne({ evenement }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { styleAnime, surPressionDebut, surPressionFin } = useEffetPression(0.6);
  const complet = estComplet(evenement);

  // À droite du prix : un seul signal, le plus utile
  const signal = complet
    ? { texte: "Complet", couleur: COULEURS.erreur }
    : estPresqueComplet(evenement)
      ? { texte: "Bientôt complet", couleur: COULEURS.ambre }
      : { texte: formaterDelaiRelatif(evenement.dateDebut), couleur: COULEURS.texteSecondaire };

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } })
      }
      onPressIn={surPressionDebut}
      onPressOut={surPressionFin}
      accessibilityRole="button"
      accessibilityLabel={evenement.titre}
    >
      <Animated.View style={[styles.carte, styleAnime]}>
        <View>
          <AfficheEvenement evenement={evenement} compacte style={styles.vignette} />
          <View style={styles.pastille}>
            <PastilleDate dateIso={evenement.dateDebut} accent petite />
          </View>
        </View>

        <View style={styles.infos}>
          <Text style={styles.quand}>{formaterJourHeure(evenement.dateDebut)}</Text>
          <Text style={styles.titre} numberOfLines={2}>
            {evenement.titre}
          </Text>
          <View style={styles.ligneLieu}>
            <Icone nom="epingle" couleur={COULEURS.texteSecondaire} taille={13} />
            <Text style={styles.lieu} numberOfLines={1}>
              {evenement.lieu.nom} · {evenement.lieu.quartier}
            </Text>
          </View>
          <View style={styles.bas}>
            <Text style={[styles.prix, complet && styles.prixBarre]}>
              {evenement.prixMinimum > 0 ? `dès ${libellePrix(evenement)} FCFA` : "Gratuit"}
            </Text>
            <Text style={[styles.signal, { color: signal.couleur }]} numberOfLines={1}>{signal.texte}</Text>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    flexDirection: "row",
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.ms,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  vignette: {
    width: 92,
    height: 92,
    borderRadius: RAYONS.moyen,
  },
  pastille: {
    position: "absolute",
    left: 6,
    bottom: 6,
  },
  infos: {
    flex: 1,
    gap: ESPACEMENTS.xs,
    justifyContent: "center",
  },
  ligneLieu: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.xs,
  },
  quand: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.3,
    color: COULEURS.texteSecondaire, // neutre : le violet est réservé aux actions (P1)
  },
  titre: {
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.sousTitre,
    lineHeight: 21,
    color: COULEURS.texte,
  },
  lieu: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  bas: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: ESPACEMENTS.sm,
    marginTop: ESPACEMENTS.xxs,
  },
  prix: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte, // neutre : le violet est réservé aux actions (P1)
  },
  prixBarre: {
    textDecorationLine: "line-through",
    color: COULEURS.texteSecondaire,
  },
  signal: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
  },
}));
