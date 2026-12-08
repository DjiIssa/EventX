import { useSyncExternalStore } from "react";

import { useSession } from "@/hooks/useSession";
import {
  abonnerEvenementsCrees,
  recupererMesEvenements,
  versionEvenementsCrees,
} from "@/services/creationEvenements";
import { useRequete } from "@eventx/shared/hooks/useRequete";

/**
 * Numéro de version des événements créés : change à chaque création ou
 * modification. Mis dans la clé d'une requête, il la relance d'elle-même
 * (l'Accueil n'a pas à savoir qu'un événement vient d'être créé ailleurs).
 */
export function useVersionEvenementsCrees(): number {
  return useSyncExternalStore(abonnerEvenementsCrees, versionEvenementsCrees, versionEvenementsCrees);
}

/** Événements créés par l'utilisateur connecté (section « Vos événements »). */
export function useMesEvenements() {
  const { statut, profil } = useSession();
  const version = useVersionEvenementsCrees();
  const profilId = statut === "connecte" ? (profil?.id ?? null) : null;
  const requete = useRequete(
    () => (profilId ? recupererMesEvenements(profilId) : Promise.resolve([])),
    `mes-evenements:${profilId ?? "aucun"}:${version}`,
  );
  return { ...requete, evenements: requete.donnees ?? [] };
}
