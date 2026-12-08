import { Text, View } from "react-native";

import { EcranAchat } from "@/components/achat/EcranAchat";
import { EnTeteAchat } from "@/components/achat/EnTeteAchat";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

/**
 * Notifications. Aucune source n'existe encore (pas d'API ni de
 * notifications push) : l'écran présente ce qui arrivera ici.
 */
export default function EcranNotifications() {
  const COULEURS = useCouleurs();
  const styles = useStyles();

  return (
    <EcranAchat>
      <EnTeteAchat titre="Notifications" />
      <View style={styles.vide}>
        <View style={styles.pictogramme}>
          <Icone nom="cloche" couleur={COULEURS.violetClair} taille={30} />
        </View>
        <Text style={styles.titre}>Aucune notification</Text>
        <Text style={styles.texte}>
          Tu seras prévenu ici la veille de tes événements, en cas de changement
          d&apos;horaire et quand des places se libèrent.
        </Text>
      </View>
    </EcranAchat>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  vide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.xl,
    paddingBottom: ESPACEMENTS.xxl * 2,
  },
  pictogramme: {
    width: 76,
    height: 76,
    borderRadius: 38,
    marginBottom: ESPACEMENTS.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.bulleOnglet,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    color: COULEURS.texte,
    textAlign: "center",
  },
  texte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 21,
    color: COULEURS.texteSecondaire,
    textAlign: "center",
  },
}));
