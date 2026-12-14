import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { MiniatureAffiche } from "@/components/billets/MiniatureAffiche";
import { Icone } from "@/components/ui/Icone";
import {
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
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
  const COULEURS = useCouleurs();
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
        <MiniatureAffiche
          evenementId={evenement.id}
          couleur={evenement.couleurAmbiance}
          titre={evenement.titre}
        />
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
        <Icone nom="scan" couleur={COULEURS.texteBoutonContraste} taille={16} />
        <Text style={styles.texteBoutonBlanc}>Afficher le QR</Text>
      </Pressable>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    gap: ESPACEMENTS.ms,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  // Contour accent seulement : plus de halo violet (refonte P1)
  carteProchaine: {
    borderWidth: 1.5,
    borderColor: COULEURS.accent,
  },
  ligneDelai: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  pastilleVerte: {
    width: 7,
    height: 7,
    borderRadius: RAYONS.pilule,
    backgroundColor: COULEURS.vert,
  },
  delai: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.5,
  },
  delaiProchain: {
    color: COULEURS.vert,
  },
  ligne: {
    flexDirection: "row",
    gap: ESPACEMENTS.ms,
  },
  textes: {
    flex: 1,
    gap: ESPACEMENTS.xxs,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  quand: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  resume: {
    color: COULEURS.texteSecondaire, // neutre : le violet est réservé aux actions (P1)
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  // Moins massif (refonte P1) : pilule de 40 calée à gauche, sous le texte,
  // au lieu d'un bouton de 50 sur toute la largeur
  boutonBlanc: {
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: ESPACEMENTS.sm,
    height: 40,
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: RAYONS.pilule,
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
    fontSize: TAILLES_POLICE.corps,
  },
}));
