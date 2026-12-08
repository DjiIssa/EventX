/**
 * Accès aux événements. Tant que l'API Django n'expose pas d'événements, les
 * données de démonstration (donnees/demonstration.ts) alimentent les écrans si
 * le drapeau DONNEES_DEMONSTRATION_ACTIVES est actif ; sinon listes vides.
 * S'y ajoutent les événements créés dans l'app (services/creationEvenements.ts,
 * simulés) : dans les listes seulement s'ils sont publics ET validés.
 * Le jour de l'intégration, seul ce fichier change (les écrans passent par
 * les hooks de hooks/useEvenements.ts).
 */
import { DONNEES_DEMONSTRATION_ACTIVES } from "@/constants/fonctionnalites";
import { EVENEMENTS_DEMO } from "@/donnees/demonstration";
import { evenementsCreesPublics, trouverEvenementCree } from "@/services/creationEvenements";
import type { Evenement } from "@eventx/shared/types/evenement";

// Événements pas encore commencés, du plus proche au plus lointain. Un
// événement déjà commencé ne s'affiche plus dans les listes (sa page reste
// accessible par recupererEvenement, ex. depuis un billet).
export function recupererEvenementsAVenir(): Promise<Evenement[]> {
  const crees = evenementsCreesPublics();
  if (!DONNEES_DEMONSTRATION_ACTIVES) return Promise.resolve(crees);
  const maintenant = Date.now();
  const aVenir = [...EVENEMENTS_DEMO, ...crees].filter(
    (e) => Date.parse(e.dateDebut) > maintenant,
  );
  const tries = aVenir.sort((a, b) =>
    a.dateDebut.localeCompare(b.dateDebut),
  );
  return Promise.resolve(tries);
}

// `null` si l'événement n'existe pas (ou plus) : l'écran affiche la 404
export function recupererEvenement(id: string): Promise<Evenement | null> {
  const cree = trouverEvenementCree(id);
  if (cree) return Promise.resolve(cree);
  if (!DONNEES_DEMONSTRATION_ACTIVES) return Promise.resolve(null);
  return Promise.resolve(EVENEMENTS_DEMO.find((e) => e.id === id) ?? null);
}
