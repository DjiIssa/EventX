import { useEffect, useRef, useState } from "react";

import { ErreurAuth } from "@/services/client";
import type { ErreurAffichee } from "@eventx/shared/types/auth";

/**
 * Exécution annulable d'appels d'authentification, avec état d'erreur et
 * d'attente. Tout est annulé quand l'écran est quitté : sans cela, une réponse
 * tardive déclencherait une navigation "fantôme" (audit QUA-05).
 *
 * `surErreur` permet à l'écran de réagir à une erreur (ex. vider les cases
 * du code après un code incorrect).
 */
export function useOperationAuth(surErreur?: (erreur: ErreurAffichee) => void) {
  const [erreur, setErreur] = useState<ErreurAffichee | null>(null);
  const [enCours, setEnCours] = useState(false);
  // Incrémenté pour demander aux champs de code de reprendre le focus
  const [jetonFocus, setJetonFocus] = useState(0);

  const controleur = useRef<AbortController | null>(null);

  // Le contrôleur est créé dans l'effet (et non au rendu) pour rester correct
  // quand React remonte le composant en mode développement.
  useEffect(() => {
    const nouveau = new AbortController();
    controleur.current = nouveau;
    return () => nouveau.abort();
  }, []);

  function traiterErreur(e: unknown) {
    // Une erreur inconnue est traitée comme une erreur serveur générique
    const affichee: ErreurAffichee =
      e instanceof ErreurAuth
        ? {
            code: e.code,
            delaiSecondes: e.delaiSecondes,
            champs: e.champs,
            tentativesRestantes: e.tentativesRestantes,
          }
        : { code: "serveur" };
    setErreur(affichee);
    if (affichee.code === "codeIncorrect") {
      setJetonFocus((precedent) => precedent + 1);
    }
    surErreur?.(affichee);
  }

  /**
   * Exécute `operation` ; renvoie son résultat, ou undefined en cas d'erreur
   * (déjà affichée) ou d'écran quitté. `surAttente` remplace l'indicateur
   * d'attente par défaut (ex. un indicateur dédié à l'envoi du code).
   */
  async function executer<T>(
    operation: (signal: AbortSignal) => Promise<T>,
    surAttente: (enAttente: boolean) => void = setEnCours,
  ): Promise<T | undefined> {
    const signal = controleur.current?.signal;
    if (!signal) return undefined;

    surAttente(true);
    setErreur(null);
    try {
      const resultat = await operation(signal);
      return signal.aborted ? undefined : resultat;
    } catch (e) {
      if (!signal.aborted) traiterErreur(e);
      return undefined;
    } finally {
      if (!signal.aborted) surAttente(false);
    }
  }

  return {
    erreur,
    enCours,
    jetonFocus,
    executer,
    effacerErreur: () => setErreur(null),
  };
}
