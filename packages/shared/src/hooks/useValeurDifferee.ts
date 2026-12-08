import { useEffect, useState } from "react";

/**
 * Renvoie `valeur` une fois qu'elle n'a plus changé pendant `delaiMs` : une
 * frappe rapide ne déclenche qu'une requête. La minuterie est annulée à
 * chaque changement et au démontage.
 */
export function useValeurDifferee<T>(valeur: T, delaiMs: number): T {
  const [differee, setDifferee] = useState(valeur);

  useEffect(() => {
    const minuterie = setTimeout(() => setDifferee(valeur), delaiMs);
    return () => clearTimeout(minuterie);
  }, [valeur, delaiMs]);

  return differee;
}
