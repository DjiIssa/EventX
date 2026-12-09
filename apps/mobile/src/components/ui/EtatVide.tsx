import { Text, View, type StyleProp, type ViewStyle } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface Action {
  libelle: string;
  onPress: () => void;
}

interface Props {
  icone: NomIcone;
  titre: string;
  message: string;
  // Une sortie (refonte P2) : un état vide sans action est une impasse. Ne
  // l'omettre que si la sortie est déjà à côté (ex. sélecteur À venir / Passés)
  action?: Action;
  // Seconde sortie, plus discrète (lien)
  actionSecondaire?: Action;
  // Cadre pointillé : état vide posé au milieu d'une liste ou d'une page
  cadre?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * État vide commun (refonte P2, 2026-12-08) : emblème, titre, une phrase qui
 * dit quoi faire, puis l'action. L'emblème reprend la bande oblique du « X »
 * du logo (comme TitreSection) autour d'un pictogramme.
 * ILLUSTRATIONS À VENIR : de vraies illustrations (comme DICE ou Shotgun)
 * demandent un illustrateur ou des images sous licence ; elles remplaceront
 * l'emblème ici, en un seul endroit.
 */
export function EtatVide({ icone, titre, message, action, actionSecondaire, cadre, style }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={[styles.bloc, cadre && styles.cadre, style]}>
      <View style={styles.embleme} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.bande} />
        <View style={styles.rond}>
          <Icone nom={icone} couleur={COULEURS.violetClair} taille={30} />
        </View>
      </View>
      <Text style={styles.titre} accessibilityRole="header">
        {titre}
      </Text>
      <Text style={styles.message}>{message}</Text>
      {action && (
        <View style={styles.bouton}>
          <BoutonPrincipal libelle={action.libelle} onPress={action.onPress} />
        </View>
      )}
      {actionSecondaire && (
        <Text style={styles.lien} onPress={actionSecondaire.onPress} accessibilityRole="link">
          {actionSecondaire.libelle}
        </Text>
      )}
    </View>
  );
}

const TAILLE_ROND = 76; // hors échelle : emblème

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingVertical: ESPACEMENTS.xl,
    paddingHorizontal: ESPACEMENTS.lg,
  },
  cadre: {
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COULEURS.bordureChamp,
  },
  embleme: {
    width: TAILLE_ROND + ESPACEMENTS.lg,
    height: TAILLE_ROND,
    marginBottom: ESPACEMENTS.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  // La bande du « X » du logo, en retrait derrière le rond
  bande: {
    position: "absolute",
    right: 0,
    width: 14, // hors échelle : bande du logo
    height: TAILLE_ROND,
    borderRadius: 2, // hors échelle : coin de la bande
    backgroundColor: COULEURS.accent,
    transform: [{ skewX: "-24deg" }],
  },
  rond: {
    width: TAILLE_ROND,
    height: TAILLE_ROND,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    // Opaque : la bande passe derrière sans se voir au travers
    backgroundColor: COULEURS.fondChamp,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
  },
  titre: {
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titreCarte,
    lineHeight: 23,
    letterSpacing: -0.3,
    color: COULEURS.texte,
  },
  message: {
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  bouton: {
    alignSelf: "stretch",
    marginTop: ESPACEMENTS.sm,
  },
  lien: {
    marginTop: ESPACEMENTS.xs,
    paddingVertical: ESPACEMENTS.xs,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.violetClair,
  },
}));
