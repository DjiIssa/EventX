import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { CarteEvenementLigne } from "@/components/evenements/CarteEvenementLigne";
import { CarteCompte } from "@/components/session/CarteCompte";
import { SectionCompte } from "@/components/session/SectionCompte";
import { BoutonRetour } from "@/components/ui/BoutonRetour";
import { ChoixTheme } from "@/components/theme/ChoixTheme";
import { BarreEtat } from "@/components/ui/BarreEtat";
import { FondAnime } from "@/components/ui/FondAnime";
import { TitreSection } from "@/components/ui/TitreSection";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useEvenementsFavoris } from "@/hooks/useEvenements";
import { creerStyles } from "@/hooks/useTheme";

/**
 * Profil : compte (invité ou connecté), favoris, apparence (choix du
 * thème) et, connecté, la section Compte (déconnexion). Les reçus n'existent
 * pas encore : rien ne les annonce (bloc « Bientôt disponible » archivé le 2026-12-08).
 */
export default function EcranProfil() {
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const favoris = useEvenementsFavoris();

  return (
    <SafeAreaView style={styles.ecran} edges={["top"]}>
      <FondAnime />
      <BarreEtat />
      <ScrollView
        contentContainerStyle={[
          styles.contenu,
          {
            paddingBottom: marges.bottom + ESPACEMENTS.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.entete}>
          <BoutonRetour />
          <Text style={styles.titre} accessibilityRole="header">
            Profil
          </Text>
        </View>

        <CarteCompte />

        <View style={styles.section}>
          <TitreSection>Mes favoris</TitreSection>
          {favoris.evenements.length > 0
            ? favoris.evenements.map((evenement) => (
                <CarteEvenementLigne key={evenement.id} evenement={evenement} />
              ))
            : !favoris.chargement && (
                <View style={styles.videFavoris}>
                  <Text style={styles.aide}>
                    Touche le cœur d&apos;un événement pour le retrouver ici.
                  </Text>
                  <Pressable
                    onPress={() => router.dismissTo("/")}
                    accessibilityRole="button"
                  >
                    <Text style={styles.lien}>Découvrir les événements</Text>
                  </Pressable>
                </View>
              )}
        </View>

        <View style={styles.section}>
          <TitreSection>Apparence</TitreSection>
          <Text style={styles.aide}>
            « Système » suit le réglage clair ou sombre de ton téléphone.
          </Text>
          <ChoixTheme />
        </View>

        {/* Réglages du compte (connecté seulement) : déconnexion. Le bloc
            « Bientôt disponible · reçus » est archivé (fonc_obsolete/BlocRecusBientot) */}
        <SectionCompte />
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  contenu: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    gap: ESPACEMENTS.lg,
    paddingHorizontal: ESPACEMENTS.ml,
    paddingTop: ESPACEMENTS.md,
  },
  entete: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titre,
    color: COULEURS.texte,
  },
  section: {
    gap: ESPACEMENTS.sm,
  },
  aide: {
    marginBottom: ESPACEMENTS.xs,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  videFavoris: {
    gap: ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
    boxShadow: COULEURS.ombreCarte,
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.violetClair,
  },
}));
