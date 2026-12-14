/**
 * Service d'authentification (module pur, sans React) : appels à l'API Django
 * `backend_django_auth` (préfixe /api/v1 fourni par EXPO_PUBLIC_API_URL).
 *
 * Voie principale : numéro de mobile + code WhatsApp (SMS en repli). Le
 * compte est créé par le serveur à la première vérification réussie, puis
 * complété (nom + email). Voie secondaire : email + mot de passe.
 *
 * Règles : le rôle n'est jamais envoyé (le backend crée un compte CLIENT) ;
 * aucun code "maître" ; aucun secret ni code loggé ; les codes de vérification
 * sont toujours générés et validés par le serveur.
 */

import {
  ErreurAuth,
  posterJson,
  requeteAuthentifiee,
} from "@/services/client";
import { effacerJetons, enregistrerJetons, lireJetons } from "@/services/session";
import {
  DUREE_RENVOI_TELEPHONE_SECONDES,
  type CanalCode,
  type EnvoiCode,
  type ProfilUtilisateur,
  type ResultatConnexion,
  type ResultatVerificationTelephone,
} from "@eventx/shared/types/auth";

// Le backend renvoie access_token / refresh_token (son README annonce
// access / refresh) : on accepte les deux noms (audit ARC-04).
async function enregistrerDepuisReponse(corps: unknown): Promise<void> {
  const brut = (corps ?? {}) as Record<string, unknown>;
  const acces = brut.access_token ?? brut.access;
  const rafraichissement = brut.refresh_token ?? brut.refresh;
  if (typeof acces !== "string" || typeof rafraichissement !== "string") {
    // Réponse de succès sans jetons : contrat non respecté
    throw new ErreurAuth("serveur");
  }
  await enregistrerJetons({ acces, rafraichissement });
}

// Profil tel que renvoyé par l'API (accounts/serializers.py, ProfilSerializer)
function lireProfil(brut: unknown): ProfilUtilisateur {
  const p = (brut ?? {}) as Record<string, unknown>;
  if (typeof p.id !== "string" || typeof p.telephone !== "string") {
    throw new ErreurAuth("serveur");
  }
  return {
    id: p.id,
    nom: typeof p.nom === "string" ? p.nom : "",
    email: typeof p.email === "string" && p.email ? p.email : null,
    telephone: p.telephone,
    emailVerifie: p.email_verifie === true,
    telephoneVerifie: p.telephone_verifie === true,
    profilComplet: p.profil_complet === true,
  };
}

// --- Numéro + code WhatsApp ---

/**
 * Demande l'envoi d'un code au numéro (E.164, ex. "+2250758421903"), par
 * WhatsApp ou par SMS. Le numéro n'a pas besoin d'avoir un compte.
 */
export async function demanderCodeTelephone(
  telephone: string,
  canal: CanalCode,
  signal?: AbortSignal,
): Promise<EnvoiCode> {
  const reponse = await posterJson(
    "/auth/telephone/demander/",
    { telephone, canal },
    { signal },
  );
  const brut = (reponse.corps ?? {}) as Record<string, unknown>;
  return {
    telephone: typeof brut.telephone === "string" ? brut.telephone : telephone,
    canal: brut.canal === "sms" ? "sms" : "whatsapp",
    renvoiDansSecondes:
      typeof brut.renvoi_dans === "number" && brut.renvoi_dans > 0
        ? brut.renvoi_dans
        : DUREE_RENVOI_TELEPHONE_SECONDES,
  };
}

/**
 * Vérifie le code ; le serveur connecte le compte du numéro, ou le crée.
 * Les jetons sont enregistrés avant de rendre la main.
 */
