import { router } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Animated, { FadeIn } from "react-native-reanimated";

import { ChoixBillets } from "@/components/achat/ChoixBillets";
import { ChoixPaiement } from "@/components/achat/ChoixPaiement";
import { IdentificationAchat } from "@/components/achat/IdentificationAchat";
import { PiedAchat } from "@/components/achat/PiedAchat";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { useActionAchat } from "@eventx/shared/hooks/useActionAchat";
import { useMinuteurReservation } from "@eventx/shared/hooks/useMinuteurReservation";
import { sessionPretePourAchat, useSession } from "@/hooks/useSession";
import { formaterMontant } from "@eventx/shared/utils/format";
import { depuisE164 } from "@eventx/shared/utils/telephone";
import {
  bloquerPlaces,
  payer,
  recupererMoyensPaiement,
  recupererNumeroPaiementDemo,
} from "@/services/billetterie";
import { INDICATIF_PAYS_DEFAUT } from "@eventx/shared/types/auth";
import type { MoyenPaiementId, OffreBilletterie, Reservation } from "@eventx/shared/types/billetterie";

const MOYENS = recupererMoyensPaiement();

type Etape = "billets" | "identification" | "paiement";

const TITRES: Record<Etape, string> = {
  billets: "Choisis tes billets",
  identification: "Plus qu'une étape",
  paiement: "Paiement",
};

interface Props {
  visible: boolean;
  onFermer: () => void;
  evenementId: string;
  offre: OffreBilletterie;
  onAchete: (reference: string) => void; // commande payée (statut à relire)
}

/**
 * Parcours d'achat dans une seule feuille posée sur la page événement
 * (2026-12-07, d'après context/design/ParcourAchat.mp4) : billets, puis
 * identification si besoin, puis paiement, sans changer d'écran ni
 * recharger l'offre. La hauteur de la feuille suit chaque étape.
 *
 * Règles conservées : une seule catégorie par commande (décision produit) ;
 * le sous-total des billets est le prix du serveur × la quantité, et les
 * frais n'apparaissent qu'au paiement (décision produit), dans le montant
 * calculé par le serveur au blocage des places ; les places ne sont bloquées
 * qu'au tap sur « Continuer » ; le paiement est confirmé par le serveur
 * (l'écran de confirmation relit la commande).
 *
 * Fermer la feuille abandonne une réservation en cours : le serveur la
 * libère à expiration (aucune route de libération n'existe encore).
 */
