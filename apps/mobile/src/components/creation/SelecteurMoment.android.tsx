import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { useState } from "react";
import { Pressable, Text } from "react-native";

import {
  appliquerChoix,
  dateLocaleDepuis,
  libelleMoment,
  type ModeMoment,
} from "@/components/creation/momentLocal";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

interface Props {
  iso: string;
  mode: ModeMoment;
  onChange: (iso: string) => void;
  minimum?: string;
  libelle: string;
}

/**
 * Android : une pastille qui ouvre la fenêtre de date ou d'heure Material 3
 * (@expo/ui, Jetpack Compose). La fenêtre s'ouvre à son montage : on la
 * démonte dès qu'elle rend une valeur ou qu'on l'annule.
 */
export function SelecteurMoment({ iso, mode, onChange, minimum, libelle }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const [ouvert, setOuvert] = useState(false);
  const texte = libelleMoment(iso, mode);

  return (
    <>
      <Pressable
        onPress={() => setOuvert(true)}
        accessibilityRole="button"
        accessibilityLabel={`${libelle} : ${texte}`}
        style={({ pressed }) => [styles.pastille, pressed && styles.presse]}
      >
        <Text style={styles.texte}>{texte}</Text>
      </Pressable>
      {ouvert && (
        <DateTimePicker
          value={dateLocaleDepuis(iso)}
          mode={mode === "date" ? "date" : "time"}
          presentation="dialog"
          is24Hour
          accentColor={COULEURS.violetVif}
          minimumDate={minimum && mode === "date" ? dateLocaleDepuis(minimum) : undefined}
          positiveButton={{ label: "OK" }}
          negativeButton={{ label: "Annuler" }}
          onValueChange={(_evenement, choisie) => {
            setOuvert(false);
            onChange(appliquerChoix(iso, choisie, mode));
          }}
          onDismiss={() => setOuvert(false)}
        />
      )}
    </>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  pastille: {
    paddingHorizontal: ESPACEMENTS.ms,
    paddingVertical: ESPACEMENTS.sm,
    borderRadius: RAYONS.petit,
    backgroundColor: COULEURS.separateur,
  },
  presse: {
    opacity: 0.7,
  },
  texte: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
}));
