/**
 * Préférences gardées sur le téléphone : thème, localisation, favoris (pas des
 * données sensibles). expo-secure-store est déjà installé pour les jetons : on s'en
 * sert aussi ici plutôt que d'ajouter une dépendance. Sur le web :
 * localStorage, s'il est disponible.
 */
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import type { PreferenceTheme } from "@/hooks/useTheme";
import type { Localisation } from "@eventx/shared/utils/localisation";

const CLE_THEME = "eventx.preference_theme";
const CLE_VILLE = "eventx.ville"; // ancienne clé, lue seulement
const CLE_LOCALISATION = "eventx.localisation";
const CLE_FAVORIS = "eventx.favoris";
const VALEURS: PreferenceTheme[] = ["systeme", "clair", "sombre"];

async function lire(cle: string): Promise<string | null> {
  try {
    return Platform.OS === "web"
      ? (globalThis.localStorage?.getItem(cle) ?? null)
      : await SecureStore.getItemAsync(cle);
  } catch {
    return null;
  }
}

async function ecrire(cle: string, valeur: string): Promise<void> {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.setItem(cle, valeur);
    else await SecureStore.setItemAsync(cle, valeur);
  } catch {
    // Valeur non gardée : elle vaudra jusqu'à la fermeture de l'app
  }
}

// Localisation choisie (pays, ville ou « Tout »), en JSON. Validée par
// l'appelant (lireLocalisationValide) : ici, juste la valeur lue ou null.
export async function lireLocalisation(): Promise<unknown> {
  const texte = await lire(CLE_LOCALISATION);
  if (texte === null) return null;
  try {
    return JSON.parse(texte);
  } catch {
    return null;
  }
}

export function enregistrerLocalisation(localisation: Localisation): Promise<void> {
  return ecrire(CLE_LOCALISATION, JSON.stringify(localisation));
}

// Ancienne préférence (ville seule, Côte d'Ivoire), gardée jusqu'au
// 2026-12-07 : relue une fois pour ne pas perdre le choix de l'acheteur.
export function lireAncienneVille(): Promise<string | null> {
  return lire(CLE_VILLE);
}

// Identifiants des événements mis en favori, gardés sur le téléphone en
// attendant que l'API les rattache au compte
export async function lireFavoris(): Promise<string[]> {
  try {
    const liste: unknown = JSON.parse((await lire(CLE_FAVORIS)) ?? "[]");
    return Array.isArray(liste) ? liste.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function enregistrerFavoris(ids: string[]): Promise<void> {
  return ecrire(CLE_FAVORIS, JSON.stringify(ids));
}

export async function lirePreferenceTheme(): Promise<PreferenceTheme> {
  const valeur = await lire(CLE_THEME);
  return VALEURS.includes(valeur as PreferenceTheme) ? (valeur as PreferenceTheme) : "systeme";
}

export function enregistrerPreferenceTheme(preference: PreferenceTheme): Promise<void> {
  return ecrire(CLE_THEME, preference);
}
