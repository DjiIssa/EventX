import { useEffect, useState } from "react";

import { ErreurControle, recupererMission } from "@/services/controle";
import type { MissionControle } from "@eventx/shared/types/controle";

type EtatMission =
  | { statut: "chargement" }
  | { statut: "ok"; mission: MissionControle }
  | { statut: "acces-refuse"; numeroConnecte?: string }
  | { statut: "erreur" };

/**
 * Charge la mission rattachée à une invitation. Un compte non désigné donne
 * « acces-refuse » (écran E9) : la vérification est côté serveur, l'écran ne
 * fait qu'en rendre compte.
 */
export function useMissionControle(invitation: string) {
  const [etat, setEtat] = useState<EtatMission>({ statut: "chargement" });
  const [tentative, setTentative] = useState(0);

  useEffect(() => {
    let annule = false;
    recupererMission(invitation)
      .then((mission) => {
        if (!annule) setEtat({ statut: "ok", mission });
      })
      .catch((e) => {
        if (annule) return;
        if (e instanceof ErreurControle && e.code === "acces-refuse") {
          setEtat({ statut: "acces-refuse", numeroConnecte: e.numeroConnecte });
        } else {
          setEtat({ statut: "erreur" });
        }
      });
    return () => {
      annule = true;
    };
  }, [invitation, tentative]);

  function recharger() {
    setEtat({ statut: "chargement" });
    setTentative((n) => n + 1);
  }

  return { etat, recharger };
}
