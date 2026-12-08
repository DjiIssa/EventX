import { Pressable, ScrollView, Text, View } from "react-native";

import { PuceRetirable } from "@/components/recherche/Puces";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TYPOGRAPHIE } from "@/constants/theme";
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
    gap: 6,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: COULEURS.texte,
  },
  compte: {
    fontFamily: TYPOGRAPHIE.technique,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COULEURS.texteSecondaire,
  },
  // Les pastilles défilent jusqu'aux bords de l'écran
  defilement: {
    marginHorizontal: -20,
  },
  puces: {
    gap: ESPACEMENTS.sm,
    paddingHorizontal: 20,
  },
  boutonFiltres: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 38,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RAYONS.bouton,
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
    fontSize: 13,
    color: COULEURS.texte,
  },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.violetClair,
  },
  nombreBadge: {
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: 11,
    color: COULEURS.texteBoutonPrincipal,
  },
}));
