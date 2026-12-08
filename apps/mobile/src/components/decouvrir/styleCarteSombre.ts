import type { MapStyleElement } from "react-native-maps";

/**
 * Style sombre de Google Maps (Android), aux teintes d'EventX : sur iOS,
 * Apple Maps suit `userInterfaceStyle`, mais Google Maps n'a pas de mode
 * sombre automatique. Couleurs choisies proches de `fondSombre1/2` ; les
 * repères commerciaux sont masqués pour laisser la place aux événements.
 */
export const STYLE_CARTE_SOMBRE: MapStyleElement[] = [
  { elementType: "geometry", stylers: [{ color: "#16111F" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8F86A3" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0B0812" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#C9C1D9" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", stylers: [{ visibility: "on" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#152019" }] },
  { featureType: "poi.park", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2A2238" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3A2E4D" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0D1B33" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4A5A7A" }] },
];
