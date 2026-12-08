/**
 * Règles d'affichage de la recherche : libellés des filtres, titre des
 * résultats, lecture des paramètres de route. Aucune décision sur les
 * données ici : le tri et le filtrage sont l'affaire du service.
 */
import { formaterMontant } from "./format";
import type { CategorieEvenement } from "../types/evenement";
import type {
  CriteresRecherche,
  FiltresRecherche,
  PeriodeRecherche,
} from "../types/recherche";

// Les résultats typés apparaissent dès la 2e lettre (maquette A4)
export const LONGUEUR_MINIMALE_RECHERCHE = 2;

export const FILTRES_VIDES: FiltresRecherche = {
  periode: null,
  categories: [],
  prixMaximum: null,
  communes: [],
};

export const LIBELLES_PERIODE: Record<PeriodeRecherche, string> = {
  "ce-soir": "Ce soir",
  "ce-week-end": "Ce week-end",
  "cette-semaine": "Cette semaine",
  "ce-mois-ci": "Ce mois-ci",
};

export const LIBELLES_CATEGORIE: Record<CategorieEvenement, string> = {
  concert: "Concerts",
  festival: "Festivals",
  sport: "Sport",
  humour: "Humour",
  theatre: "Théâtre",
  conference: "Conférences",
};

// Paliers de la maquette A7, en FCFA
export const PRIX_MAXIMUM_PROPOSES = [5000, 15000, 30000] as const;

export function libellePrixMaximum(prix: number): string {
  return `${formaterMontant(prix)} FCFA`;
}

/** Raccourcis proposés avant la 2e lettre : un geste, une liste filtrée. */
export const RACCOURCIS: { libelle: string; filtres: FiltresRecherche }[] = [
  { libelle: "Ce soir", filtres: { ...FILTRES_VIDES, periode: "ce-soir" } },
  { libelle: "Ce week-end", filtres: { ...FILTRES_VIDES, periode: "ce-week-end" } },
  { libelle: "Concerts", filtres: { ...FILTRES_VIDES, categories: ["concert"] } },
  { libelle: "Sport", filtres: { ...FILTRES_VIDES, categories: ["sport"] } },
  { libelle: "Jusqu'à 5 000 FCFA", filtres: { ...FILTRES_VIDES, prixMaximum: 5000 } },
];

export interface FiltreActif {
  cle: string;
  libelle: string;
  sans: FiltresRecherche; // les filtres une fois celui-ci retiré
}

/** Une pastille par valeur choisie, chacune retirable seule (maquette A6). */
export function filtresActifs(filtres: FiltresRecherche): FiltreActif[] {
  const actifs: FiltreActif[] = [];
  if (filtres.periode) {
    actifs.push({
      cle: `periode:${filtres.periode}`,
      libelle: LIBELLES_PERIODE[filtres.periode],
      sans: { ...filtres, periode: null },
    });
  }
  for (const categorie of filtres.categories) {
    actifs.push({
      cle: `categorie:${categorie}`,
      libelle: LIBELLES_CATEGORIE[categorie],
      sans: { ...filtres, categories: filtres.categories.filter((c) => c !== categorie) },
    });
  }
  if (filtres.prixMaximum !== null) {
    actifs.push({
      cle: "prix",
      libelle: `Jusqu'à ${libellePrixMaximum(filtres.prixMaximum)}`,
      sans: { ...filtres, prixMaximum: null },
    });
  }
  for (const commune of filtres.communes) {
    actifs.push({
      cle: `commune:${commune}`,
      libelle: commune,
      sans: { ...filtres, communes: filtres.communes.filter((c) => c !== commune) },
    });
  }
  return actifs;
}

/**
 * Le titre dit d'où l'on vient (maquette A6) : « Résultats pour … » après
 * une recherche, « Concerts à Treichville » après un raccourci ou un filtre.
 */
export function titreResultats({ texte, filtres }: CriteresRecherche): string {
  if (texte) return `Résultats pour « ${texte} »`;

  const lieu = filtres.communes.length === 1 ? ` à ${filtres.communes[0]}` : "";
  if (filtres.categories.length === 1) {
    return `${LIBELLES_CATEGORIE[filtres.categories[0]]}${lieu}`;
  }
  if (filtres.periode && filtres.categories.length === 0) {
    return `${LIBELLES_PERIODE[filtres.periode]}${lieu}`;
  }
  return lieu ? `Événements${lieu}` : "Tous les événements";
}

export function libelleNombreEvenements(total: number): string {
  if (total === 0) return "Aucun événement";
  return `${total} événement${total > 1 ? "s" : ""} à venir`;
}

export function memesFiltres(a: FiltresRecherche, b: FiltresRecherche): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

// Valeurs acceptées dans l'URL : tout le reste est ignoré (paramètre non fiable)
const PERIODES = Object.keys(LIBELLES_PERIODE) as PeriodeRecherche[];
const CATEGORIES = Object.keys(LIBELLES_CATEGORIE) as CategorieEvenement[];

/**
 * Paramètres de route de /recherche (forme renvoyée par useLocalSearchParams) :
 * q (texte), quand (PeriodeRecherche), categorie (CategorieEvenement),
 * saisie=1 (ouvre le clavier), filtres=1 (ouvre le panneau de filtres).
 */
export type ParametresRecherche = Record<string, string | string[] | undefined>;

function texteSimple(valeur: string | string[] | undefined): string {
  return typeof valeur === "string" ? valeur.trim() : "";
}

/** Critères de départ à partir des paramètres de route (liens de l'accueil). */
export function criteresDepuisParametres(parametres: ParametresRecherche): CriteresRecherche {
  const quand = texteSimple(parametres.quand) as PeriodeRecherche;
  const categorie = texteSimple(parametres.categorie) as CategorieEvenement;
  return {
    texte: texteSimple(parametres.q).slice(0, 80),
    filtres: {
      ...FILTRES_VIDES,
      periode: PERIODES.includes(quand) ? quand : null,
      categories: CATEGORIES.includes(categorie) ? [categorie] : [],
    },
  };
}
