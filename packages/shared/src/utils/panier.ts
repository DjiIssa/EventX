/**
 * Le panier voyage entre les écrans d'achat dans les paramètres de route
 * (chaînes). Il ne contient que des identifiants et des quantités : les prix
 * et le total sont toujours redemandés au serveur, jamais reconstruits ici.
 */
import type { Panier, QuantitesBillets } from "../types/billetterie";

// { "carre-or": 2 } → "carre-or:2" (catégories à zéro omises)
export function encoderQuantites(quantites: QuantitesBillets): string {
  return Object.entries(quantites)
    .filter(([, quantite]) => quantite > 0)
    .map(([id, quantite]) => `${id}:${quantite}`)
    .join(",");
}

export function decoderQuantites(texte: string | undefined): QuantitesBillets {
  const quantites: QuantitesBillets = {};
  if (!texte) return quantites;
  for (const element of texte.split(",")) {
    const [id, brut] = element.split(":");
    const quantite = Number(brut);
    if (id && Number.isInteger(quantite) && quantite > 0) quantites[id] = quantite;
  }
  return quantites;
}

export function construirePanier(
  evenementId: string,
  quantites: string | undefined,
): Panier {
  return { evenementId, quantites: decoderQuantites(quantites) };
}

export function nombreDeBillets(panier: Panier): number {
  return Object.values(panier.quantites).reduce((somme, n) => somme + n, 0);
}
