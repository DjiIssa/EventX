/**
 * Géométrie de la carte de Découvrir : fonctions pures (aucun import React
 * Native), testables seules.
 */
import { coordonneesLieu } from "./evenement";
import type { Coordonnees, Evenement } from "../types/evenement";

// Centre approximatif de chaque ville proposée, pour cadrer la carte quand
// aucun événement de la ville n'a de position. Sert à placer la caméra,
// JAMAIS à positionner un événement (pas de point inventé).
export const CENTRES_VILLES: Record<string, Coordonnees> = {
  Abidjan: { latitude: 5.345, longitude: -4.024 },
  Bouaké: { latitude: 7.69, longitude: -5.03 },
  Yamoussoukro: { latitude: 6.82, longitude: -5.276 },
  "San-Pédro": { latitude: 4.748, longitude: -6.636 },
  Korhogo: { latitude: 9.458, longitude: -5.63 },
  Daloa: { latitude: 6.877, longitude: -6.45 },
};

// Écart de la vue sur une ville entière, et sur un seul lieu (en degrés)
export const ECART_VILLE = 0.18;
export const ECART_LIEU = 0.04;

// Précision du regroupement : 4 décimales ≈ 11 m (même bâtiment)
const DECIMALES_LIEU = 4;

export interface GroupeLieu {
  cle: string; // position arrondie, stable entre deux rendus
  coordonnees: Coordonnees;
  evenements: Evenement[]; // du plus proche au plus lointain
}

export interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

/**
 * Regroupe les événements qui ont lieu au même endroit (un marqueur par
 * lieu, affiches empilées) et met de côté ceux sans position fiable : ils
 * restent dans la liste, jamais sur la carte.
 */
export function grouperParLieu(evenements: Evenement[]): {
  groupes: GroupeLieu[];
  sansPosition: Evenement[];
} {
  const parCle = new Map<string, GroupeLieu>();
  const sansPosition: Evenement[] = [];

  const tries = [...evenements].sort(parDate);
  for (const evenement of tries) {
    const position = coordonneesLieu(evenement.lieu);
    if (!position) {
      sansPosition.push(evenement);
      continue;
    }
    const cle = `${position.latitude.toFixed(DECIMALES_LIEU)},${position.longitude.toFixed(DECIMALES_LIEU)}`;
    const groupe = parCle.get(cle);
    if (groupe) groupe.evenements.push(evenement);
    else parCle.set(cle, { cle, coordonnees: position, evenements: [evenement] });
  }
  return { groupes: [...parCle.values()], sansPosition };
}

// Du plus proche au plus lointain
function parDate(a: Evenement, b: Evenement): number {
  return new Date(a.dateDebut).getTime() - new Date(b.dateDebut).getTime();
}

/**
 * Vue qui montre toute la ville, sur son centre. Lieu sans centre connu (pays
 * entier, « Tout ») : le monde, tourné vers l'Afrique de l'Ouest, plutôt
 * qu'une ville qui ne serait pas la bonne.
 */
export function regionVille(ville: string): Region {
  const centre = CENTRES_VILLES[ville];
  if (!centre) return regionMonde(CENTRES_VILLES.Abidjan);
  return { ...centre, latitudeDelta: ECART_VILLE, longitudeDelta: ECART_VILLE };
}

/**
 * Vue qui englobe toutes les positions, avec une marge de 40 % (les affiches
 * débordent de leur point). Un seul lieu : vue de quartier. Aucun : la ville.
 */
export function regionEnglobante(positions: Coordonnees[], ville: string): Region {
  if (positions.length === 0) return regionVille(ville);
  const latitudes = positions.map((p) => p.latitude);
  const longitudes = positions.map((p) => p.longitude);
  const [latMin, latMax] = [Math.min(...latitudes), Math.max(...latitudes)];
  const [lonMin, lonMax] = [Math.min(...longitudes), Math.max(...longitudes)];
  return {
    latitude: (latMin + latMax) / 2,
    longitude: (lonMin + lonMax) / 2,
    latitudeDelta: Math.max((latMax - latMin) * 1.4, ECART_LIEU),
    longitudeDelta: Math.max((lonMax - lonMin) * 1.4, ECART_LIEU),
  };
}

