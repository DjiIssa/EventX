import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useFondAmbiance } from "@/hooks/useFondAmbiance";
import { creerStyles } from "@/hooks/useTheme";
import { estComplet, libellePrix } from "@eventx/shared/utils/evenement";
import type { Evenement } from "@eventx/shared/types/evenement";

interface Props {
  evenement: Evenement;
  onChoisir: () => void;
  indisponible?: boolean; // offre de billets pas encore chargée
  // L'acheteur a déjà des billets à venir pour cet événement
  onVoirBillets?: () => void;
}

/**
 * Barre d'achat de la page événement : le prix reste collé au bouton pendant
 * tout le scroll. Fond opaque : rien ne passe dessous (un court fondu
 * au-dessus évite que le texte soit coupé net). La mention de remboursement
 * est passée dans l'étape de paiement le 2026-12-07 (elle alourdissait la
 * barre sans rien apprendre au moment du choix).
 *
 * Billets déjà achetés : « Voir mes billets » devient l'action principale et
 * « Acheter plus » la seconde (idée de context/design/ParcourAchat.mp4, sans
 * l'alerte système qui y interrompt le geste).
 */
export function BarreAchatEvenement({
  evenement,
  onChoisir,
  indisponible,
  onVoirBillets,
}: Props) {
  const styles = useStyles();
  const fond = useFondAmbiance(evenement.couleurAmbiance);
  const complet = estComplet(evenement);

  return (
    <View style={[styles.barre, { backgroundColor: fond }]}>
      <LinearGradient
        // Fond de l'écran rendu transparent (hex à 6 chiffres + opacité 00) :
        // le fondu reste dans la teinte du thème, sans voile gris en clair
        colors={[`${fond}00`, fond]}
        style={styles.fondu}
        pointerEvents="none"
      />
      {onVoirBillets ? (
        <View style={styles.ligne}>
          {!complet && (
            <View style={styles.bouton}>
              <BoutonSecondaire
                libelle="Acheter plus"
                onPress={onChoisir}
                desactive={indisponible}
              />
            </View>
          )}
          <View style={styles.bouton}>
            <BoutonPrincipal libelle="Voir mes billets" onPress={onVoirBillets} />
          </View>
        </View>
      ) : (
        <View style={styles.ligne}>
          <View>
            <Text style={styles.etiquettePrix}>DÈS</Text>
            <Text style={styles.prix}>
              {libellePrix(evenement)}
              {evenement.prixMinimum > 0 && <Text style={styles.devise}> FCFA</Text>}
            </Text>
          </View>
          <View style={styles.bouton}>
            <BoutonPrincipal
              libelle={complet ? "Complet" : "Choisir mes billets"}
              onPress={onChoisir}
              desactive={complet || indisponible}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  fondu: {
    position: "absolute",
    top: -28,
    left: 0,
    right: 0,
    height: 28,
  },
  barre: {
    gap: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.ms,
    paddingBottom: ESPACEMENTS.md,
    borderTopWidth: 1,
    borderTopColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondSombre2,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.md,
  },
  bouton: {
    flex: 1,
  },
  etiquettePrix: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.3,
  },
  prix: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreSection,
  },
  devise: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
  },
}));
