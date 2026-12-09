import { partiesDe } from "@eventx/shared/utils/creation";

import { appliquerChoix, type ModeMoment } from "@/components/creation/momentLocal";
import { RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useCouleurs, useNomTheme } from "@/hooks/useTheme";

interface Props {
  iso: string;
  mode: ModeMoment;
  onChange: (iso: string) => void;
  minimum?: string;
  libelle: string;
}

const deux = (n: number) => String(n).padStart(2, "0");

// Valeurs au format des champs HTML : "2026-12-08" et "20:00"
function valeurHtml(iso: string, mode: ModeMoment): string {
  const p = partiesDe(iso);
  return mode === "date"
    ? `${p.annee}-${deux(p.mois + 1)}-${deux(p.jour)}`
    : `${deux(p.heures)}:${deux(p.minutes)}`;
}

/**
 * Web : le sélecteur d'@expo/ui n'existe pas (il ne rend rien) ; on utilise
 * les champs date et heure du navigateur, qui ouvrent son propre calendrier.
 */
export function SelecteurMoment({ iso, mode, onChange, minimum, libelle }: Props) {
  const COULEURS = useCouleurs();
  const nomTheme = useNomTheme();
  return (
    <input
      type={mode === "date" ? "date" : "time"}
      aria-label={libelle}
      value={valeurHtml(iso, mode)}
      min={minimum && mode === "date" ? valeurHtml(minimum, "date") : undefined}
      onChange={(evenement) => {
        const brut = evenement.currentTarget.value;
        if (!brut) return;
        // Chiffres lus tels quels : jamais d'interprétation de fuseau
        const nombres = brut.split(/[-:]/).map(Number);
        const choisie =
          mode === "date"
            ? new Date(nombres[0], nombres[1] - 1, nombres[2])
            : new Date(2000, 0, 1, nombres[0], nombres[1]);
        onChange(appliquerChoix(iso, choisie, mode));
      }}
      style={{
        padding: "7px 10px",
        borderRadius: RAYONS.petit,
        border: "none",
        background: COULEURS.separateur,
        color: COULEURS.texte,
        colorScheme: nomTheme === "sombre" ? "dark" : "light",
        fontFamily: TYPOGRAPHIE.interfaceDemiGras,
        fontSize: TAILLES_POLICE.sousTitre,
      }}
    />
  );
}
