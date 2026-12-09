import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import type { Visibilite } from "@eventx/shared/types/evenement";

// Textes de la règle de modération décidée le 2026-12-08
const OPTIONS: { valeur: Visibilite; titre: string; texte: string }[] = [
  {
    valeur: "public",
    titre: "Public",
    texte:
      "Affiché dans l'Accueil, Découvrir et la Recherche, après vérification par l'équipe EventX.",
  },
  {
    valeur: "prive",
    titre: "Privé",
    texte:
      "En ligne tout de suite, mais absent des listes : seules les personnes qui ont le lien le voient.",
  },
];

interface Props {
  visible: boolean;
  valeur: Visibilite;
  onFermer: () => void;
  onChoisir: (valeur: Visibilite) => void;
}

/** Public ou privé, avec ce que chacun implique (CreaEvent.mp4, adapté). */
export function FeuilleVisibilite({ visible, valeur, onFermer, onChoisir }: Props) {
  const styles = useStyles();
  const [choix, setChoix] = useState(valeur);

  // Repart de la valeur du formulaire à chaque ouverture
  const [ouverturePrecedente, setOuverturePrecedente] = useState(visible);
  if (visible !== ouverturePrecedente) {
    setOuverturePrecedente(visible);
    if (visible) setChoix(valeur);
  }

  return (
    <FeuilleBas
      visible={visible}
      titre="Visibilité"
      onFermer={onFermer}
      pied={
        <View style={styles.pied}>
          <BoutonPrincipal
            libelle="Confirmer"
            onPress={() => {
              onChoisir(choix);
              onFermer();
            }}
          />
        </View>
      }
    >
      <View style={styles.liste} accessibilityRole="radiogroup">
        {OPTIONS.map((option) => (
          <OptionRadio
            key={option.valeur}
            titre={option.titre}
            texte={option.texte}
            choisi={choix === option.valeur}
            onPress={() => setChoix(option.valeur)}
          />
        ))}
      </View>
    </FeuilleBas>
  );
}

function OptionRadio({
  titre,
  texte,
  choisi,
  onPress,
}: {
  titre: string;
  texte: string;
  choisi: boolean;
  onPress: () => void;
}) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: choisi }}
      accessibilityLabel={`${titre}. ${texte}`}
      style={({ pressed }) => [styles.option, choisi && styles.optionChoisie, pressed && styles.presse]}
    >
      <View style={[styles.rond, choisi && styles.rondChoisi]}>
        {choisi && <Icone nom="coche" couleur={COULEURS.texteBoutonPrincipal} taille={14} />}
      </View>
      <View style={styles.textes}>
        <Text style={styles.titre}>{titre}</Text>
        <Text style={styles.texte}>{texte}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  pied: {
    flex: 1,
  },
  liste: {
    gap: ESPACEMENTS.sm,
  },
  option: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondChamp,
  },
  optionChoisie: {
    borderColor: COULEURS.bordureCarte,
  },
  presse: {
    opacity: 0.8,
  },
  rond: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: RAYONS.pilule,
    borderWidth: 1.5,
    borderColor: COULEURS.bordureChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  rondChoisi: {
    borderColor: COULEURS.violetVif,
    backgroundColor: COULEURS.accent,
  },
  textes: {
    flex: 1,
    gap: ESPACEMENTS.xs,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  texte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 19,
    color: COULEURS.texteSecondaire,
  },
}));
