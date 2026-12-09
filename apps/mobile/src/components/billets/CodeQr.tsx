import { memo, useMemo } from "react";
import { StyleSheet, View } from "react-native";

import { PALETTES, RAYONS } from "@/constants/theme";
import { motifQr, TAILLE_REPERE } from "@/lib/qr";

// Couleurs figées, quel que soit le thème : un QR doit rester sombre sur
// blanc pour être lu. Les accents sont des teintes FONCÉES de la marque
// (violet 800, fuchsia 700) : en niveaux de gris, elles restent nettement du
// côté sombre (≈ 67 et 85 sur 255, seuil des scanners ≈ 128). Le violet vif
// de l'interface (#8B5CF6, ≈ 124) serait trop clair pour un module de QR.
const COULEUR_MODULES = PALETTES.sombre.fondSombre2;
const COULEUR_FOND = PALETTES.sombre.blanc;
const ACCENT_VIOLET = "#5B21B6";
const ACCENT_FUCHSIA = "#A21CAF";

const MARGE_MODULES = 4; // zone de silence exigée par la norme QR (4 modules)
const DIAMETRE_POINT = 0.88; // en fraction de module : les points ne se touchent pas

interface Props {
  jeton: string;
  taille?: number; // côté en px, marge blanche (zone de silence) comprise
  libelle: string; // pour les lecteurs d'écran
}

/**
 * QR code du billet, stylisé (2026-11-23) : modules en points ronds, repères
 * de position en anneaux à centre violet, quelques points violet et fuchsia
 * foncés. Seul le dessin change : le contenu encodé (jeton signé par le
 * serveur) et sa validation côté serveur sont identiques au QR carré
 * d'avant (archivé : src/fonc_obsolete/CodeQrCarre.tsx). Dessiné en vues :
 * aucun module natif, fonctionne dans Expo Go.
 */
export const CodeQr = memo(function CodeQr({ jeton, taille = 220, libelle }: Props) {
  const motif = useMemo(() => motifQr(jeton), [jeton]);
  const module = taille / (motif.taille + MARGE_MODULES * 2);
  const diametre = module * DIAMETRE_POINT;
  const retrait = (module - diametre) / 2;
  const fin = motif.taille - TAILLE_REPERE; // ligne ou colonne des repères bas et droite

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={libelle}
      style={[styles.cadre, { width: taille, height: taille }]}
    >
      {motif.points.map(({ ligne, colonne, accent }) => (
        <View
          key={`${ligne}-${colonne}`}
          style={{
            position: "absolute",
            left: (colonne + MARGE_MODULES) * module + retrait,
            top: (ligne + MARGE_MODULES) * module + retrait,
            width: diametre,
            height: diametre,
            borderRadius: diametre / 2,
            backgroundColor: accent
              ? (ligne + colonne) % 2 === 0
                ? ACCENT_VIOLET
                : ACCENT_FUCHSIA
              : COULEUR_MODULES,
          }}
        />
      ))}

      <Repere ligne={0} colonne={0} module={module} />
      <Repere ligne={0} colonne={fin} module={module} />
      <Repere ligne={fin} colonne={0} module={module} />
    </View>
  );
});

/**
 * Repère de position arrondi, aux dimensions exactes de la norme : anneau
 * de 7 modules d'épaisseur 1, blanc de 1 module, centre plein de 3 modules.
 * Les proportions 1:1:3:1:1, que cherchent les scanners, sont conservées.
 */
function Repere({ ligne, colonne, module }: { ligne: number; colonne: number; module: number }) {
  const cote = TAILLE_REPERE * module;
  const centre = 3 * module;
  return (
    <View
      style={{
        position: "absolute",
        left: (colonne + MARGE_MODULES) * module,
        top: (ligne + MARGE_MODULES) * module,
        width: cote,
        height: cote,
        borderRadius: cote / 2,
        borderWidth: module,
        borderColor: COULEUR_MODULES,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: centre,
          height: centre,
          borderRadius: centre / 2,
          backgroundColor: ACCENT_VIOLET,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Fond blanc pur : un QR doit rester sombre sur blanc pour être lu
  cadre: {
    backgroundColor: COULEUR_FOND,
    borderRadius: RAYONS.petit,
    overflow: "hidden",
  },
});
