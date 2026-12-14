import { useEffect, useRef, useState } from "react";
import { Image, Platform, Text, View } from "react-native";
import { Marker } from "react-native-maps";

import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { photoLocale } from "@/lib/photosLocales";
import type { GroupeLieu } from "@eventx/shared/utils/carte";
import { formaterDateCarte } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

// Mesures relevées sur la référence Luma (context/design/carte.mp4, 2026-12-05)
const VIGNETTE = 42; // affiche, bordure comprise
const BORDURE = 2;
const RAYON = 9;

// L'affiche du serveur, sinon la photo d'affiche locale (lib/photosLocales)
function sourceVignette(evenement: Evenement) {
  if (evenement.affiche !== undefined) {
    return typeof evenement.affiche === "string" ? { uri: evenement.affiche } : evenement.affiche;
  }
  return photoLocale(evenement.id);
}
// Pile : la carte de devant à droite, une derrière à gauche, une au-dessus
const DECALAGE_GAUCHE = 24;
const DECALAGE_HAUT = 15;
const LARGEUR_PILE = VIGNETTE + DECALAGE_GAUCHE;
const HAUTEUR_PILE = VIGNETTE + DECALAGE_HAUT;
// Boîte totale à taille fixe, pour que l'ancre tombe toujours au même endroit
const LARGEUR = 130;
const LIGNE = 13; // hauteur d'une ligne de texte
const HAUTEUR = HAUTEUR_PILE + 3 + LIGNE * 3; // pile, titre sur 2 lignes, date
// L'affiche de devant est centrée sur le lieu (verticalement : son milieu)
const CENTRE_AFFICHE = DECALAGE_HAUT + VIGNETTE / 2;
const MAX_PILE = 3;

// Place de chaque affiche dans la pile (rang 0 = devant), en points
const PLACES_PILE = [
  { gauche: DECALAGE_GAUCHE, haut: DECALAGE_HAUT, rotation: "0deg" },
  { gauche: 0, haut: DECALAGE_HAUT + 2, rotation: "-5deg" },
  { gauche: 10, haut: 0, rotation: "3deg" },
];
const PLACE_SEULE = {
  gauche: (LARGEUR_PILE - VIGNETTE) / 2,
  haut: DECALAGE_HAUT,
  rotation: "0deg",
};

interface Props {
  groupe: GroupeLieu; // un lieu, ou plusieurs réunis à ce zoom (Amas)
  selectionne: boolean;
  onPress: () => void;
}

/**
 * Marqueur de la carte de Découvrir, aux mesures de la référence Luma :
 * l'affiche du prochain événement (42 pt, bordure blanche), son titre sur
 * deux lignes au plus, puis sa date, ou « +n de plus » quand plusieurs
 * événements sont réunis (même lieu, ou lieux voisins à ce zoom) ; leurs
 * affiches s'empilent alors, celle de devant à droite. Contour violet quand
 * le lieu est sélectionné (absent de la référence : il relie le marqueur à
 * l'aperçu du bas). Le parent change la `key` à la sélection : le marqueur
 * est remonté, ce qui relance le suivi de la vue (Android dessine un
 * marqueur personnalisé une fois, en image : sans suivi, l'affiche chargée
 * après coup n'apparaîtrait pas). Ancienne version : fonc_obsolete/MarqueurLieuEventail.
 */
