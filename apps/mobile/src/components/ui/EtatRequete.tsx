import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { LogoEventX } from "@/components/ui/LogoEventX";
import { Squelette } from "@/components/ui/Squelette";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

/** Chargement : la forme de la page arrive avant les données (pas de page qui saute). */
export function EtatChargement() {
  const styles = useStyles();
  return (
    <View style={styles.chargement}>
      <Squelette style={styles.grandBloc} />
      <Squelette style={styles.ligneLongue} />
      <Squelette style={styles.ligneCourte} />
      <Squelette style={styles.grandBloc} />
    </View>
  );
}

/** Erreur réseau ou serveur : dit ce qui se passe et comment reprendre. */
export function EtatErreur({
  message,
  onReessayer,
}: {
  message: string;
  onReessayer: () => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.centre}>
      <LogoEventX hauteur={36} />
      <Text style={styles.message}>{message}</Text>
      <View style={styles.bouton}>
        <BoutonPrincipal libelle="Réessayer" onPress={onReessayer} />
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  chargement: {
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.md,
  },
  grandBloc: {
    height: 160,
    borderRadius: RAYONS.carte,
  },
  ligneLongue: {
    height: 20,
    width: "80%",
    borderRadius: RAYONS.petit,
  },
  ligneCourte: {
    height: 14,
    width: "50%",
    borderRadius: RAYONS.pilule,
  },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.xl,
  },
  message: {
    textAlign: "center",
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  bouton: {
    alignSelf: "stretch",
  },
}));
