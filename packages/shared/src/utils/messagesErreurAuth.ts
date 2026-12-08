import type { ErreurAffichee } from "../types/auth";

// Libellés des champs refusés par le backend (on ne lit que les noms de
// champs, jamais les phrases d'erreur du serveur).
const LIBELLES_CHAMPS: Record<string, string> = {
  nom: "nom",
  email: "email",
  telephone: "numéro de téléphone",
  password: "mot de passe",
  confirmation_mot_de_passe: "confirmation du mot de passe",
};

// Un message mobile par cas d'erreur. Aucun détail technique n'est montré.
export function messageErreurAuth(erreur: ErreurAffichee): string {
  switch (erreur.code) {
    case "identifiantsIncorrects":
      return "Email ou mot de passe incorrect.";
    case "codeIncorrect":
      if (erreur.tentativesRestantes === 1) {
        return "Code incorrect. Il te reste 1 essai avant de devoir demander un nouveau code.";
      }
      if (erreur.tentativesRestantes !== undefined) {
        return `Code incorrect. Il te reste ${erreur.tentativesRestantes} essais.`;
      }
      // Ancien flux (code email) : faux et expiré ne sont pas distingués
      return "Code incorrect ou expiré. Vérifie-le ou demande un nouveau code.";
    case "codeExpire":
      return "Ce code n'est plus valable. Demande un nouveau code.";
    case "numeroInvalide":
      return "Ce numéro n'est pas un mobile ivoirien valide (01, 05 ou 07 suivi de 8 chiffres).";
    case "envoiImpossible":
      return "Le code n'a pas pu être envoyé. Réessaie dans un instant, ou reçois-le par SMS.";
    case "compteDesactive":
      return "Ce compte est désactivé. Contacte le support EventX.";
    case "sessionExpiree":
      return "Ta session a expiré. Reconnecte-toi avec ton numéro.";
    case "donneesInvalides": {
      const champs = (erreur.champs ?? [])
        .map((champ) => LIBELLES_CHAMPS[champ])
        .filter(Boolean);
      return champs.length > 0
        ? `Vérifie ces informations : ${champs.join(", ")}. Elles sont invalides ou déjà utilisées.`
        : "Certaines informations sont refusées. Vérifie-les et réessaie.";
    }
    case "tropDeTentatives":
      return erreur.delaiSecondes
        ? `Trop de demandes. Réessaie dans ${formaterAttente(erreur.delaiSecondes)}.`
        : "Trop de demandes. Réessaie dans un instant.";
    case "reseau":
      return "Connexion impossible. Vérifie ton réseau et réessaie.";
    case "serveur":
      return "Un problème est survenu de notre côté. Réessaie plus tard.";
  }
}

// 45 → "45 s" ; 600 → "10 min" ; 7200 → "2 h"
function formaterAttente(secondes: number): string {
  if (secondes < 90) return `${secondes} s`;
  if (secondes < 5400) return `${Math.ceil(secondes / 60)} min`;
  return `${Math.ceil(secondes / 3600)} h`;
}
