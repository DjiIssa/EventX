import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { LigneEvenement } from "@/components/evenements/LigneEvenement";
import { Icone } from "@/components/ui/Icone";
import { TYPOGRAPHIE } from "@/constants/theme";
import { useVosEvenements } from "@/fonc_obsolete/useVosEvenements";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterDateCourte, formaterDelaiRelatif, formaterHeure } from "@eventx/shared/utils/format";

/**
 * OBSOLÈTE (2026-11-23) : première version de « Vos événements », qui listait
 * les billets à venir. « Vos événements » montre désormais les événements que
 * l'utilisateur a CRÉÉS (modèle Luma) ; les billets restent dans l'onglet
 * Billets. Gardée pour un éventuel bloc « Tes prochaines sorties ».
 *
 * Haut de l'Accueil : les prochains événements pour lesquels on a un billet.
 * Toucher une ligne ouvre le billet ; le titre mène à l'onglet Billets.
 * Sans billet à venir : invitation à explorer (et à se connecter pour un
 * visiteur), comme l'état vide de la référence.
 */
export function SectionVosEvenementsBillets() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { lignes, numero, pret } = useVosEvenements();

  // Rien tant que les billets ne sont pas lus : évite un état vide fugace
  if (!pret) return null;

  return (
    <Animated.View entering={FadeInDown.duration(450)} style={styles.section}>
      <Pressable
        onPress={() => router.push("/billets")}
        accessibilityRole="button"
        accessibilityLabel="Vos événements : voir tous mes billets"
        hitSlop={8}
        style={styles.enTete}
      >
        <Text style={styles.titre} accessibilityRole="header">
          Vos événements
        </Text>
        <Icone nom="chevronDroite" couleur={COULEURS.texteSecondaire} taille={18} />
      </Pressable>

      {lignes.length > 0 ? (
        <View style={styles.liste}>
          {lignes.map(({ groupe, evenement }) => {
            const nombre = groupe.billets.length;
            const delai = formaterDelaiRelatif(evenement.dateDebut);
            return (
              <LigneEvenement
                key={groupe.commande}
                evenement={evenement}
                etiquette={`${nombre} billet${nombre > 1 ? "s" : ""}`}
                signal={{
                  texte: delai.charAt(0).toUpperCase() + delai.slice(1),
                  couleur: COULEURS.texteSecondaire,
                }}
                quand={`${formaterDateCourte(evenement.dateDebut)} · ${formaterHeure(evenement.dateDebut)}`}
                onPress={() =>
                  router.push({
                    pathname: "/billet/[commande]",
                    params: { commande: groupe.commande },
                  })
                }
              />
            );
          })}
        </View>
      ) : (
        <View style={styles.vide}>
          <View style={styles.tuile}>
            <Icone nom="billet" couleur={COULEURS.texteSecondaire} taille={28} />
          </View>
          <View style={styles.texteVide}>
            <Text style={styles.message}>
              Tu n&apos;as aucun événement prévu. Explore les événements
              ci-dessous et réserve ta prochaine sortie.
            </Text>
            {numero === null && (
              <Pressable
                onPress={() => router.push("/connexion")}
                accessibilityRole="button"
                hitSlop={8}
              >
                <Text style={styles.lien}>Me connecter pour retrouver mes billets</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </Animated.View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  section: {
    gap: 14,
  },
  enTete: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    color: COULEURS.texte,
  },
  liste: {
    gap: 16,
  },
  vide: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  tuile: {
    width: 72,
    height: 72,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  texteVide: {
    flex: 1,
    gap: 6,
  },
  message: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 14,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 14,
    color: COULEURS.violetClair,
  },
}));
