/**
 * Comparaison de textes pour la recherche : insensible à la casse, aux
 * accents et à la ponctuation ("coupe decale" trouve "Coupé-Décalé").
 * Sans `String.normalize` : son comportement varie selon les moteurs JS
 * (Hermes), on s'en tient à une table explicite.
 * Aucun import : module pur, testable tel quel avec Node.
 */

const SANS_ACCENT: Record<string, string> = {
  à: "a", â: "a", ä: "a", á: "a", ã: "a", å: "a",
  ç: "c",
  é: "e", è: "e", ê: "e", ë: "e",
  í: "i", ì: "i", î: "i", ï: "i",
  ñ: "n",
  ó: "o", ò: "o", ô: "o", ö: "o", õ: "o",
  ú: "u", ù: "u", û: "u", ü: "u",
  ý: "y", ÿ: "y",
  œ: "oe", æ: "ae",
};

// Séparateurs ramenés à une espace : "Didi B — Mood" ≡ "didi b mood"
const SEPARATEUR = /[\s\-–—'’.,:;!?()«»"/&+_·|]/;

interface TexteNormalise {
  texte: string;
  // origines[i] = position, dans le texte d'origine, du caractère normalisé i
  // (sert à retrouver la partie à mettre en gras)
  origines: number[];
}

function normaliserAvecOrigines(source: string): TexteNormalise {
  let texte = "";
  const origines: number[] = [];

  for (let i = 0; i < source.length; i++) {
    const minuscule = source[i].toLowerCase();
    if (SEPARATEUR.test(minuscule)) {
      // Une seule espace entre deux mots, aucune en tête
      if (texte.length > 0 && !texte.endsWith(" ")) {
        texte += " ";
        origines.push(i);
      }
      continue;
    }
    for (const caractere of SANS_ACCENT[minuscule] ?? minuscule) {
      texte += caractere;
      origines.push(i);
    }
  }

  if (texte.endsWith(" ")) {
    texte = texte.slice(0, -1);
    origines.pop();
  }
  return { texte, origines };
}

export function normaliser(source: string): string {
  return normaliserAvecOrigines(source).texte;
}

/** Vrai si chaque mot de la requête apparaît dans la source, dans n'importe quel ordre. */
export function contientTousLesMots(source: string, requete: string): boolean {
  const mots = normaliser(requete).split(" ").filter(Boolean);
  if (mots.length === 0) return true;
  const cible = normaliser(source);
  return mots.every((mot) => cible.includes(mot));
}

/** Vrai si un mot de la source commence par la requête (classement des suggestions). */
export function commencePar(source: string, requete: string): boolean {
  const debut = normaliser(requete);
  return normaliser(source)
    .split(" ")
    .some((mot) => mot.startsWith(debut));
}

export interface Segment {
  texte: string;
  correspond: boolean;
}

/**
 * Découpe la source autour de la première occurrence de la requête, pour
 * afficher la partie saisie en gras. Sans occurrence : un seul segment.
 */
export function decouperCorrespondance(source: string, requete: string): Segment[] {
  const recherche = normaliser(requete);
  const { texte, origines } = normaliserAvecOrigines(source);
  const position = recherche ? texte.indexOf(recherche) : -1;
  if (position < 0) return [{ texte: source, correspond: false }];

  const debut = origines[position];
  const fin = origines[position + recherche.length - 1] + 1;
  return [
    { texte: source.slice(0, debut), correspond: false },
    { texte: source.slice(debut, fin), correspond: true },
    { texte: source.slice(fin), correspond: false },
  ].filter((segment) => segment.texte.length > 0);
}
