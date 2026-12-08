import { useState, type ReactNode, type Ref } from "react";
import {
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";

import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface Props extends TextInputProps {
  ref?: Ref<TextInputInstance>;
  etiquette?: string; // libellé au-dessus du champ (affiché en majuscules)
  aide?: string; // texte d'aide sous le champ
  gauche?: ReactNode; // contenu avant la saisie (ex. indicatif pays)
  droite?: ReactNode; // contenu après la saisie (ex. décompte)
}

/** Champ de saisie sombre avec libellé, contour violet au focus. */
export function ChampTexte({
  ref,
  etiquette,
  aide,
  gauche,
  droite,
  editable = true,
  style,
  onFocus,
  onBlur,
  ...props
}: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const [enFocus, setEnFocus] = useState(false);

  return (
    <View style={styles.bloc}>
      {etiquette && <Text style={styles.etiquette}>{etiquette}</Text>}

      <View
        style={[
          styles.champ,
          enFocus && styles.champFocus,
          !editable && styles.champInactif,
        ]}
      >
        {gauche}
        <TextInput
          ref={ref}
          editable={editable}
          placeholderTextColor={COULEURS.texteSecondaire}
          accessibilityLabel={etiquette}
          onFocus={(evenement) => {
            setEnFocus(true);
            onFocus?.(evenement);
          }}
          onBlur={(evenement) => {
            setEnFocus(false);
            onBlur?.(evenement);
          }}
          style={[styles.saisie, style]}
          {...props}
        />
        {droite}
      </View>

      {aide && <Text style={styles.aide}>{aide}</Text>}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: ESPACEMENTS.sm,
  },
  etiquette: {
    fontSize: TAILLES_POLICE.label,
    fontFamily: TYPOGRAPHIE.interfaceMoyen,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: COULEURS.texteSecondaire,
  },
  champ: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    height: 52,
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: RAYONS.champ,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
  },
  champFocus: {
    borderColor: COULEURS.bordureChampActif,
  },
  champInactif: {
    opacity: 0.55,
  },
  saisie: {
    flex: 1,
    alignSelf: "stretch",
    minWidth: 0,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
    // Supprime l'anneau de focus du navigateur (web) : le contour du champ
    // joue ce rôle. Le style "solid" est requis, Chrome ignore la largeur
    // d'un contour "auto". Sans effet visible sur iOS / Android.
    outlineStyle: "solid",
    outlineWidth: 0,
  },
  aide: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    color: COULEURS.texteSecondaire,
  },
}));
