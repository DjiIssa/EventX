import { Text, View } from "react-native";

import { BoutonRetour } from "@/components/ui/BoutonRetour";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  titre: string;
  sousTitre?: string; // ex. "ÉTAPE 1 / 3", en capitales, police de l'interface
  onRetour?: () => void; // par défaut : écran précédent
}

/** En-tête des écrans d'achat : retour, titre, étape. */
export function EnTeteAchat({ titre, sousTitre, onRetour }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.entete}>
      <BoutonRetour onPress={onRetour} />
      <View style={styles.textes}>
        <Text style={styles.titre} accessibilityRole="header" numberOfLines={1}>
          {titre}
        </Text>
        {sousTitre && (
          <Text style={styles.sousTitre} numberOfLines={1}>
            {sousTitre}
          </Text>
        )}
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  entete: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.sm,
  },
  textes: {
    flex: 1,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  sousTitre: {
    marginTop: ESPACEMENTS.xxs,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
}));
