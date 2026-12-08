/**
 * Création d'événements par les utilisateurs (2026-12-08).
 *
 * SIMULATION : aucune API de création n'existe (le backend n'est pas pris en
 * charge par l'équipe mobile). Les événements créés vivent EN MÉMOIRE pendant
 * la session : perdus au rechargement, invisibles des autres téléphones. Le
 * jour de l'intégration, seul ce fichier change ; le serveur décidera alors
 * de l'identifiant, du statut de modération et de la couleur.
 *
 * Règle de modération (décision du 2026-12-08) : public → « en attente »
 * jusqu'à la validation d'un admin (qui n'existe pas ici : il le reste) ;
 * privé → publié tout de suite.
 */
import { DONNEES_DEMONSTRATION_ACTIVES } from "@/constants/fonctionnalites";
import { EVENEMENTS_DEMO } from "@/donnees/demonstration";
import { estVisiblePubliquement } from "@eventx/shared/utils/creation";
import type { BrouillonEvenement } from "@eventx/shared/types/creation";
import type { Evenement, Lieu, StatutModeration } from "@eventx/shared/types/evenement";
import type { ProfilUtilisateur } from "@eventx/shared/types/auth";

const LATENCE_MS = 450;

// Teintes des affiches générées (dégradé de l'affiche, halos de la page) :
// l'écran de création en tire une au hasard pour son aperçu, puis la garde
export const TEINTES_AFFICHE = ["#8B5CF6", "#C76BFF", "#D9468F", "#E0912F", "#1FA67A", "#3B82F6"];

export function teinteAuHasard(): string {
  return TEINTES_AFFICHE[Math.floor(Math.random() * TEINTES_AFFICHE.length)];
}

const evenementsCrees: Evenement[] = [];

// Abonnés prévenus à chaque création ou modification (listes à recharger)
let version = 0;
const abonnes = new Set<() => void>();

function prevenir() {
  version += 1;
  abonnes.forEach((abonne) => abonne());
}

export function abonnerEvenementsCrees(abonne: () => void): () => void {
  abonnes.add(abonne);
  return () => abonnes.delete(abonne);
}

export function versionEvenementsCrees(): number {
  return version;
}

function attendre(duree = LATENCE_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, duree));
}

function nouvelIdentifiant(): string {
  return `cree-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function statutSelon(brouillon: BrouillonEvenement): StatutModeration {
  return brouillon.visibilite === "public" ? "en_attente" : "publie";
}

function appliquerBrouillon(
  base: Evenement,
  brouillon: BrouillonEvenement,
  statut: StatutModeration,
): Evenement {
  const lieu = brouillon.lieu ?? base.lieu;
  const capacite = brouillon.capacite;
  return {
    ...base,
    titre: brouillon.titre.trim(),
    categorie: brouillon.categorie ?? base.categorie,
    dateDebut: brouillon.dateDebut,
    ouverturePortes: brouillon.dateDebut,
    lieu,
    description: brouillon.description.trim(),
    affiche: brouillon.affiche,
    // Aucune inscription possible tant qu'il n'y a pas de serveur : toutes
    // les places sont libres. Illimitée : jamais complet (placesTotales à 0,
    // ignoré par estPresqueComplet).
    placesTotales: capacite ?? 0,
    placesRestantes: capacite ?? Number.MAX_SAFE_INTEGER,
    creation: {
      ...(base.creation ?? { creePar: "" }),
      visibilite: brouillon.visibilite,
      statut,
      dateFin: brouillon.dateFin,
      capacite,
    },
  };
}

/** Crée l'événement (simulé) ; il apparaît dans « Vos événements ». */
export async function creerEvenement(
  brouillon: BrouillonEvenement,
  profil: ProfilUtilisateur,
  couleurAmbiance: string,
): Promise<Evenement> {
  await attendre();
  const base: Evenement = {
    id: nouvelIdentifiant(),
    titre: "",
    organisateur: profil.nom,
    artistes: [],
    categorie: "conference",
    genres: [],
    dateDebut: brouillon.dateDebut,
    ouverturePortes: brouillon.dateDebut,
    lieu: brouillon.lieu as Lieu,
    prixMinimum: 0, // gratuit seulement en V1 (décision du 2026-12-08)
    placesTotales: 0,
    placesRestantes: 0,
    description: "",
    couleurAmbiance,
    aLaUne: false,
    creation: {
      creePar: profil.id,
      visibilite: brouillon.visibilite,
      statut: "en_attente",
      dateFin: brouillon.dateFin,
      capacite: brouillon.capacite,
    },
  };
  const evenement = appliquerBrouillon(base, brouillon, statutSelon(brouillon));
  evenementsCrees.push(evenement);
  prevenir();
  return evenement;
}

/**
 * Modifie un événement de son créateur. Rendre public un événement privé le
 * remet en attente de validation ; un public déjà validé le reste.
 */
export async function modifierEvenement(
  id: string,
  brouillon: BrouillonEvenement,
  profil: ProfilUtilisateur,
): Promise<Evenement> {
  await attendre();
  const index = evenementsCrees.findIndex((e) => e.id === id);
  const actuel = evenementsCrees[index];
  if (!actuel || actuel.creation?.creePar !== profil.id) {
    throw new Error("evenement_introuvable");
  }
  const dejaValide =
    actuel.creation.visibilite === "public" && actuel.creation.statut === "publie";
  const statut =
    brouillon.visibilite === "public" && dejaValide ? "publie" : statutSelon(brouillon);
  const modifie = appliquerBrouillon(actuel, brouillon, statut);
  evenementsCrees[index] = modifie;
  prevenir();
  return modifie;
}

/** Événements créés par ce profil et pas encore terminés, du plus proche au plus lointain. */
export async function recupererMesEvenements(profilId: string): Promise<Evenement[]> {
  await attendre(150);
  const maintenant = Date.now();
  return evenementsCrees
    .filter((e) => e.creation?.creePar === profilId)
    .filter((e) => Date.parse(e.creation?.dateFin ?? e.dateDebut) > maintenant)
    .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut));
}

/**
 * Un événement créé, par son identifiant (page de l'événement). Un privé
 * s'ouvre par son lien ; un public en attente ne devrait s'ouvrir que pour
 * son créateur : le serveur fera ce contrôle (ici tout est sur le téléphone).
 */
export function trouverEvenementCree(id: string): Evenement | null {
  return evenementsCrees.find((e) => e.id === id) ?? null;
}

/** Événements créés qui ont leur place dans les listes publiques. */
export function evenementsCreesPublics(): Evenement[] {
  return evenementsCrees.filter(estVisiblePubliquement);
}

/**
 * Lieux qu'EventX connaît déjà (avec leur position) : en V1, on choisit l'un
 * d'eux ou on saisit un autre lieu, sans recherche de cartes (aucune API de
 * lieux). Viendra du serveur (panneau admin).
 */
export function lieuxConnus(): Lieu[] {
  if (!DONNEES_DEMONSTRATION_ACTIVES) return [];
  const parNom = new Map<string, Lieu>();
  for (const evenement of EVENEMENTS_DEMO) {
    if (!parNom.has(evenement.lieu.nom)) parNom.set(evenement.lieu.nom, evenement.lieu);
  }
  return [...parNom.values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}
