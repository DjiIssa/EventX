import { router } from "expo-router";
import { type ReactNode } from "react";
import {
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { BoutonCreerEvenement } from "@/components/creation/BoutonCreerEvenement";
import { SectionVosEvenements } from "@/components/creation/SectionVosEvenements";
import { HAUTEUR_CARTE_A_LA_UNE } from "@/components/evenements/CarteALaUne";
import { EnTeteAccueil } from "@/components/evenements/EnTeteAccueil";
import { LigneEvenement, signalRarete } from "@/components/evenements/LigneEvenement";
import { PileALaUne } from "@/components/evenements/PileALaUne";
import { SectionSelection } from "@/components/evenements/SectionSelection";
import { espaceBarreOnglets } from "@/components/navigation/espaceOnglets";
import { LogoEventX } from "@/components/ui/LogoEventX";
import { Squelette } from "@/components/ui/Squelette";
import {
  ESPACEMENTS,
  LARGEUR_MAX_CONTENU,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { useEvenementsAccueil } from "@/hooks/useEvenements";
import { useMesEvenements } from "@/hooks/useMesEvenements";
import { useSession } from "@/hooks/useSession";
import { formaterDateCourte, formaterDepuisJour, formaterHeure } from "@eventx/shared/utils/format";
import { BarreEtat } from "@/components/ui/BarreEtat";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import type { Evenement } from "@eventx/shared/types/evenement";
import type { PeriodeRecherche } from "@eventx/shared/types/recherche";

// Écart entre deux cartes qui entrent en cascade
const DELAI_CASCADE_MS = 70;

// Bouton « Créer un événement » : hauteur, marge au-dessus de la barre
// d'onglets, et défilement en haut d'écran sous lequel il reste déplié
const HAUTEUR_BOUTON_CREER = 56;
const MARGE_BOUTON_CREER = 16;
const ZONE_HAUTE = 24;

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
  const session = useSession();
  const mesEvenements = useMesEvenements();

  // Bouton de création : replié (1) en descendant, déplié (0) en remontant
  // ou en haut de l'écran. `cible` évite de relancer l'animation à chaque
  // événement de défilement.
  const replie = useSharedValue(0);
  const cible = useSharedValue(0);
  const dernierY = useSharedValue(0);
  const surDefilement = useAnimatedScrollHandler({
    onScroll: (evenement) => {
      const y = evenement.contentOffset.y;
      const ecart = y - dernierY.get();
      dernierY.set(y);
      let voulu = cible.get();
      if (y < ZONE_HAUTE) voulu = 0;
      else if (ecart > 4) voulu = 1;
      else if (ecart < -4) voulu = 0;
      if (voulu !== cible.get()) {
        cible.set(voulu);
        replie.set(withTiming(voulu, { duration: 220 }));
      }
    },
  });

  // Tout compte peut créer (2026-12-08) ; un invité se connecte d'abord,
  // puis arrive directement sur la création
  function creerEvenement() {
    if (session.statut === "connecte") router.push("/creer-evenement");
    else if (session.statut === "invite") {
      router.push({ pathname: "/connexion", params: { retour: "/creer-evenement" } });
    }
  }
  const basBouton = espaceBarreOnglets(marges.bottom) + MARGE_BOUTON_CREER;

  return (
    // Fond uni, sans FondAnime (accueil allégé le 2026-12-07,
    // context/design/minimalisme.mp4) : le contenu porte seul l'attention
    <SafeAreaView style={styles.ecran} edges={["top"]}>
      <BarreEtat />
      <Animated.ScrollView
        onScroll={surDefilement}
        scrollEventThrottle={16}
        contentContainerStyle={[
          styles.contenu,
          {
            // La dernière ligne passe au-dessus du bouton de création
            paddingBottom: basBouton + HAUTEUR_BOUTON_CREER + ESPACEMENTS.md,
          },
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
          <Animated.View
            entering={FadeInDown.duration(450)}
            style={styles.vide}
          >
            <LogoEventX hauteur={44} />
            <Text style={styles.titreVide}>
              Aucun événement à {lieu} pour le moment
            </Text>
            <Text style={styles.texteEtat}>
              Les concerts, festivals et matchs publiés ici apparaîtront dès
              leur mise en vente. Tu peux aussi changer de lieu en haut de
              l&apos;écran.
            </Text>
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

      {/* Calé sur la colonne de contenu (écrans larges, web) */}
      <View style={[styles.zoneBoutonCreer, { bottom: basBouton }]} pointerEvents="box-none">
        <View style={styles.colonneBoutonCreer} pointerEvents="box-none">
          <BoutonCreerEvenement replie={replie} onPress={creerEvenement} />
        </View>
      </View>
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
              onPress={() =>
                router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } })
              }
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
      <Text style={styles.titreSection} accessibilityRole="header">
        {titre}
      </Text>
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
        <Squelette key={index} style={styles.squeletteLigne} />
      ))}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  zoneBoutonCreer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  colonneBoutonCreer: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignItems: "flex-end",
    paddingHorizontal: 20,
  },
  contenu: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    gap: ESPACEMENTS.lg,
    paddingHorizontal: 20,
    paddingTop: ESPACEMENTS.md,
  },
  section: {
    gap: 12,
  },
  // Même écart entre lignes que dans « Sélectionné pour vous »
  lignes: {
    gap: 16,
  },
  enTeteSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titreSection: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 18,
    color: COULEURS.texte,
  },
  // Seule action de l'état d'erreur : elle garde le violet
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 14,
    color: COULEURS.violetClair,
  },
  // Violet réservé à l'action principale et à l'onglet actif (accueil
  // allégé du 2026-12-07) : un lien de section reste discret
  voirTout: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 14,
    color: COULEURS.texteSecondaire,
  },
  etat: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingVertical: ESPACEMENTS.xxl,
  },
  vide: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    marginTop: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.xxl,
    paddingHorizontal: ESPACEMENTS.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COULEURS.bordureChamp,
  },
  avis: {
    padding: ESPACEMENTS.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
  },
  texteAvis: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 14,
    color: COULEURS.texteSecondaire,
  },
  titreVide: {
    marginTop: ESPACEMENTS.sm,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 18,
    color: COULEURS.texte,
    textAlign: "center",
  },
  texteEtat: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 14,
    color: COULEURS.texteSecondaire,
    textAlign: "center",
  },
  squelette: {
    gap: 12,
  },
  squeletteUne: {
    height: HAUTEUR_CARTE_A_LA_UNE,
    borderRadius: 24,
  },
  squeletteTitre: {
    width: 140,
    height: 20,
    marginTop: 12,
  },
  squeletteLigne: {
    height: 108,
    borderRadius: 20,
  },
}));
