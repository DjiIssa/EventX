import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { ContextePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import type { Jour } from "@eventx/shared/utils/calendrier";
import {
  LOCALISATION_PAR_DEFAUT,
  lireLocalisationValide,
  type Localisation,
} from "@eventx/shared/utils/localisation";
import {
  enregistrerFavoris,
  enregistrerLocalisation,
  lireAncienneVille,
  lireFavoris,
  lireLocalisation,
} from "@/services/preferences";

/**
 * Localisation et jour choisis sur l'Accueil, événements mis en favori,
 * partagés par toute l'app. Localisation et favoris sont relus au lancement
 * et enregistrés sur le téléphone à chaque changement ; le jour repart
 * d'aujourd'hui à chaque lancement.
 */
export function FournisseurPreferencesAcheteur({ children }: { children: ReactNode }) {
  const [localisation, setLocalisation] = useState<Localisation>(LOCALISATION_PAR_DEFAUT);
  const [jour, setJour] = useState<Jour | null>(null);
  const [favoris, setFavoris] = useState<string[]>([]);

  useEffect(() => {
    let actif = true;
    Promise.all([lireLocalisation(), lireAncienneVille(), lireFavoris()]).then(
      ([localisationLue, ancienneVille, favorisLus]) => {
        if (!actif) return;
        // Ancienne préférence : une ville de Côte d'Ivoire seule
        const relue =
          lireLocalisationValide(localisationLue) ??
          lireLocalisationValide({ pays: "CI", ville: ancienneVille });
        if (relue) setLocalisation(relue);
        setFavoris(favorisLus);
      },
    );
    return () => {
      actif = false;
    };
  }, []);

  const changerLocalisation = useCallback((nouvelle: Localisation) => {
    setLocalisation(nouvelle);
    enregistrerLocalisation(nouvelle);
  }, []);

  const basculerFavori = useCallback((evenementId: string) => {
    setFavoris((precedents) => {
      const suivants = precedents.includes(evenementId)
        ? precedents.filter((id) => id !== evenementId)
        : [evenementId, ...precedents];
      enregistrerFavoris(suivants);
      return suivants;
    });
  }, []);

  const valeur = useMemo(
    () => ({
      localisation,
      changerLocalisation,
      jour,
      changerJour: setJour,
      favoris,
      estFavori: (evenementId: string) => favoris.includes(evenementId),
      basculerFavori,
    }),
    [localisation, changerLocalisation, jour, favoris, basculerFavori],
  );

  return (
    <ContextePreferencesAcheteur.Provider value={valeur}>
      {children}
    </ContextePreferencesAcheteur.Provider>
  );
}
