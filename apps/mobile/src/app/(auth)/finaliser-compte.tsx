import { Redirect, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback } from "react";
import { BackHandler } from "react-native";

import { EtapeProfil } from "@/components/auth/EtapeProfil";
import { GabaritAuth } from "@/components/auth/GabaritAuth";
import { useSession } from "@/hooks/useSession";
import { terminerAuthentification } from "@/lib/retour";

/**
 * Création du compte, dernière étape : nom et email (décision produit : à la
 * création, pas plus tard). Le compte existe déjà côté serveur : pas de
 * retour arrière vers le code, déjà consommé.
 */
export default function EcranFinaliserCompte() {
  const session = useSession();
  const { retour } = useLocalSearchParams<{ retour?: string }>();

  // Retour Android bloqué : revenir au code n'aurait aucun sens
  useFocusEffect(
    useCallback(() => {
      const abonnement = BackHandler.addEventListener("hardwareBackPress", () => true);
      return () => abonnement.remove();
    }, []),
  );

  if (session.statut === "invite") return <Redirect href="/connexion" />;

  return (
    <GabaritAuth
      titre="Bienvenue sur EventX"
      sousTitre="Ton numéro est vérifié. Dernière étape : comment doit-on t'appeler ?"
      sansRetour
    >
      <Stack.Screen options={{ gestureEnabled: false }} />
      <EtapeProfil onTermine={() => terminerAuthentification(retour)} />
    </GabaritAuth>
  );
}
