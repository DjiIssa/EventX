import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { MiniatureAffiche } from "@/components/billets/MiniatureAffiche";
import {
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";
import { formaterDateCourte, formaterDelaiRelatif, formaterHeure } from "@eventx/shared/utils/format";
import type { GroupeBillets } from "@eventx/shared/types/billets";

interface Props {
  groupe: GroupeBillets;
  // Le billet le plus proche domine : contour accent et seul bouton blanc
  prochain: boolean;
}

function ouvrirBillet(commande: string) {
  router.push({ pathname: "/billet/[commande]", params: { commande } });
}

/** Un groupe de billets à venir : délai relatif, événement, résumé. */
export function CarteBilletAVenir({ groupe, prochain }: Props) {
  const styles = useStyles();
  const { evenement, billets } = groupe;
  const delai = formaterDelaiRelatif(evenement.dateDebut).toUpperCase();
  const porte = billets[0]?.porte;
  const quand =
    `${formaterDateCourte(evenement.dateDebut)} · ${formaterHeure(evenement.dateDebut)}` +
    (porte ? ` · Porte ${porte}` : "");

  const contenu = (
    <>
      <View style={styles.ligneDelai}>
        {prochain && <View style={styles.pastilleVerte} />}
        <Text style={[styles.delai, prochain && styles.delaiProchain]}>{delai}</Text>
      </View>

      <View style={styles.ligne}>
        <MiniatureAffiche couleur={evenement.couleurAmbiance} />
        <View style={styles.textes}>
          <Text style={styles.titre} numberOfLines={2}>
            {evenement.titre}
          </Text>
          <Text style={styles.quand}>{quand}</Text>
          <Text style={styles.resume}>{groupe.resume}</Text>
        </View>
      </View>
    </>
  );

  if (!prochain) {
    return (
      <Pressable
        onPress={() => ouvrirBillet(groupe.commande)}
        accessibilityRole="button"
        accessibilityLabel={`${evenement.titre}, ${groupe.resume}. Afficher mes billets`}
        style={styles.carte}
      >
        {contenu}
      </Pressable>
    );
  }

  return (
    <View style={[styles.carte, styles.carteProchaine]}>
      {contenu}
      <Pressable
        onPress={() => ouvrirBillet(groupe.commande)}
        accessibilityRole="button"
        accessibilityLabel={`Afficher le QR de ${evenement.titre}`}
        style={({ pressed }) => [styles.boutonBlanc, pressed && styles.presse]}
      >
        <Text style={styles.texteBoutonBlanc}>Afficher le QR</Text>
      </Pressable>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  carteProchaine: {
    borderWidth: 1.5,
    borderColor: COULEURS.violetVif,
    boxShadow: `0px 0px 20px ${COULEURS.lueurViolette}`,
  },
  ligneDelai: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  pastilleVerte: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COULEURS.vert,
  },
  delai: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 10,
    letterSpacing: 1.5,
  },
  delaiProchain: {
    color: COULEURS.vert,
  },
  ligne: {
    flexDirection: "row",
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
  },
  textes: {
    flex: 1,
    gap: 2,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.sousTitre + 1,
  },
  quand: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  resume: {
    color: COULEURS.violetClair,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
  },
  boutonBlanc: {
    height: 50,
    borderRadius: RAYONS.bouton,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.fondBoutonContraste,
  },
  presse: {
    opacity: 0.85,
  },
  texteBoutonBlanc: {
    color: COULEURS.texteBoutonContraste,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
}));
