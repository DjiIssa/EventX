import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { AfficheCreation } from "@/components/creation/AfficheCreation";
import { BlocDates } from "@/components/creation/BlocDates";
import { FeuilleCapacite } from "@/components/creation/FeuilleCapacite";
import { FeuilleCategorie } from "@/components/creation/FeuilleCategorie";
import { FeuilleLieu } from "@/components/creation/FeuilleLieu";
import { FeuilleVisibilite } from "@/components/creation/FeuilleVisibilite";
import { LigneOption } from "@/components/creation/LigneOption";
import { CarteLieu } from "@/components/evenements/CarteLieu";
import { ESPACEMENTS, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { DESCRIPTION_MAX, TITRE_MAX, libelleCapacite } from "@eventx/shared/utils/creation";
import { coordonneesLieu } from "@eventx/shared/utils/evenement";
import { LIBELLES_CATEGORIE } from "@eventx/shared/utils/recherche";
import type { BrouillonEvenement, ChampBrouillon } from "@eventx/shared/types/creation";
import type { Evenement } from "@eventx/shared/types/evenement";

type Feuille = "lieu" | "categorie" | "visibilite" | "capacite" | null;

interface Props {
  brouillon: BrouillonEvenement;
  apercu: Evenement; // pour l'affiche générée
  maintenant: string;
  champsEnErreur: Set<ChampBrouillon>;
  onChange: (modification: Partial<BrouillonEvenement>) => void;
  onDebut: (iso: string) => void;
}

/**
 * Formulaire de création, d'un seul tenant (CreaEvent.mp4) : couverture,
 * nom, dates, lieu, description, puis billetterie et options. Chaque option
 * s'ouvre dans une petite feuille. Pas de prix : gratuit seulement en V1
 * (décision du 2026-12-08), affiché comme une information.
 */
export function FormulaireEvenement({
  brouillon,
  apercu,
  maintenant,
  champsEnErreur,
  onChange,
  onDebut,
}: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const [feuille, setFeuille] = useState<Feuille>(null);
  const fermer = () => setFeuille(null);
  const lieu = brouillon.lieu;
  const position = lieu ? coordonneesLieu(lieu) : null;

  return (
    <View style={styles.formulaire}>
      <AfficheCreation apercu={apercu} onChange={(affiche) => onChange({ affiche })} />

      <View style={[styles.champNom, champsEnErreur.has("titre") && styles.erreur]}>
        <TextInput
          value={brouillon.titre}
          onChangeText={(titre) => onChange({ titre })}
          placeholder="Nom de l'événement"
          placeholderTextColor={COULEURS.texteSecondaire}
          accessibilityLabel="Nom de l'événement"
          maxLength={TITRE_MAX}
          returnKeyType="done"
          style={styles.saisieNom}
        />
      </View>

      <BlocDates
        debut={brouillon.dateDebut}
        fin={brouillon.dateFin}
        maintenant={maintenant}
        onDebut={onDebut}
        onFin={(dateFin) => onChange({ dateFin })}
        enErreur={champsEnErreur.has("dates")}
      />

      <View style={[styles.carte, champsEnErreur.has("lieu") && styles.erreur]}>
        <LigneOption
          icone="repere"
          libelle={lieu ? lieu.nom : "Choisir un lieu"}
          sousTexte={lieu ? [lieu.quartier, lieu.ville].filter(Boolean).join(", ") : undefined}
          enAttente={!lieu}
          enErreur={champsEnErreur.has("lieu")}
          onPress={() => setFeuille("lieu")}
        />
        {lieu && position && (
          <View style={styles.carteLieu}>
            <CarteLieu coordonnees={position} nomLieu={lieu.nom} />
          </View>
        )}
      </View>

      <View style={[styles.carte, styles.carteDescription, champsEnErreur.has("description") && styles.erreur]}>
        <TextInput
          value={brouillon.description}
          onChangeText={(description) => onChange({ description })}
          placeholder="Ajouter une description"
          placeholderTextColor={COULEURS.texteSecondaire}
          accessibilityLabel="Description"
          multiline
          maxLength={DESCRIPTION_MAX}
          style={styles.saisieDescription}
        />
      </View>

      <Text style={styles.titreSection}>Billetterie</Text>
      <View style={styles.carte}>
        <LigneOption
          icone="billet"
          libelle="Prix"
          valeur="Gratuit"
          sousTexte="Les billets payants arriveront plus tard."
        />
      </View>

      <Text style={styles.titreSection}>Options</Text>
      <View style={styles.carte}>
        <LigneOption
          icone="filtres"
          libelle="Catégorie"
          valeur={brouillon.categorie ? LIBELLES_CATEGORIE[brouillon.categorie] : "À choisir"}
          enErreur={champsEnErreur.has("categorie")}
          onPress={() => setFeuille("categorie")}
        />
        <View style={styles.separateur} />
        <LigneOption
          icone="globe"
          libelle="Visibilité"
          valeur={brouillon.visibilite === "public" ? "Public" : "Privé"}
          onPress={() => setFeuille("visibilite")}
        />
        <View style={styles.separateur} />
        <LigneOption
          icone="personnes"
          libelle="Capacité"
          valeur={libelleCapacite(brouillon.capacite)}
          enErreur={champsEnErreur.has("capacite")}
          onPress={() => setFeuille("capacite")}
        />
      </View>

      <FeuilleLieu
        visible={feuille === "lieu"}
        onFermer={fermer}
        onChoisir={(choisi) => onChange({ lieu: choisi })}
      />
      <FeuilleCategorie
        visible={feuille === "categorie"}
        valeur={brouillon.categorie}
        onFermer={fermer}
        onChoisir={(categorie) => onChange({ categorie })}
      />
      <FeuilleVisibilite
        visible={feuille === "visibilite"}
        valeur={brouillon.visibilite}
        onFermer={fermer}
        onChoisir={(visibilite) => onChange({ visibilite })}
      />
      <FeuilleCapacite
        visible={feuille === "capacite"}
        valeur={brouillon.capacite}
        onFermer={fermer}
        onChoisir={(capacite) => onChange({ capacite })}
      />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  formulaire: {
    gap: 12,
  },
  champNom: {
    marginTop: ESPACEMENTS.sm,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: COULEURS.fondChamp,
  },
  // Contour du navigateur retiré sur le web (comme ChampTexte) : le bloc
  // passe en rouge s'il manque quelque chose
  saisieNom: {
    outlineStyle: "solid",
    outlineWidth: 0,
    minHeight: 58,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    color: COULEURS.texte,
  },
  carte: {
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: COULEURS.fondChamp,
    overflow: "hidden",
  },
  carteDescription: {
    paddingVertical: 4,
  },
  erreur: {
    borderColor: COULEURS.erreur,
  },
  carteLieu: {
    marginHorizontal: -16,
  },
  saisieDescription: {
    outlineStyle: "solid",
    outlineWidth: 0,
    minHeight: 54,
    maxHeight: 220,
    paddingVertical: 14,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 15,
    lineHeight: 21,
    color: COULEURS.texte,
    textAlignVertical: "top",
  },
  titreSection: {
    marginTop: ESPACEMENTS.sm,
    marginLeft: 4,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 13,
    color: COULEURS.texteSecondaire,
  },
  separateur: {
    height: 1,
    marginLeft: 32,
    backgroundColor: COULEURS.separateur,
  },
}));
