/**
 * Billets détenus par l'acheteur (onglet « Billets », écran « Mon billet »).
 *
 * SIMULATION : aucune API de billets n'existe. Ce module lit les données de
 * démonstration (donnees/billetsDemonstration.ts) et y ajoute les achats
 * simulés de la session (services/billetterie.ts). Le jour de l'intégration,
 * seul ce fichier change : liste servie par le serveur ET mise en cache locale
 * (c'est la condition de la promesse « disponible sans réseau », non tenue
 * aujourd'hui). Le statut, le jeton QR et le titulaire viennent du serveur.
 */
import { DONNEES_DEMONSTRATION_ACTIVES } from "@/constants/fonctionnalites";
import {
  BILLETS_DEMO_PRESENTS,
  GROUPES_DEMO,
  NUMERO_DEMO,
  TITULAIRE_DEMO,
} from "@/donnees/billetsDemonstration";
import { EVENEMENTS_DEMO, OFFRES_DEMO } from "@/donnees/demonstration";
import { lireJetons } from "@/services/session";
import type { BilletDetenu, GroupeBillets, MesBillets } from "@eventx/shared/types/billets";
import type { Panier } from "@eventx/shared/types/billetterie";

// Durée après le début de l'événement à partir de laquelle il passe dans « Passés »
const DUREE_EVENEMENT_MS = 6 * 60 * 60 * 1000;
const LATENCE_MS = 250;

// Achats faits pendant la session (en mémoire : perdus au rechargement)
const groupesAchetes: GroupeBillets[] = [];

function attendre(duree = LATENCE_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, duree));
}

function aleatoire(longueur: number): string {
  return Math.random().toString(36).slice(2, 2 + longueur).toUpperCase().padEnd(longueur, "0");
}

/** Enregistre l'achat simulé : les billets apparaissent dans l'onglet Billets. */
export function enregistrerAchat(commande: string, panier: Panier): void {
  const evenement = EVENEMENTS_DEMO.find((e) => e.id === panier.evenementId);
  if (!evenement) return;

  const racine = aleatoire(4);
  const billets: BilletDetenu[] = [];
  const nouveau = (categorie: string) => {
    const numero = String(billets.length + 1).padStart(2, "0");
    const code = `EVX-${racine}-P1-${numero}`;
    billets.push({
      id: `${commande}-${numero}`,
      code,
      categorie,
      porte: "B",
      titulaire: TITULAIRE_DEMO,
      jetonQr: `DEMO.${code}.signature-simulee`,
    });
  };

  const offre = OFFRES_DEMO[panier.evenementId];
  const lignesResume: string[] = [];

  for (const [categorieId, quantite] of Object.entries(panier.quantites)) {
    if (quantite <= 0) continue;
    const nom = offre?.categories.find((c) => c.id === categorieId)?.nom;
    if (!nom) continue;
    for (let i = 0; i < quantite; i++) nouveau(nom);
    lignesResume.push(`${quantite} × ${nom}`);
  }
  if (billets.length === 0) return;

  const resume = lignesResume.join(" · ");

  groupesAchetes.push({
    commande,
    evenement: {
      id: evenement.id,
      titre: evenement.titre,
      dateDebut: evenement.dateDebut,
      ouverturePortes: evenement.ouverturePortes,
      lieuNom: evenement.lieu.nom,
      lieuQuartier: evenement.lieu.quartier,
      couleurAmbiance: evenement.couleurAmbiance,
    },
    resume,
    statut: "valide",
    billets,
  });
}

// « 3 × Carré Or · 1 × Gradin VIP » d'après les billets réellement détenus
function resumeDesBillets(billets: BilletDetenu[]): string {
  const parCategorie = new Map<string, number>();
  for (const billet of billets) {
    parCategorie.set(billet.categorie, (parCategorie.get(billet.categorie) ?? 0) + 1);
  }
  return [...parCategorie].map(([categorie, nombre]) => `${nombre} × ${categorie}`).join(" · ");
}

/**
 * Un seul groupe par événement : plusieurs commandes pour le même événement
 * (ex. l'achat de démonstration + un nouvel achat) n'apparaissent pas comme
 * deux cartes identiques dans « Billets », et se feuillettent ensemble dans
 * « Mon billet ». Seuls les groupes de même statut sont réunis.
 */
function fusionnerParEvenement(groupes: GroupeBillets[]): GroupeBillets[] {
  const fusionnes = new Map<string, GroupeBillets>();
  for (const groupe of groupes) {
    const cle = `${groupe.evenement.id}|${groupe.statut}`;
    const existant = fusionnes.get(cle);
    if (!existant) {
      fusionnes.set(cle, groupe);
      continue;
    }
    const billets = [...existant.billets, ...groupe.billets];
    fusionnes.set(cle, { ...existant, billets, resume: resumeDesBillets(billets) });
  }
  return [...fusionnes.values()];
}

function tousLesGroupes(): GroupeBillets[] {
  if (!DONNEES_DEMONSTRATION_ACTIVES) return [];
  return fusionnerParEvenement([
    ...(BILLETS_DEMO_PRESENTS ? GROUPES_DEMO : []),
    ...groupesAchetes,
  ]);
}

function estPasse(groupe: GroupeBillets, maintenant: number): boolean {
  if (groupe.statut !== "valide") return true;
  return new Date(groupe.evenement.dateDebut).getTime() + DUREE_EVENEMENT_MS < maintenant;
}

export async function recupererMesBillets(): Promise<MesBillets> {
  await attendre();
  const maintenant = Date.now();
  const session = await lireJetons();

  const aVenir: GroupeBillets[] = [];
  const passes: GroupeBillets[] = [];
  for (const groupe of tousLesGroupes()) {
    if (!estPasse(groupe, maintenant)) aVenir.push(groupe);
    // Un billet valide dont l'événement est fini n'a pas été utilisé
    else passes.push(groupe.statut === "valide" ? { ...groupe, statut: "non-utilise" } : groupe);
  }

  const parDate = (a: GroupeBillets, b: GroupeBillets) =>
    a.evenement.dateDebut.localeCompare(b.evenement.dateDebut);
  aVenir.sort(parDate);
  passes.sort((a, b) => parDate(b, a));

  return { aVenir, passes, numero: session ? NUMERO_DEMO : null };
}

export async function recupererGroupe(commande: string): Promise<GroupeBillets | null> {
  await attendre(120);
  return tousLesGroupes().find((groupe) => groupe.commande === commande) ?? null;
}

// Tous les billets connus de la simulation, avec leur événement : sert
// uniquement au contrôle simulé (services/controle.ts) à reconnaître un QR.
export function billetsConnusDeLaSimulation(): { billet: BilletDetenu; groupe: GroupeBillets }[] {
  return tousLesGroupes().flatMap((groupe) => groupe.billets.map((billet) => ({ billet, groupe })));
}
