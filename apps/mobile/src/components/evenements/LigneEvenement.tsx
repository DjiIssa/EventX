import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import { TYPOGRAPHIE, type Couleurs } from "@/constants/theme";
import { useEffetPression } from "@/hooks/useEffetPression";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { estComplet, estPresqueComplet } from "@eventx/shared/utils/evenement";
import { formaterHeure } from "@eventx/shared/utils/format";
import type { CategorieEvenement, Evenement } from "@eventx/shared/types/evenement";

const TAILLE_VIGNETTE = 84;

// Vignette sans affiche : le pictogramme de la catégorie, pour qu'elle ne
// ressemble pas à une image qui n'a pas chargé (2026-12-07)
const ICONE_CATEGORIE: Record<CategorieEvenement, NomIcone> = {
  concert: "musique",
  festival: "festival",
  sport: "sport",
  humour: "humour",
  theatre: "theatre",
  conference: "calendrier",
};

export interface SignalLigne {
  texte: string; // ex. "Bientôt complet", "Demain"
  couleur: string; // couleur du texte (le fond de la pastille reste neutre)
}

/**
 * Seul signal des listes de l'Accueil : la rareté factuelle (la date est déjà
 * dans la ligne ou l'en-tête de groupe). Rien à signaler : undefined.
 */
export function signalRarete(evenement: Evenement, couleurs: Couleurs): SignalLigne | undefined {
  if (estComplet(evenement)) return { texte: "Complet", couleur: couleurs.erreur };
  if (estPresqueComplet(evenement)) return { texte: "Bientôt complet", couleur: couleurs.ambre };
  return undefined;
}

interface Props {
  evenement: Evenement;
  onPress: () => void;
  etiquette?: string; // posée sur le bas de la vignette, ex. "2 billets"
  signal?: SignalLigne; // pastille à droite du surtitre
  quand?: string; // remplace l'heure seule, ex. "Sam 28 nov · 20h"
}

/**
 * Ligne d'événement des listes de l'Accueil et de Découvrir (inspirée de la
 * référence Luma, adaptée à EventX) : vignette carrée à gauche, texte à
 * droite, simple trait de séparation sous le texte, sans carte ni fond.
 * Surtitre : l'organisateur, à défaut le premier genre (jamais inventé).
 */
export function LigneEvenement({ evenement, onPress, etiquette, signal, quand }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { styleAnime, surPressionDebut, surPressionFin } = useEffetPression(0.6);
  const surtitre = evenement.organisateur ?? evenement.genres[0];
  const moment = quand ?? formaterHeure(evenement.dateDebut);

  const libelle = [etiquette, evenement.titre, moment, evenement.lieu.nom, signal?.texte]
    .filter(Boolean)
    .join(", ");

  return (
    <Pressable
      onPress={onPress}
      onPressIn={surPressionDebut}
      onPressOut={surPressionFin}
      accessibilityRole="button"
      accessibilityLabel={libelle}
    >
      <Animated.View style={[styles.ligne, styleAnime]}>
        <View style={styles.vignette}>
          <AfficheEvenement evenement={evenement} compacte style={styles.affiche} />
          {evenement.affiche === undefined && (
            <View style={styles.pictogramme} pointerEvents="none">
              <Icone
                nom={ICONE_CATEGORIE[evenement.categorie]}
                couleur="rgba(255, 255, 255, 0.85)"
                taille={30}
              />
            </View>
          )}
          {/* Ternaire et non `&&` : une chaîne vide serait rendue hors <Text> */}
          {etiquette ? (
            <View style={styles.zoneEtiquette}>
              <Text style={styles.etiquette} numberOfLines={1}>
                {etiquette}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.texte}>
          <View style={styles.haut}>
            <Text style={styles.surtitre} numberOfLines={1}>
              {surtitre ?? ""}
            </Text>
            {signal && (
              <View style={styles.pastille}>
                <Text style={[styles.signal, { color: signal.couleur }]} numberOfLines={1}>
                  {signal.texte}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.titre} numberOfLines={2}>
            {evenement.titre}
          </Text>

          {/* Heure et lieu sur une même ligne quand ils tiennent, sinon l'un sous l'autre */}
          <View style={styles.infos}>
            <View style={styles.info}>
              <Icone nom="horloge" couleur={COULEURS.texteSecondaire} taille={15} />
              <Text style={styles.texteInfo}>{moment}</Text>
            </View>
            <View style={[styles.info, styles.infoLieu]}>
              <Icone nom="epingle" couleur={COULEURS.texteSecondaire} taille={15} />
              <Text style={[styles.texteInfo, styles.texteLieu]} numberOfLines={1}>
                {evenement.lieu.nom}
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    flexDirection: "row",
    gap: 16,
  },
  vignette: {
    width: TAILLE_VIGNETTE,
    // sinon la colonne s'étire sur toute la hauteur de la ligne et
    // l'étiquette descend au bas du texte au lieu du bas de l'affiche
    alignSelf: "flex-start",
    // place pour l'étiquette qui déborde sous l'affiche
    paddingBottom: 8,
  },
  affiche: {
    width: TAILLE_VIGNETTE,
    height: TAILLE_VIGNETTE,
    borderRadius: 14,
  },
  pictogramme: {
    position: "absolute",
    top: 0,
    left: 0,
    width: TAILLE_VIGNETTE,
    height: TAILLE_VIGNETTE,
    alignItems: "center",
    justifyContent: "center",
  },
  zoneEtiquette: {
    position: "absolute",
    left: -4,
    right: -4,
    // à cheval sur le bord bas de l'affiche, comme le badge de la référence
    top: TAILLE_VIGNETTE - 13,
    alignItems: "center",
  },
  etiquette: {
    maxWidth: "100%",
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COULEURS.bordureCarte,
    backgroundColor: COULEURS.fondSombre1,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 11,
    color: COULEURS.texte, // neutre : le violet est réservé aux actions principales
  },
  texte: {
    flex: 1,
    gap: 4,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COULEURS.separateur,
  },
  haut: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 24,
  },
  surtitre: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 13,
    color: COULEURS.texteSecondaire,
  },
  pastille: {
    flexShrink: 0,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: COULEURS.fondChamp,
  },
  signal: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 12,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 17,
    lineHeight: 22,
    color: COULEURS.texte,
  },
  infos: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 14,
    rowGap: 4,
    marginTop: 2,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoLieu: {
    flexShrink: 1,
    maxWidth: "100%",
  },
  texteInfo: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 14,
    color: COULEURS.texteSecondaire,
  },
  texteLieu: {
    flexShrink: 1,
  },
}));
