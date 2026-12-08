import { useRequete } from "@eventx/shared/hooks/useRequete";
import { useValeurDifferee } from "@eventx/shared/hooks/useValeurDifferee";
import { normaliser } from "@eventx/shared/utils/correspondance";
import { LONGUEUR_MINIMALE_RECHERCHE } from "@eventx/shared/utils/recherche";
import {
  recupererCommunes,
  rechercherEvenements,
  suggererRecherche,
} from "@/services/recherche";
import type { CriteresRecherche } from "@eventx/shared/types/recherche";

// Délai sans frappe avant d'interroger le service (maquette A4 : 300 ms)
const DELAI_SAISIE_MS = 300;

/**
 * Résultats typés de la saisie en cours. Une requête par pause de frappe ;
 * une réponse arrivée après une saisie plus récente est ignorée (useRequete).
 */
export function useSuggestions(saisie: string) {
  const differee = useValeurDifferee(saisie.trim(), DELAI_SAISIE_MS);
  const active = normaliser(differee).length >= LONGUEUR_MINIMALE_RECHERCHE;

  const requete = useRequete(
    () => (active ? suggererRecherche(differee) : Promise.resolve(null)),
    `suggestions:${active ? differee : ""}`,
  );

  return {
    ...requete,
    // Saisie pas encore envoyée : on charge déjà, du point de vue de l'écran
    chargement: requete.chargement || differee !== saisie.trim(),
  };
}

/** Événements correspondant aux critères validés (et décompte du panneau de filtres). */
export function useResultatsRecherche(criteres: CriteresRecherche) {
  return useRequete(
    () => rechercherEvenements(criteres),
    `resultats:${JSON.stringify(criteres)}`,
  );
}

/**
 * Nombre d'événements pour des filtres pas encore appliqués (bouton « Voir
 * 12 événements » du panneau A7). Rien n'est demandé tant que `actif` est faux.
 */
export function useDecompteRecherche(criteres: CriteresRecherche, actif: boolean) {
  const requete = useRequete(
    () => (actif ? rechercherEvenements(criteres) : Promise.resolve(null)),
    actif ? `decompte:${JSON.stringify(criteres)}` : "decompte:inactif",
  );
  return { ...requete, total: requete.donnees?.total ?? null };
}

export function useCommunes(actif: boolean) {
  return useRequete(
    () => (actif ? recupererCommunes() : Promise.resolve(null)),
    actif ? "communes" : "communes:inactif",
  );
}
