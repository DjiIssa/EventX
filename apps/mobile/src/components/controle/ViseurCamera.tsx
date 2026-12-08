import { CameraView } from "expo-camera";
import { StyleSheet, Text, View } from "react-native";

import {
  COULEURS,
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";

interface Props {
  actif: boolean; // false pendant un verdict : on ne lit plus rien
  onLecture: (donnees: string) => void;
}

const COTE_COIN = 34;

/**
 * Zone de lecture : flux caméra, coins du viseur et consigne. La lecture ne
 * décide de rien : elle transmet le contenu du QR, le serveur rend le verdict.
 */
export function ViseurCamera({ actif, onLecture }: Props) {
  return (
    <View style={styles.zone}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={actif ? ({ data }) => onLecture(data) : undefined}
        accessible={false}
      />
      <View style={styles.viseur} pointerEvents="none" accessible={false}>
        <View style={[styles.coin, styles.hautGauche]} />
        <View style={[styles.coin, styles.hautDroite]} />
        <View style={[styles.coin, styles.basGauche]} />
        <View style={[styles.coin, styles.basDroite]} />
      </View>
      <Text style={styles.consigne}>Vise le QR du billet</Text>
    </View>
  );
}

const EPAISSEUR = 4;

const styles = StyleSheet.create({
  zone: {
    flex: 1,
    overflow: "hidden",
    borderRadius: RAYONS.carte,
    backgroundColor: "#1E1829",
  },
  viseur: {
    ...StyleSheet.absoluteFill,
    margin: "18%",
  },
  coin: {
    position: "absolute",
    width: COTE_COIN,
    height: COTE_COIN,
    borderColor: COULEURS.blanc,
  },
  hautGauche: { top: 0, left: 0, borderTopWidth: EPAISSEUR, borderLeftWidth: EPAISSEUR },
  hautDroite: { top: 0, right: 0, borderTopWidth: EPAISSEUR, borderRightWidth: EPAISSEUR },
  basGauche: { bottom: 0, left: 0, borderBottomWidth: EPAISSEUR, borderLeftWidth: EPAISSEUR },
  basDroite: { bottom: 0, right: 0, borderBottomWidth: EPAISSEUR, borderRightWidth: EPAISSEUR },
  consigne: {
    position: "absolute",
    bottom: ESPACEMENTS.md,
    alignSelf: "center",
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.corps,
  },
});
