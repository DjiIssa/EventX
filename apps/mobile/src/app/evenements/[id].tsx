import { router, useLocalSearchParams } from "expo-router";
import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EcranAchat } from "@/components/achat/EcranAchat";
import { FeuilleAchat } from "@/components/achat/FeuilleAchat";
import { BarreOrganisateur } from "@/components/creation/BarreOrganisateur";
import { BarreAchatEvenement } from "@/components/evenements/BarreAchatEvenement";
import { BarreHautEvenement } from "@/components/evenements/BarreHautEvenement";
import { BlocsInfosEvenement } from "@/components/evenements/BlocsInfosEvenement";
import { EnTeteEvenement } from "@/components/evenements/EnTeteEvenement";
import { FeuillePartage } from "@/components/evenements/FeuillePartage";
import { SqueletteEvenement } from "@/components/evenements/SqueletteEvenement";
import { BoutonRetour } from "@/components/ui/BoutonRetour";
import { EcranIntrouvable } from "@/components/ui/EcranIntrouvable";
import { EtatErreur } from "@/components/ui/EtatRequete";
import { ESPACEMENTS } from "@/constants/theme";
import { useOffreBilletterie } from "@/hooks/useBilletterie";
import { useEvenement } from "@/hooks/useEvenements";
import { useFondAmbiance } from "@/hooks/useFondAmbiance";
import { useMesBillets } from "@/hooks/useMesBillets";
import { useSession } from "@/hooks/useSession";

// Hauteur de l'affiche sous la barre d'état : assez pour l'ambiance, assez
// peu pour que la date et le lieu soient visibles sans défiler
const HAUTEUR_AFFICHE = 340;

/**
 * Page événement : quand, où, quoi, combien, avant tout récit. L'affiche
 * passe sous la barre d'état ; une barre fixe (retour, partage, favori) prend
 * le relais du titre une fois l'affiche passée, et la barre d'achat reste en
 * bas pendant tout le défilement. L'achat se fait dans une feuille posée sur
 * cette page (FeuilleAchat, 2026-12-07) : billets, identification, paiement,
 * sans changer d'écran ; seule la confirmation est un écran à part.
 */
export default function EcranEvenement() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const evenement = useEvenement(id);
  const offre = useOffreBilletterie(id);
  const mesBillets = useMesBillets();
  const [achat, setAchat] = useState(false);
  const [invitation, setInvitation] = useState(false);
  const session = useSession();
  // Signature (refonte P2) : la page prend la teinte de l'affiche
  const fond = useFondAmbiance(evenement.donnees?.couleurAmbiance);

  const marges = useSafeAreaInsets();
  const hauteurAffiche = HAUTEUR_AFFICHE + marges.top;

  const defilement = useSharedValue(0);
  // Haut du grand titre dans la page (mesuré par EnTeteEvenement) : la barre
  // du haut le reprend quand il passe dessous (0 tant qu'il n'est pas mesuré)
  const positionTitre = useSharedValue(0);
  const surDefilement = useAnimatedScrollHandler({
    onScroll: (evenementDefilement) => {
      defilement.set(evenementDefilement.contentOffset.y);
    },
  });

  // Relecture après une modification : la page reste affichée pendant ce temps
  if (evenement.chargement && !evenement.donnees) {
    // Squelette à la forme de la page (refonte P1), retour posé sur l'affiche
    return (
      <EcranAchat bords={[]}>
        <SqueletteEvenement hauteurAffiche={hauteurAffiche} />
        <View style={[styles.retourSurAffiche, { top: marges.top + ESPACEMENTS.sm }]}>
          <BoutonRetour />
        </View>
      </EcranAchat>
    );
  }
  if (evenement.erreur) {
    return (
      <EcranTransitoire>
        <EtatErreur message={evenement.erreur} onReessayer={evenement.recharger} />
      </EcranTransitoire>
    );
  }
  if (!evenement.donnees) return <EcranIntrouvable />;

  const donnees = evenement.donnees;

  // Événement créé dans l'app (2026-12-08) : son créateur l'organise ; pour
  // les autres, l'inscription gratuite attend le serveur (pas de barre
  // plutôt qu'un bouton qui ne mène nulle part)
  const creePar = donnees.creation?.creePar;
  const organisateur =
    creePar !== undefined && session.statut === "connecte" && session.profil?.id === creePar;

  // Billets valides déjà détenus pour cet événement (commande la plus proche)
  const groupeDetenu = mesBillets.donnees?.aVenir.find(
    (groupe) => groupe.evenement.id === donnees.id && groupe.statut === "valide",
  );

  function surAchat(reference: string) {
    setAchat(false);
    // « Voir mes billets » apparaît en revenant sur cette page
    mesBillets.recharger();
    router.push({ pathname: "/achat/[id]/confirmation", params: { id: donnees.id, reference } });
  }

  return (
    <EcranAchat bords={["bottom"]} fond={fond}>
      <BarreHautEvenement
        evenement={donnees}
        hauteurAffiche={hauteurAffiche}
        defilement={defilement}
        positionTitre={positionTitre}
      />
      <Animated.ScrollView
        onScroll={surDefilement}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <EnTeteEvenement
          evenement={donnees}
          hauteur={hauteurAffiche}
          defilement={defilement}
          positionTitre={positionTitre}
        />
        <BlocsInfosEvenement evenement={donnees} />
      </Animated.ScrollView>
      {organisateur ? (
        <BarreOrganisateur
          evenement={donnees}
          onInviter={() => setInvitation(true)}
          onModifier={() =>
            router.push({ pathname: "/creer-evenement", params: { id: donnees.id } })
          }
        />
      ) : creePar === undefined ? (
        <BarreAchatEvenement
          evenement={donnees}
          onChoisir={() => setAchat(true)}
          indisponible={offre.chargement || !offre.donnees}
          onVoirBillets={
            groupeDetenu
              ? () =>
                  router.push({
                    pathname: "/billet/[commande]",
                    params: { commande: groupeDetenu.commande },
                  })
              : undefined
          }
        />
      ) : null}
      <FeuillePartage
        visible={invitation}
        onFermer={() => setInvitation(false)}
        evenement={donnees}
        titre="Inviter"
      />
      {offre.donnees && (
        <FeuilleAchat
          visible={achat}
          onFermer={() => setAchat(false)}
          evenementId={donnees.id}
          offre={offre.donnees}
          onAchete={surAchat}
        />
      )}
    </EcranAchat>
  );
}

/** Chargement et erreur : on peut toujours revenir en arrière. */
function EcranTransitoire({ children }: { children: ReactNode }) {
  return (
    <EcranAchat>
      <View style={styles.entete}>
        <BoutonRetour />
      </View>
      {children}
    </EcranAchat>
  );
}

const styles = StyleSheet.create({
  retourSurAffiche: {
    position: "absolute",
    left: ESPACEMENTS.md,
  },
  entete: {
    paddingHorizontal: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.sm,
  },
});
