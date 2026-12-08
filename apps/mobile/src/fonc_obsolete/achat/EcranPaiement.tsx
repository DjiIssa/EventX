// ARCHIVÉ le 2026-12-07 (ancienne route app/achat/[id]/paiement.tsx) : le
// paiement est l'étape finale de components/achat/FeuilleAchat.tsx. Voir le
// README du dossier.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { BandeauReservation } from "./BandeauReservation";
import { BarreBasse } from "./BarreBasse";
import { EcranAchat } from "@/components/achat/EcranAchat";
import { EnTeteAchat } from "@/components/achat/EnTeteAchat";
import { LigneMoyenPaiement } from "./LigneMoyenPaiement";
import { ResumeCommande } from "./ResumeCommande";
import { ChampTelephone } from "@/components/auth/ChampTelephone";
import { EtatChargement, EtatErreur } from "@/components/ui/EtatRequete";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useActionAchat } from "@eventx/shared/hooks/useActionAchat";
import { useReservation } from "@/hooks/useBilletterie";
import { useMinuteurReservation } from "@eventx/shared/hooks/useMinuteurReservation";
import { useSession } from "@/hooks/useSession";
import { depuisE164 } from "@eventx/shared/utils/telephone";
import { formaterMontant } from "@eventx/shared/utils/format";
import {
  payer,
  recupererMoyensPaiement,
  recupererNumeroPaiementDemo,
} from "@/services/billetterie";
import { INDICATIF_PAYS_DEFAUT } from "@eventx/shared/types/auth";
import type { MoyenPaiementId } from "@eventx/shared/types/billetterie";
import { creerStyles } from "@/hooks/useTheme";

const MOYENS = recupererMoyensPaiement();

/**
 * Paiement : Mobile Money en premier, total « frais compris » figé en haut
 * avant tout choix, et le montant exact dans le bouton (pas d'écran de
 * confirmation intermédiaire). Le front affiche l'état du paiement, il ne le
 * décide jamais : la confirmation est relue auprès du serveur.
 */
export default function EcranPaiement() {
  const styles = useStyles();
  const { id, reservationId } = useLocalSearchParams<{
    id: string;
    reservationId: string;
  }>();
  const reservation = useReservation(reservationId);
  const { secondesRestantes, expire } = useMinuteurReservation(
    reservation.donnees?.expireA ?? null,
  );
  const action = useActionAchat();

  const [moyen, setMoyen] = useState<MoyenPaiementId>("orange");
  const session = useSession();
  // Numéro à débiter : celui du compte (vérifié à l'identification),
  // modifiable pour payer depuis un autre portefeuille
  const [numero, setNumero] = useState(
    session.profil
      ? depuisE164(session.profil.telephone)
      : recupererNumeroPaiementDemo().replace(INDICATIF_PAYS_DEFAUT, "").trim(),
  );
  const [modification, setModification] = useState(false);

  async function payerMaintenant() {
    const commande = await action.lancer(() =>
      payer(reservationId, moyen, `${INDICATIF_PAYS_DEFAUT}${numero.replace(/\D/g, "")}`),
    );
    if (!commande) return;
    router.replace({
      pathname: "/achat/[id]/confirmation",
      params: { id, reference: commande.reference },
    });
  }

  const moyenChoisi = MOYENS.find((m) => m.id === moyen);
  const total = reservation.donnees?.devis.total ?? 0;

  return (
    <EcranAchat>
      <EnTeteAchat titre="Paiement" sousTitre="ÉTAPE 3 / 3 · SÉCURISÉ" />

      {reservation.chargement && <EtatChargement />}
      {reservation.erreur && (
        <EtatErreur message={reservation.erreur} onReessayer={reservation.recharger} />
      )}
      {!reservation.chargement && !reservation.erreur && !reservation.donnees && (
        <EtatErreur
          message="Cette réservation n'existe plus. Reprends ta sélection."
          onReessayer={() => router.back()}
        />
      )}

      {reservation.donnees && (
        <>
          <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
            <BandeauReservation secondesRestantes={secondesRestantes} />
            <ResumeCommande devis={reservation.donnees.devis} />

            <Text style={styles.section}>MOBILE MONEY</Text>
            {MOYENS.filter((m) => m.mobileMoney).map((m) => (
              <View key={m.id} style={styles.groupe}>
                <LigneMoyenPaiement
                  moyen={m}
                  choisi={moyen === m.id}
                  detail={
                    moyen === m.id
                      ? `${INDICATIF_PAYS_DEFAUT} ${numero}`
                      : undefined
                  }
                  onChoisir={() => setMoyen(m.id)}
                />
                {moyen === m.id && (
                  <View style={styles.numero}>
                    {modification ? (
                      <ChampTelephone
                        telephone={{ indicatif: INDICATIF_PAYS_DEFAUT, numero }}
                        onChangeNumero={setNumero}
                      />
                    ) : (
                      <Text
                        style={styles.modifier}
                        onPress={() => setModification(true)}
                        accessibilityRole="link"
                      >
                        Modifier le numéro à débiter
                      </Text>
                    )}
                  </View>
                )}
              </View>
            ))}

            <Text style={styles.section}>AUTRES MOYENS</Text>
            {MOYENS.filter((m) => !m.mobileMoney).map((m) => (
              <LigneMoyenPaiement
                key={m.id}
                moyen={m}
                choisi={moyen === m.id}
                onChoisir={() => setMoyen(m.id)}
              />
            ))}

            {action.erreur && (
              <Text style={styles.erreur} accessibilityRole="alert">
                {action.erreur}
              </Text>
            )}
          </ScrollView>

          <BarreBasse
            libelle={
              expire
                ? "Temps écoulé"
                : action.enCours
                  ? "Paiement en cours…"
                  : `Payer ${formaterMontant(total)} FCFA`
            }
            onPress={payerMaintenant}
            desactive={expire || action.enCours || numero.replace(/\D/g, "").length !== 10}
            mention={
              moyenChoisi?.mobileMoney
                ? "Tu recevras une demande de confirmation sur ton téléphone."
                : undefined
            }
          />
        </>
      )}
    </EcranAchat>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  contenu: {
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
  },
  section: {
    marginTop: ESPACEMENTS.sm,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 10,
    letterSpacing: 1.5,
  },
  groupe: {
    gap: ESPACEMENTS.sm,
  },
  numero: {
    paddingHorizontal: ESPACEMENTS.xs,
  },
  modifier: {
    color: COULEURS.violetClair,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
  },
  erreur: {
    color: COULEURS.erreur,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
}));
