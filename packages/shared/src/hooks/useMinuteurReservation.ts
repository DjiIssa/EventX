import { useEffect, useState } from "react";

/**
 * Secondes restantes avant la fin du blocage des places. Calculé à partir de
 * l'heure de fin fixée par le serveur (et non en décomptant les ticks) : reste
 * juste si l'app passe en arrière-plan le temps de valider dans Mobile Money.
 */
export function useMinuteurReservation(expireA: string | null) {
  const [maintenant, setMaintenant] = useState(() => Date.now());

  useEffect(() => {
    if (!expireA) return;
    const identifiant = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(identifiant);
  }, [expireA]);

  const secondes = expireA
    ? Math.max(0, Math.round((new Date(expireA).getTime() - maintenant) / 1000))
    : null;
  return { secondesRestantes: secondes, expire: secondes === 0 };
}
