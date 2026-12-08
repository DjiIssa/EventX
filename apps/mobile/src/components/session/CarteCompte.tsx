import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useSession } from "@/hooks/useSession";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { masquerNumero } from "@eventx/shared/utils/telephone";

/**
 * Compte dans l'onglet Profil. Invité : une invitation discrète, jamais un
 * mur (tout le reste du Profil reste utilisable). Connecté : nom, numéro
 * masqué, email, et déconnexion.
 */
export function CarteCompte() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const session = useSession();
  const [sortieEnCours, setSortieEnCours] = useState(false);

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

  async function seDeconnecter() {
    if (sortieEnCours) return;
    setSortieEnCours(true);
    await session.fermerSession();
    setSortieEnCours(false);
  }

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

      <Pressable
        onPress={seDeconnecter}
        disabled={sortieEnCours}
        accessibilityRole="button"
        accessibilityState={{ disabled: sortieEnCours }}
        hitSlop={8}
        style={styles.deconnexion}
      >
        <Text style={styles.lien}>{sortieEnCours ? "Déconnexion…" : "Se déconnecter"}</Text>
      </Pressable>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  carte: {
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.md,
    borderRadius: 20,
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
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.bulleOnglet,
  },
  remplir: {
    flex: 1,
    gap: 2,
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
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
  deconnexion: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.erreur,
  },
}));
