import { create } from "qrcode";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";

import { PALETTES } from "@/constants/theme";

/**
 * OBSOLÈTE (2026-11-23) : ancien QR du billet, en modules carrés, remplacé
 * par le QR stylisé (points ronds, repères ronds) de
 * `components/billets/CodeQr.tsx`. Même contenu encodé : seul le dessin a
 * changé. Autonome : il embarque son propre calcul (`dessinerQr`, retiré de
 * `lib/qr.ts`).
 */

interface SegmentQr {
  ligne: number;
  debut: number;
  longueur: number;
}

interface DessinQr {
  taille: number; // nombre de modules par côté
  segments: SegmentQr[]; // suites horizontales de modules sombres
}

/**
 * Calcule le QR code d'un texte (génération 100 % locale, aucune requête) et
 * le regroupe en segments horizontaux : bien moins de vues à dessiner qu'un
 * carré par module. Le QR ne contient qu'un jeton signé renvoyé par le
 * serveur : ce n'est pas une preuve de validité, seul le serveur tranche.
 */
function dessinerQr(texte: string): DessinQr {
  const { modules } = create(texte, { errorCorrectionLevel: "M" });
  const taille = modules.size;
  const segments: SegmentQr[] = [];

  for (let ligne = 0; ligne < taille; ligne++) {
    let debut = -1;
    for (let colonne = 0; colonne <= taille; colonne++) {
      const sombre = colonne < taille && modules.get(ligne, colonne) === 1;
      if (sombre && debut === -1) debut = colonne;
      if (!sombre && debut !== -1) {
        segments.push({ ligne, debut, longueur: colonne - debut });
        debut = -1;
      }
    }
  }
  return { taille, segments };
}

// Couleurs figées, quel que soit le thème : un QR doit rester sombre sur
// blanc pour être lu (le fond d'écran du thème clair est blanc)
const COULEUR_MODULES = PALETTES.sombre.fondSombre2;
const COULEUR_FOND = PALETTES.sombre.blanc;

interface Props {
  jeton: string;
  taille?: number; // côté en px, marge blanche (zone de silence) comprise
  libelle: string; // pour les lecteurs d'écran
}

const MARGE_MODULES = 2; // zone de silence autour du QR (la norme en demande 4)

/** QR code dessiné en vues (pas de module natif : fonctionne dans Expo Go). */
export function CodeQrCarre({ jeton, taille = 220, libelle }: Props) {
  const dessin = useMemo(() => dessinerQr(jeton), [jeton]);
  const module = taille / (dessin.taille + MARGE_MODULES * 2);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={libelle}
      style={[styles.cadre, { width: taille, height: taille }]}
    >
      {dessin.segments.map((segment) => (
        <View
          key={`${segment.ligne}-${segment.debut}`}
          style={{
            position: "absolute",
            left: (segment.debut + MARGE_MODULES) * module,
            top: (segment.ligne + MARGE_MODULES) * module,
            width: segment.longueur * module,
            height: module,
            backgroundColor: COULEUR_MODULES,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Fond blanc pur : un QR doit rester noir sur blanc pour être lu
  cadre: {
    backgroundColor: COULEUR_FOND,
    borderRadius: 8,
    overflow: "hidden",
  },
});
