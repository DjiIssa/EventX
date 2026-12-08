import * as Brightness from "expo-brightness";
import { useEffect } from "react";
import { Platform } from "react-native";

/**
 * Pousse la luminosité de l'écran au maximum tant que le billet est affiché
 * (le scanner lit mieux un QR lumineux), puis la rétablit à la fermeture.
 * Sans effet sur le web ; un échec (permission, appareil) est ignoré : le
 * billet reste affiché, seulement moins lumineux.
 */
export function useLuminositeMax() {
  useEffect(() => {
    if (Platform.OS === "web") return;

    let precedente: number | null = null;
    let actif = true;

    (async () => {
      try {
        precedente = await Brightness.getBrightnessAsync();
        if (actif) await Brightness.setBrightnessAsync(1);
      } catch {
        // Voir ci-dessus : sans conséquence pour l'affichage du billet
      }
    })();

    return () => {
      actif = false;
      (async () => {
        try {
          if (Platform.OS === "android") await Brightness.restoreSystemBrightnessAsync();
          else if (precedente !== null) await Brightness.setBrightnessAsync(precedente);
        } catch {
          // Rien à faire : la luminosité reviendra au prochain réglage système
        }
      })();
    };
  }, []);
}
