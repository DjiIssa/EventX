/**
 * Client HTTP unique vers l'API Django : URL de base, délai maximal, JSON,
 * jeton d'accès, et traduction des échecs en `ErreurAuth` (codes stables).
 * Aucun message du serveur n'est jamais affiché : seuls le statut HTTP, le
 * code stable `error.code` et les noms de champs refusés décident de ce que
 * voit l'utilisateur.
 */

import {
  effacerJetons,
  enregistrerJetons,
  lireJetons,
} from "@/services/session";
import type { CodeErreurAuth } from "@eventx/shared/types/auth";

const DELAI_MAXIMAL_MS = 15000;

/** Erreur typée : l'UI traduit `code`, jamais un message venu du serveur. */
export class ErreurAuth extends Error {
  code: CodeErreurAuth;
  delaiSecondes?: number;
  champs?: string[];
  tentativesRestantes?: number;

  constructor(
    code: CodeErreurAuth,
    options: {
      delaiSecondes?: number;
      champs?: string[];
      tentativesRestantes?: number;
    } = {},
  ) {
    super(code);
    this.name = "ErreurAuth";
    this.code = code;
    this.delaiSecondes = options.delaiSecondes;
    this.champs = options.champs;
    this.tentativesRestantes = options.tentativesRestantes;
  }
}

// Codes stables renvoyés par l'API dans {"error": {"code": "..."}}
// (accounts/views_telephone.py). Un code inconnu retombe sur le statut HTTP.
const CODES_SERVEUR: Record<string, CodeErreurAuth> = {
  numero_invalide: "numeroInvalide",
  code_incorrect: "codeIncorrect",
  code_expire: "codeExpire",
  trop_de_demandes: "tropDeTentatives",
  envoi_impossible: "envoiImpossible",
  compte_desactive: "compteDesactive",
  donnees_invalides: "donneesInvalides",
};

function urlDeBase(): string {
  const url = process.env.EXPO_PUBLIC_API_URL;
  // Variable absente : mauvaise configuration locale (voir .env.example)
  if (!url) throw new ErreurAuth("serveur");
  return url.replace(/\/+$/, "");
}

// Contenu de {"error": {...}} quand l'API en fournit un objet
function objetErreur(corps: unknown): Record<string, unknown> | null {
  if (typeof corps !== "object" || corps === null) return null;
  const erreur = (corps as { error?: unknown }).error;
  return typeof erreur === "object" && erreur !== null
    ? (erreur as Record<string, unknown>)
    : null;
}

// Noms des champs refusés dans {"error": {"details": {champ: [...]}}}.
// On ne lit que les clés, jamais les phrases.
function champsRefuses(erreur: Record<string, unknown> | null): string[] | undefined {
  const details = erreur?.details;
  if (typeof details !== "object" || details === null) return undefined;
  return Object.keys(details);
}

function nombrePositif(valeur: unknown): number | undefined {
  const nombre = Number(valeur);
  return Number.isFinite(nombre) && nombre >= 0 ? nombre : undefined;
}

export interface ReponseApi {
  statut: number;
  corps: unknown;
}

interface OptionsRequete {
  methode?: "GET" | "POST" | "PATCH";
  corps?: Record<string, unknown>;
  signal?: AbortSignal;
  jeton?: string;
  // Code à utiliser pour un 400 sans code stable (ancien format d'erreur)
  erreur400?: CodeErreurAuth;
}

