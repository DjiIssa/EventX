import { NativeTabs } from "expo-router/native-tabs";

import { useMesBillets } from "@/hooks/useMesBillets";
import { useCouleurs, useNomTheme } from "@/hooks/useTheme";

// Explorer (route "index") s'ouvre au lancement, comme sur Android et web
export const unstable_settings = { anchor: "index" };

// Icônes « gabarit » : blanches sur fond transparent (1x, @2x, @3x), le
// système les colore lui-même (inactif, actif). Même trait que les SVG du
// projet ; billet vertical dessiné d'après la maquette de référence
// (source : assets/images/onglets/billet-source.svg).
const ICONE_EXPLORER = require("@/assets/images/onglets/maison.png");
const ICONE_BILLETS = require("@/assets/images/onglets/billet.png");
const ICONE_DECOUVRIR = require("@/assets/images/onglets/boussole.png");

/**
 * Barre d'onglets iOS : celle du système (Liquid Glass sur iOS 26, barre
 * classique avant). Mêmes destinations que la barre maison d'Android et du
 * web (_layout.tsx), sans libellés : l'onglet actif est marqué par la capsule
 * du système et par son icône en violet. Recherche : onglet séparé par iOS grâce à role="search".
 */
export default function LayoutOngletsIOS() {
  const COULEURS = useCouleurs();
  // Le verre de la barre suit le thème de l'app (et non celui du téléphone)
  const sombre = useNomTheme() === "sombre";
  // Pastille sur l'onglet Billets : nombre d'événements à venir
  const nombreAVenir = useMesBillets().donnees?.aVenir.length ?? 0;

  return (
    <NativeTabs
      tintColor={COULEURS.texte}
      // Icône de l'onglet actif en violet (2026-12-07), comme sur Android et
      // le web ; la capsule de sélection reste celle du système
      iconColor={{ default: COULEURS.texte, selected: COULEURS.violetClair }}
      // Pastille de Billets violette comme sur Android (le rouge du système
      // signale une alerte ; avoir des billets n'en est pas une)
      badgeBackgroundColor={COULEURS.violetVif}
      unstable_nativeProps={{ colorScheme: sombre ? "dark" : "light" }}
    >
      <NativeTabs.Trigger name="index" accessibilityLabel="Explorer">
        <NativeTabs.Trigger.Icon src={ICONE_EXPLORER} />
        <NativeTabs.Trigger.Label hidden>Explorer</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger
        name="billets"
        accessibilityLabel={
          nombreAVenir > 0 ? `Billets, ${nombreAVenir} à venir` : "Billets"
        }
      >
        <NativeTabs.Trigger.Icon src={ICONE_BILLETS} />
        <NativeTabs.Trigger.Label hidden>Billets</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Badge hidden={nombreAVenir === 0}>
          {nombreAVenir > 9 ? "9+" : String(nombreAVenir)}
        </NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="decouvrir" accessibilityLabel="Découvrir">
        <NativeTabs.Trigger.Icon src={ICONE_DECOUVRIR} />
        <NativeTabs.Trigger.Label hidden>Découvrir</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      {/* Cercle Recherche séparé : rôle « search » d'iOS (icône loupe du
          système). L'écran est celui de la recherche existante. */}
      <NativeTabs.Trigger
        name="chercher"
        role="search"
        accessibilityLabel="Rechercher un événement"
      >
        <NativeTabs.Trigger.Label hidden>Rechercher</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
