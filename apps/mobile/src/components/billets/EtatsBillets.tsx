import { router } from "expo-router";
import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { Icone } from "@/components/ui/Icone";
import {
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface PropsVide {
  titre: string;
  message: string;
}

/** Aucun billet (C5) : rappelle le numéro, une seule sortie vers le catalogue. */
export function EtatBilletsVide({ titre, message, sortie = true }: PropsVide & { sortie?: boolean }) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={styles.bloc}>
      <View style={styles.cadre}>
        <Icone nom="billet" couleur={COULEURS.texteSecondaire} taille={32} />
      </View>
      <Text style={styles.titre}>{titre}</Text>
      <Text style={styles.message}>{message}</Text>
      {sortie && (
        <View style={styles.bouton}>
          <BoutonPrincipal
            libelle="Voir ce qui se passe ce week-end"
            onPress={() =>
              router.push({ pathname: "/recherche", params: { quand: "ce-week-end" } })
            }
          />
        </View>
      )}
    </View>
  );
}

/**
 * Visiteur sans compte (C6) : invitation, pas un mur. Les billets sont liés au
 * numéro de téléphone ; l'identification passe par l'écran de connexion.
 */
export function EtatBilletsVisiteur() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={styles.bloc}>
      <View style={styles.cadre}>
        <Icone nom="profil" couleur={COULEURS.violetClair} taille={32} />
      </View>
      <Text style={styles.titre}>Tes billets sont liés à ton compte</Text>
      <Text style={styles.message}>
        Connecte-toi pour retrouver ceux que tu as déjà achetés, sur ce téléphone ou un
        autre.
      </Text>
      <View style={styles.bouton}>
        <BoutonPrincipal libelle="Me connecter" onPress={() => router.push("/connexion")} />
      </View>
      <Text style={styles.lien} onPress={() => router.replace("/")} accessibilityRole="link">
        Explorer sans compte
      </Text>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    alignItems: "center",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    paddingTop: ESPACEMENTS.xl,
    paddingHorizontal: ESPACEMENTS.md,
  },
  cadre: {
    width: 88,
    height: 72,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COULEURS.bordureChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  titre: {
    marginTop: ESPACEMENTS.sm,
    textAlign: "center",
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.bouton + 2,
  },
  message: {
    textAlign: "center",
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
  },
  bouton: {
    alignSelf: "stretch",
    marginTop: ESPACEMENTS.sm,
  },
  lien: {
    color: COULEURS.violetClair,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
  },
}));
