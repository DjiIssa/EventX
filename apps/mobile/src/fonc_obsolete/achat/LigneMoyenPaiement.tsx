import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import { MARQUES_PAIEMENT } from "@/constants/moyensPaiement";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import type { MoyenPaiement } from "@eventx/shared/types/billetterie";

interface Props {
  moyen: MoyenPaiement;
  choisi: boolean;
  detail?: string; // surcharge : ex. le numéro à débiter du moyen choisi
  onChoisir: () => void;
}

/** Une ligne de moyen de paiement : pictogramme, nom, case ronde. */
export function LigneMoyenPaiement({ moyen, choisi, detail, onChoisir }: Props) {
  const styles = useStyles();
  const marque = MARQUES_PAIEMENT[moyen.id];
  const sousTitre = detail ?? moyen.detail;

  return (
    <Pressable
      onPress={onChoisir}
      accessibilityRole="radio"
      accessibilityState={{ selected: choisi }}
      accessibilityLabel={`${moyen.libelle}${sousTitre ? `, ${sousTitre}` : ""}`}
      style={[styles.ligne, choisi && styles.choisie]}
    >
      <View style={[styles.logo, { backgroundColor: marque.fond }]}>
        {marque.logo ? (
          // Logo officiel (PNG transparent) ; décoratif : le nom est lu à côté
          <Image
            source={marque.logo}
            style={styles.image}
            contentFit="contain"
            accessible={false}
          />
        ) : (
          <Text style={[styles.abreviation, { color: marque.texte }]}>
            {moyen.abreviation}
          </Text>
        )}
      </View>

      <View style={styles.textes}>
        <Text style={styles.nom}>{moyen.libelle}</Text>
        {sousTitre && <Text style={styles.detail}>{sousTitre}</Text>}
      </View>

      <View style={[styles.radio, choisi && styles.radioChoisi]}>
        {choisi && <Text style={styles.coche}>✓</Text>}
      </View>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  choisie: {
    borderColor: COULEURS.violetVif,
    boxShadow: `0px 0px 18px ${COULEURS.lueurViolette}`,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 10,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  abreviation: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 12,
  },
  textes: {
    flex: 1,
  },
  nom: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  detail: {
    marginTop: 2,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COULEURS.bordureChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  radioChoisi: {
    borderColor: COULEURS.violetVif,
    backgroundColor: COULEURS.violetVif,
  },
  coche: {
    color: COULEURS.blanc,
    fontSize: 13,
    fontFamily: TYPOGRAPHIE.interfaceGras,
  },
}));
