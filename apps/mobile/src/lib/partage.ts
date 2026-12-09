import * as Linking from "expo-linking";
import { Share } from "react-native";

import { formaterDateLongue, formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

/**
 * Texte partagé pour un événement : titre, date, lieu. Le partage porte
 * toujours sur l'événement, jamais sur un billet ni son QR.
 * Lien vers la page seulement pour un événement créé dans l'app (« Inviter ») :
 * il ouvre l'app (schéma eventxapp://, ou exp:// dans Expo Go) ; il n'existe
 * pas encore de site web pour l'ouvrir dans un navigateur.
 * SIMULATION : un événement créé n'existe que sur ce téléphone, le lien ne
 * marchera ailleurs qu'une fois la création branchée au serveur.
 */
export function messagePartage(evenement: Evenement): string {
  const quand = `${formaterDateLongue(evenement.dateDebut)} à ${formaterHeure(evenement.dateDebut)}`;
  const lignes = [evenement.titre, `${quand} · ${evenement.lieu.nom}`];
  if (evenement.creation) lignes.push(Linking.createURL(`/evenements/${evenement.id}`));
  return lignes.join("\n");
}

/**
 * WhatsApp d'abord (refonte P3, 2026-12-08 : canal dominant en Côte
 * d'Ivoire). Lien officiel « wa.me/?text= » : WhatsApp ouvre le choix du
 * contact (ou la version web), sans dépendance ni déclaration de schéma iOS.
 * Échec (aucun navigateur, lien refusé) : partage du système.
 */
export function partagerSurWhatsApp(message: string): void {
  Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`).catch(() =>
    partagerAilleurs(message),
  );
}

/** Feuille de partage du système (toutes les autres applications). */
export function partagerAilleurs(message: string): void {
  // Fenêtre fermée ou partage indisponible (certains navigateurs) : rien à faire
  Share.share({ message }).catch(() => {});
}
