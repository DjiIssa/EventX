import { useEffect, useRef, useState } from "react";

interface ResultatRequete<T> {
  identifiant: string; // requête (clé + tentative) à laquelle ce résultat répond
  donnees: T | null;
  erreur: string | null;
}

/**
 * Exécute une requête asynchrone et expose { donnees, chargement, erreur,
 * recharger }. Relancée quand `cle` change. Volontairement minimal : même
 * forme que TanStack Query pour une migration mécanique si l'équipe l'adopte.
 */
export function useRequete<T>(requete: () => Promise<T>, cle: string) {
  const [resultat, setResultat] = useState<ResultatRequete<T> | null>(null);
  const [tentative, setTentative] = useState(0);

  // `requete` est recréée à chaque rendu : on garde la dernière version dans
  // une référence pour que seule `cle` (ou un rechargement) relance l'effet.
  const requeteRef = useRef(requete);
  useEffect(() => {
    requeteRef.current = requete;
  });

  const identifiant = `${cle}#${tentative}`;

  useEffect(() => {
    let annulee = false;

    requeteRef
      .current()
      .then((donnees) => {
        if (!annulee) setResultat({ identifiant, donnees, erreur: null });
      })
      .catch(() => {
        // Message générique : jamais de détail technique affiché à l'acheteur
        if (!annulee) {
          setResultat((precedent) => ({
            identifiant,
            donnees: precedent?.donnees ?? null,
            erreur: "Impossible de charger les événements.",
          }));
        }
      });

    return () => {
      annulee = true;
    };
  }, [identifiant]);

  function recharger() {
    setTentative((precedent) => precedent + 1);
  }

  // Tant que le résultat ne répond pas à la requête courante, on charge
  // (les dernières données restent affichées pendant ce temps).
  const aJour = resultat?.identifiant === identifiant;

  return {
    donnees: resultat?.donnees ?? null,
    chargement: !aJour,
    erreur: aJour ? resultat.erreur : null,
    recharger,
  };
}
