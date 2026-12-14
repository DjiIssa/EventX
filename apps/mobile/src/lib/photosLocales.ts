/**
 * Photos d'affiches LOCALES (2026-12-09, décision de l'utilisateur : usage
 * local uniquement, droits de publication non acquis). Le dossier
 * assets/images/affiches-locales/ est suivi par Git avec son seul LISEZMOI :
 * ses images sont ignorées. require.context (Metro) liste ce qui s'y trouve
 * au moment du bundle ; chez un coéquipier sans photos, la liste est vide et
 * l'affiche générée reste affichée, sans erreur.
 * Nom du fichier = identifiant de l'événement (ex. didi-b-mood-tour.jpg).
 *
 * couleurs.json (même dossier, ignoré aussi) : couleur d'ambiance MESURÉE sur
 * chaque photo (teinte dominante, une fois, à l'ajout de la photo). C'est le
 * fond qui suit la photo, pas l'inverse : pour une vraie affiche, ce sera au
 * serveur de calculer cette couleur à l'envoi de l'image.
 */
const contexte = require.context(
  "../../assets/images/affiches-locales",
  false,
  /\.(jpe?g|png|webp)$/,
);

// Un require d'image renvoie le numéro de l'asset dans le bundle
const PHOTOS = new Map<string, number>(
  contexte.keys().map((cle) => [
    cle.replace(/^\.\//, "").replace(/\.[a-z]+$/i, ""),
    contexte(cle) as number,
  ]),
);

const contexteCouleurs = require.context(
  "../../assets/images/affiches-locales",
  false,
  /couleurs\.json$/,
);
const COULEURS_PHOTOS: Record<string, string> =
  contexteCouleurs.keys().length > 0
    ? (contexteCouleurs(contexteCouleurs.keys()[0]) as Record<string, string>)
    : {};

/** Couleur mesurée sur la photo locale de l'événement, si elle existe. */
export function couleurLocale(evenementId: string): string | undefined {
  return PHOTOS.has(evenementId) ? COULEURS_PHOTOS[evenementId] : undefined;
}

/**
 * Données de démonstration : la couleur d'ambiance devient celle de la photo
 * locale (comme le ferait le serveur avec l'affiche). Sans photo, inchangée.
 */
export function avecCouleurPhoto<T extends { id: string; couleurAmbiance: string }>(evenement: T): T {
  const couleur = couleurLocale(evenement.id);
  return couleur ? { ...evenement, couleurAmbiance: couleur } : evenement;
}

/** Photo locale de l'événement, ou undefined s'il n'en a pas. */
export function photoLocale(evenementId: string): number | undefined {
  return PHOTOS.get(evenementId);
}
