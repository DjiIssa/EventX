import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Appearance, Platform } from "react-native";

import { ContexteTheme, type PreferenceTheme } from "@/hooks/useTheme";
import { enregistrerPreferenceTheme, lirePreferenceTheme } from "@/services/preferences";

/**
 * Donne à toute l'app le thème choisi dans le Profil (Système, Clair ou
 * Sombre). Le choix est relu au lancement et enregistré à chaque changement.
 */
export function FournisseurTheme({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<PreferenceTheme>("systeme");

  useEffect(() => {
    let actif = true;
    lirePreferenceTheme().then((valeur) => {
      if (actif) setPreference(valeur);
    });
    return () => {
      actif = false;
    };
  }, []);

  // Les éléments natifs (barre d'onglets en verre d'iOS, clavier, alertes)
  // suivent le mode du système, pas le thème de l'app : on leur impose le
  // choix fait dans le Profil. « auto » = suivre de nouveau le système.
  // react-native-web ne fournit pas setColorScheme : rien à faire sur le web.
  useEffect(() => {
    if (Platform.OS === "web") return;
    const modes = { systeme: "auto", clair: "light", sombre: "dark" } as const;
    Appearance.setColorScheme(modes[preference]);
  }, [preference]);

  const valeur = useMemo(
    () => ({
      preference,
      changerPreference: (nouvelle: PreferenceTheme) => {
        setPreference(nouvelle);
        enregistrerPreferenceTheme(nouvelle);
      },
    }),
    [preference],
  );

  return <ContexteTheme.Provider value={valeur}>{children}</ContexteTheme.Provider>;
}
