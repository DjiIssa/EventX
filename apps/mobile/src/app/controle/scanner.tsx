import { useCameraPermissions } from "expo-camera";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { DerniersScans } from "@/components/controle/DerniersScans";
import { EcranControle } from "@/components/controle/EcranControle";
import { EcranVerdict } from "@/components/controle/EcranVerdict";
import { EntetePoste } from "@/components/controle/EntetePoste";
import {
  BandeauHorsLigne,
  EtatAccesNonAutorise,
  EtatCameraRefusee,
} from "@/components/controle/EtatsControle";
import { SaisieManuelle } from "@/components/controle/SaisieManuelle";
import { ViseurCamera } from "@/components/controle/ViseurCamera";
import { EtatChargement } from "@/components/ui/EtatRequete";
import {
  COULEURS,
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { useMissionControle } from "@/hooks/useMissionControle";
import { useSessionControle } from "@/hooks/useSessionControle";
import { formaterMontant } from "@eventx/shared/utils/format";

type Mode = "scan" | "saisie" | "historique";

/**
 * Scanner (E2) et ses états : verdict plein écran (E3 à E6), sans réseau
 * (E7), saisie manuelle (E8), accès non autorisé (E9), caméra refusée. Chaque
 * lecture est envoyée au serveur, qui rend le verdict ; sans réseau, rien
 * n'est validé.
 */
export default function EcranScanner() {
  const { invitation, porte } = useLocalSearchParams<{ invitation: string; porte: string }>();
  const mission = useMissionControle(invitation);
  const session = useSessionControle(invitation, porte);
  const [mode, setMode] = useState<Mode>("scan");
  const [permission, demanderPermission] = useCameraPermissions();

  // La caméra n'existe pas dans le navigateur de développement : saisie manuelle
  const cameraDisponible = Platform.OS !== "web";

  useEffect(() => {
    if (cameraDisponible && permission && !permission.granted && permission.canAskAgain) {
      demanderPermission();
    }
  }, [cameraDisponible, permission, demanderPermission]);

  if (session.etat === "acces-refuse") {
    return (
      <EcranControle>
        <EtatAccesNonAutorise />
      </EcranControle>
    );
  }
  if (mission.etat.statut === "chargement") {
    return (
      <EcranControle>
        <EtatChargement />
      </EcranControle>
    );
  }
  if (mission.etat.statut !== "ok") {
    return (
      <EcranControle>
        <EtatAccesNonAutorise
          numero={mission.etat.statut === "acces-refuse" ? mission.etat.numeroConnecte : undefined}
        />
      </EcranControle>
    );
  }

  const { evenementTitre, portes } = mission.etat.mission;
  const libellePorte = portes.find((p) => p.lettre === porte)?.libelle ?? "";

  function verifierSaisie(code: string) {
    setMode("scan");
    session.soumettre(code);
  }

  if (mode === "saisie") {
    return (
      <EcranControle>
        <SaisieManuelle onRetour={() => setMode("scan")} onVerifier={verifierSaisie} />
        {session.etat === "verdict" && session.resultat && (
          <EcranVerdict verdict={session.resultat.verdict} onContinuer={session.continuer} />
        )}
      </EcranControle>
    );
  }
  if (mode === "historique") {
    return (
      <EcranControle>
        <DerniersScans scans={session.recents} onRetour={() => setMode("scan")} />
      </EcranControle>
    );
  }

  const horsLigne = session.etat === "hors-ligne";
  const cameraRefusee = cameraDisponible && permission !== null && !permission.granted && !permission.canAskAgain;

  return (
    <EcranControle>
      <View style={styles.ecran}>
        <EntetePoste
          porte={porte}
          titre={evenementTitre}
          sousTitre={`Porte ${porte} · ${libellePorte}`}
          enLigne={!horsLigne}
        />

        {horsLigne && <BandeauHorsLigne onReessayer={session.reessayer} />}

        <View style={styles.camera}>
          {cameraRefusee ? (
            <EtatCameraRefusee onSaisie={() => setMode("saisie")} />
          ) : cameraDisponible && permission?.granted ? (
            <ViseurCamera actif={session.etat === "pret"} onLecture={session.soumettre} />
          ) : (
            <View style={styles.sansCamera}>
              <Text style={styles.texteSansCamera}>
                {cameraDisponible
                  ? "Autorise la caméra pour lire les billets."
                  : "La caméra n'est pas disponible ici : utilise la saisie d'un code."}
              </Text>
            </View>
          )}
          {session.etat === "verification" && (
            <View style={styles.verification} accessibilityLiveRegion="polite">
              <Text style={styles.texteVerification}>Vérification…</Text>
            </View>
          )}
        </View>

        <View style={styles.compteurs}>
          <Compteur etiquette="Entrés à cette porte" valeur={formaterMontant(session.compteurs.entres)} />
          <Compteur etiquette="Refusés" valeur={formaterMontant(session.compteurs.refuses)} />
        </View>

        <View style={styles.actions}>
          <Action libelle="Saisir un code" principal onPress={() => setMode("saisie")} />
          <Action libelle="Derniers scans" onPress={() => setMode("historique")} />
        </View>
      </View>

      {session.etat === "verdict" && session.resultat && (
        <EcranVerdict verdict={session.resultat.verdict} onContinuer={session.continuer} />
      )}
    </EcranControle>
  );
}

function Compteur({ etiquette, valeur }: { etiquette: string; valeur: string }) {
  return (
    <View style={styles.compteur} accessible accessibilityLabel={`${etiquette} : ${valeur}`}>
      <Text style={styles.etiquetteCompteur}>{etiquette}</Text>
      <Text style={styles.valeurCompteur}>{valeur}</Text>
    </View>
  );
}

function Action({
  libelle,
  principal = false,
  onPress,
}: {
  libelle: string;
  principal?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.action, principal && styles.actionPrincipale]}
    >
      <Text style={styles.texteAction}>{libelle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    gap: ESPACEMENTS.sm + ESPACEMENTS.xs,
    padding: ESPACEMENTS.md,
  },
  camera: {
    flex: 1,
  },
  sansCamera: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: ESPACEMENTS.lg,
    borderRadius: RAYONS.carte,
    backgroundColor: "#1E1829",
  },
  texteSansCamera: {
    textAlign: "center",
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  verification: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RAYONS.carte,
    backgroundColor: "rgba(19, 15, 27, 0.7)",
  },
  texteVerification: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  compteurs: {
    flexDirection: "row",
    gap: ESPACEMENTS.sm,
  },
  compteur: {
    flex: 1,
    gap: 2,
    padding: ESPACEMENTS.sm + ESPACEMENTS.xs,
    borderRadius: RAYONS.champ - 4,
    backgroundColor: "#221B2E",
  },
  etiquetteCompteur: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 11,
  },
  valeurCompteur: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.titre - 6,
  },
  actions: {
    flexDirection: "row",
    gap: ESPACEMENTS.sm,
  },
  // 56 px de haut : utilisables avec un pouce et des gants
  action: {
    flex: 1,
    height: 56,
    borderRadius: RAYONS.carte - 4,
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
    alignItems: "center",
    justifyContent: "center",
  },
  actionPrincipale: {
    borderColor: COULEURS.blanc,
  },
  texteAction: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.corps,
  },
});
