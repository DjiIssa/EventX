import { useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import MapView, { type MapPressEvent, type Region } from "react-native-maps";
import { useReducedMotion } from "react-native-reanimated";

import { BoutonCarte } from "@/components/decouvrir/BoutonCarte";
import { MarqueurLieu } from "@/components/decouvrir/MarqueurLieu";
import { STYLE_CARTE_SOMBRE } from "@/components/decouvrir/styleCarteSombre";
import { VoileCarte } from "@/components/ui/VoileCarte";
import { GLOBE_DECOUVRIR_ACTIF } from "@/constants/fonctionnalites";
import { useNomTheme } from "@/hooks/useTheme";
import {
  doitAfficherGlobe,
  ECART_VILLE,
  regionEnglobante,
  regionMonde,
  regrouperSelonZoom,
  type Amas,
  type GroupeLieu,
} from "@eventx/shared/utils/carte";
import type { Coordonnees } from "@eventx/shared/types/evenement";

// Faux sur le web (CarteDecouverte.web.tsx) : Découvrir y reste en liste
export const CARTE_DISPONIBLE = true;

// Le globe n'existe que sur Apple Maps, avec les types de carte « flyover »
// (react-native-maps n'expose pas le relief réaliste du plan standard).
// Google Maps (Android) reste plat : la carte s'y incline seulement.
// Globe et plongée commandés par GLOBE_DECOUVRIR_ACTIF (coupés en P0, remis le 2026-12-08).
const GLOBE_POSSIBLE = GLOBE_DECOUVRIR_ACTIF && Platform.OS === "ios";
// Plongée d'arrivée : la carte s'ouvre sur le monde puis descend sur la ville
const ALTITUDE_GLOBE = 20_000_000; // mètres (Apple Maps)
const ZOOM_MONDE = 1.5; // niveau de zoom (Google Maps)
const ATTENTE_PLONGEE = 500; // ms : le temps de voir le globe avant de plonger
const DUREE_PLONGEE = 2600;

interface Props {
  groupes: GroupeLieu[]; // tous les lieux connus, toutes villes (visibles du globe)
  cadrage: Coordonnees[]; // lieux de la ville choisie : cadrent la caméra
  ville: string;
  selection: string | null; // clé du lieu sélectionné
  onSelection: (cle: string | null) => void;
  basCommandes: number; // distance au bas de l'écran du bouton Recentrer
}

/**
 * Carte plein écran de Découvrir (react-native-maps : Apple Maps sur iOS,
 * Google Maps sur Android), d'après la référence Luma (context/design/carte.mp4).
 * - Avec GLOBE_DECOUVRIR_ACTIF (actif ; coupé en P0 puis remis le
 *   2026-12-08) : ouverture sur le globe puis
 *   plongée vers la ville (fondu direct si « réduire les animations »), et
 *   sur iOS, dézoomer loin rend le globe (imagerie satellite). Sans lui :
 *   ouverture directe sur la ville, en plan.
 * - Les lieux trop proches à l'écran se réunissent en un marqueur
 *   « +n de plus » ; le toucher zoome pour les séparer. Toucher un lieu seul
 *   ouvre son aperçu.
 * - Inclinaison 3D et rotation à deux doigts ; Recentrer remet la carte
 *   droite (nord en haut, à plat).
 * Aucune géolocalisation : « autour de toi » = la ville choisie (expo-location
 * n'est pas installé). Web : CarteDecouverte.web.tsx.
 */
export function CarteDecouverte({
  groupes,
  cadrage,
  ville,
  selection,
  onSelection,
  basCommandes,
}: Props) {
  const sombre = useNomTheme() === "sombre";
  const ecran = useWindowDimensions();
  const reduireAnimations = useReducedMotion();
  const refCarte = useRef<MapView>(null);

  const regionCible = regionEnglobante(cadrage, ville);
  // Recadrage seulement quand la cible change vraiment (pas à chaque rendu)
  const cleCible = [regionCible.latitude, regionCible.longitude, regionCible.latitudeDelta]
    .map((valeur) => valeur.toFixed(4))
    .join("|");
  const refCible = useRef(regionCible);
  useEffect(() => {
    refCible.current = regionCible;
  });

  // Décidés une fois, à l'ouverture de la carte
  const [plongee] = useState(GLOBE_DECOUVRIR_ACTIF && !reduireAnimations);
  // Faux tant que la carte n'a pas fini de charger (voile par-dessus)
  const [prete, setPrete] = useState(false);
  const [vue, setVue] = useState<Region>(() =>
    plongee
      ? regionMonde({ latitude: regionCible.latitude, longitude: regionCible.longitude })
      : regionCible,
  );
  const [globe, setGlobe] = useState(GLOBE_POSSIBLE && plongee);

  // Changement de ville (ou arrivée des données) : on recadre. La première
  // cible est celle de l'ouverture ; comparer à la dernière cible servie
  // (plutôt qu'un drapeau « premier rendu ») reste juste si l'effet est
  // rejoué en développement.
  const derniereCible = useRef(cleCible);
  useEffect(() => {
    if (derniereCible.current === cleCible) return;
    derniereCible.current = cleCible;
    refCarte.current?.animateToRegion(refCible.current, 500);
  }, [cleCible]);

  const plongeeLancee = useRef(false);
  const minuteriePlongee = useRef<ReturnType<typeof setTimeout> | null>(null);
  const minuterieRecentrage = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (minuteriePlongee.current) clearTimeout(minuteriePlongee.current);
      if (minuterieRecentrage.current) clearTimeout(minuterieRecentrage.current);
    },
    [],
  );
  function surCartePrete() {
    setPrete(true);
    if (!plongee || plongeeLancee.current) return;
    plongeeLancee.current = true;
    minuteriePlongee.current = setTimeout(() => {
      refCarte.current?.animateToRegion(refCible.current, DUREE_PLONGEE);
    }, ATTENTE_PLONGEE);
  }

  function surChangementVue(region: Region) {
    setVue(region);
    if (GLOBE_POSSIBLE) setGlobe((actuel) => doitAfficherGlobe(actuel, region.longitudeDelta));
  }

  // Un grand saut (depuis le globe) mérite plus de temps qu'un petit
  function dureeDepuisVue(courte: number) {
    return vue.longitudeDelta > 10 ? 1400 : courte;
  }

  // Pas de boussole système (elle tomberait sous le bouton liste / carte) :
  // Recentrer remet d'abord le nord en haut et la carte à plat, puis recadre
  // la ville. Les deux animations à la suite, sinon la seconde coupe la première.
  function recentrer() {
    if (minuterieRecentrage.current) clearTimeout(minuterieRecentrage.current);
    refCarte.current?.animateCamera({ heading: 0, pitch: 0 }, { duration: 250 });
    minuterieRecentrage.current = setTimeout(() => {
      refCarte.current?.animateToRegion(refCible.current, dureeDepuisVue(450));
    }, 260);
  }

  function surAppuiCarte(evenement: MapPressEvent) {
    // iOS signale aussi l'appui sur un marqueur à la carte : on l'ignore
    if (evenement.nativeEvent.action === "marker-press") return;
    onSelection(null);
  }

  function choisir(element: Amas) {
    if (element.lieux.length > 1) {
      // Plusieurs lieux réunis à ce zoom : on zoome pour les séparer
      onSelection(null);
      const englobante = regionEnglobante(
        element.lieux.map((lieu) => lieu.coordonnees),
        ville,
      );
      // Lieux encore confondus à cette échelle : on zoome franchement sur l'amas
      const cible =
        englobante.longitudeDelta < vue.longitudeDelta * 0.8
          ? englobante
          : {
              ...element.coordonnees,
              latitudeDelta: vue.latitudeDelta / 4,
              longitudeDelta: vue.longitudeDelta / 4,
            };
      refCarte.current?.animateToRegion(cible, dureeDepuisVue(450));
      return;
    }
    const lieu = element.lieux[0];
    onSelection(lieu.cle);
    // Au plus l'échelle d'une ville ; le lieu un peu au-dessus du milieu,
    // car l'aperçu occupe le bas
    const ecartLatitude = Math.min(vue.latitudeDelta, ECART_VILLE);
    const ecartLongitude = Math.min(vue.longitudeDelta, ECART_VILLE);
    refCarte.current?.animateToRegion(
      {
        latitude: lieu.coordonnees.latitude - ecartLatitude * 0.18,
        longitude: lieu.coordonnees.longitude,
        latitudeDelta: ecartLatitude,
        longitudeDelta: ecartLongitude,
      },
      dureeDepuisVue(350),
    );
  }

  const amas = regrouperSelonZoom(groupes, vue, {
    largeur: ecran.width,
    hauteur: ecran.height,
  });

  return (
    <View style={StyleSheet.absoluteFill}>
      <MapView
        ref={refCarte}
        style={StyleSheet.absoluteFill}
        mapType={GLOBE_POSSIBLE && globe ? "hybridFlyover" : "standard"}
        initialRegion={plongee ? undefined : regionCible}
        initialCamera={
          plongee
            ? {
                center: { latitude: regionCible.latitude, longitude: regionCible.longitude },
                altitude: ALTITUDE_GLOBE,
                zoom: ZOOM_MONDE,
                heading: 0,
                pitch: 0,
              }
            : undefined
        }
        userInterfaceStyle={sombre ? "dark" : "light"}
        customMapStyle={Platform.OS === "android" && sombre ? STYLE_CARTE_SOMBRE : undefined}
        rotateEnabled
        pitchEnabled
        toolbarEnabled={false}
        showsCompass={false}
        onMapReady={surCartePrete}
        onPress={surAppuiCarte}
        onRegionChangeComplete={surChangementVue}
        accessibilityLabel={`Carte des événements, centrée sur ${ville}`}
      >
        {amas.map((element) => {
          const selectionne = element.lieux.length === 1 && element.cle === selection;
          return (
            <MarqueurLieu
              // Clé liée à la sélection : remonte le marqueur pour redessiner son contour
              key={`${element.cle}:${selectionne ? "s" : "n"}`}
              groupe={element}
              selectionne={selectionne}
              onPress={() => choisir(element)}
            />
          );
        })}
      </MapView>

      <VoileCarte pret={prete} />

      {/* Caché sous l'aperçu d'un lieu, qui occupe le même coin */}
      {selection === null && (
        <BoutonCarte
          icone="recentrer"
          libelle={`Remettre la carte droite et la recentrer sur ${ville}`}
          onPress={recentrer}
          style={[styles.recentrer, { bottom: basCommandes }]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  recentrer: {
    position: "absolute",
    right: 16,
  },
});
