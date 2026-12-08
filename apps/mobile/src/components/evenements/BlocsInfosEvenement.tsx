import { Text, View } from "react-native";

import { ApercuLieu } from "@/components/evenements/ApercuLieu";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterDateLongue, formaterHeure } from "@eventx/shared/utils/format";
import type { Evenement } from "@eventx/shared/types/evenement";

/**
 * Corps de la page événement, dans l'ordre des vraies questions : quand, où
 * (et comment y aller), quoi. La section « Infos pratiques » (âge minimum,
 * accès PMR, objets interdits) a été retirée le 2026-12-07 : sans données de
 * l'API, elle n'affichait que « Selon organisateur » (archivée dans
 * src/fonc_obsolete/InfosPratiques.tsx). La capacité du lieu n'est plus
 * affichée : elle n'aide pas à acheter et brouille le signal de rareté.
 */
export function BlocsInfosEvenement({ evenement }: { evenement: Evenement }) {
  const styles = useStyles();
  const { lieu } = evenement;

  return (
    <View style={styles.conteneur}>
      <View style={styles.groupe}>
        <LigneCle
          icone="calendrier"
          principal={formaterDateLongue(evenement.dateDebut)}
          // Événement créé dans l'app : pas d'heure d'ouverture des portes,
          // mais une heure de fin (2026-12-08)
          secondaire={
            evenement.creation
              ? `De ${formaterHeure(evenement.dateDebut)} à ${formaterHeure(evenement.creation.dateFin)}`
              : `Portes ${formaterHeure(evenement.ouverturePortes)} · Début ${formaterHeure(evenement.dateDebut)}`
          }
        />
        <LigneCle
          icone="repere"
          principal={lieu.nom}
          secondaire={`${lieu.quartier}, ${lieu.ville}`}
        />
        <ApercuLieu lieu={lieu} />
      </View>

      <View>
        <Text style={styles.titreSection} accessibilityRole="header">
          À propos
        </Text>
        <Text style={styles.description}>{evenement.description}</Text>
      </View>
    </View>
  );
}

/** Carte « quand » / « où » : tuile d'icône, information, précision technique. */
function LigneCle({
  icone,
  principal,
  secondaire,
}: {
  icone: NomIcone;
  principal: string;
  secondaire: string;
}) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={styles.ligneCle} accessible accessibilityLabel={`${principal}. ${secondaire}`}>
      <View style={styles.tuile}>
        {/* Icône décorative : gris, le violet est réservé aux actions (règle I1) */}
        <Icone nom={icone} couleur={COULEURS.texteSecondaire} taille={20} />
      </View>
      <View style={styles.textes}>
        <Text style={styles.principal}>{principal}</Text>
        <Text style={styles.secondaire}>{secondaire}</Text>
      </View>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    gap: ESPACEMENTS.lg,
    paddingHorizontal: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.sm,
    paddingBottom: ESPACEMENTS.xl,
  },
  groupe: {
    gap: ESPACEMENTS.sm,
  },
  ligneCle: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    padding: ESPACEMENTS.sm + ESPACEMENTS.xs,
    borderRadius: RAYONS.champ,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  tuile: {
    width: 44,
    height: 44,
    borderRadius: RAYONS.champ - 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.fondSombre1,
  },
  textes: {
    flex: 1,
  },
  principal: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  secondaire: {
    marginTop: 2,
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
  },
  titreSection: {
    marginBottom: ESPACEMENTS.sm + ESPACEMENTS.xs,
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton + 2,
  },
  description: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 22,
  },
}));
