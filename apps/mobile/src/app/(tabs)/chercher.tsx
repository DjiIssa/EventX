/**
 * Onglet Recherche de la barre iOS (role="search", voir _layout.ios.tsx) :
 * il affiche l'écran de recherche existant, sans le dupliquer. Nommé
 * « chercher » et non « recherche » pour ne pas entrer en conflit avec la
 * route /recherche de la pile racine, que l'accueil, les catégories et les
 * filtres continuent d'ouvrir avec leurs paramètres.
 * Sur Android et le web, aucun déclencheur ne mène ici : la barre maison
 * ouvre /recherche directement (BoutonRechercheOnglet).
 */
export { default } from "@/app/recherche";
