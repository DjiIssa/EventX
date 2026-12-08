import { useRequete } from "@eventx/shared/hooks/useRequete";
import { useSession } from "@/hooks/useSession";
import { recupererGroupe, recupererMesBillets } from "@/services/mesBillets";

export function useMesBillets() {
  // Rechargé à la connexion / déconnexion : les billets suivent le compte
  const { statut } = useSession();
  return useRequete(recupererMesBillets, `mes-billets:${statut}`);
}

export function useGroupeBillets(commande: string) {
  return useRequete(() => recupererGroupe(commande), `groupe:${commande}`);
}