export function FeuilleAchat({ visible, onFermer, evenementId, offre, onAchete }: Props) {
  const session = useSession();
  const action = useActionAchat();

  const [etape, setEtape] = useState<Etape>("billets");
  const [categorieId, setCategorieId] = useState<string | null>(null);
  const [quantite, setQuantite] = useState(1);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [moyen, setMoyen] = useState<MoyenPaiementId>("orange");
  const [numeroSaisi, setNumeroSaisi] = useState<string | null>(null);
  const [modificationNumero, setModificationNumero] = useState(false);
  const { secondesRestantes, expire } = useMinuteurReservation(reservation?.expireA ?? null);

  // Une réponse qui arrive après la fermeture de la feuille est ignorée
  const ouverte = useRef(visible);
  useEffect(() => {
    ouverte.current = visible;
  }, [visible]);

  // Une seule catégorie disponible : elle est choisie d'office
  const disponibles = offre.categories.filter((c) => c.placesRestantes > 0);
  const idChoisi = categorieId ?? (disponibles.length === 1 ? disponibles[0].id : null);
  const categorie = disponibles.find((c) => c.id === idChoisi) ?? null;
  const maximum = categorie ? Math.min(offre.limiteParCommande, categorie.placesRestantes) : 1;
  const nombre = Math.min(quantite, maximum);
  const resume = categorie ? `${nombre} × ${categorie.nom}` : "";
  // Prix unitaire du serveur × quantité : aucun barème de frais dans l'app
  const sousTotal = categorie ? categorie.prix * nombre : null;

  // Numéro à débiter : celui du compte (vérifié à l'identification),
  // modifiable pour payer depuis un autre portefeuille
  const numeroParDefaut = session.profil
    ? depuisE164(session.profil.telephone)
    : recupererNumeroPaiementDemo().replace(INDICATIF_PAYS_DEFAUT, "").trim();
  const numero = numeroSaisi ?? numeroParDefaut;
  const moyenChoisi = MOYENS.find((m) => m.id === moyen);

  function fermer() {
    setEtape("billets");
    setReservation(null);
    setModificationNumero(false);
    onFermer();
  }

  function continuer() {
    // Le compte est créé avant le paiement, jamais après
    if (!sessionPretePourAchat(session)) {
      setEtape("identification");
      return;
    }
    void bloquer();
  }

  async function bloquer() {
    if (!categorie) return;
    const resultat = await action.lancer(() =>
      bloquerPlaces({ evenementId, quantites: { [categorie.id]: nombre } }),
    );
    if (!ouverte.current) return;
    // Échec (après l'identification aussi) : retour aux billets, où l'erreur
    // s'affiche et où « Continuer » permet de réessayer
    if (!resultat) {
      setEtape("billets");
      return;
    }
    setReservation(resultat);
    setEtape("paiement");
  }

  async function payerMaintenant() {
    if (!reservation) return;
    const commande = await action.lancer(() =>
      payer(
        reservation.reservationId,
        moyen,
        `${INDICATIF_PAYS_DEFAUT}${numero.replace(/\D/g, "")}`,
      ),
    );
    if (!commande || !ouverte.current) return;
    setEtape("billets");
    setReservation(null);
    onAchete(commande.reference);
  }

  function revenirAuxBillets() {
    // Les places bloquées seront libérées par le serveur à expiration ;
    // « Continuer » en bloquera de nouvelles
    setReservation(null);
    setEtape("billets");
  }

  let contenu: ReactNode = null;
  let pied: ReactNode = null;

  if (etape === "billets") {
    contenu = (
      <ChoixBillets
        offre={offre}
        categorie={categorie}
        quantite={nombre}
        maximum={maximum}
        onChoisirCategorie={(id) => {
          setCategorieId(id);
          setQuantite((precedente) => Math.max(1, precedente));
        }}
        onChangerQuantite={setQuantite}
      />
    );
    pied = (
      <PiedAchat
        libelleTotal="Sous-total"
        total={sousTotal}
        bouton={
          action.enCours
            ? "Un instant…"
            : categorie
              ? `Continuer · ${nombre} billet${nombre > 1 ? "s" : ""}`
              : "Choisis une catégorie"
        }
        onPress={continuer}
        desactive={!categorie || action.enCours}
        erreur={action.erreur}
      />
    );
  } else if (etape === "identification") {
    contenu = (
      <IdentificationAchat
        resume={resume}
        onOuvrirConditions={() => {
          fermer();
          router.push("/conditions");
        }}
        onPret={() => void bloquer()}
      />
    );
  } else if (reservation) {
    const { devis } = reservation;
    contenu = (
      <ChoixPaiement
        resume={devis.resume}
        moyens={MOYENS}
        moyen={moyen}
        onChoisirMoyen={setMoyen}
        numero={numero}
        onChangeNumero={setNumeroSaisi}
        modificationNumero={modificationNumero}
        onModifierNumero={() => setModificationNumero(true)}
        onModifierSelection={revenirAuxBillets}
        secondesRestantes={secondesRestantes}
        expire={expire}
        onRecommencer={revenirAuxBillets}
        erreur={action.erreur}
      />
    );
    // Montants du serveur, figés au blocage : les frais apparaissent ici
    // pour la première fois
    pied = (
      <PiedAchat
        lignes={[
          ...devis.lignes,
          { libelle: "Frais de service", montant: devis.fraisService },
        ]}
        libelleTotal="Total"
        total={devis.total}
        bouton={
          expire
            ? "Temps écoulé"
            : action.enCours
              ? "Paiement en cours…"
              : `Payer ${formaterMontant(devis.total)} FCFA`
        }
        onPress={() => void payerMaintenant()}
        desactive={
          expire ||
          action.enCours ||
          (moyenChoisi?.mobileMoney === true && numero.replace(/\D/g, "").length !== 10)
        }
        mention={
          moyenChoisi?.mobileMoney
            ? "Tu recevras une demande de confirmation sur ton téléphone."
            : undefined
        }
      />
    );
  }

  return (
    <FeuilleBas
      visible={visible}
      titre={TITRES[etape]}
      onFermer={fermer}
      pied={pied}
      animerHauteur
    >
      {/* Changement d'étape : léger fondu, la feuille ajuste sa hauteur */}
      <Animated.View key={etape} entering={FadeIn.duration(220)}>
        {contenu}
      </Animated.View>
    </FeuilleBas>
  );
}
