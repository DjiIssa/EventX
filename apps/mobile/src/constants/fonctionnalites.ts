/**
 * Drapeaux de fonctionnalités : un élément visible mais non branché donne
 * l'impression d'un bug (audit UX-02). On le masque tant que la
 * fonctionnalité n'existe pas, sans supprimer le composant.
 */

// Connexion Apple / Google : prévue plus tard (priorité P4 de l'audit).
export const CONNEXION_SOCIALE_ACTIVE = false;

// Lien "Espace pro - Organisateur" : aucune route ni workflow d'attribution
// du rôle ORGANISATEUR n'existe encore (la décision revient au backend).
export const ESPACE_ORGANISATEUR_ACTIVE = false;

// Données de démonstration (événements « vitrine », billetterie et paiement
// simulés, voir donnees/demonstration.ts). À passer à false, puis à supprimer,
// quand l'API Django expose les événements et le paiement.
export const DONNEES_DEMONSTRATION_ACTIVES = true;

// Fond animé (halos violets qui dérivent lentement en haut des écrans
// principaux). Essai : à passer à false pour revenir au fond uni d'avant.
export const FOND_ANIME_ACTIF = true;
