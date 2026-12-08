/**
 * Stockage des jetons de session. Les jetons vont dans `expo-secure-store`
 * (Keychain iOS / Keystore Android), jamais dans AsyncStorage ni en clair.
 * Sur le web, SecureStore n'existe pas : les jetons ne vivent qu'en mémoire.
 * Ces jetons ne prouvent rien côté mobile : Django revérifie chaque requête.
 */

import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const CLE_ACCES = "eventx.jeton_acces";
const CLE_RAFRAICHISSEMENT = "eventx.jeton_rafraichissement";

const memoireWeb = new Map<string, string>();

export interface JetonsSession {
  acces: string;
  rafraichissement: string;
}

async function ecrire(cle: string, valeur: string) {
  if (Platform.OS === "web") memoireWeb.set(cle, valeur);
  else await SecureStore.setItemAsync(cle, valeur);
}

async function lire(cle: string): Promise<string | null> {
  if (Platform.OS === "web") return memoireWeb.get(cle) ?? null;
  return SecureStore.getItemAsync(cle);
}

export async function enregistrerJetons(jetons: JetonsSession): Promise<void> {
  await ecrire(CLE_ACCES, jetons.acces);
  await ecrire(CLE_RAFRAICHISSEMENT, jetons.rafraichissement);
}

export async function lireJetons(): Promise<JetonsSession | null> {
  const acces = await lire(CLE_ACCES);
  const rafraichissement = await lire(CLE_RAFRAICHISSEMENT);
  return acces && rafraichissement ? { acces, rafraichissement } : null;
}

export async function effacerJetons(): Promise<void> {
  if (Platform.OS === "web") {
    memoireWeb.clear();
    return;
  }
  await SecureStore.deleteItemAsync(CLE_ACCES);
  await SecureStore.deleteItemAsync(CLE_RAFRAICHISSEMENT);
}
