import { router, usePathname, useRootNavigationState } from "expo-router";
import { useEffect, useRef, useState } from "react";

import { NOUVELLE_ENTREE_ACTIVE } from "@/constants/fonctionnalites";
import { bienvenueAAfficher } from "@/services/premierLancement";

/**
 * Au premier lancement, remplace l'accueil par l'écran de bienvenue (A1).
 * Renvoie `true` une fois la décision prise : à passer à l'écran d'ouverture
 * (`pret`) pour qu'il ne s'ouvre pas sur l'accueil aussitôt remplacé.
 *
 * Seul un démarrage sur l'accueil (« / ») est redirigé : un lien profond
 * (vers un événement, par exemple) mène là où il pointe.
 */
export function usePremierLancement(): boolean {
  // Chemin figé au démarrage : la décision ne se rejoue pas à chaque navigation
  const chemin = usePathname();
  const [cheminInitial] = useState(chemin);

  // Le layout racine ne monte son Stack qu'après les polices : naviguer
  // avant lèverait une erreur d'Expo Router.
  const navigationPrete = useRootNavigationState()?.key !== undefined;

  // Lu en parallèle du chargement des polices pour ne pas retarder l'ouverture
  const [afficher, setAfficher] = useState<boolean | null>(null);
  useEffect(() => {
    let actif = true;
    bienvenueAAfficher().then((resultat) => {
      if (actif) setAfficher(resultat);
    });
    return () => {
      actif = false;
    };
  }, []);

  const redirige = useRef(false);
  useEffect(() => {
    if (!afficher || !navigationPrete || redirige.current) return;
    redirige.current = true;
    if (cheminInitial === "/") router.replace(NOUVELLE_ENTREE_ACTIVE ? "/entree" : "/bienvenue");
  }, [afficher, navigationPrete, cheminInitial]);

  return afficher !== null && navigationPrete;
}
