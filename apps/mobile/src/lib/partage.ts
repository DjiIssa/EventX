import * as Linking from "expo-linking";
import { Share } from "react-native";

import { formaterDateLongue, formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

/**
 * Partage d'un événement créé (« Inviter ») : titre, date, lieu et lien vers
 * sa page. Le lien ouvre l'app (schéma eventxapp://, ou exp:// dans Expo Go) ;
 * il n'existe pas encore de site web pour l'ouvrir dans un navigateur.
 * SIMULATION : l'événement n'existe que sur ce téléphone, le lien ne
 * marchera ailleurs qu'une fois la création branchée au serveur.
 */
export function partagerEvenement(evenement: Evenement): void {
  const lien = Linking.createURL(`/evenements/${evenement.id}`);
  const quand = `${formaterDateLongue(evenement.dateDebut)} à ${formaterHeure(evenement.dateDebut)}`;
  const message = `${evenement.titre}\n${quand} · ${evenement.lieu.nom}\n${lien}`;
  // Fenêtre fermée ou partage indisponible (certains navigateurs) : rien à faire
  Share.share({ message }).catch(() => {});
}
