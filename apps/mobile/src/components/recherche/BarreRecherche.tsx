import type { Ref } from "react";
import { Pressable, Text, TextInput, View, type TextInputInstance } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";

import { BoutonRetour } from "@/components/ui/BoutonRetour";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface Props {
  ref?: Ref<TextInputInstance>;
  valeur: string;
  enSaisie: boolean;
  autoFocus: boolean;
  onChangerTexte: (texte: string) => void;
  onFocus: () => void;
  onSoumettre: () => void;
  onEffacer: () => void;
  onAnnuler: () => void;
}

/**
 * Barre de recherche (maquette A4). Pendant la saisie, « Annuler » remplace
 * le bouton retour et le champ prend le contour violet ; la croix vide le
 * champ sans quitter l'écran.
 */
export function BarreRecherche({
  ref,
  valeur,
  enSaisie,
  autoFocus,
  onChangerTexte,
  onFocus,
  onSoumettre,
  onEffacer,
  onAnnuler,
}: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={styles.ligne}>
      {!enSaisie && (
        <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)}>
          <BoutonRetour />
        </Animated.View>
      )}

      <Animated.View
        layout={LinearTransition.duration(200)}
        style={[styles.champ, enSaisie && styles.champActif]}
      >
        <Icone
          nom="loupe"
          couleur={enSaisie ? COULEURS.violetClair : COULEURS.texteSecondaire}
          taille={18}
        />
        <TextInput
          ref={ref}
          value={valeur}
          onChangeText={onChangerTexte}
          onFocus={onFocus}
          onSubmitEditing={onSoumettre}
          autoFocus={autoFocus}
          placeholder="Artiste, salle, événement…"
          placeholderTextColor={COULEURS.texteSecondaire}
          selectionColor={COULEURS.violetClair}
          returnKeyType="search"
          enterKeyHint="search"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          maxLength={80}
          accessibilityLabel="Rechercher un artiste, une salle ou un événement"
          style={styles.saisie}
        />
        {valeur.length > 0 && (
          <Pressable
            onPress={onEffacer}
            accessibilityRole="button"
            accessibilityLabel="Effacer la recherche"
            hitSlop={10}
            style={styles.effacer}
          >
            <Icone nom="croix" couleur={COULEURS.fondSombre2} taille={12} />
          </Pressable>
        )}
      </Animated.View>

      {enSaisie && (
        <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)}>
          <Pressable onPress={onAnnuler} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.annuler}>Annuler</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
  },
  champ: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
    minHeight: 48,
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondChamp,
    boxShadow: COULEURS.ombreCarte,
  },
  champActif: {
    borderColor: COULEURS.violetVif,
    boxShadow: `0px 0px 0px 3px ${COULEURS.lueurViolette}`,
  },
  saisie: {
    flex: 1,
    minWidth: 0,
    paddingVertical: ESPACEMENTS.ms,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
    // Le contour du champ remplace l'anneau de focus du navigateur (voir ChampTexte)
    outlineStyle: "solid",
    outlineWidth: 0,
  },
  effacer: {
    width: 20,
    height: 20,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.texteSecondaire,
  },
  annuler: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.violetClair,
  },
}));
