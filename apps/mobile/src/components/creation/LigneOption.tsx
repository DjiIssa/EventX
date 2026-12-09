import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { Icone, type NomIcone } from "@/components/ui/Icone";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface Props {
  icone: NomIcone;
  libelle: string;
  valeur?: string; // à droite, ex. "Public", "Illimitée"
  sousTexte?: string; // sous le libellé, ex. adresse du lieu
  onPress?: () => void; // sans action : simple information, sans chevron
  enErreur?: boolean;
  enAttente?: boolean; // libellé en gris : rien n'est encore choisi
  droite?: ReactNode; // remplace la valeur (ex. interrupteur)
}

/**
 * Ligne d'un bloc du formulaire de création : pictogramme, libellé, valeur
 * et chevron. Sans `onPress`, c'est une information (ex. « Prix : Gratuit »),
 * jamais une fausse affordance.
 */
export function LigneOption({
  icone,
  libelle,
  valeur,
  sousTexte,
  onPress,
  enErreur,
  enAttente,
  droite,
}: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const contenu = (
    <>
      <Icone nom={icone} couleur={enErreur ? COULEURS.erreur : COULEURS.texteSecondaire} taille={20} />
      <View style={styles.textes}>
        <Text
          style={[styles.libelle, enAttente && styles.libelleEnAttente, enErreur && styles.erreur]}
          numberOfLines={2}
        >
          {libelle}
        </Text>
        {sousTexte && (
          <Text style={styles.sousTexte} numberOfLines={2}>
            {sousTexte}
          </Text>
        )}
      </View>
      {droite}
      {!droite && valeur && (
        <Text style={styles.valeur} numberOfLines={1}>
          {valeur}
        </Text>
      )}
      {onPress && !droite && <Icone nom="chevronDroite" couleur={COULEURS.texteSecondaire} taille={16} />}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.ligne} accessible accessibilityLabel={[libelle, sousTexte, valeur].filter(Boolean).join(", ")}>
        {contenu}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[libelle, sousTexte, valeur].filter(Boolean).join(", ")}
      style={({ pressed }) => [styles.ligne, pressed && styles.presse]}
    >
      {contenu}
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ligne: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
    paddingVertical: ESPACEMENTS.ms,
  },
  presse: {
    opacity: 0.7,
  },
  textes: {
    flex: 1,
    gap: ESPACEMENTS.xxs,
  },
  libelle: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  libelleEnAttente: {
    color: COULEURS.texteSecondaire,
  },
  erreur: {
    color: COULEURS.erreur,
  },
  sousTexte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  valeur: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
}));
