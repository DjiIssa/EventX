import { useVersionEvenementsCrees } from "@/hooks/useMesEvenements";
import { usePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import { useRequete } from "@eventx/shared/hooks/useRequete";
import { evenementsAPartirDe } from "@eventx/shared/utils/calendrier";
import { estCeWeekEnd } from "@eventx/shared/utils/format";
import { estDansLocalisation, libelleLocalisation } from "@eventx/shared/utils/localisation";
import { recupererEvenement, recupererEvenementsAVenir } from "@/services/evenements";
import type { CategorieEvenement } from "@eventx/shared/types/evenement";

// 3 cartes : assez pour que la pile se lise comme une pile (une devant, une de
// chaque côté), sans vider les listes du dessous (accueil allégé du 2026-12-07 ;
// c'était 4 avant que les listes cessent de reprendre la pile)
const MAX_PILE = 3;

/**
 * Données de l'Accueil, une décision par bloc : l'événement à la une, ce
 * week-end, puis tout le reste à venir (sans doublon entre les blocs).
 * Seuls les événements de la localisation choisie sont gardés, puis ceux qui
 * ont lieu à partir du jour choisi (les plus proches si aucun : `approximatif`).
 * `categorie` (raccourcis de l'Accueil) filtre encore la liste, localement.
 */
export function useEvenementsAccueil(categorie: CategorieEvenement | null = null) {
  const { localisation, jour } = usePreferencesAcheteur();
  const requete = useRequete(recupererEvenementsAVenir, "accueil");
  const ici = (requete.donnees ?? []).filter((e) => estDansLocalisation(e, localisation));
  const filtres = categorie ? ici.filter((e) => e.categorie === categorie) : ici;
  const { evenements, approximatif } = jour
    ? evenementsAPartirDe(filtres, jour)
    : { evenements: filtres, approximatif: false };

  const aLaUne = evenements.find((evenement) => evenement.aLaUne) ?? evenements[0] ?? null;
  const autres = evenements.filter((evenement) => evenement.id !== aLaUne?.id);

  // Pile « À la une » de l'Accueil : l'événement mis en avant d'abord, puis
  // les plus proches, jusqu'à MAX_PILE cartes
  const pileALaUne = aLaUne ? [aLaUne, ...autres].slice(0, MAX_PILE) : [];

  // Un événement n'apparaît qu'une fois sur l'Accueil (2026-12-07) : les
  // listes du dessous ne reprennent pas les cartes de la pile
  const dansLaPile = new Set(pileALaUne.map((evenement) => evenement.id));
  const reste = evenements.filter((evenement) => !dansLaPile.has(evenement.id));
  const ceWeekEnd = reste.filter((evenement) => estCeWeekEnd(evenement.dateDebut));
  const prochainement = reste.filter((evenement) => !ceWeekEnd.includes(evenement));

  const lieu = libelleLocalisation(localisation);
  return { ...requete, lieu, jour, approximatif, aLaUne, pileALaUne, ceWeekEnd, prochainement };
}

export function useEvenement(id: string) {
  // Relue après la modification d'un événement créé (page de l'organisateur)
  const version = useVersionEvenementsCrees();
  return useRequete(() => recupererEvenement(id), `evenement:${id}:${version}`);
}

/** Événements à venir mis en favori, dans l'ordre où ils ont été ajoutés. */
export function useEvenementsFavoris() {
  const { favoris } = usePreferencesAcheteur();
  const requete = useRequete(recupererEvenementsAVenir, "favoris");
  const parId = new Map((requete.donnees ?? []).map((e) => [e.id, e]));
  const evenements = favoris.flatMap((id) => {
    const evenement = parId.get(id);
    return evenement ? [evenement] : [];
  });
  return { ...requete, evenements };
}

/** Tous les événements à venir de la localisation choisie (onglet Découvrir). */
export function useEvenementsDeLaLocalisation() {
  const { localisation } = usePreferencesAcheteur();
  const requete = useRequete(recupererEvenementsAVenir, "decouvrir");
  const evenements = (requete.donnees ?? []).filter((evenement) =>
    estDansLocalisation(evenement, localisation),
  );
  return { ...requete, lieu: libelleLocalisation(localisation), evenements };
}
