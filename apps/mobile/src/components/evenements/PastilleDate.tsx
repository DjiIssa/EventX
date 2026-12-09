import { Text, View } from "react-native";

import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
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
      <View
        style={[styles.pastille, styles.pastilleAccent, petite && styles.pastillePetite]}
        accessible
        accessibilityLabel={`${jour} ${mois}`}
      >
        {contenu}
      </View>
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
    paddingVertical: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.sm,
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    alignItems: "center",
  },
  pastilleAccent: {
    backgroundColor: COULEURS.accent,
    borderColor: "transparent",
  },
  pastillePetite: {
    minWidth: 38,
    paddingVertical: ESPACEMENTS.xs,
    paddingHorizontal: ESPACEMENTS.sm,
    borderRadius: RAYONS.petit,
  },
  surImage: {
    borderColor: "transparent",
    backgroundColor: "rgba(8, 6, 12, 0.82)",
  },
  jour: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreCarte,
    lineHeight: 22,
    color: COULEURS.texte,
  },
  jourSurImage: {
    color: COULEURS.blanc,
  },
  jourPetit: {
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 17,
  },
  texteAccent: {
    color: COULEURS.texteBoutonPrincipal,
  },
  mois: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.5,
    color: COULEURS.texteSecondaire,
  },
  moisPetit: {
    fontSize: 8, // hors échelle : mois de la pastille miniature
  },
  moisAccent: {
    color: COULEURS.texteBoutonPrincipal,
    opacity: 0.8,
  },
}));
