import type { TabTriggerSlotProps } from "expo-router/ui";
import { useEffect, useRef, type ComponentRef, type Ref } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import {
  useBulleOnglets,
  type MesureOnglet,
} from "@/components/navigation/BulleOnglets";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { vibrerSelection } from "@/lib/vibration";

// Hauteur occupée par la barre flottante : marge à réserver en bas des écrans
export const HAUTEUR_BARRE_ONGLETS = 64;

// expo-router 58 type encore le ref en RefAttributes<View>, incompatible avec
// les types stricts de React Native 0.88 (View y est une fonction) : on le
// retype vers l'instance de Pressable, qui reçoit ce ref.
type PropsSlot = Omit<TabTriggerSlotProps, "ref"> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
};

type PropsBouton = PropsSlot & {
  route: string; // même valeur que le href du TabTrigger (glissement sur la barre)
  icone: NomIcone;
  libelle: string;
  badge?: number; // pastille de nombre sur l'icône (ex. billets à venir)
};

const RESSORT_ICONE = { damping: 12, stiffness: 220, mass: 0.7 };
const RESSORT_PRESSION = { damping: 18, stiffness: 320 };

/**
 * Onglet : icône et libellé dessous (libellés rendus visibles le 2026-12-08,
 * refonte P0 : une icône seule oblige à deviner), violets quand l'onglet est
 * actif. Interactif : l'onglet s'enfonce sous le doigt, et l'icône active saute
 * légèrement puis reste un peu plus grande, posée sur un halo violet.
 */
export function BoutonOnglet({
  route,
  icone,
  libelle,
  badge,
  isFocused,
  onPressIn,
  onPressOut,
  ...props
}: PropsBouton) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const reduire = useReducedMotion();
  const couleur = isFocused ? COULEURS.violetClair : COULEURS.texteSecondaire;

  // La bulle suit l'onglet actif : on lui donne sa position dès qu'il est
  // mesuré et chaque fois qu'il devient actif.
  const bulle = useBulleOnglets();
  const mesure = useRef<MesureOnglet | null>(null);

  // 0 = inactif, 1 = actif (anime icône, halo et libellé)
  const actif = useSharedValue(isFocused ? 1 : 0);
  const pression = useSharedValue(1);

  useEffect(() => {
    if (!mesure.current) return;
    bulle?.enregistrer(route, mesure.current, Boolean(isFocused));
    if (isFocused) bulle?.deplacerVers(mesure.current);
  }, [isFocused, bulle, route]);

  useEffect(() => {
    const cible = isFocused ? 1 : 0;
    if (reduire) {
      actif.set(cible);
      return;
    }
    // Petit saut à l'activation (dépasse puis revient), retour doux sinon
    actif.set(
      isFocused
        ? withSequence(
            withTiming(1.35, { duration: 140 }),
            withSpring(1, RESSORT_ICONE),
          )
        : withSpring(0, RESSORT_ICONE),
    );
  }, [isFocused, reduire, actif]);

  const styleOnglet = useAnimatedStyle(() => ({
    transform: [{ scale: pression.get() }],
  }));

  // L'icône grandit sur place ; le libellé dessous ne bouge pas
  const styleIcone = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.12 * actif.get() }],
  }));

  const styleHalo = useAnimatedStyle(() => ({
    opacity: Math.min(1, actif.get()) * 0.9,
    transform: [{ scale: 0.6 + 0.4 * Math.min(1, actif.get()) }],
  }));

  return (
    <Pressable
      {...props}
      onPressIn={(evenement) => {
        if (!isFocused) vibrerSelection();
        if (!reduire) pression.set(withSpring(0.9, RESSORT_PRESSION));
        onPressIn?.(evenement);
      }}
      onPressOut={(evenement) => {
        pression.set(withSpring(1, RESSORT_PRESSION));
        onPressOut?.(evenement);
      }}
      onLayout={(evenement) => {
        const { x, y, width, height } = evenement.nativeEvent.layout;
        mesure.current = { x, y, largeur: width, hauteur: height };
        bulle?.enregistrer(route, mesure.current, Boolean(isFocused));
        if (isFocused) bulle?.deplacerVers(mesure.current);
      }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={badge ? `${libelle}, ${badge} à venir` : libelle}
      style={styles.onglet}
    >
      <Animated.View style={[styles.contenuOnglet, styleOnglet]}>
        <View style={styles.zoneIcone}>
          <Animated.View
            pointerEvents="none"
            style={[styles.haloIcone, styleHalo]}
          />
          <Animated.View style={styleIcone}>
            <Icone nom={icone} couleur={couleur} taille={24} />
          </Animated.View>
          {badge !== undefined && badge > 0 && (
            <View style={styles.badge}>
              <Text style={styles.texteBadge}>{badge > 9 ? "9+" : badge}</Text>
            </View>
          )}
        </View>
        <Text style={[styles.libelle, { color: couleur }]} numberOfLines={1}>
          {libelle}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

// L'ancien bouton central « Scan » est archivé dans `src/fonc_obsolete/BoutonScan.tsx`.

export const useStylesBarre = creerStyles((COULEURS) => ({
  barre: {
    position: "absolute",
    left: 16,
    right: 16,
    height: HAUTEUR_BARRE_ONGLETS,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: ESPACEMENTS.sm,
    borderRadius: HAUTEUR_BARRE_ONGLETS / 2,
    boxShadow: `0px 10px 30px ${COULEURS.ombreBarre}`,
  },
}));

const useStyles = creerStyles((COULEURS) => ({
  onglet: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.xs,
    height: "100%",
  },
  contenuOnglet: {
    alignItems: "center",
    justifyContent: "center",
    gap: ESPACEMENTS.xs,
  },
  zoneIcone: {
    width: 30,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  haloIcone: {
    position: "absolute",
    width: 26,
    height: 26,
    borderRadius: RAYONS.pilule,
    backgroundColor: COULEURS.lueurViolette,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -6,
    minWidth: 17,
    height: 17,
    paddingHorizontal: ESPACEMENTS.xs,
    borderRadius: RAYONS.pilule,
    borderWidth: 2,
    borderColor: COULEURS.fondBarre,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.accent,
  },
  libelle: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    lineHeight: 15,
  },
  texteBadge: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 10, // hors échelle : chiffre du badge
    lineHeight: 11,
    color: COULEURS.blanc,
    fontVariant: ["tabular-nums"],
  },
}));