export function MarqueurLieu({ groupe, selectionne, onPress }: Props) {
  const styles = useStyles();
  const pile = groupe.evenements.slice(0, MAX_PILE);
  const premier = groupe.evenements[0];
  const nombre = groupe.evenements.length;

  // Android : suivre la vue tant que les affiches chargent, puis la figer
  // (performances). iOS (Apple Maps) affiche une vraie vue, sans ce réglage.
  const [suivre, setSuivre] = useState(true);
  const attendues = pile.filter((e) => sourceVignette(e) !== undefined).length;
  const chargees = useRef(0);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    // Filet : on fige au plus tard après 4 s (affiche distante qui n'arrive pas)
    const filet = setTimeout(() => setSuivre(false), attendues === 0 ? 300 : 4000);
    return () => {
      clearTimeout(filet);
      if (minuterie.current) clearTimeout(minuterie.current);
    };
  }, [attendues]);
  function surChargement() {
    chargees.current += 1;
    if (chargees.current >= attendues) {
      // Laisse le temps à la vue de se peindre avant d'en prendre l'image
      minuterie.current = setTimeout(() => setSuivre(false), 300);
    }
  }

  const memeLieu = groupe.evenements.every((e) => e.lieu.nom === premier.lieu.nom);
  const libelle =
    nombre === 1
      ? `${premier.titre}, ${premier.lieu.nom}, ${formaterDateCarte(premier.dateDebut)}`
      : memeLieu
        ? `${nombre} événements à ${premier.lieu.nom}, dont ${premier.titre}`
        : `${nombre} événements dans cette zone, dont ${premier.titre}. Toucher pour zoomer`;

  return (
    <Marker
      coordinate={groupe.coordonnees}
      onPress={onPress}
      tracksViewChanges={Platform.OS === "android" ? suivre : undefined}
      // Centre de l'affiche de devant sur le lieu (Android : ancre ; iOS : décalage)
      anchor={{ x: 0.5, y: CENTRE_AFFICHE / HAUTEUR }}
      centerOffset={{ x: 0, y: HAUTEUR / 2 - CENTRE_AFFICHE }}
      // Les plus gros amas passent devant ; le lieu sélectionné, devant tout
      zIndex={selectionne ? 100000 : nombre}
      accessibilityLabel={libelle}
    >
      <View style={styles.boite} collapsable={false}>
        <View style={styles.pile}>
          {/* Dessinées de l'arrière vers l'avant : la première reste devant */}
          {[...pile].reverse().map((evenement, indexInverse) => {
            const rang = pile.length - 1 - indexInverse;
            return (
              <Vignette
                key={evenement.id}
                evenement={evenement}
                place={pile.length === 1 ? PLACE_SEULE : PLACES_PILE[rang]}
                selectionne={selectionne && rang === 0}
                onLoad={surChargement}
              />
            );
          })}
        </View>
        <Text style={styles.titre} numberOfLines={2}>
          {premier.titre}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {nombre > 1 ? `+${nombre - 1} de plus` : formaterDateCarte(premier.dateDebut)}
        </Text>
      </View>
    </Marker>
  );
}

function Vignette({
  evenement,
  place,
  selectionne,
  onLoad,
}: {
  evenement: Evenement;
  place: { gauche: number; haut: number; rotation: string };
  selectionne: boolean;
  onLoad: () => void;
}) {
  const styles = useStyles();
  const source = sourceVignette(evenement);
  return (
    <View
      style={[
        styles.vignette,
        selectionne && styles.vignetteSelectionnee,
        // Fond = couleur d'ambiance de l'affiche, visible pendant son
        // chargement (avant : carrés blancs vides, refonte P0 du 2026-12-08)
        { backgroundColor: evenement.couleurAmbiance },
        { left: place.gauche, top: place.haut, transform: [{ rotate: place.rotation }] },
      ]}
    >
      {source !== undefined ? (
        // Image de React Native (et non expo-image) : plus fiable dans le
        // dessin en image des marqueurs Android
        <Image source={source} style={styles.image} resizeMode="cover" onLoad={onLoad} />
      ) : (
        // Sans affiche : sa couleur d'ambiance et l'initiale, jamais d'image inventée
        <View style={[styles.image, styles.sansAffiche, { backgroundColor: evenement.couleurAmbiance }]}>
          <Text style={styles.initiale}>{evenement.titre.charAt(0)}</Text>
        </View>
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  boite: {
    width: LARGEUR,
    height: HAUTEUR,
    alignItems: "center",
  },
  pile: {
    width: LARGEUR_PILE,
    height: HAUTEUR_PILE,
  },
  vignette: {
    position: "absolute",
    width: VIGNETTE,
    height: VIGNETTE,
    borderRadius: RAYON,
    borderWidth: BORDURE,
    borderColor: COULEURS.blanc,
    backgroundColor: COULEURS.fondSombre1,
    overflow: "hidden",
    boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.35)",
  },
  vignetteSelectionnee: {
    borderColor: COULEURS.violetClair,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: RAYON - BORDURE,
  },
  sansAffiche: {
    alignItems: "center",
    justifyContent: "center",
  },
  initiale: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.blanc,
  },
  titre: {
    marginTop: ESPACEMENTS.xs,
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 11, // hors échelle : étiquette de carte, mesurée sur la référence
    lineHeight: LIGNE,
    color: COULEURS.texte,
    // Halo de la couleur du fond : lisible sur n'importe quelle partie de la carte
    textShadowColor: COULEURS.fondSombre2,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  detail: {
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 11, // hors échelle : étiquette de carte
    lineHeight: LIGNE,
    color: COULEURS.texte,
    textShadowColor: COULEURS.fondSombre2,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
}));
