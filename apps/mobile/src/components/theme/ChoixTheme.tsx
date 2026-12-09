import { Pressable, Text, View } from "react-native";

import { Icone, type NomIcone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs, usePreferenceTheme, type PreferenceTheme } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

const OPTIONS: { id: PreferenceTheme; libelle: string; icone: NomIcone }[] = [
  { id: "systeme", libelle: "Système", icone: "telephone" },
  { id: "clair", libelle: "Clair", icone: "soleil" },
  { id: "sombre", libelle: "Sombre", icone: "lune" },
];

/**
 * Sélecteur du thème (Profil > Apparence) : suivre le téléphone, ou forcer
 * le clair ou le sombre. Le choix s'applique tout de suite et est gardé.
 */
export function ChoixTheme() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { preference, changerPreference } = usePreferenceTheme();

  return (
    <View style={styles.rangee} accessibilityRole="radiogroup" accessibilityLabel="Thème">
      {OPTIONS.map((option) => {
        const actif = preference === option.id;
        const contenu = (
          <>
            <Icone
              nom={option.icone}
              couleur={actif ? COULEURS.texteBoutonPrincipal : COULEURS.texteSecondaire}
              taille={18}
            />
            <Text style={[styles.libelle, actif && styles.libelleActif]}>{option.libelle}</Text>
          </>
        );

        return (
          <Pressable
            key={option.id}
            onPress={() => {
              if (!actif) vibrerSelection();
              changerPreference(option.id);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: actif }}
            accessibilityLabel={`Thème ${option.libelle}`}
            style={styles.option}
          >
            {actif ? (
              <View
                style={[styles.interieur, styles.interieurActif]}
              >
                {contenu}
              </View>
            ) : (
              <View style={styles.interieur}>{contenu}</View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  rangee: {
    flexDirection: "row",
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.sm,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondChamp,
    boxShadow: COULEURS.ombreCarte,
  },
  option: {
    flex: 1,
  },
  interieur: {
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.xs,
    paddingVertical: ESPACEMENTS.ms,
    borderRadius: RAYONS.moyen,
  },
  // Option choisie : violet plein (plus de dégradé, refonte P1)
  interieurActif: {
    backgroundColor: COULEURS.accent,
  },
  libelle: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  libelleActif: {
    color: COULEURS.texteBoutonPrincipal,
  },
}));
