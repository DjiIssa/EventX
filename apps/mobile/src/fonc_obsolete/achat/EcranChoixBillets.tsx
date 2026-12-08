// ARCHIVÉ le 2026-12-07 (ancienne route app/achat/[id]/billets.tsx) : le
// parcours d'achat se fait désormais dans une feuille posée sur la page
// événement (components/achat/FeuilleAchat.tsx). Voir le README du dossier.
import { router, useLocalSearchParams, type Href } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { BarreBasse } from "./BarreBasse";
import { FeuilleIdentification } from "./FeuilleIdentification";
import { CarteCategorieBillet } from "./CarteCategorieBillet";
import { EcranAchat } from "@/components/achat/EcranAchat";
import { EnTeteAchat } from "@/components/achat/EnTeteAchat";
import { EtatChargement, EtatErreur } from "@/components/ui/EtatRequete";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useActionAchat } from "@eventx/shared/hooks/useActionAchat";
import { useDevis, useOffreBilletterie } from "@/hooks/useBilletterie";
import { useEvenement } from "@/hooks/useEvenements";
import { useSelectionBillets } from "./useSelectionBillets";
import { sessionPretePourAchat, useSession } from "@/hooks/useSession";
import { formaterMontant } from "@eventx/shared/utils/format";
import { bloquerPlaces } from "@/services/billetterie";
import type { Panier } from "@eventx/shared/types/billetterie";
import { creerStyles } from "@/hooks/useTheme";

/**
 * Étape 1 : choisir ses billets, par compteurs de catégorie (pas de sélecteur).
 * Le total « frais compris » vient du serveur et ne bouge plus ensuite. Les
 * places ne sont bloquées qu'au tap sur « Continuer », une seule fois.
 * Visiteur sans compte : « Continuer » ouvre d'abord l'identification
 * (numéro + code WhatsApp) dans une feuille, AVANT de bloquer les places ;
 * la sélection reste à l'écran et l'achat reprend ensuite tout seul.
 */
export default function EcranChoixBillets() {
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const evenement = useEvenement(id);
  const offre = useOffreBilletterie(id);
  const selection = useSelectionBillets(offre.donnees);
  const action = useActionAchat();
  const session = useSession();
  const [identification, setIdentification] = useState(false);

  const panier: Panier = { evenementId: id, quantites: selection.quantites };
  const devis = useDevis(panier);

  function continuer() {
    // Le compte est créé avant le paiement, jamais après : sans session, on
    // passe d'abord par l'identification (écrans B2 à B5 du design)
    if (!sessionPretePourAchat(session)) {
      setIdentification(true);
      return;
    }
    void bloquerEtPayer();
  }

  async function bloquerEtPayer() {
    const reservation = await action.lancer(() => bloquerPlaces(panier));
    if (!reservation) return;
    // Route archivée avec cet écran (src/fonc_obsolete/achat/EcranPaiement.tsx) :
    // elle n'existe plus dans les routes typées, d'où la conversion explicite.
    // Pour réactiver, remettre les deux écrans dans app/achat/[id]/ et retirer
    // la conversion.
    router.push({
      pathname: "/achat/[id]/paiement",
      params: { id, reservationId: reservation.reservationId },
    } as unknown as Href);
  }

  const sousTitre = evenement.donnees
    ? `${evenement.donnees.titre} · ÉTAPE 1 / 3`
    : "ÉTAPE 1 / 3";
  const total = devis.donnees?.total ?? 0;

  return (
    <EcranAchat>
      <EnTeteAchat titre="Choisir mes billets" sousTitre={sousTitre} />

      {offre.chargement && <EtatChargement />}
      {offre.erreur && (
        <EtatErreur message={offre.erreur} onReessayer={offre.recharger} />
      )}

      {offre.donnees && (
        <>
          <ScrollView contentContainerStyle={styles.liste} showsVerticalScrollIndicator={false}>
            {offre.donnees.categories.map((categorie) => (
              <CarteCategorieBillet
                key={categorie.id}
                categorie={categorie}
                quantite={selection.quantites[categorie.id] ?? 0}
                limiteAtteinte={selection.limiteAtteinte}
                onAjuster={(variation) => selection.ajuster(categorie.id, variation)}
              />
            ))}
            <Text style={styles.limite}>
              {offre.donnees.limiteParCommande} billets maximum par commande
            </Text>
            {action.erreur && (
              <Text style={styles.erreur} accessibilityRole="alert">
                {action.erreur}
              </Text>
            )}
          </ScrollView>

          <BarreBasse
            libelle={action.enCours ? "Un instant…" : "Continuer"}
            onPress={continuer}
            desactive={selection.total === 0 || action.enCours}
            haut={
              selection.total > 0 && devis.donnees ? (
                <View style={styles.total} accessibilityLiveRegion="polite">
                  <Text style={styles.resume}>{devis.donnees.resume}</Text>
                  <Text style={styles.montant}>{formaterMontant(total)} FCFA</Text>
                </View>
              ) : undefined
            }
            mention={
              selection.total > 0
                ? "Total frais de service compris. Les places ne sont pas encore gardées."
                : undefined
            }
          />

          <FeuilleIdentification
            visible={identification}
            onFermer={() => setIdentification(false)}
            onPret={() => {
              setIdentification(false);
              void bloquerEtPayer();
            }}
            resume={devis.donnees?.resume}
            total={devis.donnees?.total}
          />
        </>
      )}
    </EcranAchat>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  liste: {
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
  },
  limite: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  erreur: {
    color: COULEURS.erreur,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  total: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: ESPACEMENTS.md,
  },
  resume: {
    flex: 1,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  montant: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.bouton,
  },
}));
