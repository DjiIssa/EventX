/**
 * Règle « pays » des numéros, isolée ici (AGENTS.md §8). Lancement :
 * Côte d'Ivoire uniquement, +225 suivi de 10 chiffres. Le code est envoyé
 * par WhatsApp : seuls les mobiles sont acceptés (01 Moov, 05 MTN, 07 Orange).
 * Le backend applique la même règle (accounts/codes_telephone.py) : ce
 * contrôle ne sert qu'à guider la saisie.
 */

import { INDICATIF_PAYS_DEFAUT } from "../types/auth";

const CHIFFRES_NUMERO = 10; // numéros ivoiriens : 10 chiffres
const PREFIXES_MOBILES = ["01", "05", "07"];

// Formate la saisie en groupes de 2 chiffres ("07 58 42 19 03") et retire
// tout caractère non numérique. Un numéro collé / auto-rempli avec
// l'indicatif ("+225 07 58…") est ramené au format national.
export function formaterNumero(valeur: string): string {
  let chiffres = valeur.replace(/\D/g, "");
  if (chiffres.length > CHIFFRES_NUMERO && chiffres.startsWith("225")) {
    chiffres = chiffres.slice(3);
  }
  return chiffres
    .slice(0, CHIFFRES_NUMERO)
    .replace(/(\d{2})(?=\d)/g, "$1 ")
    .trim();
}

export function numeroEstComplet(numero: string): boolean {
  return numero.replace(/\D/g, "").length === CHIFFRES_NUMERO;
}

/** Numéro complet ET mobile (WhatsApp n'existe pas sur un fixe). */
export function numeroMobileValide(numero: string): boolean {
  const chiffres = numero.replace(/\D/g, "");
  return (
    chiffres.length === CHIFFRES_NUMERO &&
    PREFIXES_MOBILES.includes(chiffres.slice(0, 2))
  );
}

/** "07 58 42 19 03" → "+2250758421903" (format E.164 attendu par l'API). */
export function versE164(numero: string): string {
  return `${INDICATIF_PAYS_DEFAUT}${numero.replace(/\D/g, "")}`;
}

/** "+2250758421903" → "07 58 42 19 03" (pour pré-remplir un champ). */
export function depuisE164(telephone: string): string {
  return formaterNumero(telephone.replace(INDICATIF_PAYS_DEFAUT, ""));
}

/**
 * Numéro partiellement masqué pour l'affichage : "+225 07 •• •• •• 03".
 * Assez pour reconnaître son numéro, pas assez pour le lire par-dessus l'épaule.
 * Espaces insécables : le numéro ne se coupe jamais en fin de ligne.
 */
export function masquerNumero(telephone: string): string {
  const chiffres = telephone.replace(INDICATIF_PAYS_DEFAUT, "").replace(/\D/g, "");
  if (chiffres.length !== CHIFFRES_NUMERO) return telephone;
  return [INDICATIF_PAYS_DEFAUT, chiffres.slice(0, 2), "••", "••", "••", chiffres.slice(8)].join("\u00A0");
}
