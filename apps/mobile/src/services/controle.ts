/**
 * Contrôle des billets à l'entrée.
 *
 * SIMULATION : aucune API de contrôle n'existe. Ce module imite le serveur à
 * partir des billets de la simulation (services/mesBillets.ts). Principes à
 * conserver le jour de l'intégration : le verdict est rendu par le SERVEUR
 * (anti-double-usage atomique, côté Django) ; le mobile n'invente jamais un
 * verdict « valide » ; un compte non désigné ne valide rien ; un QR décodé
 * n'est qu'une référence au billet. Hors ligne, le mobile n'émet AUCUN
 * verdict (voir ErreurControle « reseau »).
 */
import { DONNEES_DEMONSTRATION_ACTIVES } from "@/constants/fonctionnalites";
import {
  COMPTEURS_DEPART_DEMO,
  INVITATION_DEMO,
  MISSION_DEMO,
  NUMERO_CONTROLEUR_DEMO,
  PORTE_PAR_CATEGORIE,
} from "@/donnees/controleDemonstration";
import { billetsConnusDeLaSimulation } from "@/services/mesBillets";
import type {
  CompteursPorte,
  MissionControle,
  ResultatControle,
} from "@eventx/shared/types/controle";

const LATENCE_MS = 350;

/** « acces-refuse » : compte non désigné ; « reseau » : serveur injoignable. */
export class ErreurControle extends Error {
  code: "acces-refuse" | "reseau";
  numeroConnecte?: string;

  constructor(code: "acces-refuse" | "reseau", numeroConnecte?: string) {
    super(code);
    this.name = "ErreurControle";
    this.code = code;
    this.numeroConnecte = numeroConnecte;
  }
}

function attendre(duree = LATENCE_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, duree));
}

function heureActuelle(): string {
  const maintenant = new Date();
  const deux = (n: number) => String(n).padStart(2, "0");
  return `${deux(maintenant.getUTCHours())}:${deux(maintenant.getUTCMinutes())}`;
}

/** Mission rattachée à l'invitation ; refusée si le compte n'est pas désigné. */
export async function recupererMission(invitation: string): Promise<MissionControle> {
  await attendre();
  if (!DONNEES_DEMONSTRATION_ACTIVES || invitation !== INVITATION_DEMO) {
    throw new ErreurControle("acces-refuse", NUMERO_CONTROLEUR_DEMO);
  }
  return MISSION_DEMO;
}

// Billets déjà scannés pendant la session simulée : code → premier passage
const dejaScannes = new Map<string, { heure: string; porte: string }>();
const compteurs: Record<string, CompteursPorte> = JSON.parse(
  JSON.stringify(COMPTEURS_DEPART_DEMO),
);

// Le QR encode « DEMO.<code>.<signature> » dans la simulation ; une saisie
// manuelle donne directement le code de 8 caractères (avec ou sans tirets).
function extraireCode(lecture: string): string {
  const morceaux = lecture.split(".");
  const brut = morceaux.length === 3 && morceaux[0] === "DEMO" ? morceaux[1] : lecture;
  return brut.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function compteursDe(porte: string): CompteursPorte {
  compteurs[porte] ??= { entres: 0, refuses: 0 };
  return { ...compteurs[porte] };
}

/**
 * Soumet une lecture (QR ou code saisi) à la porte donnée. Le serveur répond
 * toujours par un verdict, avec les compteurs mis à jour.
 */
export async function verifierBillet(
  lecture: string,
  invitation: string,
  porte: string,
): Promise<ResultatControle> {
  await attendre();
  if (!DONNEES_DEMONSTRATION_ACTIVES || invitation !== INVITATION_DEMO) {
    throw new ErreurControle("acces-refuse", NUMERO_CONTROLEUR_DEMO);
  }

  const code = extraireCode(lecture);
  const trouve = billetsConnusDeLaSimulation().find(
    ({ billet }) => billet.code.replace(/-/g, "") === code,
  );

  const refuser = (motif: "autre-evenement" | "code-inconnu" | "billet-annule", detail?: string) => {
    compteurs[porte] ??= { entres: 0, refuses: 0 };
    compteurs[porte].refuses += 1;
    return { verdict: { type: "refuse", motif, detail } as const, compteurs: compteursDe(porte) };
  };

  if (!trouve) return refuser("code-inconnu");
  const { billet, groupe } = trouve;

  if (groupe.evenement.titre !== MISSION_DEMO.evenementTitre) {
    return refuser(
      "autre-evenement",
      `${groupe.evenement.titre} · ${groupe.evenement.dateDebut.slice(8, 10)}/${groupe.evenement.dateDebut.slice(5, 7)}`,
    );
  }
  if (groupe.statut === "annule") return refuser("billet-annule");

  const porteAttendue = PORTE_PAR_CATEGORIE[billet.categorie] ?? billet.porte;
  if (porteAttendue !== porte) {
    // Le billet n'est PAS marqué comme utilisé : il reste valide à la bonne porte
    return {
      verdict: { type: "autre-porte", porteAttendue, categorie: billet.categorie },
      compteurs: compteursDe(porte),
    };
  }

  const premier = dejaScannes.get(billet.code);
  if (premier) {
    return {
      verdict: { type: "deja-scanne", categorie: billet.categorie, code: billet.code, premierPassage: premier },
      compteurs: compteursDe(porte),
    };
  }

  dejaScannes.set(billet.code, { heure: heureActuelle(), porte });
  compteurs[porte] ??= { entres: 0, refuses: 0 };
  compteurs[porte].entres += 1;
  const rang = groupe.billets.findIndex((b) => b.id === billet.id) + 1;
  return {
    verdict: {
      type: "valide",
      categorie: billet.categorie,
      porte,
      titulaire: billet.titulaire,
      code: billet.code,
      rang: `billet ${rang} sur ${groupe.billets.length}`,
    },
    compteurs: compteursDe(porte),
  };
}

export function compteursInitiaux(porte: string): CompteursPorte {
  return compteursDe(porte);
}
