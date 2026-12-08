import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import { PastilleDate } from "@/components/evenements/PastilleDate";
import { Icone } from "@/components/ui/Icone";
import { TYPOGRAPHIE } from "@/constants/theme";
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
    gap: 14,
    padding: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  vignette: {
    width: 92,
    height: 92,
    borderRadius: 16,
  },
  pastille: {
    position: "absolute",
    left: 6,
    bottom: 6,
  },
  infos: {
    flex: 1,
    gap: 3,
    justifyContent: "center",
  },
  ligneLieu: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  quand: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
    letterSpacing: 1,
    color: COULEURS.violetClair,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 15,
    lineHeight: 20,
    color: COULEURS.texte,
  },
  lieu: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 13,
    color: COULEURS.texteSecondaire,
  },
  bas: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 2,
  },
  prix: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 13,
    color: COULEURS.violetClair,
  },
  prixBarre: {
    textDecorationLine: "line-through",
    color: COULEURS.texteSecondaire,
  },
  signal: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
  },
}));
