import { Text, View } from "react-native";

import { SelecteurMoment } from "@/components/creation/SelecteurMoment";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

interface Props {
  debut: string;
  fin: string;
  maintenant: string; // ISO : pas de début avant aujourd'hui
  onDebut: (iso: string) => void; // la fin suit (même durée), voir deplacerDebut
  onFin: (iso: string) => void;
  enErreur?: boolean;
}

/**
 * Début et fin de l'événement, chacun avec un jour et une heure, reliés par
 * un trait pointillé (repère visuel de CreaEvent.mp4 : on lit une durée).
 */
export function BlocDates({ debut, fin, maintenant, onDebut, onFin, enErreur }: Props) {
  const styles = useStyles();
  return (
    <View style={[styles.carte, enErreur && styles.carteErreur]}>
      <View style={styles.ligne}>
        <View style={styles.repere}>
          <View style={[styles.point, styles.pointPlein]} />
        </View>
        <Text style={styles.libelle}>Début</Text>
        <View style={styles.choix}>
          <SelecteurMoment
            iso={debut}
            mode="date"
            minimum={maintenant}
            onChange={onDebut}
            libelle="Jour du début"
          />
          <SelecteurMoment iso={debut} mode="heure" onChange={onDebut} libelle="Heure du début" />
        </View>
      </View>

      <View style={styles.liaison}>
        <View style={styles.repere}>
          <View style={styles.trait} />
        </View>
        <View style={styles.separateur} />
      </View>

      <View style={styles.ligne}>
        <View style={styles.repere}>
          <View style={styles.point} />
        </View>
        <Text style={styles.libelle}>Fin</Text>
        <View style={styles.choix}>
          <SelecteurMoment
            iso={fin}
            mode="date"
            minimum={debut}
            onChange={onFin}
            libelle="Jour de la fin"
          />
          <SelecteurMoment iso={fin} mode="heure" onChange={onFin} libelle="Heure de la fin" />
        </View>
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.sm,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: COULEURS.fondChamp,
  },
  carteErreur: {
    borderColor: COULEURS.erreur,
  },
  ligne: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
  },
  repere: {
    width: 12,
    alignItems: "center",
  },
  point: {
    width: 9,
    height: 9,
    borderRadius: RAYONS.pilule,
    borderWidth: 1.5,
    borderColor: COULEURS.texteSecondaire,
  },
  pointPlein: {
    backgroundColor: COULEURS.texteSecondaire,
  },
  libelle: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceMoyen,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texteSecondaire,
  },
  choix: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  liaison: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
  },
  trait: {
    width: 0,
    height: 14,
    borderLeftWidth: 1,
    borderStyle: "dashed",
    borderColor: COULEURS.texteSecondaire,
  },
  separateur: {
    flex: 1,
    height: 1,
    backgroundColor: COULEURS.separateur,
  },
}));
