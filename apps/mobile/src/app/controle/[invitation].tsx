import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { EcranControle } from "@/components/controle/EcranControle";
import {
  EtatAccesNonAutorise,
} from "@/components/controle/EtatsControle";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { EtatChargement, EtatErreur } from "@/components/ui/EtatRequete";
import {
  COULEURS,
  ESPACEMENTS,
  RAYONS,
  TAILLES_POLICE,
  TYPOGRAPHIE,
} from "@/constants/theme";
import { COULEURS_VERDICT } from "@/constants/verdicts";
import { useMissionControle } from "@/hooks/useMissionControle";
import { formaterDateCourte, formaterMontant } from "@eventx/shared/utils/format";

/**
 * Prise de poste (E1) : on n'arrive ici que par une invitation de
 * l'organisateur, rattachée à un événement (lien eventxapp://controle/…).
 * Un compte non désigné voit l'écran « accès non autorisé » : la vérification
 * est faite par le serveur, jamais par cet écran.
 */
export default function EcranPriseDePoste() {
  const { invitation } = useLocalSearchParams<{ invitation: string }>();
  const { etat, recharger } = useMissionControle(invitation);
  const [porteChoisie, setPorteChoisie] = useState<string | null>(null);

  if (etat.statut === "chargement") {
    return (
      <EcranControle>
        <EtatChargement />
      </EcranControle>
    );
  }
  if (etat.statut === "acces-refuse") {
    return (
      <EcranControle>
        <EtatAccesNonAutorise numero={etat.numeroConnecte} />
      </EcranControle>
    );
  }
  if (etat.statut === "erreur") {
    return (
      <EcranControle>
        <EtatErreur message="Impossible de charger la mission pour l'instant." onReessayer={recharger} />
      </EcranControle>
    );
  }

  const { mission } = etat;
  const porte = porteChoisie ?? mission.portes[0]?.lettre;

  return (
    <EcranControle>
      <View style={styles.ecran}>
        <Text style={styles.puce}>Mode contrôle</Text>

        <View style={styles.titres}>
          <Text style={styles.titre} accessibilityRole="header">
            {mission.evenementTitre}
          </Text>
          <Text style={styles.sousTitre}>
            {formaterDateCourte(mission.evenementDate)} · {mission.lieuNom} · désigné par{" "}
            {mission.organisateur}
          </Text>
        </View>

        <Text style={styles.etiquette}>Ta porte</Text>
        <View style={styles.portes} accessibilityRole="radiogroup">
          {mission.portes.map((p) => {
            const choisie = p.lettre === porte;
            return (
              <Pressable
                key={p.lettre}
                onPress={() => setPorteChoisie(p.lettre)}
                accessibilityRole="radio"
                accessibilityState={{ selected: choisie }}
                accessibilityLabel={`Porte ${p.lettre}, ${p.libelle}`}
                style={[styles.porte, choisie && styles.porteChoisie]}
              >
                <Text style={[styles.lettre, choisie && styles.lettreChoisie]}>{p.lettre}</Text>
                <Text style={[styles.libelle, choisie && styles.libelleChoisi]}>
                  {p.libelle}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.carte}>
          <Text style={styles.titreCarte}>Poste prêt</Text>
          <Ligne etiquette="Billets enregistrés" valeur={formaterMontant(mission.billetsEnregistres)} />
          <Ligne etiquette="Synchronisée" valeur={mission.synchroniseeA} />
          <Text style={styles.noteCarte}>
            Chaque billet est vérifié par le serveur au moment du scan : sans connexion, aucun
            billet n&apos;est validé.
          </Text>
        </View>

        <View style={styles.bas}>
          <BoutonPrincipal
            libelle={`Commencer à la porte ${porte}`}
            onPress={() =>
              router.push({
                pathname: "/controle/scanner",
                params: { invitation, porte },
              })
            }
            desactive={!porte}
          />
        </View>
      </View>
    </EcranControle>
  );
}

function Ligne({ etiquette, valeur }: { etiquette: string; valeur: string }) {
  return (
    <View style={styles.ligne}>
      <Text style={styles.texteLigne}>{etiquette}</Text>
      <Text style={styles.valeurLigne}>{valeur}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.md,
  },
  puce: {
    alignSelf: "flex-start",
    paddingHorizontal: ESPACEMENTS.ms,
    paddingVertical: ESPACEMENTS.xs,
    borderRadius: RAYONS.petit,
    overflow: "hidden",
    color: COULEURS.blanc,
    backgroundColor: "#2B2438",
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
  },
  titres: {
    gap: ESPACEMENTS.xs,
  },
  titre: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titreSection,
  },
  sousTitre: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  etiquette: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interfaceMoyen,
    fontSize: TAILLES_POLICE.corps,
  },
  portes: {
    flexDirection: "row",
    gap: ESPACEMENTS.sm,
  },
  porte: {
    flex: 1,
    alignItems: "center",
    gap: ESPACEMENTS.xxs,
    paddingVertical: ESPACEMENTS.md,
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
  },
  porteChoisie: {
    backgroundColor: COULEURS.blanc,
    borderColor: COULEURS.blanc,
  },
  lettre: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titre,
  },
  lettreChoisie: {
    color: COULEURS_VERDICT.encre,
  },
  libelle: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    textAlign: "center",
  },
  libelleChoisi: {
    color: COULEURS_VERDICT.encre,
  },
  carte: {
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    backgroundColor: "#221B2E",
  },
  titreCarte: {
    color: COULEURS.vert,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.corps,
  },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  texteLigne: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  valeurLigne: {
    color: COULEURS.blanc,
    fontFamily: TYPOGRAPHIE.techniqueGras,
    fontSize: TAILLES_POLICE.corps,
  },
  noteCarte: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    lineHeight: 17,
  },
  bas: {
    flex: 1,
    justifyContent: "flex-end",
  },
});
