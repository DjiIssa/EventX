import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { DEGRADE_ACCENT, TYPOGRAPHIE } from "@/constants/theme";
import { formaterPastilleDate } from "@eventx/shared/utils/format";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  dateIso: string;
  surImage?: boolean; // fond plus opaque quand posée sur une affiche
  accent?: boolean; // pastille pleine au dégradé violet (cartes « à la une », page événement)
  petite?: boolean; // version réduite, posée sur une vignette
}

/** Pastille "28 / SEPT" des cartes d'événement. */
export function PastilleDate({ dateIso, surImage = false, accent = false, petite = false }: Props) {
  const styles = useStyles();
  const { jour, mois } = formaterPastilleDate(dateIso);
  const contenu = (
    <>
      <Text
        style={[
          styles.jour,
          surImage && styles.jourSurImage,
          petite && styles.jourPetit,
          accent && styles.texteAccent,
        ]}
      >
        {jour}
      </Text>
      <Text style={[styles.mois, petite && styles.moisPetit, accent && styles.moisAccent]}>
        {mois}
      </Text>
    </>
  );

  if (accent) {
    return (
      <LinearGradient
        colors={DEGRADE_ACCENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.pastille, styles.pastilleAccent, petite && styles.pastillePetite]}
        accessible
        accessibilityLabel={`${jour} ${mois}`}
      >
        {contenu}
      </LinearGradient>
    );
  }

  return (
    <View
      style={[styles.pastille, surImage && styles.surImage, petite && styles.pastillePetite]}
      accessible
      accessibilityLabel={`${jour} ${mois}`}
    >
      {contenu}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  pastille: {
    minWidth: 52,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    alignItems: "center",
  },
  pastilleAccent: {
    borderColor: "transparent",
    boxShadow: `0px 6px 18px ${COULEURS.lueurViolette}`,
  },
  pastillePetite: {
    minWidth: 38,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 10,
  },
  surImage: {
    borderColor: "transparent",
    backgroundColor: "rgba(8, 6, 12, 0.82)",
  },
  jour: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    lineHeight: 24,
    color: COULEURS.texte,
  },
  jourSurImage: {
    color: COULEURS.blanc,
  },
  jourPetit: {
    fontSize: 14,
    lineHeight: 17,
  },
  texteAccent: {
    color: COULEURS.texteBoutonPrincipal,
  },
  mois: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 10,
    letterSpacing: 1,
    color: COULEURS.texteSecondaire,
  },
  moisPetit: {
    fontSize: 8,
  },
  moisAccent: {
    color: COULEURS.texteBoutonPrincipal,
    opacity: 0.8,
  },
}));
