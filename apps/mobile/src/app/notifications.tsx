import { router } from "expo-router";
import { View } from "react-native";

import { EcranAchat } from "@/components/achat/EcranAchat";
import { EnTeteAchat } from "@/components/achat/EnTeteAchat";
import { EtatVide } from "@/components/ui/EtatVide";
import { ESPACEMENTS } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

/**
 * Notifications. Aucune source n'existe encore (pas d'API ni de
 * notifications push) : l'écran présente ce qui arrivera ici, et renvoie
 * vers les événements (refonte P2 : plus d'état vide sans sortie).
 */
export default function EcranNotifications() {
  const styles = useStyles();

  return (
    <EcranAchat>
      <EnTeteAchat titre="Notifications" />
      <View style={styles.vide}>
        <EtatVide
          icone="cloche"
          titre="Aucune notification"
          message="Tu seras prévenu ici la veille de tes événements, en cas de changement d'horaire et quand des places se libèrent."
          // Retour à l'Accueil déjà ouvert, sans empiler un second écran
          action={{ libelle: "Explorer les événements", onPress: () => router.navigate("/") }}
        />
      </View>
    </EcranAchat>
  );
}

const useStyles = creerStyles(() => ({
  vide: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: ESPACEMENTS.md,
    paddingBottom: ESPACEMENTS.xxl * 2,
  },
}));
