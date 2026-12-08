import { useEffect, useState } from "react";

/**
 * Décompte en secondes (ex. délai avant de pouvoir renvoyer un code SMS).
 * `demarrer(duree)` relance le décompte ; il s'arrête seul à 0.
 * `initiales` : décompte déjà en cours à l'affichage (ex. code tout juste envoyé).
 */
export function useDecompte(initiales = 0) {
  const [secondesRestantes, setSecondesRestantes] = useState(initiales);

  useEffect(() => {
    if (secondesRestantes <= 0) return;

    const identifiant = setTimeout(() => {
      setSecondesRestantes((precedent) => precedent - 1);
    }, 1000);

    return () => clearTimeout(identifiant);
  }, [secondesRestantes]);

  function demarrer(dureeSecondes: number) {
    setSecondesRestantes(dureeSecondes);
  }

  return { secondesRestantes, demarrer };
}

// 24 → "00:24", 75 → "01:15"
export function formaterDecompte(secondes: number): string {
  const minutes = String(Math.floor(secondes / 60)).padStart(2, "0");
  const reste = String(secondes % 60).padStart(2, "0");
  return `${minutes}:${reste}`;
}
