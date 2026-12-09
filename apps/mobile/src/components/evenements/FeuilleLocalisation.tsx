import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { Drapeau } from "@/components/ui/Drapeau";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { Icone } from "@/components/ui/Icone";
import { RoueChoix, type OptionRoue } from "@/components/ui/RoueChoix";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { usePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import {
  estCodePays,
  LOCALISATION_PAR_DEFAUT,
  nomPays,
  paysOrdonnes,
  villesDuPays,
  type Localisation,
} from "@eventx/shared/utils/localisation";
import { vibrerSelection } from "@/lib/vibration";

// Valeur de l'option « Tout » dans la roue des villes (ville: null)
const TOUT = "";
const LIBELLE_TOUT = "Tout";

// Calculé une fois : la liste des pays ne change pas pendant l'exécution
const OPTIONS_PAYS: OptionRoue[] = paysOrdonnes().map((pays) => ({
  valeur: pays.code,
  libelle: pays.nom,
}));

type Roue = "pays" | "ville";

interface Props {
  visible: boolean;
  onFermer: () => void;
}

/**
 * Choix de la localisation (référence context/design/selecteurPays.jpeg et
 * GlissementSelecteur.mp4, adaptées à EventX) : une ligne pays (drapeau), une
 * ligne ville ; toucher une ligne déplie sa roue sous elle. Le choix reste un
 * brouillon jusqu'à « Afficher » ; la croix l'abandonne. Un pays sans ville
 * distinguée n'a que « Tout » (décision du 2026-12-07).
 */
export function FeuilleLocalisation({ visible, onFermer }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { localisation, changerLocalisation } = usePreferencesAcheteur();
  const [brouillon, setBrouillon] = useState<Localisation>(localisation);
  const [roueOuverte, setRoueOuverte] = useState<Roue | null>(null);

  // À chaque ouverture : brouillon repris de la localisation appliquée, roues fermées
  const [visibleAvant, setVisibleAvant] = useState(visible);
  if (visible !== visibleAvant) {
    setVisibleAvant(visible);
    if (visible) {
      setBrouillon(localisation);
      setRoueOuverte(null);
    }
  }

  const villes = villesDuPays(brouillon.pays);
  const optionsVilles: OptionRoue[] = [
    { valeur: TOUT, libelle: LIBELLE_TOUT },
    ...villes.map((ville) => ({ valeur: ville, libelle: ville })),
  ];

  function basculer(roue: Roue) {
    vibrerSelection();
    setRoueOuverte(roueOuverte === roue ? null : roue);
  }

  function choisirPays(code: string) {
    if (!estCodePays(code) || code === brouillon.pays) return;
    // Nouveau pays : « Tout », la seule ville valable dans tous les pays
    setBrouillon({ pays: code, ville: null });
  }

  function choisirVille(valeur: string) {
    setBrouillon({ pays: brouillon.pays, ville: valeur === TOUT ? null : valeur });
  }

  // Les roues sont refermées : elles ne suivent pas un changement venu d'ailleurs
  function reinitialiser() {
    vibrerSelection();
    setBrouillon(LOCALISATION_PAR_DEFAUT);
    setRoueOuverte(null);
  }

  function afficher() {
    changerLocalisation(brouillon);
    onFermer();
  }

  return (
    <FeuilleBas
      visible={visible}
      titre="Localisation"
      onFermer={onFermer}
      pied={
        <>
          <View style={styles.bouton}>
            <BoutonSecondaire libelle="Réinitialiser" onPress={reinitialiser} />
          </View>
          <View style={styles.bouton}>
            <BoutonPrincipal libelle="Afficher" onPress={afficher} />
          </View>
        </>
      }
    >
      <Pressable
        onPress={() => basculer("pays")}
        accessibilityRole="button"
        accessibilityLabel={`Pays : ${nomPays(brouillon.pays)}`}
        accessibilityState={{ expanded: roueOuverte === "pays" }}
        style={({ pressed }) => [styles.ligne, pressed && styles.presse]}
      >
        <Drapeau pays={brouillon.pays} taille={28} />
        <Text style={styles.libelle} numberOfLines={1}>
          {nomPays(brouillon.pays)}
        </Text>
        <View style={roueOuverte === "pays" && styles.chevronOuvert}>
          <Icone nom="chevronDroite" couleur={COULEURS.texteSecondaire} taille={18} />
        </View>
      </Pressable>
      {roueOuverte === "pays" && (
        <RoueChoix
          options={OPTIONS_PAYS}
          valeur={brouillon.pays}
          onChange={choisirPays}
          accessibilityLabel="Pays"
        />
      )}

      {/* Sans ville distinguée, « Tout » est le seul choix : pas de roue */}
      <Pressable
        onPress={() => basculer("ville")}
        disabled={villes.length === 0}
        accessibilityRole="button"
        accessibilityLabel={`Ville : ${brouillon.ville ?? LIBELLE_TOUT}`}
        accessibilityState={{ expanded: roueOuverte === "ville", disabled: villes.length === 0 }}
        style={({ pressed }) => [styles.ligne, pressed && styles.presse]}
      >
        <View style={styles.colonneTrait}>
          <View style={styles.trait} />
        </View>
        <Text style={styles.libelle} numberOfLines={1}>
          {brouillon.ville ?? LIBELLE_TOUT}
        </Text>
        {villes.length > 0 && (
          <View style={roueOuverte === "ville" && styles.chevronOuvert}>
            <Icone nom="chevronDroite" couleur={COULEURS.texteSecondaire} taille={18} />
          </View>
        )}
      </Pressable>
      {roueOuverte === "ville" && (
        <RoueChoix
          options={optionsVilles}
          valeur={brouillon.ville ?? TOUT}
          onChange={choisirVille}
          accessibilityLabel="Ville"
        />
      )}
    </FeuilleBas>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bouton: {
    flex: 1,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.md,
  },
  presse: {
    opacity: 0.7,
  },
  libelle: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreSection,
    color: COULEURS.texte,
  },
  // Même largeur que le drapeau : les deux libellés restent alignés
  colonneTrait: {
    width: 28,
    alignItems: "center",
  },
  trait: {
    width: 28,
    height: 1,
    backgroundColor: COULEURS.bordureChamp,
  },
  chevronOuvert: {
    transform: [{ rotate: "90deg" }],
  },
}));
