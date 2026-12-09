import { View } from "react-native";

import { Squelette } from "@/components/ui/Squelette";
import { ESPACEMENTS, RAYONS } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

/**
 * Chargement de la page événement, à sa forme exacte (refonte P1,
 * 2026-12-08) : affiche, titre, lignes « quand » et « où », carte du lieu,
 * « À propos ». Quand les données arrivent, rien ne saute : chaque bloc est
 * remplacé par le vrai, à la même place. Les blocs génériques
 * d'`EtatChargement` restent pour les écrans sans forme connue.
 */
export function SqueletteEvenement({ hauteurAffiche }: { hauteurAffiche: number }) {
  const styles = useStyles();
  return (
    <View accessibilityLabel="Chargement de l'événement" accessible>
      <Squelette style={[styles.affiche, { height: hauteurAffiche }]} />
      <View style={styles.corps}>
        <Squelette style={styles.surtitre} />
        <Squelette style={styles.titre} />
        <Squelette style={styles.titreCourt} />
        {[0, 1].map((index) => (
          <View key={index} style={styles.ligne}>
            <Squelette style={styles.icone} />
            <View style={styles.textes}>
              <Squelette style={styles.texteLong} />
              <Squelette style={styles.texteCourt} />
            </View>
          </View>
        ))}
        <Squelette style={styles.carte} />
        <Squelette style={styles.titreSection} />
        <Squelette style={styles.texteLong} />
        <Squelette style={styles.texteLong} />
        <Squelette style={styles.texteCourt} />
      </View>
    </View>
  );
}

const useStyles = creerStyles(() => ({
  affiche: {
    borderRadius: 0,
  },
  corps: {
    gap: ESPACEMENTS.ms,
    padding: ESPACEMENTS.md,
  },
  surtitre: {
    width: 120,
    height: 12,
    borderRadius: RAYONS.pilule,
  },
  titre: {
    width: "90%",
    height: 28,
    borderRadius: RAYONS.petit,
  },
  titreCourt: {
    width: "55%",
    height: 28,
    borderRadius: RAYONS.petit,
  },
  ligne: {
    flexDirection: "row",
    gap: ESPACEMENTS.md,
    marginTop: ESPACEMENTS.sm,
  },
  icone: {
    width: 20,
    height: 20,
    borderRadius: RAYONS.pilule,
  },
  textes: {
    flex: 1,
    gap: ESPACEMENTS.sm,
  },
  texteLong: {
    width: "85%",
    height: 14,
    borderRadius: RAYONS.pilule,
  },
  texteCourt: {
    width: "50%",
    height: 14,
    borderRadius: RAYONS.pilule,
  },
  carte: {
    height: 200,
    marginTop: ESPACEMENTS.sm,
    borderRadius: RAYONS.carte,
  },
  titreSection: {
    width: 140,
    height: 22,
    marginTop: ESPACEMENTS.md,
    borderRadius: RAYONS.petit,
  },
}));
