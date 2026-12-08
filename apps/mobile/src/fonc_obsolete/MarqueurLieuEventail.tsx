import { useEffect, useRef, useState } from "react";
import { Image, Platform, Text, View } from "react-native";
import { Marker } from "react-native-maps";

import { TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import type { GroupeLieu } from "@eventx/shared/utils/carte";
import type { Evenement } from "@eventx/shared/types/evenement";

// Vignette d'affiche (bordure comprise) et boîte totale du marqueur : taille
// fixe, pour que le centre de l'affiche tombe exactement sur le lieu
const VIGNETTE = 60;
const BORDURE = 3;
const LARGEUR = 136;
const HAUTEUR = VIGNETTE + 12 + 36; // affiche, débord de la pile, deux lignes de titre
const MAX_PILE = 3;
// Rotation des affiches empilées (la première est devant, droite)
const ROTATIONS = ["0deg", "-9deg", "9deg"];

interface Props {
  groupe: GroupeLieu;
  selectionne: boolean;
  onPress: () => void;
}

/**
 * Marqueur de la carte de Découvrir : l'affiche du prochain événement du
 * lieu, encadrée de blanc (violet si sélectionné), son titre dessous ; s'il
 * y a plusieurs événements au même endroit, les affiches s'empilent en
 * éventail avec leur nombre. Inspiré de la référence Luma, couleurs EventX.
 * Le parent change la `key` à la sélection : le marqueur est remonté, ce qui
 * relance le suivi de la vue (Android dessine un marqueur personnalisé une
 * fois, en image : sans suivi, l'affiche chargée après coup n'apparaîtrait pas).
 */
export function MarqueurLieuEventail({ groupe, selectionne, onPress }: Props) {
  const styles = useStyles();
  const pile = groupe.evenements.slice(0, MAX_PILE);
  const premier = groupe.evenements[0];
  const nombre = groupe.evenements.length;

  // Android : suivre la vue tant que les affiches chargent, puis la figer
  // (performances). iOS (Apple Maps) affiche une vraie vue, sans ce réglage.
  const [suivre, setSuivre] = useState(true);
  const attendues = pile.filter((e) => e.affiche !== undefined).length;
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

  const libelle =
    nombre > 1
      ? `${nombre} événements à ${premier.lieu.nom}, dont ${premier.titre}`
      : `${premier.titre}, ${premier.lieu.nom}`;

  return (
    <Marker
      coordinate={groupe.coordonnees}
      onPress={onPress}
      tracksViewChanges={Platform.OS === "android" ? suivre : undefined}
      // Centre de l'affiche sur le lieu (Android : ancre ; iOS : décalage)
      anchor={{ x: 0.5, y: (VIGNETTE / 2 + 6) / HAUTEUR }}
      centerOffset={{ x: 0, y: HAUTEUR / 2 - (VIGNETTE / 2 + 6) }}
      zIndex={selectionne ? 10 : 1}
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
                rotation={ROTATIONS[rang]}
                decalage={rang === 0 ? 0 : rang === 1 ? -6 : 6}
                selectionne={selectionne && rang === 0}
                onLoad={surChargement}
              />
            );
          })}
          {nombre > 1 && (
            <View style={styles.compteur}>
              <Text style={styles.texteCompteur}>{nombre}</Text>
            </View>
          )}
        </View>
        {nombre === 1 && (
          <Text style={styles.titre} numberOfLines={2}>
            {premier.titre}
          </Text>
        )}
      </View>
    </Marker>
  );
}

function Vignette({
  evenement,
  rotation,
  decalage,
  selectionne,
  onLoad,
}: {
  evenement: Evenement;
  rotation: string;
  decalage: number;
  selectionne: boolean;
  onLoad: () => void;
}) {
  const styles = useStyles();
  const source =
    typeof evenement.affiche === "string" ? { uri: evenement.affiche } : evenement.affiche;
  return (
    <View
      style={[
        styles.vignette,
        selectionne && styles.vignetteSelectionnee,
        { transform: [{ translateX: decalage }, { rotate: rotation }] },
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
    width: VIGNETTE + 16,
    height: VIGNETTE + 12,
    alignItems: "center",
    justifyContent: "center",
  },
  vignette: {
    position: "absolute",
    width: VIGNETTE,
    height: VIGNETTE,
    borderRadius: 16,
    borderWidth: BORDURE,
    borderColor: COULEURS.blanc,
    backgroundColor: COULEURS.blanc,
    overflow: "hidden",
    boxShadow: "0px 6px 14px rgba(0, 0, 0, 0.35)",
  },
  vignetteSelectionnee: {
    borderColor: COULEURS.violetClair,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 13,
  },
  sansAffiche: {
    alignItems: "center",
    justifyContent: "center",
  },
  initiale: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 22,
    color: COULEURS.blanc,
  },
  compteur: {
    position: "absolute",
    top: 0,
    right: 0,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COULEURS.blanc,
    backgroundColor: COULEURS.violetVif,
    alignItems: "center",
    justifyContent: "center",
  },
  texteCompteur: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 11,
    color: COULEURS.blanc,
  },
  titre: {
    marginTop: 2,
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 12,
    lineHeight: 15,
    color: COULEURS.texte,
    // Halo de la couleur du fond : lisible sur n'importe quelle partie de la carte
    textShadowColor: COULEURS.fondSombre2,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
}));
