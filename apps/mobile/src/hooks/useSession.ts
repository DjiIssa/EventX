import { createContext, useContext } from "react";

import type { ProfilUtilisateur } from "@eventx/shared/types/auth";

/**
 * État de session côté interface :
 * - "verification" : lecture des jetons au démarrage (quelques ms) ;
 * - "invite" : aucun jeton, l'utilisateur explore sans compte. Aucun compte
 *   n'est créé pour un invité ;
 * - "connecte" : des jetons existent. Ce n'est PAS une preuve d'identité :
 *   le serveur revérifie chaque requête, et un jeton refusé ramène à "invite".
 */
export type StatutSession = "verification" | "invite" | "connecte";

export interface ValeurSession {
  statut: StatutSession;
  // Profil du compte connecté ; null tant qu'il n'est pas chargé (ou hors ligne)
  profil: ProfilUtilisateur | null;
  /** Après une vérification réussie (jetons déjà enregistrés par le service). */
  ouvrirSession: (profil: ProfilUtilisateur | null) => void;
  /** Après la complétion du profil. */
  mettreAJourProfil: (profil: ProfilUtilisateur) => void;
  /** Relit les jetons et recharge le profil (ex. après la connexion email). */
  actualiser: () => Promise<void>;
  fermerSession: () => Promise<void>;
}

export const ContexteSession = createContext<ValeurSession>({
  statut: "verification",
  profil: null,
  ouvrirSession: () => {},
  mettreAJourProfil: () => {},
  actualiser: async () => {},
  fermerSession: async () => {},
});

export function useSession(): ValeurSession {
  return useContext(ContexteSession);
}

/**
 * Vrai si l'achat peut continuer sans passer par l'identification : connecté,
 * et profil complet. Profil inconnu (pas encore chargé, hors ligne) : on ne
 * bloque pas, le serveur refusera de toute façon une commande sans identité.
 */
export function sessionPretePourAchat(session: ValeurSession): boolean {
  return session.statut === "connecte" && session.profil?.profilComplet !== false;
}
