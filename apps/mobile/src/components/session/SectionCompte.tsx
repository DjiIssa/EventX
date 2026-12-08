import { useState } from "react";
import { Alert, Platform, Pressable, Text, View } from "react-native";

import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useSession } from "@/hooks/useSession";
import { creerStyles } from "@/hooks/useTheme";

/**
 * Section « Compte » des réglages de Profil (2026-12-08) : la déconnexion,
 * auparavant au pied de la carte du compte. Rien pour un invité (aucune
 * session à fermer). Une confirmation évite une sortie par erreur : il
 * faudrait ensuite redemander un code pour revenir.
 */
export function SectionCompte() {
  const styles = useStyles();
  const session = useSession();
  const [sortieEnCours, setSortieEnCours] = useState(false);

  if (session.statut !== "connecte") return null;

  async function seDeconnecter() {
    setSortieEnCours(true);
    // Liste noire du jeton côté serveur, puis effacement local ; la section
    // disparaît ensuite d'elle-même (statut « invite »)
    await session.fermerSession();
  }

  function confirmer() {
    if (sortieEnCours) return;
    // Alert n'affiche rien sur le web : confirmation du navigateur à la place
    if (Platform.OS === "web") {
      if (window.confirm("Se déconnecter ? Tes billets restent liés à ton numéro.")) {
        void seDeconnecter();
      }
      return;
    }
    Alert.alert("Se déconnecter ?", "Tes billets restent liés à ton numéro.", [
      { text: "Annuler", style: "cancel" },
      { text: "Se déconnecter", style: "destructive", onPress: () => void seDeconnecter() },
    ]);
  }

  return (
    <View style={styles.section}>
      <Text style={styles.titreSection}>Compte</Text>
      <Pressable
        onPress={confirmer}
        disabled={sortieEnCours}
        accessibilityRole="button"
        accessibilityState={{ disabled: sortieEnCours }}
        style={({ pressed }) => [styles.ligne, pressed && styles.presse]}
      >
        <Text style={styles.libelle}>
          {sortieEnCours ? "Déconnexion…" : "Se déconnecter"}
        </Text>
      </Pressable>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  section: {
    gap: ESPACEMENTS.sm,
  },
  titreSection: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 18,
    color: COULEURS.texte,
  },
  ligne: {
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
  },
  presse: {
    opacity: 0.7,
  },
  libelle: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.bouton,
    color: COULEURS.erreur,
  },
}));
