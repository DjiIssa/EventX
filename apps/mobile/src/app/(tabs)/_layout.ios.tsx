import { NativeTabs } from "expo-router/native-tabs";

import { TYPOGRAPHIE } from "@/constants/theme";
import { useMesBillets } from "@/hooks/useMesBillets";
import { useCouleurs, useNomTheme } from "@/hooks/useTheme";

// Explorer (route "index") s'ouvre au lancement, comme sur Android et web
export const unstable_settings = { anchor: "index" };

// Icônes « gabarit » : blanches sur fond transparent (1x, @2x, @3x), le
// système les colore lui-même (inactif, actif). Même trait que les SVG du
// projet ; billet horizontal depuis le 2026-12-08 (le vertical se lisait
// comme un « 8 ») : source assets/images/onglets/billet-source.svg.
const ICONE_EXPLORER = require("@/assets/images/onglets/maison.png");
const ICONE_BILLETS = require("@/assets/images/onglets/billet.png");
const ICONE_DECOUVRIR = require("@/assets/images/onglets/boussole.png");

/**
 * Barre d'onglets iOS : celle du système (Liquid Glass sur iOS 26, barre
 * classique avant). Mêmes destinations que la barre d'Android et du web
 * (_layout.tsx). Libellés affichés depuis le 2026-12-08 (revue design : AXS,
 * Luma, RA, Shotgun et TIXR en ont ; une icône seule se devine mal) ;
 * l'onglet actif est marqué par la capsule du système et par son icône en
 * violet. Recherche : onglet séparé par iOS grâce à role="search".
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
      // Libellé de la même couleur que son icône, dans la police de l'app
      labelStyle={{
        default: { fontFamily: TYPOGRAPHIE.interfaceDemiGras, color: COULEURS.texte },
        selected: { fontFamily: TYPOGRAPHIE.interfaceDemiGras, color: COULEURS.violetClair },
      }}
      // Pastille de Billets violette comme sur Android (le rouge du système
      // signale une alerte ; avoir des billets n'en est pas une)
      badgeBackgroundColor={COULEURS.violetVif}
      unstable_nativeProps={{ colorScheme: sombre ? "dark" : "light" }}
    >
      <NativeTabs.Trigger name="index" accessibilityLabel="Explorer">
        <NativeTabs.Trigger.Icon src={ICONE_EXPLORER} />
        <NativeTabs.Trigger.Label>Explorer</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger
        name="billets"
        accessibilityLabel={
          nombreAVenir > 0 ? `Billets, ${nombreAVenir} à venir` : "Billets"
        }
      >
        <NativeTabs.Trigger.Icon src={ICONE_BILLETS} />
        <NativeTabs.Trigger.Label>Billets</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Badge hidden={nombreAVenir === 0}>
          {nombreAVenir > 9 ? "9+" : String(nombreAVenir)}
        </NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="decouvrir" accessibilityLabel="Découvrir">
        <NativeTabs.Trigger.Icon src={ICONE_DECOUVRIR} />
        <NativeTabs.Trigger.Label>Découvrir</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      {/* Cercle Recherche séparé : rôle « search » d'iOS (icône loupe du
          système). L'écran est celui de la recherche existante. */}
      <NativeTabs.Trigger
        name="chercher"
        role="search"
        accessibilityLabel="Rechercher un événement"
      >
        <NativeTabs.Trigger.Label>Rechercher</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
