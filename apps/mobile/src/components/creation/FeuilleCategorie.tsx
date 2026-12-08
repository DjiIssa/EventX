import { useState } from "react";
import { View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { RoueChoix, type OptionRoue } from "@/components/ui/RoueChoix";
import { creerStyles } from "@/hooks/useTheme";
import { LIBELLES_CATEGORIE } from "@eventx/shared/utils/recherche";
import type { CategorieEvenement } from "@eventx/shared/types/evenement";

const OPTIONS: OptionRoue[] = Object.entries(LIBELLES_CATEGORIE).map(([valeur, libelle]) => ({
  valeur,
  libelle,
}));

interface Props {
  visible: boolean;
  valeur: CategorieEvenement | null;
  onFermer: () => void;
  onChoisir: (valeur: CategorieEvenement) => void;
}

/**
 * Catégorie de l'événement (sert aux filtres de la Recherche). Choix unique
 * de plus de 3 options : une roue (règle du 2026-12-07).
 */
export function FeuilleCategorie({ visible, valeur, onFermer, onChoisir }: Props) {
  const styles = useStyles();
  const [choix, setChoix] = useState<string>(valeur ?? OPTIONS[0].valeur);

  // Repart de la valeur du formulaire à chaque ouverture
  const [ouverturePrecedente, setOuverturePrecedente] = useState(visible);
  if (visible !== ouverturePrecedente) {
    setOuverturePrecedente(visible);
    if (visible) setChoix(valeur ?? OPTIONS[0].valeur);
  }

  return (
    <FeuilleBas
      visible={visible}
      titre="Catégorie"
      onFermer={onFermer}
      pied={
        <View style={styles.pied}>
          <BoutonPrincipal
            libelle="Confirmer"
            onPress={() => {
              onChoisir(choix as CategorieEvenement);
              onFermer();
            }}
          />
        </View>
      }
    >
      {/* Montée à chaque ouverture : la roue part de la valeur actuelle */}
      {visible && (
        <RoueChoix
          options={OPTIONS}
          valeur={choix}
          onChange={setChoix}
          accessibilityLabel="Catégorie"
        />
      )}
    </FeuilleBas>
  );
}

const useStyles = creerStyles(() => ({
  pied: {
    flex: 1,
  },
}));
