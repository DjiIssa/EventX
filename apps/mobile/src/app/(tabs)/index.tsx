import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import {
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { SectionVosEvenements } from "@/components/creation/SectionVosEvenements";
import { HAUTEUR_CARTE_A_LA_UNE } from "@/components/evenements/CarteALaUne";
import { EnTeteAccueil } from "@/components/evenements/EnTeteAccueil";
import { FeuilleLocalisation } from "@/components/evenements/FeuilleLocalisation";
import { LigneEvenement, signalRarete } from "@/components/evenements/LigneEvenement";
import { PileALaUne } from "@/components/evenements/PileALaUne";
import { SectionSelection } from "@/components/evenements/SectionSelection";
import { SqueletteLigneEvenement } from "@/components/evenements/SqueletteLigneEvenement";
import { espaceBarreOnglets } from "@/components/navigation/espaceOnglets";
import { EtatVide } from "@/components/ui/EtatVide";
import { Squelette } from "@/components/ui/Squelette";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useEvenementsAccueil } from "@/hooks/useEvenements";
import { useMesEvenements } from "@/hooks/useMesEvenements";
import { formaterDateCourte, formaterDepuisJour, formaterHeure } from "@eventx/shared/utils/format";
import { BarreEtat } from "@/components/ui/BarreEtat";
import { TitreSection } from "@/components/ui/TitreSection";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import type { Evenement } from "@eventx/shared/types/evenement";
import type { PeriodeRecherche } from "@eventx/shared/types/recherche";

// Écart entre deux cartes qui entrent en cascade
const DELAI_CASCADE_MS = 70;

export default function EcranAccueil() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const {
    lieu,
    jour,
    approximatif,
    aLaUne,
    pileALaUne,
    ceWeekEnd,
    prochainement,
    chargement,
    erreur,
    donnees,
    recharger,
  } = useEvenementsAccueil();

  const premierChargement = chargement && donnees === null;
  // Feuille de lieu de l'état vide (celle de l'en-tête vit dans EnTeteAccueil)
  const [choixLieuOuvert, setChoixLieuOuvert] = useState(false);
  const mesEvenements = useMesEvenements();

  // La création d'événement s'ouvre par le « + » de l'en-tête (EnTeteAccueil)
  // depuis le 2026-12-08 ; l'ancien bouton flottant est dans fonc_obsolete/

  return (
    // Fond uni, sans FondAnime (accueil allégé le 2026-12-07,
    // context/design/minimalisme.mp4) : le contenu porte seul l'attention
    <SafeAreaView style={styles.ecran} edges={["top"]}>
      <BarreEtat />
      <Animated.ScrollView
        contentContainerStyle={[
          styles.contenu,
          { paddingBottom: espaceBarreOnglets(marges.bottom) + ESPACEMENTS.xl },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={chargement && donnees !== null}
            onRefresh={recharger}
            tintColor={COULEURS.texteSecondaire}
          />
        }
      >
        <EnTeteAccueil />

        <SectionVosEvenements evenements={mesEvenements.evenements} />

        {premierChargement && <SqueletteAccueil />}

        {erreur && (
          <View style={styles.etat}>
            <Text style={styles.texteEtat}>{erreur}</Text>
            <Pressable onPress={recharger} accessibilityRole="button">
              <Text style={styles.lien}>Réessayer</Text>
            </Pressable>
          </View>
        )}

        {!premierChargement && !erreur && !aLaUne && (
          <Animated.View entering={FadeInDown.duration(450)} style={styles.vide}>
            {/* Gabarit commun (refonte P2) : la sortie est un vrai bouton */}
            <EtatVide
              cadre
              icone="epingle"
              titre={`Aucun événement à ${lieu} pour le moment`}
              message="Les concerts, festivals et matchs publiés ici apparaîtront dès leur mise en vente."
              action={{ libelle: "Changer de lieu", onPress: () => setChoixLieuOuvert(true) }}
            />
          </Animated.View>
        )}

        {/* Rien à partir du jour choisi : les événements les plus proches */}
        {approximatif && jour && (
          <Animated.View entering={FadeInDown.duration(450)} style={styles.avis}>
            <Text style={styles.texteAvis}>
              Rien à {lieu} {formaterDepuisJour(jour).toLowerCase()}. Voici les
              événements les plus proches de cette date.
            </Text>
          </Animated.View>
        )}

        {aLaUne && (
          <View style={styles.section}>
            <EnTeteSection titre="Événements à la une" />
            <Animated.View entering={FadeInDown.duration(450)}>
              <PileALaUne evenements={pileALaUne} />
            </Animated.View>
          </View>
        )}

        <Section
          titre="Ce week-end"
          evenements={ceWeekEnd}
          decalage={1}
          periode="ce-week-end"
        />
        <SectionSelection
          evenements={prochainement}
          ville={lieu}
          decalage={ceWeekEnd.length + 2}
        />
      </Animated.ScrollView>
      <FeuilleLocalisation visible={choixLieuOuvert} onFermer={() => setChoixLieuOuvert(false)} />
    </SafeAreaView>
  );
}

