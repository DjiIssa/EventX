import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, type Details, type Region } from "react-native-maps";

import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs, useNomTheme } from "@/hooks/useTheme";
import type { Coordonnees } from "@eventx/shared/types/evenement";

// Zoom de départ : quelques rues autour du lieu (≈ 900 m de haut)
const ECART_INITIAL = 0.008;

interface Props {
  coordonnees: Coordonnees;
  nomLieu: string;
}

/**
 * Vraie carte du lieu (react-native-maps) : Apple Maps sur iOS, Google Maps
 * sur Android, sans clé dans Expo Go. Zoom et déplacement libres ; dès que
 * l'acheteur s'éloigne, « Recentrer » le ramène au lieu. La version web est
 * dans CarteLieu.web.tsx (react-native-maps ne fonctionne pas sur le web).
 */
export function CarteLieu({ coordonnees, nomLieu }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const nomTheme = useNomTheme();
  const refCarte = useRef<MapView>(null);
  const [deplacee, setDeplacee] = useState(false);

  const regionLieu: Region = {
    ...coordonnees,
    latitudeDelta: ECART_INITIAL,
    longitudeDelta: ECART_INITIAL,
  };

  function surFinDeplacement(_region: Region, details: Details) {
    // Seuls les gestes de l'acheteur comptent, pas le recentrage animé
    if (details.isGesture) setDeplacee(true);
  }

  function recentrer() {
    refCarte.current?.animateToRegion(regionLieu, 400);
    setDeplacee(false);
  }

  return (
    <View style={styles.conteneur}>
      <MapView
        ref={refCarte}
        style={StyleSheet.absoluteFill}
        initialRegion={regionLieu}
        userInterfaceStyle={nomTheme === "clair" ? "light" : "dark"}
        loadingEnabled
        loadingBackgroundColor={COULEURS.fondChamp}
        loadingIndicatorColor={COULEURS.violetClair}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
        onRegionChangeComplete={surFinDeplacement}
        accessibilityLabel={`Carte autour de ${nomLieu}`}
      >
        <Marker
          coordinate={coordonnees}
          title={nomLieu}
          pinColor={COULEURS.violetVif}
          accessibilityLabel={nomLieu}
        />
      </MapView>

      {deplacee && (
        <Pressable
          onPress={recentrer}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Recentrer la carte sur ${nomLieu}`}
          style={({ pressed }) => [styles.recentrer, pressed && styles.presse]}
        >
          <Text style={styles.texteRecentrer}>Recentrer</Text>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    height: 200,
    backgroundColor: COULEURS.fondChamp,
  },
  recentrer: {
    position: "absolute",
    top: ESPACEMENTS.sm,
    right: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.sm + ESPACEMENTS.xs,
    paddingVertical: 6,
    borderRadius: RAYONS.bouton,
    backgroundColor: "rgba(8, 6, 12, 0.8)",
  },
  presse: {
    opacity: 0.7,
  },
  texteRecentrer: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
  },
}));
