import { Redirect, router, useLocalSearchParams } from "expo-router";

import { EtapeCode } from "@/components/auth/EtapeCode";
import { GabaritAuth } from "@/components/auth/GabaritAuth";
import { useSession } from "@/hooks/useSession";
import { terminerAuthentification } from "@/lib/retour";
import { DUREE_RENVOI_TELEPHONE_SECONDES } from "@eventx/shared/types/auth";

/**
 * Saisie du code reçu sur WhatsApp (ou SMS). Après vérification par le
 * serveur : nouveau compte → profil à compléter ; sinon retour à l'app.
 */
export default function EcranVerification() {
  const session = useSession();
  const params = useLocalSearchParams<{
    telephone?: string;
    canal?: string;
    renvoi?: string;
    retour?: string;
  }>();

  // Ouvert sans numéro (lien forgé, rechargement web) : on repart du début
  if (!params.telephone) return <Redirect href="/connexion" />;

  const renvoi = Number(params.renvoi);
  const envoi = {
    telephone: params.telephone,
    canal: params.canal === "sms" ? ("sms" as const) : ("whatsapp" as const),
    renvoiDansSecondes:
      Number.isFinite(renvoi) && renvoi >= 0 ? renvoi : DUREE_RENVOI_TELEPHONE_SECONDES,
  };

  return (
    <GabaritAuth titre="Ton code">
      <EtapeCode
        envoi={envoi}
        // Le numéro saisi est conservé sur l'écran précédent
        onModifierNumero={() => router.back()}
        onVerifie={({ profil }) => {
          session.ouvrirSession(profil);
          if (!profil.profilComplet) {
            router.replace({ pathname: "/finaliser-compte", params: { retour: params.retour } });
          } else {
            terminerAuthentification(params.retour);
          }
        }}
      />
    </GabaritAuth>
  );
}