function Section({
  titre,
  evenements,
  decalage,
  periode,
}: {
  titre: string;
  evenements: Evenement[];
  decalage: number; // rang de la première carte dans la cascade de l'écran
  periode?: PeriodeRecherche; // filtre appliqué par « Tout voir »
}) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  if (evenements.length === 0) return null;

  // Même ligne que « Sélectionné pour vous » (accueil allégé du 2026-12-07) :
  // une seule date par ligne, en clair, sans pastille ni police technique
  return (
    <View style={styles.section}>
      <EnTeteSection titre={titre} periode={periode} />
      <View style={styles.lignes}>
        {evenements.map((evenement, index) => (
          <Animated.View
            key={evenement.id}
            entering={FadeInDown.delay(
              (decalage + index) * DELAI_CASCADE_MS,
            ).duration(450)}
          >
            <LigneEvenement
              evenement={evenement}
              quand={`${formaterDateCourte(evenement.dateDebut)} · ${formaterHeure(evenement.dateDebut)}`}
              signal={signalRarete(evenement, COULEURS)}
            />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

function EnTeteSection({
  titre,
  periode,
}: {
  titre: string;
  periode?: PeriodeRecherche;
}) {
  const styles = useStyles();
  return (
    <View style={styles.enTeteSection}>
      <TitreSection>{titre}</TitreSection>
      {/* Liste complète filtrable : écran Recherche, en mode résultats */}
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/recherche",
            params: periode ? { quand: periode } : {},
          })
        }
        accessibilityRole="button"
        accessibilityLabel={`Voir tout : ${titre}`}
        hitSlop={8}
      >
        <Text style={styles.voirTout}>Voir tout</Text>
      </Pressable>
    </View>
  );
}

function SqueletteAccueil(): ReactNode {
  const styles = useStyles();
  return (
    <View style={styles.squelette}>
      <Squelette style={styles.squeletteUne} />
      <Squelette style={styles.squeletteTitre} />
      {[0, 1, 2].map((index) => (
        <SqueletteLigneEvenement key={index} />
      ))}
    </View>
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
  section: {
    gap: ESPACEMENTS.ms,
  },
  // Même écart entre lignes que dans « Sélectionné pour vous »
  lignes: {
    gap: ESPACEMENTS.md,
  },
  enTeteSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  // Seule action de l'état d'erreur : elle garde le violet
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.violetClair,
  },
  // Violet réservé à l'action principale et à l'onglet actif : le lien de
  // section reste neutre, mais lisible (couleur du texte, refonte P1 ; le
  // gris d'avant se perdait à côté des titres de 22)
  voirTout: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
    textDecorationLine: "underline",
  },
  etat: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingVertical: ESPACEMENTS.xxl,
  },
  vide: {
    marginTop: ESPACEMENTS.md,
  },
  avis: {
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
  },
  texteAvis: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  texteEtat: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
    textAlign: "center",
  },
  squelette: {
    gap: ESPACEMENTS.ms,
  },
  squeletteUne: {
    height: HAUTEUR_CARTE_A_LA_UNE,
    borderRadius: RAYONS.carte,
  },
  squeletteTitre: {
    width: 140,
    height: 20,
    marginTop: ESPACEMENTS.ms,
  },
}));
