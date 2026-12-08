/**
 * Types partagés de l'authentification, alignés sur l'API Django
 * `backend_django_auth` :
 * - voie principale : numéro de mobile ivoirien + code à 6 chiffres reçu par
 *   WhatsApp (SMS en repli). Le compte est créé à la première vérification,
 *   puis complété (nom + email) ;
 * - voie secondaire : email + mot de passe (comptes existants), avec code
 *   email si l'API répond 202.
 */

export const INDICATIF_PAYS_DEFAUT = "+225" as const;

export interface NumeroTelephone {
  indicatif: string; // ex: "+225"
  numero: string; // saisie brute sans indicatif, ex: "07 58 42 19 03"
}

// --- Code de vérification ---

// Le backend émet des codes à 6 chiffres. Toute l'UI lit cette constante.
export const LONGUEUR_CODE_OTP = 6;
// Délai avant renvoi du code email (le backend ne l'impose pas)
export const DUREE_RENVOI_SECONDES = 24;
// Délai avant renvoi d'un code WhatsApp / SMS si l'API ne le donne pas
// (le backend renvoie `renvoi_dans`, 30 s, et refuse plus tôt avec un 429)
export const DUREE_RENVOI_TELEPHONE_SECONDES = 30;

// Canal d'envoi du code de connexion par numéro
export type CanalCode = "whatsapp" | "sms";

export interface EnvoiCode {
  telephone: string; // E.164, ex. "+2250758421903"
  canal: CanalCode;
  renvoiDansSecondes: number;
}

// --- Compte ---

export interface ProfilUtilisateur {
  id: string;
  nom: string;
  email: string | null;
  telephone: string; // E.164
  emailVerifie: boolean;
  telephoneVerifie: boolean;
  // Nom et email renseignés : sinon, l'étape « profil » est à faire
  profilComplet: boolean;
}

export interface ResultatVerificationTelephone {
  nouveauCompte: boolean;
  profil: ProfilUtilisateur;
}

export type MethodeConnexionSociale = "apple" | "google";

// --- Résultats de la connexion email ---

// 200 → connecté ; 202 → le backend a envoyé un code par email, la connexion
// n'est PAS terminée tant que ce code n'est pas vérifié.
export type ResultatConnexion =
  | { statut: "connecte" }
  | { statut: "verificationEmailRequise" };

// --- Erreurs d'authentification ---

// Cas d'erreur que le mobile sait traduire. Le mobile ne compare jamais de
// phrases venues de l'API : il se base sur le statut HTTP et, quand l'API en
// fournit un, sur le code stable `error.code` (audit UX-03).
export type CodeErreurAuth =
  | "identifiantsIncorrects" // 401 sur la connexion email
  | "codeIncorrect" // 400 code_incorrect (ou 400 sans code sur l'ancien flux)
  | "codeExpire" // 400 code_expire : expiré, déjà utilisé ou trop d'essais
  | "numeroInvalide" // 400 numero_invalide
  | "envoiImpossible" // 503 envoi_impossible : WhatsApp / SMS indisponible
  | "compteDesactive" // 403 compte_desactive
  | "sessionExpiree" // jeton refusé et non renouvelable : se reconnecter
  | "donneesInvalides" // 400 sur le profil (voir `champs`)
  | "tropDeTentatives" // 429
  | "reseau"
  | "serveur";

export interface ErreurAffichee {
  code: CodeErreurAuth;
  delaiSecondes?: number; // pour "tropDeTentatives", si l'API le fournit
  champs?: string[]; // pour "donneesInvalides" : noms des champs refusés
  tentativesRestantes?: number; // pour "codeIncorrect", si l'API le fournit
}
