import { useState } from "react";

import type { OffreBilletterie, QuantitesBillets } from "@eventx/shared/types/billetterie";

/**
 * Quantités choisies par catégorie, bornées par la limite par commande et par
 * les places restantes annoncées par le serveur. Une catégorie épuisée ne peut
 * pas être sélectionnée.
 */
export function useSelectionBillets(offre: OffreBilletterie | null) {
  const [quantites, setQuantites] = useState<QuantitesBillets>({});

  const total = Object.values(quantites).reduce((somme, n) => somme + n, 0);
  const limiteAtteinte = !!offre && total >= offre.limiteParCommande;

  function ajuster(categorieId: string, variation: 1 | -1) {
    if (!offre) return;
    const categorie = offre.categories.find((c) => c.id === categorieId);
    if (!categorie || categorie.placesRestantes <= 0) return;

    setQuantites((precedent) => {
      const courante = precedent[categorieId] ?? 0;
      const somme = Object.values(precedent).reduce((s, n) => s + n, 0);
      const suivante = courante + variation;
      if (suivante < 0) return precedent;
      if (variation === 1) {
        if (somme >= offre.limiteParCommande) return precedent;
        if (suivante > categorie.placesRestantes) return precedent;
      }
      return { ...precedent, [categorieId]: suivante };
    });
  }

  return { quantites, total, limiteAtteinte, ajuster };
}
