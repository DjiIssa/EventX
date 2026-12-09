import { useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { PuceOption } from "@/components/recherche/Puces";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ChoixEnRoue } from "@/components/ui/ChoixEnRoue";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import type { OptionRoue } from "@/components/ui/RoueChoix";
import { Squelette } from "@/components/ui/Squelette";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useCommunes, useDecompteRecherche } from "@/hooks/useRecherche";
import { creerStyles } from "@/hooks/useTheme";
import {
  FILTRES_VIDES,
  LIBELLES_CATEGORIE,
  LIBELLES_PERIODE,
  PRIX_MAXIMUM_PROPOSES,
  libellePrixMaximum,
  memesFiltres,
} from "@eventx/shared/utils/recherche";
import type { CategorieEvenement } from "@eventx/shared/types/evenement";
import type { CriteresRecherche, FiltresRecherche, PeriodeRecherche } from "@eventx/shared/types/recherche";

interface Props {
  visible: boolean;
  criteres: CriteresRecherche; // filtres appliqués, et texte pris en compte dans le décompte
  onAppliquer: (filtres: FiltresRecherche) => void;
  onFermer: () => void;
}

function basculer<T>(liste: T[], valeur: T): T[] {
  return liste.includes(valeur) ? liste.filter((v) => v !== valeur) : [...liste, valeur];
}

// Choix uniques de plus de 3 options : en roue (décision du 2026-12-07).
// « Peu importe » (valeur "") correspond à l'absence de filtre (null).
const PEU_IMPORTE: OptionRoue = { valeur: "", libelle: "Peu importe" };
const OPTIONS_QUAND: OptionRoue[] = [
  PEU_IMPORTE,
  ...(Object.keys(LIBELLES_PERIODE) as PeriodeRecherche[]).map((periode) => ({
    valeur: periode,
    libelle: LIBELLES_PERIODE[periode],
  })),
];
const OPTIONS_PRIX: OptionRoue[] = [
  PEU_IMPORTE,
  ...PRIX_MAXIMUM_PROPOSES.map((prix) => ({
    valeur: String(prix),
    libelle: libellePrixMaximum(prix),
  })),
];

function estPeriode(valeur: string): valeur is PeriodeRecherche {
  return valeur in LIBELLES_PERIODE;
}

type Roue = "quand" | "prix";

/**
 * Panneau de filtres (maquette A7). Les choix restent un brouillon jusqu'au
 * bouton, qui annonce le nombre de résultats avant de fermer : on ne
 * découvre pas une liste vide après coup. La croix abandonne le brouillon.
 * « Choisir des dates » n'est pas proposé : aucun sélecteur de date n'est
 * installé (pas de fausse affordance).
 */
