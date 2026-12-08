import { useRequete } from "@eventx/shared/hooks/useRequete";
import { encoderQuantites } from "@eventx/shared/utils/panier";
import {
  calculerDevis,
  recupererCommande,
  recupererOffre,
  recupererReservation,
} from "@/services/billetterie";
import type { Panier } from "@eventx/shared/types/billetterie";

export function useOffreBilletterie(evenementId: string) {
  return useRequete(() => recupererOffre(evenementId), `offre:${evenementId}`);
}

// Le devis (total frais compris) est redemandé au serveur à chaque changement
export function useDevis(panier: Panier) {
  const cle = `devis:${panier.evenementId}:${encoderQuantites(panier.quantites)}`;
  return useRequete(() => calculerDevis(panier), cle);
}

export function useReservation(reservationId: string) {
  return useRequete(
    () => recupererReservation(reservationId),
    `reservation:${reservationId}`,
  );
}

export function useCommande(reference: string) {
  return useRequete(() => recupererCommande(reference), `commande:${reference}`);
}
