import { useEffect, useRef, useState } from "react";

/**
 * Lance une action asynchrone de l'achat (bloquer les places, payer…) avec
 * état d'attente et erreur générique. Le résultat est ignoré si l'écran a été
 * quitté entre-temps : aucune navigation ni mise à jour « fantôme ». Aucun
 * détail technique n'est montré à l'acheteur.
 */
export function useActionAchat() {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const monte = useRef(false);
  // Verrou synchrone : l'état `enCours` n'est mis à jour qu'au prochain rendu,
  // un double tap rapide pourrait sinon lancer l'action deux fois.
  const verrou = useRef(false);

  useEffect(() => {
    monte.current = true;
    return () => {
      monte.current = false;
    };
  }, []);

  async function lancer<T>(action: () => Promise<T>): Promise<T | undefined> {
    if (verrou.current) return undefined;
    verrou.current = true;
    setEnCours(true);
    setErreur(null);
    try {
      const resultat = await action();
      return monte.current ? resultat : undefined;
    } catch {
      if (monte.current) {
        setErreur("Un problème est survenu. Réessaie dans un instant.");
      }
      return undefined;
    } finally {
      verrou.current = false;
      if (monte.current) setEnCours(false);
    }
  }

  return { enCours, erreur, lancer };
}
