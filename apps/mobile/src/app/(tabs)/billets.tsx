import { useState } from "react";
import { RefreshControl, ScrollView, Text } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { CarteBilletAVenir } from "@/components/billets/CarteBilletAVenir";
import { CarteBilletPasse } from "@/components/billets/CarteBilletPasse";
import {
  EtatBilletsVide,
  EtatBilletsVisiteur,
} from "@/components/billets/EtatsBillets";
import {
  SelecteurPeriode,
  type PeriodeBillets,
} from "@/components/billets/SelecteurPeriode";
import { HAUTEUR_BARRE_ONGLETS } from "@/components/navigation/BoutonsOnglets";
import { BarreEtat } from "@/components/ui/BarreEtat";
import { EtatChargement, EtatErreur } from "@/components/ui/EtatRequete";
import { FondAnime } from "@/components/ui/FondAnime";
import {
  ESPACEMENTS,
  LARGEUR_MAX_CONTENU,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { useMesBillets } from "@/hooks/useMesBillets";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";

const DELAI_CASCADE_MS = 70;

/**
 * Onglet « Billets » : le prochain événement domine (contour accent, seul
 * bouton blanc), les suivants restent sobres ; les billets passés portent un
 * tampon d'état. Pas de liste sans billet : état vide ou invitation visiteur.
 */
export default function EcranBillets() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const billets = useMesBillets();
  const [periode, setPeriode] = useState<PeriodeBillets>("a-venir");

  const donnees = billets.donnees;
  const total = donnees ? donnees.aVenir.length + donnees.passes.length : 0;
  const liste = periode === "a-venir" ? donnees?.aVenir : donnees?.passes;

  return (
    <SafeAreaView style={styles.ecran} edges={["top"]}>
      <FondAnime />
      <BarreEtat />
      <ScrollView
        contentContainerStyle={[
          styles.contenu,
          {
            paddingBottom:
              HAUTEUR_BARRE_ONGLETS + marges.bottom + ESPACEMENTS.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={billets.chargement && donnees !== null}
            onRefresh={billets.recharger}
            tintColor={COULEURS.violetClair}
          />
        }
      >
        <Text style={styles.titre} accessibilityRole="header">
          Mes billets
        </Text>

        {billets.chargement && donnees === null && <EtatChargement />}
        {billets.erreur && (
          <EtatErreur
            message={billets.erreur}
            onReessayer={billets.recharger}
          />
        )}

        {/* Aucun billet du tout : visiteur (pas de compte) ou compte sans billet */}
        {donnees &&
          total === 0 &&
          !billets.erreur &&
          (donnees.numero ? (
            <EtatBilletsVide
              titre="Aucun billet à venir"
              message={`Les billets achetés avec le ${donnees.numero} apparaissent ici.`}
            />
          ) : (
            <EtatBilletsVisiteur />
          ))}

        {donnees && total > 0 && (
          <>
            <SelecteurPeriode
              periode={periode}
              nombreAVenir={donnees.aVenir.length}
              nombrePasses={donnees.passes.length}
              onChanger={setPeriode}
            />

            {liste && liste.length === 0 && (
              <EtatBilletsVide
                sortie={periode === "a-venir"}
                titre={
                  periode === "a-venir"
                    ? "Aucun billet à venir"
                    : "Aucun billet passé"
                }
                message={
                  periode === "a-venir"
                    ? "Tes prochains billets apparaîtront ici."
                    : "Tes billets d'événements passés apparaîtront ici."
                }
              />
            )}

            {liste?.map((groupe, index) => (
              <Animated.View
                key={groupe.commande}
                entering={FadeInDown.delay(index * DELAI_CASCADE_MS).duration(
                  450,
                )}
              >
                {periode === "a-venir" ? (
                  <CarteBilletAVenir groupe={groupe} prochain={index === 0} />
                ) : (
                  <CarteBilletPasse groupe={groupe} />
                )}
              </Animated.View>
            ))}
          </>
        )}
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
    gap: ESPACEMENTS.md,
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    paddingHorizontal: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.sm,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 28,
    letterSpacing: -0.5,
  },
}));
