import { Text, View } from "react-native";

import { LogoEventX } from "@/components/ui/LogoEventX";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

/**
 * ARCHIVÉ le 2026-12-08 (voir README) : bloc « Bientôt disponible · Tes reçus
 * arrivent bientôt » en bas du Profil. Fausse affordance : il annonçait une
 * fonction absente (règle « éléments non branchés : ne pas les afficher »).
 */
export function BlocRecusBientot() {
  const styles = useStyles();
  return (
    <View style={styles.bientot}>
      <LogoEventX hauteur={36} />
      <Text style={styles.etiquette}>BIENTÔT DISPONIBLE</Text>
      <Text style={styles.aide}>Tes reçus arrivent bientôt.</Text>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bientot: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    marginTop: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.xl,
    paddingHorizontal: ESPACEMENTS.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COULEURS.bordureChamp,
  },
  etiquette: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
    letterSpacing: 2,
    color: COULEURS.violetClair,
  },
  aide: {
    marginBottom: ESPACEMENTS.xs,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
}));
