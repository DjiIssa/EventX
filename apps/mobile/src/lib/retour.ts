import { router, type Href } from "expo-router";

/**
 * Où aller après l'authentification. Le paramètre `retour` vient de l'URL :
 * il est donc non fiable (lien profond forgé). Seuls des chemins INTERNES
 * connus sont acceptés, jamais une adresse externe (« //site », « https:… »).
 */
const PREFIXES_AUTORISES = ["/billets", "/profil", "/recherche", "/evenements/", "/creer-evenement"];

export function retourValide(brut: unknown): Href | null {
  if (typeof brut !== "string" || brut.length > 200) return null;
  if (!brut.startsWith("/") || brut.startsWith("//") || /[\\:]/.test(brut)) return null;
  if (brut === "/") return "/";
  return PREFIXES_AUTORISES.some((prefixe) => brut.startsWith(prefixe))
    ? (brut as Href)
    : null;
}

/**
 * Termine le parcours d'authentification : retire les écrans de connexion de
 * l'historique (le retour arrière ne doit pas y ramener), puis ouvre `retour`
 * s'il est fourni. Sans `retour`, l'utilisateur retrouve l'écran d'où il est
 * parti (onglet Billets, Profil…), désormais connecté.
 */
export function terminerAuthentification(retour?: unknown) {
  const destination = retourValide(retour);
  if (router.canDismiss()) router.dismissAll();
  if (destination) router.replace(destination);
}
