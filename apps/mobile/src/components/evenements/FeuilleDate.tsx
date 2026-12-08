import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { Icone } from "@/components/ui/Icone";
import { DEGRADE_ACCENT, ESPACEMENTS, TYPOGRAPHIE } from "@/constants/theme";
import { usePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import {
  debutWeekEnd,
  decalerMois,
  grilleMois,
  jourDe,
  moisDuJour,
  numeroDuJour,
  type Jour,
} from "@eventx/shared/utils/calendrier";
import { formaterDateLongue, formaterMoisAnnee } from "@eventx/shared/utils/format";
import { vibrerSelection } from "@/lib/vibration";

const JOURS_SEMAINE = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];
const MOIS_MAX = 12; // on peut avancer jusqu'à un an

interface Props {
  visible: boolean;
  onFermer: () => void;
}

/**
 * Choix du jour à partir duquel l'Accueil montre les événements (référence
 * context/design/date.jpeg, adaptée à EventX). Le choix reste un brouillon
 * jusqu'à « Afficher » ; la croix l'abandonne. Les jours passés sont grisés :
 * l'app ne liste que des événements à venir.
 */
export function FeuilleDate({ visible, onFermer }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { jour, changerJour } = usePreferencesAcheteur();
  const [aujourdhui, setAujourdhui] = useState(() => jourDe(new Date()));
  const [brouillon, setBrouillon] = useState<Jour>(jour ?? aujourdhui);
  const [affiche, setAffiche] = useState(() => moisDuJour(jour ?? aujourdhui));

  // À chaque ouverture : brouillon et mois affiché repartent du jour appliqué
  const [visibleAvant, setVisibleAvant] = useState(visible);
  if (visible !== visibleAvant) {
    setVisibleAvant(visible);
    if (visible) {
      const maintenant = jourDe(new Date());
      setAujourdhui(maintenant);
      setBrouillon(jour ?? maintenant);
      setAffiche(moisDuJour(jour ?? maintenant));
    }
  }

  const moisCourant = moisDuJour(aujourdhui);
  const ecartMois = (affiche.annee - moisCourant.annee) * 12 + affiche.mois - moisCourant.mois;
  const weekEnd = debutWeekEnd(new Date(`${aujourdhui}T12:00:00Z`));
  const weekEndProchain = debutWeekEnd(new Date(`${aujourdhui}T12:00:00Z`), 1);

  function choisir(nouveau: Jour) {
    vibrerSelection();
    setBrouillon(nouveau);
    setAffiche(moisDuJour(nouveau));
  }

  function changerMois(sens: number) {
    vibrerSelection();
    setAffiche(decalerMois(affiche.annee, affiche.mois, sens));
  }

  function afficher() {
    changerJour(brouillon === aujourdhui ? null : brouillon);
    onFermer();
  }

  return (
    <FeuilleBas
      visible={visible}
      titre="Date"
      onFermer={onFermer}
      pied={
        <>
          <View style={styles.bouton}>
            <BoutonSecondaire libelle="Aujourd'hui" onPress={() => choisir(aujourdhui)} />
          </View>
          <View style={styles.bouton}>
            <BoutonPrincipal libelle="Afficher" onPress={afficher} />
          </View>
        </>
      }
    >
      <View style={styles.enTeteMois}>
        <Text style={styles.mois} accessibilityRole="header">
          {formaterMoisAnnee(affiche.annee, affiche.mois)}
        </Text>
        {[
          { sens: -1, icone: "flecheGauche" as const, libelle: "Mois précédent", actif: ecartMois > 0 },
          { sens: 1, icone: "flecheDroite" as const, libelle: "Mois suivant", actif: ecartMois < MOIS_MAX },
        ].map(({ sens, icone, libelle, actif }) => (
          <Pressable
            key={sens}
            onPress={() => changerMois(sens)}
            disabled={!actif}
            accessibilityRole="button"
            accessibilityLabel={libelle}
            accessibilityState={{ disabled: !actif }}
            hitSlop={8}
            style={({ pressed }) => [styles.fleche, !actif && styles.inactif, pressed && styles.presse]}
          >
            <Icone nom={icone} couleur={COULEURS.violetClair} taille={18} />
          </Pressable>
        ))}
      </View>

      <View style={styles.grille} accessible={false}>
        {JOURS_SEMAINE.map((nom) => (
          <Text key={nom} style={styles.nomJour}>
            {nom}
          </Text>
        ))}
      </View>

      <View style={styles.grille}>
        {grilleMois(affiche.annee, affiche.mois).map((case_, index) => {
          if (case_ === null) return <View key={`vide-${index}`} style={styles.case} />;
          const passe = case_ < aujourdhui;
          const choisi = case_ === brouillon;
          return (
            <Pressable
              key={case_}
              onPress={() => choisir(case_)}
              disabled={passe}
              accessibilityRole="button"
              accessibilityLabel={formaterDateLongue(`${case_}T12:00:00Z`)}
              accessibilityState={{ selected: choisi, disabled: passe }}
              style={styles.case}
            >
              {choisi ? (
                <LinearGradient
                  colors={DEGRADE_ACCENT}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.rond}
                >
                  <Text style={[styles.numero, styles.numeroChoisi]}>{numeroDuJour(case_)}</Text>
                </LinearGradient>
              ) : (
                <View style={[styles.rond, case_ === aujourdhui && styles.rondAujourdhui]}>
                  <Text style={[styles.numero, passe && styles.inactif]}>{numeroDuJour(case_)}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.raccourcis}>
        {[
          { libelle: "Ce week-end", valeur: weekEnd },
          { libelle: "Le week-end prochain", valeur: weekEndProchain },
        ].map(({ libelle, valeur }) => {
          const actif = brouillon === valeur;
          return (
            <Pressable
              key={libelle}
              onPress={() => choisir(valeur)}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              style={({ pressed }) => [styles.raccourci, actif && styles.raccourciActif, pressed && styles.presse]}
            >
              <Text style={[styles.texteRaccourci, actif && styles.texteRaccourciActif]}>{libelle}</Text>
            </Pressable>
          );
        })}
      </View>
    </FeuilleBas>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bouton: {
    flex: 1,
  },
  enTeteMois: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    marginBottom: ESPACEMENTS.md,
  },
  mois: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 18,
    color: COULEURS.texte,
  },
  fleche: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.fondChamp,
  },
  grille: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  nomJour: {
    width: `${100 / 7}%`,
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 10,
    letterSpacing: 1,
    color: COULEURS.texteSecondaire,
    marginBottom: ESPACEMENTS.sm,
  },
  case: {
    width: `${100 / 7}%`,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  rond: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  rondAujourdhui: {
    borderWidth: 1.5,
    borderColor: COULEURS.violetClair,
  },
  numero: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 16,
    color: COULEURS.texte,
  },
  numeroChoisi: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    color: "#FFFFFF",
  },
  inactif: {
    opacity: 0.3,
  },
  presse: {
    opacity: 0.7,
  },
  raccourcis: {
    flexDirection: "row",
    justifyContent: "center",
    gap: ESPACEMENTS.sm,
    marginTop: ESPACEMENTS.lg,
  },
  raccourci: {
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
  },
  raccourciActif: {
    borderColor: COULEURS.violetClair,
  },
  texteRaccourci: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 12,
    color: COULEURS.texte,
  },
  texteRaccourciActif: {
    color: COULEURS.violetClair,
  },
}));
