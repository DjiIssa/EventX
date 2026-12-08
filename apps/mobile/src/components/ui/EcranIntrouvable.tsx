import { router } from "expo-router";
import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { LogoEventX } from "@/components/ui/LogoEventX";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

/**
 * « Cette page a quitté la salle » : événement retiré, périmé ou lien
 * incomplet. Aucun code « 404 » affiché, deux sorties claires (retour à
 * l'accueil, ou recherche quand elle existera).
 */
export function EcranIntrouvable() {
  const styles = useStyles();
  return (
    <View style={styles.ecran}>
      <LogoEventX hauteur={64} />
      <Text style={styles.titre}>Cette page a quitté la salle</Text>
      <Text style={styles.message}>
        L&apos;événement a peut-être été retiré ou le lien est périmé.
      </Text>
      <View style={styles.bouton}>
        <BoutonPrincipal libelle="Retour à l'accueil" onPress={() => router.replace("/")} />
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.xl,
    backgroundColor: COULEURS.fondSombre2,
  },
  titre: {
    textAlign: "center",
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titre - 6,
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
}));