// --- Globe et regroupements selon le zoom (référence Luma, 2026-12-05) ---

/** Vue du monde entier centrée sur un point : départ de la plongée d'arrivée. */
export function regionMonde(centre: Coordonnees): Region {
  return { ...centre, latitudeDelta: 140, longitudeDelta: 360 };
}

// iOS : au-delà de cet écart de longitude (en degrés) la carte passe en
// globe, et elle revient au plan en deçà du second. L'écart entre les deux
// seuils évite un va-et-vient quand la vue s'arrête autour d'une seule valeur.
export const SEUIL_GLOBE_ENTREE = 60;
export const SEUIL_GLOBE_SORTIE = 30;

export function doitAfficherGlobe(globeActuel: boolean, ecartLongitude: number): boolean {
  return globeActuel ? ecartLongitude > SEUIL_GLOBE_SORTIE : ecartLongitude > SEUIL_GLOBE_ENTREE;
}

/** Un marqueur de la carte : un ou plusieurs lieux trop proches à ce zoom. */
export interface Amas extends GroupeLieu {
  lieux: GroupeLieu[]; // un seul : marqueur d'un lieu (aperçu au toucher)
}

// Emprise d'un marqueur à l'écran, en points (pile d'affiches et texte) :
// deux lieux plus proches que cela à l'écran se rejoignent en un seul marqueur
const EMPRISE_LARGEUR = 72;
const EMPRISE_HAUTEUR = 64;

/**
 * Réunit les lieux qui se chevaucheraient à l'écran pour la vue donnée
 * (« +253 de plus » vu du globe, puis séparation en zoomant). Chaque lieu,
 * dans l'ordre de son prochain événement, rejoint le premier amas assez
 * proche, sinon en ouvre un : l'amas reste posé sur le lieu de l'événement
 * le plus proche dans le temps, jamais sur un point moyen (qui pourrait
 * tomber dans la mer). Suffisant pour quelques centaines de lieux ; au-delà,
 * le regroupement devra venir du serveur.
 */
export function regrouperSelonZoom(
  groupes: GroupeLieu[],
  vue: Region,
  ecran: { largeur: number; hauteur: number },
): Amas[] {
  const seuilLongitude = (vue.longitudeDelta / ecran.largeur) * EMPRISE_LARGEUR;
  const seuilLatitude = (vue.latitudeDelta / ecran.hauteur) * EMPRISE_HAUTEUR;
  const amas: Amas[] = [];

  for (const groupe of groupes) {
    const voisin = amas.find(
      (candidat) =>
        Math.abs(candidat.coordonnees.latitude - groupe.coordonnees.latitude) < seuilLatitude &&
        ecartLongitude(candidat.coordonnees.longitude, groupe.coordonnees.longitude) <
          seuilLongitude,
    );
    if (voisin) {
      voisin.lieux.push(groupe);
      voisin.evenements.push(...groupe.evenements);
    } else {
      amas.push({
        cle: groupe.cle,
        coordonnees: groupe.coordonnees,
        evenements: [...groupe.evenements],
        lieux: [groupe],
      });
    }
  }

  for (const element of amas) {
    element.evenements.sort(parDate);
    if (element.lieux.length > 1) element.cle = `${element.cle}+${element.lieux.length}`;
  }
  return amas;
}

// Écart entre deux longitudes, par le plus court côté du globe (180 / -180)
function ecartLongitude(a: number, b: number): number {
  const ecart = Math.abs(a - b) % 360;
  return ecart > 180 ? 360 - ecart : ecart;
}
