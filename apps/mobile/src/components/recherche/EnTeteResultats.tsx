import { Pressable, ScrollView, Text, View } from "react-native";

import { PuceRetirable } from "@/components/recherche/Puces";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { filtresActifs, libelleNombreEvenements, titreResultats } from "@eventx/shared/utils/recherche";
import type { CriteresRecherche, FiltresRecherche } from "@eventx/shared/types/recherche";

interface Props {
  criteres: CriteresRecherche;
  total: number | null; // null : premier chargement
  onOuvrirFiltres: () => void;
  onModifierFiltres: (filtres: FiltresRecherche) => void;
}

/**
 * Haut des résultats (maquette A6) : titre qui dit d'où l'on vient, nombre
 * de résultats, bouton Filtres et filtres actifs retirables un par un.
 */
export function EnTeteResultats({ criteres, total, onOuvrirFiltres, onModifierFiltres }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const actifs = filtresActifs(criteres.filtres);

  return (
    <View style={styles.bloc}>
      <View style={styles.titres}>
        <Text style={styles.titre} numberOfLines={2} accessibilityRole="header">
          {titreResultats(criteres)}
        </Text>
        <Text style={styles.compte} accessibilityLiveRegion="polite">
          {total === null ? "RECHERCHE…" : libelleNombreEvenements(total).toUpperCase()}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.defilement}
        contentContainerStyle={styles.puces}
      >
        <Pressable
          onPress={onOuvrirFiltres}
          accessibilityRole="button"
          accessibilityLabel={
            actifs.length > 0 ? `Filtres, ${actifs.length} actif${actifs.length > 1 ? "s" : ""}` : "Filtres"
          }
          style={({ pressed }) => [
            styles.boutonFiltres,
            actifs.length > 0 && styles.boutonFiltresActif,
            pressed && styles.presse,
          ]}
        >
          <Icone nom="filtres" couleur={COULEURS.texte} taille={16} />
          <Text style={styles.libelleFiltres}>Filtres</Text>
          {actifs.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.nombreBadge}>{actifs.length}</Text>
            </View>
          )}
        </Pressable>

        {actifs.map((actif) => (
          <PuceRetirable
            key={actif.cle}
            libelle={actif.libelle}
            onRetirer={() => onModifierFiltres(actif.sans)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: ESPACEMENTS.md,
    paddingTop: ESPACEMENTS.lg,
    paddingBottom: ESPACEMENTS.md,
  },
  titres: {
    gap: ESPACEMENTS.sm,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titre,
    lineHeight: 35,
    letterSpacing: -0.3,
    color: COULEURS.texte,
  },
  compte: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.5,
    color: COULEURS.texteSecondaire,
  },
  // Les pastilles défilent jusqu'aux bords de l'écran
  defilement: {
    marginHorizontal: -ESPACEMENTS.ml,
  },
  puces: {
    gap: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.ml,
  },
  boutonFiltres: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    minHeight: 38,
    paddingVertical: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
  },
  boutonFiltresActif: {
    borderColor: COULEURS.texte,
  },
  presse: {
    opacity: 0.75,
  },
  libelleFiltres: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: ESPACEMENTS.xs,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.accent,
  },
  nombreBadge: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.label,
    color: COULEURS.texteBoutonPrincipal,
    fontVariant: ["tabular-nums"],
  },
}));
