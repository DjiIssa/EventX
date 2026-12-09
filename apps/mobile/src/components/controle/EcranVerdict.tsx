import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { PictoVerdict } from "@/components/controle/PictoVerdict";
import { COULEURS, ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { COULEURS_VERDICT } from "@/constants/verdicts";
import type { MotifRefus, VerdictControle } from "@eventx/shared/types/controle";

const RETOUR_AUTOMATIQUE_MS = 1000; // le verdict « valide » repart seul

const MOTIFS: Record<MotifRefus, string> = {
  "autre-evenement": "Billet d'un autre événement",
  "code-inconnu": "Code inconnu",
  "billet-annule": "Billet annulé",
  "commande-remboursee": "Commande remboursée",
};

const MOTS = {
  valide: { mot: "VALIDE", couleur: COULEURS_VERDICT.valide, vibration: "1 vibration courte" },
  "deja-scanne": {
    mot: "DÉJÀ SCANNÉ",
    couleur: COULEURS_VERDICT.dejaScanne,
    vibration: "2 vibrations longues",
  },
  refuse: { mot: "REFUSÉ", couleur: COULEURS_VERDICT.refuse, vibration: "3 vibrations" },
  "autre-porte": {
    mot: "AUTRE PORTE",
    couleur: COULEURS_VERDICT.autrePorte,
    vibration: "2 vibrations courtes",
  },
} as const;

interface Props {
  verdict: VerdictControle;
  onContinuer: () => void;
}

/**
 * Verdict plein écran, lisible à un mètre : couleur pleine, pictogramme, mot
 * géant, détail et vibration distincte. Le verdict est celui du serveur ; cet
 * écran ne fait que l'afficher. « Valide » repart seul au bout d'une seconde ;
 * les autres attendent que le contrôleur confirme qu'il a lu.
 */
export function EcranVerdict({ verdict, onContinuer }: Props) {
  const { mot, couleur, vibration } = MOTS[verdict.type];
  const surOrange = verdict.type === "deja-scanne";
  const texte = surOrange ? COULEURS_VERDICT.encre : COULEURS.blanc;
  const automatique = verdict.type === "valide";

  const progression = useSharedValue(0);
  const reduire = useReducedMotion();

  // Dernière version de onContinuer, sans relancer le minuteur à chaque rendu
  const continuerRef = useRef(onContinuer);
  useEffect(() => {
    continuerRef.current = onContinuer;
  });

  useEffect(() => {
    if (!automatique) return;
    progression.set(
      withTiming(1, { duration: RETOUR_AUTOMATIQUE_MS, easing: Easing.linear }),
    );
    const minuteur = setTimeout(() => continuerRef.current(), RETOUR_AUTOMATIQUE_MS);
    return () => clearTimeout(minuteur);
  }, [automatique, progression]);

  const styleBarre = useAnimatedStyle(() => ({
    width: `${(reduire ? 1 : progression.get()) * 100}%`,
  }));

  return (
    <Pressable
      onPress={onContinuer}
      accessibilityRole="button"
      accessibilityLabel={`${mot}. Touche pour continuer`}
      accessibilityLiveRegion="assertive"
      style={[styles.ecran, { backgroundColor: couleur }]}
    >
      <SafeAreaView style={styles.contenu} edges={["top", "bottom"]}>
        <View style={styles.haut}>
          <PictoVerdict type={verdict.type} couleurFond={couleur} />
          <Text style={[styles.mot, { color: texte }]}>{mot}</Text>

          {verdict.type === "valide" && (
            <View style={styles.bloc}>
              <Text style={[styles.principal, { color: texte }]}>
                {verdict.categorie} · Porte {verdict.porte}
              </Text>
              <View style={[styles.filet, { backgroundColor: texte }]} />
              <Text style={[styles.titulaire, { color: texte }]}>{verdict.titulaire}</Text>
              <Text style={[styles.code, { color: texte }]}>
                {verdict.code} · {verdict.rang}
              </Text>
            </View>
          )}

          {verdict.type === "deja-scanne" && (
            <View style={styles.bloc}>
              <View style={styles.carteSombre}>
                <Text style={styles.etiquetteCarte}>Premier passage</Text>
                <Text style={styles.heureCarte}>
                  {verdict.premierPassage.heure} · Porte {verdict.premierPassage.porte}
                </Text>
                <Text style={styles.codeCarte}>
                  {verdict.categorie} · {verdict.code}
                </Text>
              </View>
              <Text style={[styles.consigne, { color: texte }]}>
                Ne laisse pas entrer. Oriente vers un responsable si la personne conteste.
              </Text>
            </View>
          )}

          {verdict.type === "refuse" && (
            <View style={styles.bloc}>
              <Text style={[styles.principal, { color: texte }]}>{MOTIFS[verdict.motif]}</Text>
              {verdict.detail && (
                <>
                  <View style={[styles.filet, { backgroundColor: texte }]} />
                  <Text style={[styles.code, { color: texte }]}>{verdict.detail}</Text>
                </>
              )}
            </View>
          )}

          {verdict.type === "autre-porte" && (
            <View style={styles.ligneAutrePorte}>
              <View style={styles.lettrePorte}>
                <Text style={[styles.lettre, { color: couleur }]}>{verdict.porteAttendue}</Text>
              </View>
              <Text style={[styles.consigne, styles.consigneAutrePorte, { color: texte }]}>
                Billet {verdict.categorie} valide, à faire entrer par la porte{" "}
                {verdict.porteAttendue}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bas}>
          <Text style={[styles.vibration, { color: texte }]}>{vibration}</Text>
          {automatique ? (
            <>
              <View style={styles.piste}>
                <Animated.View style={[styles.remplissage, styleBarre]} />
              </View>
              <Text style={[styles.consigneBas, { color: texte }]}>
                Retour au scanner dans 1 s · touche pour continuer
              </Text>
            </>
          ) : (
            <View
              style={[
                styles.bouton,
                { backgroundColor: surOrange ? COULEURS_VERDICT.encre : COULEURS.blanc },
              ]}
            >
              <Text
                style={[
                  styles.texteBouton,
                  { color: surOrange ? COULEURS.blanc : couleur },
                ]}
              >
                Billet suivant
              </Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ecran: {
    ...StyleSheet.absoluteFill,
  },
  contenu: {
    flex: 1,
    justifyContent: "space-between",
    padding: ESPACEMENTS.lg,
  },
  haut: {
    flex: 1,
    justifyContent: "center",
    gap: ESPACEMENTS.md,
  },
  mot: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.geant,
    letterSpacing: -1,
  },
  bloc: {
    gap: ESPACEMENTS.sm,
  },
  principal: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.titreCarte,
  },
  filet: {
    height: 1,
    opacity: 0.5,
  },
  titulaire: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  code: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: TAILLES_POLICE.label,
  },
  carteSombre: {
    gap: ESPACEMENTS.xxs,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    backgroundColor: COULEURS_VERDICT.encre,
  },
  etiquetteCarte: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  heureCarte: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreSection,
  },
  codeCarte: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: TAILLES_POLICE.label,
  },
  consigne: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
  },
  consigneAutrePorte: {
    flex: 1,
    fontSize: TAILLES_POLICE.bouton,
    lineHeight: 22,
  },
  ligneAutrePorte: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.md,
  },
  lettrePorte: {
    width: 64,
    height: 72,
    borderRadius: RAYONS.carte,
    backgroundColor: COULEURS.blanc,
    alignItems: "center",
    justifyContent: "center",
  },
  lettre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.geant,
  },
  bas: {
    gap: ESPACEMENTS.ms,
  },
  vibration: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: TAILLES_POLICE.label,
    opacity: 0.85,
  },
  piste: {
    height: 5,
    borderRadius: RAYONS.pilule,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    overflow: "hidden",
  },
  remplissage: {
    height: "100%",
    backgroundColor: COULEURS.blanc,
  },
  consigneBas: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  bouton: {
    height: 56,
    borderRadius: RAYONS.moyen,
    alignItems: "center",
    justifyContent: "center",
  },
  texteBouton: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
});
