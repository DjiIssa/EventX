import { createContext, useContext } from "react";

/**
 * Vrai une fois l'écran d'ouverture animé retiré (voir app/_layout.tsx).
 * Permet à un écran affiché au démarrage (la bienvenue) de lancer ses
 * animations d'entrée quand on peut vraiment les voir, et non derrière
 * l'intro. Vrai par défaut hors du fournisseur.
 */
export const ContexteOuvertureTerminee = createContext(true);

export function useOuvertureTerminee(): boolean {
  return useContext(ContexteOuvertureTerminee);
}
