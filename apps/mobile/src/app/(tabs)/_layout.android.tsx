import { NativeTabs } from "expo-router/native-tabs";

import { TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useMesBillets } from "@/hooks/useMesBillets";
import { useCouleurs } from "@/hooks/useTheme";

// Explorer (route "index") s'ouvre au lancement, comme sur iOS et le web
export const unstable_settings = { anchor: "index" };

// Mêmes icônes « gabarit » que sur iOS (blanches sur fond transparent) :
// Android les colore lui-même avec iconColor. La loupe a été dessinée au même
// format depuis assets/images/icones/loupe.svg (2026-12-08) : les icônes
// Material (`md`) demanderaient une dépendance de plus (expo-symbols).
const ICONE_EXPLORER = require("@/assets/images/onglets/maison.png");
const ICONE_BILLETS = require("@/assets/images/onglets/billet.png");
const ICONE_DECOUVRIR = require("@/assets/images/onglets/boussole.png");
const ICONE_RECHERCHE = require("@/assets/images/onglets/loupe.png");

/**
 * Barre d'onglets Android : celle du système (Material 3, 2026-12-08), à la
 * place de la barre flottante en verre, qui reste celle du web (_layout.tsx).
 * Mêmes destinations que sur iOS, avec libellés. La recherche est un 4e
 * onglet : le rôle « search » (cercle séparé) n'existe que sur iOS.
 * La barre native réserve elle-même sa place en bas de l'écran : les écrans
 * n'ajoutent rien (espaceBarreOnglets renvoie 0 sur Android).
 */
export default function LayoutOngletsAndroid() {
  const COULEURS = useCouleurs();
  // Pastille sur l'onglet Billets : nombre d'événements à venir
  const nombreAVenir = useMesBillets().donnees?.aVenir.length ?? 0;

  return (
    <NativeTabs
      // Fond des écrans : la barre prolonge la page au lieu de la couper
      backgroundColor={COULEURS.fondSombre2}
      iconColor={{ default: COULEURS.texteSecondaire, selected: COULEURS.violetClair }}
      // Pastille Material derrière l'icône active : violet léger, comme la
      // bulle de l'ancienne barre (20 % d'opacité)
      indicatorColor={`${COULEURS.violetVif}33`}
      rippleColor={`${COULEURS.violetVif}22`}
      // Libellés toujours visibles (revue design du 2026-12-08, qui remplace la
      // décision « sans libellés » du 2026-11-15), en violet sur l'onglet actif
      labelVisibilityMode="labeled"
      labelStyle={{
        default: {
          fontFamily: TYPOGRAPHIE.interfaceDemiGras,
          fontSize: TAILLES_POLICE.label,
          color: COULEURS.texteSecondaire,
        },
        selected: { fontFamily: TYPOGRAPHIE.interfaceDemiGras, color: COULEURS.violetClair },
      }}
      // Pastille de Billets violette : avoir des billets n'est pas une alerte
      badgeBackgroundColor={COULEURS.violetVif}
      badgeTextColor="#FFFFFF"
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

      {/* Même écran que l'onglet Recherche d'iOS (chercher.tsx réexporte
          app/recherche.tsx) */}
      <NativeTabs.Trigger name="chercher" accessibilityLabel="Rechercher un événement">
        <NativeTabs.Trigger.Icon src={ICONE_RECHERCHE} />
        <NativeTabs.Trigger.Label>Rechercher</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