async function requete(chemin: string, options: OptionsRequete): Promise<ReponseApi> {
  const base = urlDeBase();

  // Délai maximal + annulation par l'écran : l'un ou l'autre interrompt l'appel
  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), DELAI_MAXIMAL_MS);
  const annulerAvecEcran = () => controleur.abort();
  options.signal?.addEventListener("abort", annulerAvecEcran);

  const entetes: Record<string, string> = { Accept: "application/json" };
  if (options.corps) entetes["Content-Type"] = "application/json";
  if (options.jeton) entetes.Authorization = `Bearer ${options.jeton}`;

  let reponse: Response;
  try {
    reponse = await fetch(`${base}${chemin}`, {
      method: options.methode ?? "POST",
      headers: entetes,
      body: options.corps ? JSON.stringify(options.corps) : undefined,
      signal: controleur.signal,
    });
  } catch {
    // Annulé par l'écran : l'appelant ignore cette erreur. Sinon : réseau.
    throw new ErreurAuth("reseau");
  } finally {
    clearTimeout(minuteur);
    options.signal?.removeEventListener("abort", annulerAvecEcran);
  }

  let contenu: unknown = null;
  try {
    contenu = await reponse.json();
  } catch {
    // Corps vide ou non JSON : on s'appuie sur le statut seul
  }

  if (reponse.ok) return { statut: reponse.status, corps: contenu };

  const erreur = objetErreur(contenu);
  const codeServeur =
    typeof erreur?.code === "string" ? CODES_SERVEUR[erreur.code] : undefined;

  if (reponse.status === 429) {
    const delai =
      nombrePositif(reponse.headers.get("Retry-After")) ??
      nombrePositif(erreur?.attente_secondes);
    throw new ErreurAuth("tropDeTentatives", {
      delaiSecondes: delai && delai > 0 ? Math.ceil(delai) : undefined,
    });
  }
  if (codeServeur) {
    throw new ErreurAuth(codeServeur, {
      champs: champsRefuses(erreur),
      tentativesRestantes: nombrePositif(erreur?.tentatives_restantes),
    });
  }
  if (reponse.status === 401) {
    throw new ErreurAuth(options.jeton ? "sessionExpiree" : "identifiantsIncorrects");
  }
  if ((reponse.status === 400 || reponse.status === 404) && options.erreur400) {
    throw new ErreurAuth(options.erreur400, { champs: champsRefuses(erreur) });
  }
  throw new ErreurAuth("serveur");
}

/**
 * POST JSON sans session. Renvoie la réponse pour les statuts 2xx ; sinon
 * lève une `ErreurAuth`. `erreur400` : code à utiliser pour un 400 sans code
 * stable (selon l'appel, un code faux ou des données invalides).
 */
export function posterJson(
  chemin: string,
  corps: Record<string, unknown>,
  options: { signal?: AbortSignal; erreur400?: CodeErreurAuth },
): Promise<ReponseApi> {
  return requete(chemin, { ...options, corps, methode: "POST" });
}

// Un seul rafraîchissement à la fois : deux requêtes refusées en même temps
// ne doivent pas consommer deux fois le même jeton (il est à usage unique).
let rafraichissementEnCours: Promise<string | null> | null = null;

async function rafraichirAcces(): Promise<string | null> {
  const jetons = await lireJetons();
  if (!jetons) return null;
  try {
    const reponse = await requete("/auth/jeton/rafraichir/", {
      corps: { refresh: jetons.rafraichissement },
    });
    const brut = (reponse.corps ?? {}) as Record<string, unknown>;
    const acces = brut.access ?? brut.access_token;
    // Avec la rotation activée, l'API renvoie aussi un nouveau refresh
    const rafraichissement = brut.refresh ?? brut.refresh_token ?? jetons.rafraichissement;
    if (typeof acces !== "string" || typeof rafraichissement !== "string") return null;
    await enregistrerJetons({ acces, rafraichissement });
    return acces;
  } catch (e) {
    // Jeton refusé : la session est terminée. Panne réseau : on la garde.
    if (e instanceof ErreurAuth && e.code === "identifiantsIncorrects") {
      await effacerJetons();
      return null;
    }
    throw e;
  }
}

/**
 * Requête au nom de l'utilisateur connecté (en-tête Authorization). Un jeton
 * d'accès expiré (15 min) est renouvelé une fois puis la requête rejouée ;
 * si le renouvellement est refusé, les jetons sont effacés et l'erreur
 * `sessionExpiree` est levée. Le serveur reste seul juge de l'accès.
 */
export async function requeteAuthentifiee(
  chemin: string,
  options: Omit<OptionsRequete, "jeton"> = {},
): Promise<ReponseApi> {
  const jetons = await lireJetons();
  if (!jetons) throw new ErreurAuth("sessionExpiree");
  try {
    return await requete(chemin, { ...options, jeton: jetons.acces });
  } catch (e) {
    if (!(e instanceof ErreurAuth) || e.code !== "sessionExpiree") throw e;
  }

  rafraichissementEnCours ??= rafraichirAcces().finally(() => {
    rafraichissementEnCours = null;
  });
  const nouvelAcces = await rafraichissementEnCours;
  if (!nouvelAcces) throw new ErreurAuth("sessionExpiree");
  return requete(chemin, { ...options, jeton: nouvelAcces });
}
