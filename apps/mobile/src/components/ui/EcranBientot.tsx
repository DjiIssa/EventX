import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LogoEventX } from "@/components/ui/LogoEventX";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  titre: string;
  message: string;
}

/** Écran d'attente des sections pas encore construites (hors sprint). */
export function EcranBientot({ titre, message }: Props) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.ecran} edges={["top"]}>
      <View style={styles.contenu}>
        <LogoEventX hauteur={40} />
        <Text style={styles.etiquette}>BIENTÔT DISPONIBLE</Text>
        <Text style={styles.titre}>{titre}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </SafeAreaView>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  contenu: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.xl,
    paddingBottom: ESPACEMENTS.xxl,
  },
  etiquette: {
    marginTop: ESPACEMENTS.md,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.5,
    color: COULEURS.violetClair,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titre,
    color: COULEURS.texte,
    textAlign: "center",
  },
  message: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
    textAlign: "center",
  },
}));
