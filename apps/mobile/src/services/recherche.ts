/**
 * Recherche d'événements. Aucun endpoint de recherche n'existe encore : on
 * cherche dans les événements à venir fournis par services/evenements.ts
 * (données de démonstration tant que DONNEES_DEMONSTRATION_ACTIVES est vrai,
 * listes vides sinon). Le filtrage ci-dessous imite ce que fera le serveur.
 *
 * Le jour de l'intégration, seul ce fichier change : appel du type
 * `GET evenements/?q=&periode=&categorie=&prix_max=&commune=&page=` (contrat
 * à définir avec le backend, ARC-04), recherche tolérante aux accents et
 * pagination faites côté serveur. Les écrans passent par hooks/useRecherche.
 */
import { commencePar, contientTousLesMots } from "@eventx/shared/utils/correspondance";
import { estCeWeekEnd, joursCalendaires } from "@eventx/shared/utils/format";
import { LIBELLES_CATEGORIE } from "@eventx/shared/utils/recherche";
import { recupererEvenementsAVenir } from "@/services/evenements";
import type { Evenement } from "@eventx/shared/types/evenement";
import type {
  CriteresRecherche,
  FiltresRecherche,
  PeriodeRecherche,
  ResultatsRecherche,
  SuggestionArtiste,
  SuggestionLieu,
  SuggestionsRecherche,
} from "@eventx/shared/types/recherche";

// Taille de chaque groupe de suggestions (maquette A4 : quelques lignes par type)
const LIMITE_ARTISTES = 3;
const LIMITE_EVENEMENTS = 4;
const LIMITE_LIEUX = 3;

// Tout ce sur quoi une recherche peut porter, en un seul texte
function texteIndexe(evenement: Evenement): string {
  return [
    evenement.titre,
    evenement.organisateur ?? "",
    ...evenement.artistes,
    ...evenement.genres,
    LIBELLES_CATEGORIE[evenement.categorie],
    evenement.lieu.nom,
    evenement.lieu.quartier,
    evenement.lieu.ville,
  ].join(" | ");
}

function estDansPeriode(dateIso: string, periode: PeriodeRecherche, maintenant: Date): boolean {
  const jours = joursCalendaires(dateIso, maintenant);
  if (jours < 0) return false;
  switch (periode) {
    case "ce-soir":
      return jours === 0;
    case "ce-week-end":
      return estCeWeekEnd(dateIso, maintenant);
    case "cette-semaine":
      // Jusqu'au dimanche inclus (semaine du lundi au dimanche)
      return jours <= (7 - maintenant.getUTCDay()) % 7;
    case "ce-mois-ci": {
      const date = new Date(dateIso);
      return (
        date.getUTCMonth() === maintenant.getUTCMonth() &&
        date.getUTCFullYear() === maintenant.getUTCFullYear()
      );
    }
  }
}

function respecteFiltres(evenement: Evenement, filtres: FiltresRecherche, maintenant: Date) {
  if (filtres.periode && !estDansPeriode(evenement.dateDebut, filtres.periode, maintenant)) {
    return false;
  }
  if (filtres.categories.length > 0 && !filtres.categories.includes(evenement.categorie)) {
    return false;
  }
  if (filtres.prixMaximum !== null && evenement.prixMinimum > filtres.prixMaximum) {
    return false;
  }
  if (filtres.communes.length > 0 && !filtres.communes.includes(evenement.lieu.quartier)) {
    return false;
  }
  return true;
}

/** Événements correspondant au texte et aux filtres, du plus proche au plus lointain. */
export async function rechercherEvenements(
  criteres: CriteresRecherche,
): Promise<ResultatsRecherche> {
  const maintenant = new Date();
  const evenements = (await recupererEvenementsAVenir()).filter(
    (evenement) =>
      contientTousLesMots(texteIndexe(evenement), criteres.texte) &&
      respecteFiltres(evenement, criteres.filtres, maintenant),
  );
  return { evenements, total: evenements.length };
}

/** Résultats typés pendant la saisie (artistes, événements, lieux), sans filtres. */
export async function suggererRecherche(texte: string): Promise<SuggestionsRecherche> {
  const tous = await recupererEvenementsAVenir();
  const evenements = tous.filter((evenement) =>
    contientTousLesMots(texteIndexe(evenement), texte),
  );

  const artistes = new Map<string, SuggestionArtiste>();
  const lieux = new Map<string, SuggestionLieu>();
  for (const evenement of tous) {
    for (const nom of evenement.artistes) {
      if (!contientTousLesMots(nom, texte)) continue;
      const artiste = artistes.get(nom) ?? { nom, datesAVenir: 0 };
      artiste.datesAVenir += 1;
      artistes.set(nom, artiste);
    }
    const { nom, quartier } = evenement.lieu;
    if (contientTousLesMots(`${nom} ${quartier}`, texte)) {
      const cle = `${nom}|${quartier}`;
      const lieu = lieux.get(cle) ?? { nom, quartier, evenements: 0 };
      lieu.evenements += 1;
      lieux.set(cle, lieu);
    }
  }

  // Les noms qui commencent par la saisie d'abord ("didi" : Didi B avant Kadidi)
  const parPertinence = (a: { nom: string }, b: { nom: string }) =>
    Number(commencePar(b.nom, texte)) - Number(commencePar(a.nom, texte)) ||
    a.nom.localeCompare(b.nom, "fr");

  return {
    texte,
    artistes: [...artistes.values()].sort(parPertinence).slice(0, LIMITE_ARTISTES),
    evenements: evenements.slice(0, LIMITE_EVENEMENTS),
    lieux: [...lieux.values()].sort(parPertinence).slice(0, LIMITE_LIEUX),
    total: evenements.length,
  };
}

/** Communes où des événements sont publiés : la liste suit le catalogue réel. */
export async function recupererCommunes(): Promise<string[]> {
  const communes = new Set((await recupererEvenementsAVenir()).map((e) => e.lieu.quartier));
  return [...communes].sort((a, b) => a.localeCompare(b, "fr"));
}
