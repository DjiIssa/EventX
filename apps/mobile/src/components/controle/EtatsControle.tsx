import { router } from "expo-router";
import { Linking, StyleSheet, Text, View } from "react-native";

import { Icone } from "@/components/ui/Icone";
import {
  COULEURS,
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { COULEURS_VERDICT } from "@/constants/verdicts";

function Bouton({
  libelle,
  onPress,
  plein = false,
}: {
  libelle: string;
  onPress: () => void;
  plein?: boolean;
}) {
  return (
    <Text
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.bouton, plein ? styles.boutonPlein : styles.boutonContour]}
    >
      {libelle}
    </Text>
  );
}

/** « Ce compte ne peut pas contrôler cet événement » : rien n'est validé. */
export function EtatAccesNonAutorise({ numero }: { numero?: string }) {
  return (
    <View style={styles.ecran}>
      <View style={styles.rond}>
        <Icone nom="profil" couleur={COULEURS.blanc} taille={28} />
      </View>
      <Text style={styles.titre} accessibilityRole="header">
        Ce compte ne peut pas contrôler cet événement
      </Text>
      <Text style={styles.texte}>
        L&apos;invitation a peut-être expiré, ou elle a été envoyée à un autre numéro.
        Demande à l&apos;organisateur de t&apos;ajouter depuis son espace.
      </Text>
      {numero && (
        <View style={styles.carte}>
          <Text style={styles.etiquette}>Connecté avec</Text>
          <Text style={styles.numero}>{numero}</Text>
        </View>
      )}
      <View style={styles.bas}>
        <Bouton plein libelle="Quitter le mode contrôle" onPress={() => router.replace("/")} />
      </View>
    </View>
  );
}

/** Caméra refusée : même gabarit, réglages à ouvrir, saisie manuelle possible. */
export function EtatCameraRefusee({ onSaisie }: { onSaisie: () => void }) {
  return (
    <View style={styles.ecran}>
      <Text style={styles.titre}>La caméra est désactivée</Text>
      <Text style={styles.texte}>
        Autorise la caméra dans les réglages pour lire les QR codes. La saisie manuelle
        reste toujours possible.
      </Text>
      <View style={styles.bas}>
        <Bouton plein libelle="Ouvrir les réglages" onPress={() => Linking.openSettings()} />
        <Bouton libelle="Saisir un code" onPress={onSaisie} />
      </View>
    </View>
  );
}

/**
 * Sans réseau, le mobile n'émet AUCUN verdict : un billet n'est jamais validé
 * uniquement sur le téléphone (deux scanners hors ligne pourraient valider le
 * même billet). Le scan reprend dès que le serveur répond.
 */
export function BandeauHorsLigne({ onReessayer }: { onReessayer: () => void }) {
  return (
    <View style={styles.bandeau} accessibilityRole="alert">
      <Text style={styles.texteBandeau}>
        Pas de connexion. Aucun billet ne peut être validé tant que le serveur ne répond
        pas : réessaie, ou oriente la personne vers un responsable.
      </Text>
      <Bouton libelle="Réessayer" onPress={onReessayer} />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    justifyContent: "center",
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.lg,
  },
  rond: {
    width: 56,
    height: 56,
    borderRadius: RAYONS.pilule,
    backgroundColor: "#2B2438",
    alignItems: "center",
    justifyContent: "center",
  },
  titre: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titreSection,
  },
  texte: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 21,
  },
  carte: {
    gap: ESPACEMENTS.xxs,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    backgroundColor: "#221B2E",
  },
  etiquette: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
  numero: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.sousTitre,
  },
  bas: {
    gap: ESPACEMENTS.sm,
    marginTop: ESPACEMENTS.md,
  },
  bouton: {
    overflow: "hidden",
    textAlign: "center",
    textAlignVertical: "center",
    paddingVertical: ESPACEMENTS.md,
    borderRadius: RAYONS.moyen,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  boutonPlein: {
    backgroundColor: COULEURS.blanc,
    color: COULEURS_VERDICT.encre,
  },
  boutonContour: {
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
    color: COULEURS.blanc,
  },
  bandeau: {
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.moyen,
    backgroundColor: "rgba(245, 181, 68, 0.14)",
    borderWidth: 1,
    borderColor: COULEURS.ambre,
  },
  texteBandeau: {
    color: COULEURS.ambre,
    fontFamily: TYPOGRAPHIE.interfaceMoyen,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
  },
});
