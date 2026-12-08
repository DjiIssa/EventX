import { useRef, useState } from "react";
import { Vibration } from "react-native";

import { compteursInitiaux, ErreurControle, verifierBillet } from "@/services/controle";
import type { CompteursPorte, ResultatControle, ScanRecent } from "@eventx/shared/types/controle";

// Une vibration par verdict, distincte des autres (le verdict ne repose pas
// sur la couleur seule) : courte = valide, 2 longues = déjà scanné, 3 = refusé,
// 2 courtes = autre porte.
const VIBRATIONS = {
  valide: [0, 80],
  "deja-scanne": [0, 400, 150, 400],
  refuse: [0, 250, 120, 250, 120, 250],
  "autre-porte": [0, 80, 120, 80],
} as const;

// Même lecture ignorée pendant ce délai : le viseur relit un QR en continu
const DELAI_ANTI_REBOND_MS = 2500;

type Etat = "pret" | "verification" | "verdict" | "hors-ligne" | "acces-refuse";

function heure(): string {
  const maintenant = new Date();
  const deux = (n: number) => String(n).padStart(2, "0");
  return `${deux(maintenant.getUTCHours())}:${deux(maintenant.getUTCMinutes())}`;
}

/**
 * Déroulé d'un poste de contrôle : lecture → verdict du serveur → retour au
 * scanner. Le verdict n'est JAMAIS décidé ici ; sans réseau, aucun verdict.
 */
export function useSessionControle(invitation: string, porte: string) {
  const [etat, setEtat] = useState<Etat>("pret");
  const [resultat, setResultat] = useState<ResultatControle | null>(null);
  const [compteurs, setCompteurs] = useState<CompteursPorte>(() => compteursInitiaux(porte));
  const [recents, setRecents] = useState<ScanRecent[]>([]);
  const derniere = useRef<{ lecture: string; instant: number } | null>(null);

  async function soumettre(lecture: string) {
    if (etat !== "pret") return;
    const instant = Date.now();
    if (
      derniere.current &&
      derniere.current.lecture === lecture &&
      instant - derniere.current.instant < DELAI_ANTI_REBOND_MS
    ) {
      return;
    }
    derniere.current = { lecture, instant };
    setEtat("verification");

    try {
      const retour = await verifierBillet(lecture, invitation, porte);
      Vibration.vibrate([...VIBRATIONS[retour.verdict.type]]);
      setResultat(retour);
      setCompteurs(retour.compteurs);
      setRecents((precedents) =>
        [
          {
            id: `${instant}`,
            code: "code" in retour.verdict ? retour.verdict.code : "inconnu",
            heure: heure(),
            verdict: retour.verdict.type,
          },
          ...precedents,
        ].slice(0, 20),
      );
      setEtat("verdict");
    } catch (e) {
      if (e instanceof ErreurControle && e.code === "acces-refuse") setEtat("acces-refuse");
      else setEtat("hors-ligne");
    }
  }

  function continuer() {
    setResultat(null);
    setEtat("pret");
  }

  function reessayer() {
    derniere.current = null;
    setEtat("pret");
  }

  return { etat, resultat, compteurs, recents, soumettre, continuer, reessayer };
}
