import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";

/**
 * Réglage iOS « Réduire la transparence » (Accessibilité > Affichage et
 * taille du texte). Quand il est actif, les effets de verre doivent laisser
 * place à un fond plein. Suivi en direct : le réglage peut changer pendant
 * que l'app est ouverte. Toujours faux hors iOS (le réglage n'existe pas).
 */
export function useTransparenceReduite(): boolean {
  const [reduite, setReduite] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "ios") return;
    let actif = true;
    AccessibilityInfo.isReduceTransparencyEnabled().then((valeur) => {
      if (actif) setReduite(valeur);
    });
    const abonnement = AccessibilityInfo.addEventListener(
      "reduceTransparencyChanged",
      setReduite,
    );
    return () => {
      actif = false;
      abonnement.remove();
    };
  }, []);

  return reduite;
}
