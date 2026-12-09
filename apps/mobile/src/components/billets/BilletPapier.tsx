import { Text, View } from "react-native";

import { CodeQr } from "@/components/billets/CodeQr";
import {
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
        <View style={styles.bandeau}>
          <Text style={styles.categorie}>{billet.categorie.toUpperCase()}</Text>
          <Text style={styles.rang}>
            Billet {rang} / {total}
          </Text>
        </View>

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
    borderRadius: RAYONS.carte,
    boxShadow: COULEURS.ombreCarte,
  },
  billet: {
    overflow: "hidden",
    borderRadius: RAYONS.carte,
    backgroundColor: COULEURS.papierBillet,
  },
  bandeau: {
    backgroundColor: COULEURS.accent,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.ms,
  },
  // Bande lisible (refonte P3) : 14 au lieu de 12, blanc sur accent (≈ 5,7:1)
  categorie: {
    flexShrink: 1,
    color: COULEURS.texteBoutonPrincipal,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.corps,
    letterSpacing: 0.6,
  },
  rang: {
    color: COULEURS.texteBoutonPrincipal,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    fontVariant: ["tabular-nums"],
  },
  corps: {
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.md,
  },
  titre: {
    color: COULEURS.encreBillet,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titreSection,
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
    gap: ESPACEMENTS.xxs,
  },
  etiquette: {
    color: COULEURS.texteSurPapier,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.3,
  },
  valeur: {
    color: COULEURS.encreBillet,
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
    gap: ESPACEMENTS.ms,
    paddingTop: ESPACEMENTS.md,
    paddingBottom: ESPACEMENTS.lg,
  },
  code: {
    color: COULEURS.encreBillet,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.corps,
    letterSpacing: 1.5,
  },
}));
