import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { CodeQr } from "@/components/billets/CodeQr";
import {
  DEGRADE_ACCENT,
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { formaterDateCourte, formaterHeure } from "@eventx/shared/utils/format";
import type { BilletDetenu, EvenementDeBillet } from "@eventx/shared/types/billets";

interface Props {
  billet: BilletDetenu;
  evenement: EvenementDeBillet;
  rang: number; // 1 pour « 1 / 2 »
  total: number;
  largeur: number;
}

const DIAMETRE_ENCOCHE = 22;

/**
 * Le billet, seul objet clair de l'app : contraste maximal pour les scanners
 * d'entrée, et l'inversion signale « objet officiel ». Encoches et
 * pointillés reprennent le billet papier. Le QR est statique : il encode un
 * jeton signé par le serveur, qui seul décide de la validité.
 */
export function BilletPapier({ billet, evenement, rang, total, largeur }: Props) {
  const styles = useStyles();
  return (
    // Cadre sans overflow : porte l'ombre (thème clair), que le billet rognerait
    <View style={[styles.cadre, { width: largeur }]}>
      <View style={styles.billet}>
        <LinearGradient
          colors={DEGRADE_ACCENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.bandeau}
        >
          <Text style={styles.categorie}>{billet.categorie.toUpperCase()}</Text>
          <Text style={styles.rang}>
            {rang} / {total}
          </Text>
        </LinearGradient>

        <View style={styles.corps}>
          <Text style={styles.titre}>{evenement.titre}</Text>
          <Text style={styles.lieu}>
            {evenement.lieuNom} · {evenement.lieuQuartier}
          </Text>

          <View style={styles.infos}>
            <Info etiquette="DATE" valeur={formaterDateCourte(evenement.dateDebut)} />
            <Info etiquette="HEURE" valeur={formaterHeure(evenement.dateDebut)} />
            <Info etiquette="PORTE" valeur={billet.porte} />
          </View>

          <Info etiquette="TITULAIRE" valeur={billet.titulaire} />
        </View>

        {/* Ligne de perforation avec ses deux encoches */}
        <View style={styles.perforation}>
          <View style={[styles.encoche, styles.encocheGauche]} />
          <View style={styles.pointilles} />
          <View style={[styles.encoche, styles.encocheDroite]} />
        </View>

        <View style={styles.zoneQr}>
          <CodeQr
            jeton={billet.jetonQr}
            taille={Math.min(220, largeur - 96)}
            libelle={`QR code du billet ${billet.code}`}
          />
          <Text style={styles.code} selectable>
            {billet.code}
          </Text>
        </View>
      </View>
    </View>
  );
}

function Info({ etiquette, valeur }: { etiquette: string; valeur: string }) {
  const styles = useStyles();
  return (
    <View style={styles.info}>
      <Text style={styles.etiquette}>{etiquette}</Text>
      <Text style={styles.valeur}>{valeur}</Text>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  cadre: {
    borderRadius: RAYONS.carte + 4,
    boxShadow: COULEURS.ombreCarte,
  },
  billet: {
    overflow: "hidden",
    borderRadius: RAYONS.carte + 4,
    backgroundColor: COULEURS.papierBillet,
  },
  bandeau: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.sm + ESPACEMENTS.xs,
  },
  categorie: {
    color: COULEURS.texteBoutonPrincipal,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
    letterSpacing: 2,
  },
  rang: {
    color: COULEURS.texteBoutonPrincipal,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
  },
  corps: {
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.md,
  },
  titre: {
    color: COULEURS.texteBoutonPrincipal,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titre - 6,
    letterSpacing: -0.3,
  },
  lieu: {
    color: COULEURS.texteSurPapier,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  infos: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: ESPACEMENTS.lg,
    marginTop: ESPACEMENTS.sm,
  },
  info: {
    gap: 2,
  },
  etiquette: {
    color: COULEURS.texteSurPapier,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 10,
    letterSpacing: 1.5,
  },
  valeur: {
    color: COULEURS.texteBoutonPrincipal,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  perforation: {
    height: DIAMETRE_ENCOCHE,
    justifyContent: "center",
  },
  pointilles: {
    marginHorizontal: DIAMETRE_ENCOCHE,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COULEURS.texteSurPapier,
    opacity: 0.5,
  },
  encoche: {
    position: "absolute",
    top: 0,
    width: DIAMETRE_ENCOCHE,
    height: DIAMETRE_ENCOCHE,
    borderRadius: DIAMETRE_ENCOCHE / 2,
    backgroundColor: COULEURS.fondSombre2,
  },
  encocheGauche: {
    left: -DIAMETRE_ENCOCHE / 2,
  },
  encocheDroite: {
    right: -DIAMETRE_ENCOCHE / 2,
  },
  zoneQr: {
    alignItems: "center",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    paddingTop: ESPACEMENTS.md,
    paddingBottom: ESPACEMENTS.lg,
  },
  code: {
    color: COULEURS.texteBoutonPrincipal,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.corps,
    letterSpacing: 1.5,
  },
}));
