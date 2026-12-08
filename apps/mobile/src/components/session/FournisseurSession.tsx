import { useEffect, useMemo, useState, type ReactNode } from "react";

import { ContexteSession, type StatutSession, type ValeurSession } from "@/hooks/useSession";
import { ErreurAuth } from "@/services/client";
import { deconnecter, recupererProfil } from "@/services/auth";
import { lireJetons } from "@/services/session";
import type { ProfilUtilisateur } from "@eventx/shared/types/auth";

interface EtatSession {
  statut: StatutSession;
  profil: ProfilUtilisateur | null;
}

// Relit les jetons et, s'il y en a, le profil. Ne lève jamais d'erreur.
async function chargerSession(): Promise<EtatSession> {
  let jetons = null;
  try {
    jetons = await lireJetons();
  } catch {
    // Stockage illisible : on repart en invité plutôt que de bloquer l'app
  }
  if (!jetons) return { statut: "invite", profil: null };
  try {
    return { statut: "connecte", profil: await recupererProfil() };
  } catch (e) {
    // Session refusée par le serveur : invité. Hors ligne : on reste
    // connecté sans profil (il sera rechargé au prochain lancement).
    if (e instanceof ErreurAuth && e.code === "sessionExpiree") {
      return { statut: "invite", profil: null };
    }
    return { statut: "connecte", profil: null };
  }
}

/**
 * Source unique de l'état de session pour l'interface (invité / connecté).
 * Lit les jetons au démarrage, charge le profil, et repasse en invité si le
 * serveur refuse la session. Ne décide d'aucun droit : le backend le fait.
 */
export function FournisseurSession({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<EtatSession>({ statut: "verification", profil: null });

  useEffect(() => {
    let actif = true;
    chargerSession().then((resultat) => {
      if (actif) setEtat(resultat);
    });
    return () => {
      actif = false;
    };
  }, []);

  const valeur = useMemo<ValeurSession>(
    () => ({
      statut: etat.statut,
      profil: etat.profil,
      ouvrirSession: (profil) => setEtat({ statut: "connecte", profil }),
      mettreAJourProfil: (profil) => setEtat({ statut: "connecte", profil }),
      actualiser: async () => setEtat(await chargerSession()),
      fermerSession: async () => {
        await deconnecter();
        setEtat({ statut: "invite", profil: null });
      },
    }),
    [etat],
  );

  return <ContexteSession.Provider value={valeur}>{children}</ContexteSession.Provider>;
}
