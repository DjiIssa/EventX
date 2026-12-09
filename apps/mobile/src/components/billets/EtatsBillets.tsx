import { router } from "expo-router";

import { EtatVide } from "@/components/ui/EtatVide";

interface PropsVide {
  titre: string;
  message: string;
}

/**
 * Aucun billet (C5) : rappelle le numéro, une seule sortie vers le catalogue.
 * Gabarit commun EtatVide depuis la refonte P2 (2026-12-08).
 */
export function EtatBilletsVide({ titre, message, sortie = true }: PropsVide & { sortie?: boolean }) {
  return (
    <EtatVide
      icone="billet"
      titre={titre}
      message={message}
      action={
        sortie
          ? {
              libelle: "Voir ce qui se passe ce week-end",
              onPress: () =>
                router.push({ pathname: "/recherche", params: { quand: "ce-week-end" } }),
            }
          : undefined
      }
    />
  );
}

/**
 * Visiteur sans compte (C6) : invitation, pas un mur. Les billets sont liés au
 * numéro de téléphone ; l'identification passe par l'écran de connexion.
 */
export function EtatBilletsVisiteur() {
  return (
    <EtatVide
      icone="profil"
      titre="Tes billets sont liés à ton compte"
      message="Connecte-toi pour retrouver ceux que tu as déjà achetés, sur ce téléphone ou un autre."
      action={{ libelle: "Me connecter", onPress: () => router.push("/connexion") }}
      actionSecondaire={{ libelle: "Explorer sans compte", onPress: () => router.replace("/") }}
    />
  );
}
