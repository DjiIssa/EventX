import { router } from "expo-router";
import { Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useSession } from "@/hooks/useSession";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { masquerNumero } from "@eventx/shared/utils/telephone";

/**
 * Compte dans l'onglet Profil. Invité : une invitation discrète, jamais un
 * mur (tout le reste du Profil reste utilisable). Connecté : nom, numéro
 * masqué, email. La déconnexion est dans la section « Compte » de Profil
 * (SectionCompte, 2026-12-08).
 */
export function CarteCompte() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const session = useSession();

  if (session.statut === "verification") return null;

  if (session.statut === "invite") {
    return (
      <View style={styles.carte}>
        <View style={styles.ligne}>
          <View style={styles.pastille}>
            <Icone nom="profil" couleur={COULEURS.violetClair} taille={22} />
          </View>
          <View style={styles.remplir}>
            <Text style={styles.titre}>Tu explores en invité</Text>
            <Text style={styles.texte}>
              Connecte-toi avec ton numéro pour acheter et retrouver tes billets.
            </Text>
          </View>
        </View>
        <BoutonPrincipal
          libelle="Continuer avec mon numéro"
          onPress={() => router.push("/connexion")}
        />
      </View>
    );
  }

  const profil = session.profil;

  return (
    <View style={styles.carte}>
      <View style={styles.ligne}>
        <View style={styles.pastille}>
          <Icone nom="profil" couleur={COULEURS.violetClair} taille={22} />
        </View>
        <View style={styles.remplir}>
          <Text style={styles.titre} numberOfLines={1}>
            {profil?.nom || "Mon compte"}
          </Text>
          {profil && (
            <Text style={styles.technique}>{masquerNumero(profil.telephone)}</Text>
          )}
          {profil?.email && (
            <Text style={styles.texte} numberOfLines={1}>
              {profil.email}
            </Text>
          )}
        </View>
      </View>

      {profil && !profil.profilComplet && (
        <BoutonPrincipal
          libelle="Compléter mon profil"
          onPress={() => router.push("/finaliser-compte")}
        />
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.md,
  },
  pastille: {
    width: 48,
    height: 48,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.bulleOnglet,
  },
  remplir: {
    flex: 1,
    gap: ESPACEMENTS.xxs,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
    color: COULEURS.texte,
  },
  texte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  technique: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
    fontVariant: ["tabular-nums"],
  },
}));
