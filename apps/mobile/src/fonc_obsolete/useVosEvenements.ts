import { useMesBillets } from "@/hooks/useMesBillets";
import { useRequete } from "@eventx/shared/hooks/useRequete";
import { recupererEvenementsAVenir } from "@/services/evenements";
import type { GroupeBillets } from "@eventx/shared/types/billets";
import type { Evenement } from "@eventx/shared/types/evenement";

const MAX_LIGNES = 3;

export interface EvenementAvecBillets {
  groupe: GroupeBillets;
  evenement: Evenement;
}

/**
 * OBSOLÈTE (2026-11-23) : servait la première version de « Vos événements »
 * (billets à venir), archivée avec `SectionVosEvenementsBillets.tsx`.
 *
 * « Vos événements » de l'Accueil : les prochains événements pour lesquels on
 * a un billet, du plus proche au plus lointain (au plus MAX_LIGNES).
 * Le résumé d'un billet ne porte pas l'affiche : on la retrouve en croisant
 * avec le catalogue par identifiant d'événement. Un billet dont l'événement
 * n'est plus au catalogue reste visible dans l'onglet Billets.
 * À proposer au backend : l'affiche dans le résumé du billet.
 */
export function useVosEvenements() {
  const billets = useMesBillets();
  const catalogue = useRequete(recupererEvenementsAVenir, "vos-evenements");

  const parId = new Map((catalogue.donnees ?? []).map((e) => [e.id, e]));
  const lignes: EvenementAvecBillets[] = (billets.donnees?.aVenir ?? []).flatMap((groupe) => {
    const evenement = parId.get(groupe.evenement.id);
    return evenement ? [{ groupe, evenement }] : [];
  });

  return {
    lignes: lignes.slice(0, MAX_LIGNES),
    // Numéro du compte : null pour un visiteur (sans session)
    numero: billets.donnees?.numero ?? null,
    pret: billets.donnees !== null && catalogue.donnees !== null,
  };
}
