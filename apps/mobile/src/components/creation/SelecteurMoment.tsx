import { DateTimePicker } from "@expo/ui/community/datetime-picker";

import { appliquerChoix, dateLocaleDepuis, type ModeMoment } from "@/components/creation/momentLocal";
import { useCouleurs, useNomTheme } from "@/hooks/useTheme";

interface Props {
  iso: string;
  mode: ModeMoment;
  onChange: (iso: string) => void;
  minimum?: string; // ISO : rien avant (ex. pas de début dans le passé)
  libelle: string; // pour le lecteur d'écran, ex. "Date de début"
}

/**
 * iOS : sélecteur natif compact (@expo/ui, SwiftUI) : une pastille qui ouvre
 * la bulle du calendrier ou des heures, comme dans CreaEvent.mp4. Android et
 * le web ont leur propre fichier (.android.tsx, .web.tsx).
 */
export function SelecteurMoment({ iso, mode, onChange, minimum, libelle }: Props) {
  const COULEURS = useCouleurs();
  const nomTheme = useNomTheme();
  return (
    <DateTimePicker
      value={dateLocaleDepuis(iso)}
      mode={mode === "date" ? "date" : "time"}
      display="compact"
      locale="fr_FR"
      accentColor={COULEURS.violetVif}
      themeVariant={nomTheme === "sombre" ? "dark" : "light"}
      minimumDate={minimum && mode === "date" ? dateLocaleDepuis(minimum) : undefined}
      onValueChange={(_evenement, choisie) => onChange(appliquerChoix(iso, choisie, mode))}
      testID={libelle}
    />
  );
}
