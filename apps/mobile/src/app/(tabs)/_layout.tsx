import { BlurTargetView } from "expo-blur";
import { useRef, type ComponentRef } from "react";
import { TabList, TabSlot, TabTrigger, Tabs } from "expo-router/ui";
import { useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  BoutonOnglet,
  HAUTEUR_BARRE_ONGLETS,
  useStylesBarre,
} from "@/components/navigation/BoutonsOnglets";
import {
  BoutonRechercheOnglet,
  ECART_BOUTON_RECHERCHE,
} from "@/components/navigation/BoutonRechercheOnglet";
import { FondVerre } from "@/components/navigation/FondVerre";
import {
  BulleActive,
  BulleProvider,
  useGlisserOnglets,
} from "@/components/navigation/BulleOnglets";
import { LARGEUR_MAX_CONTENU } from "@/constants/theme";
import { useMesBillets } from "@/hooks/useMesBillets";

// Explorer (route "index") s'ouvre au lancement, même s'il n'est plus le
// premier bouton de la barre. (SDK 58 : `anchor` remplace `initialRouteName`.)
export const unstable_settings = { anchor: "index" };

/**
 * Barre d'onglets flottante du WEB (maquette "Découverte"). Android a la
 * barre native depuis le 2026-12-08 (_layout.android.tsx), iOS aussi
 * (_layout.ios.tsx) ; ce fichier sert donc au web seulement :
 * Billets à gauche, Explorer au milieu, Découvrir à droite, puis un cercle
 * Recherche séparé (la recherche reste un écran de la pile racine, ouvert
 * aussi depuis l'accueil). Fonds en verre : FondVerre. Une bulle glisse sous
 * l'onglet actif (BulleOnglets) ; on peut aussi glisser le doigt sur la
 * barre pour passer d'un onglet à l'autre.
 * Les TabTrigger doivent rester enfants directs de TabList.
 */
export default function LayoutOnglets() {
  return (
    <BulleProvider>
      <Onglets />
    </BulleProvider>
  );
}

// Sous BulleProvider : le glissement sur la barre a besoin de la bulle
function Onglets() {
  const marges = useSafeAreaInsets();
  const stylesBarre = useStylesBarre();
  // Pastille sur l'onglet Billets : nombre d'événements à venir
  const nombreAVenir = useMesBillets().donnees?.aVenir.length ?? 0;
  const { width } = useWindowDimensions();
  // Sur grand écran (web), la barre garde une largeur de téléphone, centrée
  const retrait = Math.max(16, (width - LARGEUR_MAX_CONTENU) / 2 + 16);
  const glissement = useGlisserOnglets(retrait);
  // Ce que les fonds en verre de la barre floutent sur Android : les écrans
  const cibleFlou = useRef<ComponentRef<typeof View>>(null);
  return (
    <Tabs>
      {/* flex: 1 borne l'écran à la hauteur disponible (par défaut le
          conteneur grandit avec son contenu et les listes ne défilent plus) */}
      <BlurTargetView ref={cibleFlou} style={{ flex: 1 }}>
        <TabSlot style={{ flex: 1 }} />
      </BlurTargetView>
      <TabList
        {...glissement}
        style={[
          stylesBarre.barre,
          {
            bottom: marges.bottom + 12,
            left: retrait,
            // Place libérée à droite pour le cercle Recherche
            right: retrait + HAUTEUR_BARRE_ONGLETS + ECART_BOUTON_RECHERCHE,
          },
        ]}
      >
        <FondVerre cible={cibleFlou} rayon={HAUTEUR_BARRE_ONGLETS / 2} />
        <BulleActive />
        <TabTrigger name="billets" href="/billets" asChild>
          <BoutonOnglet
            route="/billets"
            icone="billet"
            libelle="Billets"
            badge={nombreAVenir}
          />
        </TabTrigger>
        <TabTrigger name="explorer" href="/" asChild>
          <BoutonOnglet route="/" icone="maison" libelle="Explorer" />
        </TabTrigger>
        <TabTrigger name="decouvrir" href="/decouvrir" asChild>
          <BoutonOnglet
            route="/decouvrir"
            icone="boussole"
            libelle="Découvrir"
          />
        </TabTrigger>
        {/* Scan n'a plus de bouton dans la barre (il ira dans l'appli de
            l'organisateur), mais sa route reste déclarée. Seuls les
            TabTrigger de la TabList définissent des écrans, d'où ce trigger
            masqué plutôt que supprimé. La recherche n'est plus un onglet :
            c'est un écran de la pile racine (app/recherche.tsx). */}
        <TabTrigger name="scan" href="/scan" style={{ display: "none" }} />
      </TabList>
      {/* Hors de la TabList : ce n'est pas un onglet (le routeur l'ignore) */}
      <BoutonRechercheOnglet
        cible={cibleFlou}
        style={{ bottom: marges.bottom + 12, right: retrait }}
      />
    </Tabs>
  );
}
