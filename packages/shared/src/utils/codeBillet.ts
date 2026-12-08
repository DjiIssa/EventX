/**
 * Code de billet saisi à la main : « EVX- » + 8 caractères, sans les lettres
 * ambiguës O, I et L (jamais utilisées dans les codes), affichés par groupes
 * « EVX-8K42-P1-01 » : les tirets se placent seuls.
 */

const PREFIXE = "EVX";
export const LONGUEUR_CODE_BILLET = 8;
export const LETTRES_CODE = "ABCDEFGHJKMNPQRSTUVWXYZ".split(""); // sans I, L, O
export const CHIFFRES_CODE = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"] as const;

// "8k42p1" → "8K42P1" ; caractères ambigus ou étrangers retirés
export function nettoyerSaisie(saisie: string): string {
  return saisie
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/[OIL]/g, "")
    .slice(0, LONGUEUR_CODE_BILLET);
}

// "8K42P101" → "EVX-8K42-P1-01" (partiel accepté : "EVX-8K42-P1")
export function formaterCodeBillet(saisie: string): string {
  const groupes = saisie.match(/.{1,4}|^$/g) ?? [];
  const [premier = "", second = ""] = groupes;
  const parties = [PREFIXE, premier];
  if (second) parties.push(second.slice(0, 2));
  if (second.length > 2) parties.push(second.slice(2));
  return parties.filter(Boolean).join("-");
}

export function codeBilletComplet(saisie: string): boolean {
  return saisie.length === LONGUEUR_CODE_BILLET;
}
