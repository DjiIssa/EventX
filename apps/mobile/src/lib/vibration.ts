/**
 * Retours haptiques (petites vibrations) des gestes importants. Toujours
 * discrets, jamais bloquants : sur le web ou si le téléphone ne les gère pas,
 * rien ne se passe.
 */
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

const actif = Platform.OS === "ios" || Platform.OS === "android";

function silencieux(promesse: Promise<void>) {
  promesse.catch(() => {});
}

/** Changement de choix : onglet, catégorie, siège, compteur, thème, ville. */
export function vibrerSelection() {
  if (actif) silencieux(Haptics.selectionAsync());
}

/** Petit choc : favori, ouverture d'un billet, fermeture d'une feuille. */
export function vibrerLeger() {
  if (actif) silencieux(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

/** Réussite : paiement confirmé. */
export function vibrerSucces() {
  if (actif) {
    silencieux(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  }
}
