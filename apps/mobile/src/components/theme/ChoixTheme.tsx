import { LinearGradient } from "expo-linear-gradient";
import { Pressable, Text, View } from "react-native";

import { Icone, type NomIcone } from "@/components/ui/Icone";
import { DEGRADE_ACCENT, TYPOGRAPHIE } from "@/constants/theme";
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
              <LinearGradient
                colors={DEGRADE_ACCENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.interieur}
              >
                {contenu}
              </LinearGradient>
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
    gap: 6,
    padding: 6,
    borderRadius: 20,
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
    gap: 4,
    paddingVertical: 10,
    borderRadius: 15,
  },
  libelle: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 13,
    color: COULEURS.texteSecondaire,
  },
  libelleActif: {
    color: COULEURS.texteBoutonPrincipal,
  },
}));
