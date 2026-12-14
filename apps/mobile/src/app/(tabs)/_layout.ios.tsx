import { NativeTabs } from "expo-router/native-tabs";

import { PALETTES, TYPOGRAPHIE } from "@/constants/theme";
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

// NE JAMAIS colorer soi-même les libellés ni les icônes inactives (2026-12-14,
// context/design/NavBar.mp4 et navbar2.mp4 : texte blanc sur verre clair).
// Sur iOS 26, le verre suit le mode du téléphone et ce qu'il y a derrière
// lui, pas le thème imposé par l'app (Appearance.setColorScheme). Une couleur
// fixe ou une DynamicColorIOS se résout d'après le thème de l'app : blanc sur
// verre clair dès que le défilement réapplique l'apparence. Sans couleur, le
// verre colore lui-même libellés et icônes, toujours lisibles.
// Seul l'onglet actif est teinté (tintColor, respecté par la barre) : un
// violet unique, lisible sur verre clair comme sur verre sombre.
const VIOLET_ONGLET_ACTIF = PALETTES.sombre.violetVif; // #8B5CF6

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
      // Onglet actif (icône et libellé) en violet ; la capsule de sélection
      // reste celle du système. Inactifs : couleur choisie par le verre.
      tintColor={VIOLET_ONGLET_ACTIF}
      // Police de l'app seulement, sans couleur (voir plus haut)
      labelStyle={{
        default: { fontFamily: TYPOGRAPHIE.interfaceDemiGras },
        selected: { fontFamily: TYPOGRAPHIE.interfaceDemiGras },
      }}
      // Pastille de Billets violette comme sur Android (le rouge du système
      // signale une alerte ; avoir des billets n'en est pas une)
      badgeBackgroundColor={COULEURS.violetVif}
      unstable_nativeProps={{ colorScheme: sombre ? "dark" : "light" }}
    >
      <NativeTabs.Trigger name="index" accessibilityLabel="Explorer">
        <NativeTabs.Trigger.Icon src={ICONE_EXPLORER} renderingMode="template" />
        <NativeTabs.Trigger.Label>Explorer</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger
        name="billets"
        accessibilityLabel={
          nombreAVenir > 0 ? `Billets, ${nombreAVenir} à venir` : "Billets"
        }
      >
        <NativeTabs.Trigger.Icon src={ICONE_BILLETS} renderingMode="template" />
        <NativeTabs.Trigger.Label>Billets</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Badge hidden={nombreAVenir === 0}>
          {nombreAVenir > 9 ? "9+" : String(nombreAVenir)}
        </NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="decouvrir" accessibilityLabel="Découvrir">
        <NativeTabs.Trigger.Icon src={ICONE_DECOUVRIR} renderingMode="template" />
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
