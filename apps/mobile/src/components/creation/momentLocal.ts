/**
 * Passage entre une date de l'app (ISO UTC, lue à l'heure d'Abidjan) et la
 * Date « locale » que les sélecteurs natifs affichent. On garde les mêmes
 * chiffres (jour, heure) des deux côtés : 20h00 choisi = 20h00 enregistré,
 * quel que soit le fuseau du téléphone (voir @eventx/shared/utils/creation).
 */
import {
  partiesDe,
  remplacerHeure,
  remplacerJour,
} from "@eventx/shared/utils/creation";
import { formaterDateCourte } from "@eventx/shared/utils/format";

export type ModeMoment = "date" | "heure";

export function dateLocaleDepuis(iso: string): Date {
  const p = partiesDe(iso);
  return new Date(p.annee, p.mois, p.jour, p.heures, p.minutes);
}

/** Applique le jour OU l'heure choisis dans le sélecteur à `iso`. */
export function appliquerChoix(iso: string, choisie: Date, mode: ModeMoment): string {
  return mode === "date"
    ? remplacerJour(iso, choisie.getFullYear(), choisie.getMonth(), choisie.getDate())
    : remplacerHeure(iso, choisie.getHours(), choisie.getMinutes());
}

// "Lun 8 déc" ou "20h00" (minutes toujours écrites : on règle une heure précise)
export function libelleMoment(iso: string, mode: ModeMoment): string {
  if (mode === "date") return formaterDateCourte(iso);
  const p = partiesDe(iso);
  return `${p.heures}h${String(p.minutes).padStart(2, "0")}`;
}
