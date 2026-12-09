import { Link, type Href } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE, type Couleurs } from "@/constants/theme";
import { useEffetPression } from "@/hooks/useEffetPression";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { estComplet, estPresqueComplet } from "@eventx/shared/utils/evenement";
import { formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

// Exportée pour le squelette de la ligne (SqueletteLigneEvenement)
export const TAILLE_VIGNETTE_LIGNE = 84;
const TAILLE_VIGNETTE = TAILLE_VIGNETTE_LIGNE;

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
  // Destination, par défaut la page de l'événement (ex. archive : le billet)
  lien?: Href;
  etiquette?: string; // posée sur le bas de la vignette, ex. "2 billets"
  signal?: SignalLigne; // pastille à droite du surtitre
  quand?: string; // remplace l'heure seule, ex. "Sam 28 nov · 20h"
}

/**
 * Ligne d'événement des listes de l'Accueil et de Découvrir (inspirée de la
 * référence Luma, adaptée à EventX) : vignette carrée à gauche, texte à
 * droite, simple trait de séparation sous le texte, sans carte ni fond.
 * Surtitre : l'organisateur, à défaut le premier genre (jamais inventé).
 *
 * La ligne ouvre elle-même la page de l'événement (refonte P3, 2026-12-08) :
 * un Link, pour que la vignette « zoome » jusqu'à l'affiche de la page
 * (Link.AppleZoom, iOS 18 et plus, API alpha d'Expo Router ; ailleurs,
 * navigation habituelle). Cible : Link.AppleZoomTarget dans EnTeteEvenement.
 */
export function LigneEvenement({ evenement, lien, etiquette, signal, quand }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { styleAnime, surPressionDebut, surPressionFin } = useEffetPression(0.6);
  const surtitre = evenement.organisateur ?? evenement.genres[0];
  const moment = quand ?? formaterHeure(evenement.dateDebut);

  const libelle = [etiquette, evenement.titre, moment, evenement.lieu.nom, signal?.texte]
    .filter(Boolean)
    .join(", ");

  return (
    <Link href={lien ?? { pathname: "/evenements/[id]", params: { id: evenement.id } }} asChild>
    <Pressable
      onPressIn={surPressionDebut}
      onPressOut={surPressionFin}
      accessibilityRole="button"
      accessibilityLabel={libelle}
    >
      <Animated.View style={[styles.ligne, styleAnime]}>
        <View style={styles.vignette}>
          {/* Sans affiche : vignette typographique (l'ancien pictogramme de
              catégorie est archivé dans fonc_obsolete/PictogrammeCategorie.tsx) */}
          <Link.AppleZoom>
            <View style={styles.affiche}>
              <AfficheEvenement evenement={evenement} vignette style={styles.affiche} />
            </View>
          </Link.AppleZoom>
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
    </Link>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    flexDirection: "row",
    gap: ESPACEMENTS.md,
  },
  vignette: {
    width: TAILLE_VIGNETTE,
    // sinon la colonne s'étire sur toute la hauteur de la ligne et
    // l'étiquette descend au bas du texte au lieu du bas de l'affiche
    alignSelf: "flex-start",
    // place pour l'étiquette qui déborde sous l'affiche
    paddingBottom: ESPACEMENTS.sm,
  },
  affiche: {
    width: TAILLE_VIGNETTE,
    height: TAILLE_VIGNETTE,
    borderRadius: RAYONS.moyen,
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
    paddingHorizontal: ESPACEMENTS.sm,
    paddingVertical: ESPACEMENTS.xs,
    borderRadius: RAYONS.petit,
    borderWidth: 1,
    borderColor: COULEURS.bordureCarte,
    backgroundColor: COULEURS.fondSombre1,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.label,
    color: COULEURS.texte, // neutre : le violet est réservé aux actions principales
  },
  texte: {
    flex: 1,
    gap: ESPACEMENTS.xs,
    paddingBottom: ESPACEMENTS.md,
    borderBottomWidth: 1,
    borderBottomColor: COULEURS.separateur,
  },
  haut: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    minHeight: 24,
  },
  surtitre: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  pastille: {
    flexShrink: 0,
    paddingHorizontal: ESPACEMENTS.sm,
    paddingVertical: ESPACEMENTS.xs,
    borderRadius: RAYONS.petit,
    backgroundColor: COULEURS.fondChamp,
  },
  signal: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.label,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titreCarte,
    lineHeight: 23,
    color: COULEURS.texte,
  },
  infos: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: ESPACEMENTS.md,
    rowGap: ESPACEMENTS.xs,
    marginTop: ESPACEMENTS.xxs,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  infoLieu: {
    flexShrink: 1,
    maxWidth: "100%",
  },
  texteInfo: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  texteLieu: {
    flexShrink: 1,
  },
}));
