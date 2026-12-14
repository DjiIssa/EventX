/**
 * Mémorise que l'écran de bienvenue (A1, « Premier lancement ») a été vu,
 * pour ne l'afficher qu'une fois par installation.
 *
 * Stockage : `expo-secure-store` sur mobile, seul stockage persistant déjà
 * installé (ajouter AsyncStorage pour un seul booléen ne se justifie pas) ;
 * `localStorage` sur le web, où SecureStore n'existe pas. Cette valeur n'a
 * rien de sensible, contrairement aux jetons de services/session.ts.
 */

import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { BIENVENUE_A_CHAQUE_LANCEMENT } from "@/constants/fonctionnalites";
import { lireJetons } from "@/services/session";

const CLE_BIENVENUE_VUE = "eventx.bienvenue_vue";

async function lireDrapeau(): Promise<string | null> {
  if (Platform.OS === "web") return globalThis.localStorage?.getItem(CLE_BIENVENUE_VUE) ?? null;
  return SecureStore.getItemAsync(CLE_BIENVENUE_VUE);
}

/**
 * Vrai s'il faut montrer l'écran de bienvenue : jamais vu, et aucune session
 * enregistrée (une personne déjà connectée connaît l'app).
 * Un stockage illisible compte comme « déjà vu » : mieux vaut ouvrir
 * directement l'app que bloquer quelqu'un sur la bienvenue à chaque lancement.
 */
export async function bienvenueAAfficher(): Promise<boolean> {
  try {
    // Drapeau temporaire : « déjà vue » ignoré, seule la session compte
    if (!BIENVENUE_A_CHAQUE_LANCEMENT && (await lireDrapeau()) !== null) return false;
    return (await lireJetons()) === null;
  } catch {
    return false;
  }
}

/**
 * Note que la bienvenue a été vue. Un échec d'écriture n'est pas montré à
 * l'utilisateur : sa seule conséquence est de revoir l'écran au prochain
 * lancement, ce qui ne bloque rien.
 */
export async function marquerBienvenueVue(): Promise<void> {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.setItem(CLE_BIENVENUE_VUE, "1");
    else await SecureStore.setItemAsync(CLE_BIENVENUE_VUE, "1");
  } catch {
    // Voir ci-dessus : sans conséquence pour le parcours en cours
  }
}
