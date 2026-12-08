import { Image } from "expo-image";

// SVG à trait blanc, recolorés par `tintColor`
const ICONES = {
  maison: require("@/assets/images/icones/maison.svg"),
  loupe: require("@/assets/images/icones/loupe.svg"),
  scan: require("@/assets/images/icones/scan.svg"),
  billet: require("@/assets/images/icones/billet.svg"),
  profil: require("@/assets/images/icones/profil.svg"),
  coeur: require("@/assets/images/icones/coeur.svg"),
  coeurPlein: require("@/assets/images/icones/coeur-plein.svg"),
  cloche: require("@/assets/images/icones/cloche.svg"),
  filtres: require("@/assets/images/icones/filtres.svg"),
  croix: require("@/assets/images/icones/croix.svg"),
  coche: require("@/assets/images/icones/coche.svg"),
  chevron: require("@/assets/images/icones/chevron.svg"),
  repere: require("@/assets/images/icones/repere.svg"),
  calendrier: require("@/assets/images/icones/calendrier.svg"),
  horloge: require("@/assets/images/icones/horloge.svg"),
  partage: require("@/assets/images/icones/partage.svg"),
  accessibilite: require("@/assets/images/icones/accessibilite.svg"),
  interdit: require("@/assets/images/icones/interdit.svg"),
  identite: require("@/assets/images/icones/identite.svg"),
  epingle: require("@/assets/images/icones/epingle.svg"),
  flecheDroite: require("@/assets/images/icones/fleche-droite.svg"),
  flecheGauche: require("@/assets/images/icones/fleche-gauche.svg"),
  chevronDroite: require("@/assets/images/icones/chevron-droite.svg"),
  //Onglet Decouvrir
  boussole: require("@/assets/images/icones/boussole.svg"),
  // Carte de Découvrir
  recentrer: require("@/assets/images/icones/recentrer.svg"),
  liste: require("@/assets/images/icones/liste.svg"),
  carte: require("@/assets/images/icones/carte.svg"),
  // Choix du thème (Profil)
  soleil: require("@/assets/images/icones/soleil.svg"),
  lune: require("@/assets/images/icones/lune.svg"),
  telephone: require("@/assets/images/icones/telephone.svg"),
  // Catégories d'événements (raccourcis de l'Accueil)
  musique: require("@/assets/images/icones/musique.svg"),
  festival: require("@/assets/images/icones/festival.svg"),
  sport: require("@/assets/images/icones/sport.svg"),
  humour: require("@/assets/images/icones/humour.svg"),
  theatre: require("@/assets/images/icones/theatre.svg"),
  // Création d'événement (2026-12-08)
  plus: require("@/assets/images/icones/plus.svg"),
  photo: require("@/assets/images/icones/photo.svg"),
  texte: require("@/assets/images/icones/texte.svg"),
  globe: require("@/assets/images/icones/globe.svg"),
  personnes: require("@/assets/images/icones/personnes.svg"),
} as const;

export type NomIcone = keyof typeof ICONES;

interface Props {
  nom: NomIcone;
  couleur: string;
  taille?: number;
}

export function Icone({ nom, couleur, taille = 22 }: Props) {
  return (
    <Image
      source={ICONES[nom]}
      tintColor={couleur}
      style={{ width: taille, height: taille }}
      contentFit="contain"
      accessible={false}
    />
  );
}
