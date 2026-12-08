/**
 * Formatage des prix et des dates pour l'affichage.
 * Abidjan est à UTC+0 sans heure d'été : on lit les dates avec les getters
 * UTC, sans dépendre d'Intl (support des fuseaux inégal selon les moteurs JS).
 */

const JOURS_COURTS = ["DIM", "LUN", "MAR", "MER", "JEU", "VEN", "SAM"];
const JOURS_LONGS = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];
const MOIS_COURTS = [
  "JANV",
  "FÉVR",
  "MARS",
  "AVR",
  "MAI",
  "JUIN",
  "JUIL",
  "AOÛT",
  "SEPT",
  "OCT",
  "NOV",
  "DÉC",
];
const MOIS_LONGS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

const MS_PAR_JOUR = 24 * 60 * 60 * 1000;

// 12000 → "12 000" (espace insécable fine, comme en typographie française)
export function formaterMontant(montant: number): string {
  return String(Math.round(montant)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// "20h30" ; "21h" quand les minutes sont nulles
export function formaterHeure(dateIso: string): string {
  const date = new Date(dateIso);
  const minutes = date.getUTCMinutes();
  return `${date.getUTCHours()}h${minutes ? String(minutes).padStart(2, "0") : ""}`;
}

// Pastille de date des cartes : { jour: "28", mois: "SEPT" }
export function formaterPastilleDate(dateIso: string) {
  const date = new Date(dateIso);
  return {
    jour: String(date.getUTCDate()),
    mois: MOIS_COURTS[date.getUTCMonth()],
  };
}

// "VEN 26 · 21H00"
export function formaterJourHeure(dateIso: string): string {
  const date = new Date(dateIso);
  const heure = `${String(date.getUTCHours()).padStart(2, "0")}H${String(date.getUTCMinutes()).padStart(2, "0")}`;
  return `${JOURS_COURTS[date.getUTCDay()]} ${date.getUTCDate()} · ${heure}`;
}

// "Samedi 17 octobre 2026"
export function formaterDateLongue(dateIso: string): string {
  const date = new Date(dateIso);
  return `${JOURS_LONGS[date.getUTCDay()]} ${date.getUTCDate()} ${MOIS_LONGS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

// "Sam 17 oct" (suggestions de recherche, où l'heure n'a pas sa place)
export function formaterDateCourte(dateIso: string): string {
  const date = new Date(dateIso);
  const jour = JOURS_LONGS[date.getUTCDay()].slice(0, 3);
  return `${jour} ${date.getUTCDate()} ${MOIS_COURTS[date.getUTCMonth()].toLowerCase()}`;
}

// En-tête d'un groupe de jour : { date: "24 novembre", jour: "mardi" }
export function formaterEnTeteJour(dateIso: string) {
  const date = new Date(dateIso);
  return {
    date: `${date.getUTCDate()} ${MOIS_LONGS[date.getUTCMonth()]}`,
    jour: JOURS_LONGS[date.getUTCDay()].toLowerCase(),
  };
}

// Nombre de jours calendaires entre aujourd'hui et la date (0 = aujourd'hui)
export function joursCalendaires(dateIso: string, maintenant: Date): number {
  const cible = new Date(dateIso);
  const debutCible = Date.UTC(cible.getUTCFullYear(), cible.getUTCMonth(), cible.getUTCDate());
  const debutJour = Date.UTC(
    maintenant.getUTCFullYear(),
    maintenant.getUTCMonth(),
    maintenant.getUTCDate(),
  );
  return Math.round((debutCible - debutJour) / MS_PAR_JOUR);
}

/**
 * Date sous l'affiche d'un événement sur la carte de Découvrir, courte comme
 * sur la référence Luma : "Aujourd'hui, 21h", "Demain, 20h30",
 * "sam. 19 déc., 21h", et l'année seulement si ce n'est pas l'année en
 * cours : "ven. 15 janv. 2027, 9h".
 */
export function formaterDateCarte(dateIso: string, maintenant: Date = new Date()): string {
  const date = new Date(dateIso);
  const heure = formaterHeure(dateIso);
  const jours = joursCalendaires(dateIso, maintenant);
  if (jours === 0) return `Aujourd'hui, ${heure}`;
  if (jours === 1) return `Demain, ${heure}`;

  const annee =
    date.getUTCFullYear() !== maintenant.getUTCFullYear() ? ` ${date.getUTCFullYear()}` : "";
  return `${jourMoisAbreges(date)}${annee}, ${heure}`;
}

// "sam. 19 déc." : point d'abréviation seulement si le mot est coupé ("mai")
function jourMoisAbreges(date: Date): string {
  const jour = JOURS_LONGS[date.getUTCDay()].slice(0, 3).toLowerCase();
  const moisLong = MOIS_LONGS[date.getUTCMonth()];
  const moisCourt = MOIS_COURTS[date.getUTCMonth()].toLowerCase();
  const mois = moisCourt.length < moisLong.length ? `${moisCourt}.` : moisCourt;
  return `${jour}. ${date.getUTCDate()} ${mois}`;
}

/**
 * Pastille de date de l'Accueil, pour un jour « AAAA-MM-JJ » (événements à
 * partir de ce jour) : "Aujourd'hui", "Dès demain", "Dès sam. 19 déc.".
 */
export function formaterDepuisJour(jour: string, maintenant: Date = new Date()): string {
  const iso = `${jour}T00:00:00Z`;
  const jours = joursCalendaires(iso, maintenant);
  if (jours <= 0) return "Aujourd'hui";
  if (jours === 1) return "Dès demain";
  return `Dès ${jourMoisAbreges(new Date(iso))}`;
}

// Titre du calendrier : "Décembre 2026" (mois de 0 à 11)
export function formaterMoisAnnee(annee: number, mois: number): string {
  const nom = MOIS_LONGS[mois];
  return `${nom.charAt(0).toUpperCase()}${nom.slice(1)} ${annee}`;
}

/**
 * Délai relatif lisible d'un coup d'œil, préféré à une date isolée sur les
 * maquettes : "ce soir", "demain", "dans 3 jours", "dans 2 semaines",
 * "dans 2 mois". "aujourd'hui" avant 17h, "terminé" si la date est passée.
 */
export function formaterDelaiRelatif(
  dateIso: string,
  maintenant: Date = new Date(),
): string {
  if (new Date(dateIso).getTime() < maintenant.getTime()) return "terminé";

  const jours = joursCalendaires(dateIso, maintenant);
  if (jours === 0) {
    return new Date(dateIso).getUTCHours() >= 17 ? "ce soir" : "aujourd'hui";
  }
  if (jours === 1) return "demain";
  if (jours < 7) return `dans ${jours} jours`;
  if (jours < 30) {
    const semaines = Math.round(jours / 7);
    return `dans ${semaines} semaine${semaines > 1 ? "s" : ""}`;
  }
  return `dans ${Math.round(jours / 30)} mois`;
}

/**
 * Vrai si la date tombe le week-end à venir (vendredi soir compris, comme
 * la section "Ce week-end" des maquettes) ou le week-end en cours.
 */
export function estCeWeekEnd(dateIso: string, maintenant: Date = new Date()): boolean {
  const jours = joursCalendaires(dateIso, maintenant);
  if (jours < 0) return false;

  // Jours restants jusqu'au dimanche qui clôt le week-end courant / à venir
  const jusquaDimanche = (7 - maintenant.getUTCDay()) % 7;
  const jourSemaine = new Date(dateIso).getUTCDay();
  const estJourDeWeekEnd = jourSemaine === 5 || jourSemaine === 6 || jourSemaine === 0;
  return estJourDeWeekEnd && jours <= jusquaDimanche;
}
