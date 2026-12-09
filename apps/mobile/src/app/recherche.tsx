import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BarreRecherche } from "@/components/recherche/BarreRecherche";
import { EnTeteResultats } from "@/components/recherche/EnTeteResultats";
import { FeuilleFiltres } from "@/components/recherche/FeuilleFiltres";
import { ListeResultats } from "@/components/recherche/ListeResultats";
import { Raccourcis } from "@/components/recherche/Raccourcis";
import { SuggestionsRecherche } from "@/components/recherche/SuggestionsRecherche";
import { BarreEtat } from "@/components/ui/BarreEtat";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU } from "@/constants/theme";
import { useResultatsRecherche } from "@/hooks/useRecherche";
import { creerStyles } from "@/hooks/useTheme";
import { normaliser } from "@eventx/shared/utils/correspondance";
import {
  FILTRES_VIDES,
  LONGUEUR_MINIMALE_RECHERCHE,
  criteresDepuisParametres,
  memesFiltres,
  type ParametresRecherche,
} from "@eventx/shared/utils/recherche";
import type { FiltresRecherche } from "@eventx/shared/types/recherche";

/**
 * Recherche et résultats filtrés (maquettes A4, A6, A7). Deux modes :
 * - saisie : résultats typés dès la 2e lettre, raccourcis avant ;
 * - résultats : liste des événements pour la recherche validée et les filtres.
 * Ouverte depuis l'accueil : barre de recherche (`saisie=1`), bouton filtres
 * (`filtres=1`), « Tout voir » d'une section (`quand=…`). Écran de la pile
 * racine et non un onglet : chaque ouverture repart des paramètres reçus.
 */
export default function EcranRecherche() {
  const parametres: ParametresRecherche = useLocalSearchParams();
  const marges = useSafeAreaInsets();
  const styles = useStyles();

  // Critères validés (ce que montre la liste) ≠ saisie en cours
  const [criteres, setCriteres] = useState(() => criteresDepuisParametres(parametres));
  const [saisie, setSaisie] = useState(criteres.texte);
  // Le mode saisie survit à la fermeture du clavier (glisser la liste le
  // ferme) : il ne se quitte qu'en validant ou en annulant.
  const [enSaisie, setEnSaisie] = useState(parametres.saisie === "1");
  const [filtresOuverts, setFiltresOuverts] = useState(parametres.filtres === "1");

  const resultats = useResultatsRecherche(criteres);
  const assezDeLettres = normaliser(saisie).length >= LONGUEUR_MINIMALE_RECHERCHE;

  function quitterSaisie() {
    setEnSaisie(false);
    Keyboard.dismiss();
  }

  function rechercher(texte: string) {
    const propre = texte.trim();
    setSaisie(propre);
    setCriteres((precedents) => ({ ...precedents, texte: propre }));
    quitterSaisie();
  }

  function annuler() {
    setSaisie(criteres.texte);
    quitterSaisie();
  }

  function effacerSaisie() {
    setSaisie("");
    // Hors saisie, la croix retire aussi la recherche validée
    if (!enSaisie) setCriteres((precedents) => ({ ...precedents, texte: "" }));
  }

  function appliquerRaccourci(filtres: FiltresRecherche) {
    setSaisie("");
    setCriteres({ texte: "", filtres });
    quitterSaisie();
  }

  function modifierFiltres(filtres: FiltresRecherche) {
    setCriteres((precedents) => ({ ...precedents, filtres }));
  }

  const filtresActifs = !memesFiltres(criteres.filtres, FILTRES_VIDES);

  let contenu;
  if (enSaisie && assezDeLettres) {
    contenu = <SuggestionsRecherche saisie={saisie} onRechercher={rechercher} />;
  } else if (enSaisie) {
    contenu = (
      <Raccourcis saisieCommencee={saisie.trim().length > 0} onChoisir={appliquerRaccourci} />
    );
  } else {
    contenu = (
      <ListeResultats
        resultats={resultats}
        margeBas={marges.bottom + ESPACEMENTS.xl}
        onEffacerFiltres={filtresActifs ? () => modifierFiltres(FILTRES_VIDES) : undefined}
        onEffacerTexte={criteres.texte ? () => rechercher("") : undefined}
        enTete={
          <EnTeteResultats
            criteres={criteres}
            total={resultats.donnees?.total ?? null}
            onOuvrirFiltres={() => setFiltresOuverts(true)}
            onModifierFiltres={modifierFiltres}
          />
        }
      />
    );
  }

  // Marge haute lue dans le contexte (connue dès le 1er rendu) et non via
  // <SafeAreaView> : sur iOS, poussé dans la pile, celui-ci s'affiche d'abord
  // sans marge et le champ passait sous la barre d'état à la 1re ouverture.
  return (
    <View style={[styles.ecran, { paddingTop: marges.top }]}>
      <BarreEtat />
      <View style={styles.colonne}>
        <View style={styles.barre}>
          <BarreRecherche
            valeur={saisie}
            enSaisie={enSaisie}
            autoFocus={parametres.saisie === "1"}
            onChangerTexte={setSaisie}
            onFocus={() => setEnSaisie(true)}
            onSoumettre={() => rechercher(saisie)}
            onEffacer={effacerSaisie}
            onAnnuler={annuler}
          />
        </View>
        {contenu}
      </View>

      <FeuilleFiltres
        visible={filtresOuverts}
        criteres={criteres}
        onFermer={() => setFiltresOuverts(false)}
        onAppliquer={(filtres) => {
          modifierFiltres(filtres);
          setFiltresOuverts(false);
        }}
      />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  colonne: {
    flex: 1,
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
  },
  barre: {
    paddingHorizontal: ESPACEMENTS.ml,
    paddingTop: ESPACEMENTS.sm,
    paddingBottom: ESPACEMENTS.xs,
  },
}));