export function FeuilleFiltres({ visible, criteres, onAppliquer, onFermer }: Props) {
  const styles = useStyles();
  const [brouillon, setBrouillon] = useState(criteres.filtres);
  const [roueOuverte, setRoueOuverte] = useState<Roue | null>(null);

  // À chaque ouverture, le brouillon repart des filtres appliqués, roues fermées
  const [visibleAvant, setVisibleAvant] = useState(visible);
  if (visible !== visibleAvant) {
    setVisibleAvant(visible);
    if (visible) {
      setBrouillon(criteres.filtres);
      setRoueOuverte(null);
    }
  }

  function basculerRoue(roue: Roue) {
    setRoueOuverte(roueOuverte === roue ? null : roue);
  }

  // Les roues sont refermées : elles ne suivent pas un changement venu d'ailleurs
  function effacer() {
    setBrouillon(FILTRES_VIDES);
    setRoueOuverte(null);
  }

  const { total } = useDecompteRecherche({ texte: criteres.texte, filtres: brouillon }, visible);
  const communes = useCommunes(visible);

  const libelleBouton =
    total === null
      ? "Voir les événements"
      : total === 0
        ? "Aucun événement"
        : `Voir ${total} événement${total > 1 ? "s" : ""}`;
  const brouillonVide = memesFiltres(brouillon, FILTRES_VIDES);

  function modifier(changement: Partial<FiltresRecherche>) {
    setBrouillon((precedent) => ({ ...precedent, ...changement }));
  }

  return (
    <FeuilleBas
      visible={visible}
      titre="Filtres"
      onFermer={onFermer}
      pied={
        <>
          <Pressable
            onPress={effacer}
            disabled={brouillonVide}
            accessibilityRole="button"
            accessibilityState={{ disabled: brouillonVide }}
            hitSlop={8}
          >
            <Text style={[styles.effacer, brouillonVide && styles.effacerInactif]}>Effacer</Text>
          </Pressable>
          <View style={styles.bouton}>
            <BoutonPrincipal
              libelle={libelleBouton}
              onPress={() => onAppliquer(brouillon)}
              desactive={total === 0}
            />
          </View>
        </>
      }
    >
      <View style={styles.section}>
        <ChoixEnRoue
          titre="Quand"
          options={OPTIONS_QUAND}
          valeur={brouillon.periode ?? PEU_IMPORTE.valeur}
          onChange={(valeur) => modifier({ periode: estPeriode(valeur) ? valeur : null })}
          ouvert={roueOuverte === "quand"}
          onBasculer={() => basculerRoue("quand")}
        />
      </View>

      <Section titre="Catégorie">
        {(Object.keys(LIBELLES_CATEGORIE) as CategorieEvenement[]).map((categorie) => (
          <PuceOption
            key={categorie}
            mode="case"
            libelle={LIBELLES_CATEGORIE[categorie]}
            selectionnee={brouillon.categories.includes(categorie)}
            onPress={() => modifier({ categories: basculer(brouillon.categories, categorie) })}
          />
        ))}
      </Section>

      <View style={styles.section}>
        <ChoixEnRoue
          titre="Prix maximum"
          options={OPTIONS_PRIX}
          valeur={brouillon.prixMaximum === null ? PEU_IMPORTE.valeur : String(brouillon.prixMaximum)}
          onChange={(valeur) => modifier({ prixMaximum: valeur === "" ? null : Number(valeur) })}
          ouvert={roueOuverte === "prix"}
          onBasculer={() => basculerRoue("prix")}
        />
      </View>

      {/* Communes tirées du catalogue : jamais une commune sans événement */}
      <Section titre="Commune">
        {communes.donnees?.map((commune) => (
          <PuceOption
            key={commune}
            mode="case"
            libelle={commune}
            selectionnee={brouillon.communes.includes(commune)}
            onPress={() => modifier({ communes: basculer(brouillon.communes, commune) })}
          />
        ))}
        {communes.chargement &&
          !communes.donnees &&
          [72, 96, 84].map((largeur) => (
            <Squelette key={largeur} style={[styles.squelette, { width: largeur }]} />
          ))}
        {communes.erreur && (
          <Pressable onPress={communes.recharger} accessibilityRole="button">
            <Text style={styles.aide}>
              Communes indisponibles. <Text style={styles.lien}>Réessayer</Text>
            </Text>
          </Pressable>
        )}
        {communes.donnees?.length === 0 && (
          <Text style={styles.aide}>Aucune commune pour le moment.</Text>
        )}
      </Section>
    </FeuilleBas>
  );
}

function Section({
  titre,
  role,
  children,
}: {
  titre: string;
  role?: "radiogroup";
  children: ReactNode;
}) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.titreSection} accessibilityRole="header">
        {titre}
      </Text>
      <View style={styles.options} accessibilityRole={role} accessibilityLabel={titre}>
        {children}
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  section: {
    gap: ESPACEMENTS.ms,
    paddingTop: ESPACEMENTS.md,
  },
  titreSection: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: ESPACEMENTS.sm,
  },
  squelette: {
    height: 38,
    borderRadius: RAYONS.pilule,
  },
  aide: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.violetClair,
  },
  effacer: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
    textDecorationLine: "underline",
  },
  effacerInactif: {
    color: COULEURS.texteSecondaire,
    textDecorationLine: "none",
  },
  bouton: {
    flex: 1,
  },
}));
