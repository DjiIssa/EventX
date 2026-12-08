import { createContext, useContext } from "react";

import type { Jour } from "@eventx/shared/utils/calendrier";
import { LOCALISATION_PAR_DEFAUT, type Localisation } from "@eventx/shared/utils/localisation";

export interface PreferencesAcheteur {
  localisation: Localisation; // pays, puis ville ou « Tout » (lib/localisation)
  changerLocalisation: (localisation: Localisation) => void;
  // Jour choisi dans l'en-tête de l'Accueil : événements à partir de ce jour.
  // null : aujourd'hui. Pas gardé sur le téléphone (une date passée n'aurait
  // plus de sens au lancement suivant).
  jour: Jour | null;
  changerJour: (jour: Jour | null) => void;
  favoris: string[]; // identifiants d'événements, du plus récent au plus ancien
  estFavori: (evenementId: string) => boolean;
  basculerFavori: (evenementId: string) => void;
}

export const ContextePreferencesAcheteur = createContext<PreferencesAcheteur>({
  localisation: LOCALISATION_PAR_DEFAUT,
  changerLocalisation: () => {},
  jour: null,
  changerJour: () => {},
  favoris: [],
  estFavori: () => false,
  basculerFavori: () => {},
});

/** Localisation, jour choisi et favoris (voir FournisseurPreferencesAcheteur). */
export function usePreferencesAcheteur(): PreferencesAcheteur {
  return useContext(ContextePreferencesAcheteur);
}
