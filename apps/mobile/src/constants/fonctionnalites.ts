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

// TEMPORAIRE (2026-12-14, travail sur la connexion et l'inscription) : sans
// session, chaque lancement s'ouvre sur l'écran de bienvenue (porte
// d'entrée), pas seulement le premier. « Explorer en tant qu'invité » reste
// possible. Remettre à false une fois les corrections terminées : la
// bienvenue redevient une seule fois par installation.
export const BIENVENUE_A_CHAQUE_LANCEMENT = true;

// Nouvel écran d'entrée (app/entree.tsx, 2026-12-14, d'après
// context/design/Inscription.mp4) : ouvert au lancement à la place de la
// bienvenue. Pendant sa construction, sa flèche mène à la bienvenue actuelle
// (gardée intacte). Mettre à false pour revenir directement à la bienvenue.
export const NOUVELLE_ENTREE_ACTIVE = true;

// Fond animé (halos violets qui dérivent lentement en haut de Billets et
// de Profil). Coupé par la refonte P1 du 2026-12-08 : le violet est réservé
// à l'action et à la sélection, et l'Accueil a déjà un fond uni. Remettre à
// true pour le retrouver.
export const FOND_ANIME_ACTIF = false;

// Globe et plongée d'arrivée de Découvrir (iOS : imagerie satellite quand on
// dézoome ; ouverture sur le monde puis descente sur la ville). Coupés par la
// refonte P0 du 2026-12-08 : la plongée retarde l'accès aux événements de
// 3 s à chaque visite, et l'imagerie satellite casse le thème sombre.
// REMIS le 2026-12-08 à la demande de l'utilisateur (fin de la refonte) :
// la carte 3D fait partie de l'identité de Découvrir. Mettre à false pour
// ouvrir directement sur la ville, en plan.
export const GLOBE_DECOUVRIR_ACTIF = true;