export async function verifierCodeTelephone(
  telephone: string,
  code: string,
  signal?: AbortSignal,
): Promise<ResultatVerificationTelephone> {
  const reponse = await posterJson(
    "/auth/telephone/verifier/",
    { telephone, code },
    { signal, erreur400: "codeIncorrect" },
  );
  const profil = lireProfil((reponse.corps as { profil?: unknown } | null)?.profil);
  await enregistrerDepuisReponse(reponse.corps);
  return {
    nouveauCompte: (reponse.corps as { nouveau_compte?: unknown }).nouveau_compte === true,
    profil,
  };
}

// --- Profil ---

export async function recupererProfil(signal?: AbortSignal): Promise<ProfilUtilisateur> {
  const reponse = await requeteAuthentifiee("/auth/profil/", { methode: "GET", signal });
  return lireProfil(reponse.corps);
}

/** Complète le profil à la création du compte (nom + email). */
export async function completerProfil(
  donnees: { nom: string; email: string },
  signal?: AbortSignal,
): Promise<ProfilUtilisateur> {
  const reponse = await requeteAuthentifiee("/auth/profil/", {
    methode: "PATCH",
    corps: donnees,
    signal,
    erreur400: "donneesInvalides",
  });
  return lireProfil(reponse.corps);
}

// --- Session ---

/**
 * Déconnexion : le serveur invalide le jeton de rafraîchissement (liste
 * noire), puis les jetons locaux sont effacés. L'effacement local a lieu même
 * si le serveur est injoignable : l'utilisateur doit toujours pouvoir sortir.
 */
export async function deconnecter(): Promise<void> {
  const jetons = await lireJetons();
  try {
    if (jetons) {
      await posterJson("/auth/deconnexion/", { refresh: jetons.rafraichissement }, {});
    }
  } catch {
    // Réseau ou jeton déjà invalide : rien à faire de plus côté mobile
  } finally {
    await effacerJetons();
  }
}

// --- Email + mot de passe (comptes existants) ---

/**
 * Connexion email + mot de passe. 200 → jetons enregistrés ; 202 → un code a
 * été envoyé par email, on ne connecte PAS l'utilisateur (aucun jeton reçu).
 */
export async function connecter(
  email: string,
  motDePasse: string,
  signal?: AbortSignal,
): Promise<ResultatConnexion> {
  const reponse = await posterJson(
    "/auth/connexion/",
    { email, password: motDePasse },
    { signal, erreur400: "identifiantsIncorrects" },
  );
  if (reponse.statut === 202) return { statut: "verificationEmailRequise" };

  await enregistrerDepuisReponse(reponse.corps);
  return { statut: "connecte" };
}

/** Valide le code reçu par email après un 202 ; enregistre les jetons. */
export async function verifierCodeConnexion(
  email: string,
  code: string,
  signal?: AbortSignal,
): Promise<void> {
  const reponse = await posterJson(
    "/auth/connexion/otp/",
    { email, code },
    { signal, erreur400: "codeIncorrect" },
  );
  await enregistrerDepuisReponse(reponse.corps);
}

/**
 * Création d'un compte email + mot de passe (201, sans jetons : l'API ne
 * connecte pas). L'écran enchaîne ensuite sur `connecter`, qui répond 202 et
 * envoie un code à l'email : le compte n'est utilisable qu'une fois ce code
 * saisi. Le téléphone est exigé par le serveur (unique), en E.164.
 * Un 400 donne `donneesInvalides` avec les noms des champs refusés
 * (`email`, `telephone` déjà utilisés ; mot de passe trop faible : le
 * serveur le range dans `non_field_errors`).
 */
export async function inscrireParEmail(
  compte: { nom: string; email: string; telephone: string; motDePasse: string },
  signal?: AbortSignal,
): Promise<void> {
  await posterJson(
    "/auth/inscription/",
    {
      nom: compte.nom,
      email: compte.email,
      telephone: compte.telephone,
      password: compte.motDePasse,
      // Le mobile vérifie déjà la confirmation : on renvoie le même mot de passe
      confirmation_mot_de_passe: compte.motDePasse,
    },
    { signal, erreur400: "donneesInvalides" },
  );
}
