import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { EcranAchat } from "@/components/achat/EcranAchat";
import { FeuillePartage } from "@/components/evenements/FeuillePartage";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { EtatChargement, EtatErreur } from "@/components/ui/EtatRequete";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useCommande } from "@/hooks/useBilletterie";
import { useEvenement } from "@/hooks/useEvenements";
import { formaterMontant } from "@eventx/shared/utils/format";
import { creerStyles } from "@/hooks/useTheme";
import { vibrerSucces } from "@/lib/vibration";

/**
 * Paiement confirmé : la preuve (référence, moyen, canal du reçu) passe avant
 * les félicitations. Affiché UNIQUEMENT sur statut « confirmé » renvoyé par le
 * serveur : la commande est relue, jamais déduite de l'écran précédent.
 */
export default function EcranConfirmation() {
  const styles = useStyles();
  const { id, reference } = useLocalSearchParams<{ id: string; reference: string }>();
  const commande = useCommande(reference);
  const evenement = useEvenement(id);
  const confirme = commande.donnees?.statut === "confirme";
  const [partage, setPartage] = useState(false);

  // Petite vibration de réussite, une fois, quand le serveur confirme
  useEffect(() => {
    if (confirme) vibrerSucces();
  }, [confirme]);

  if (commande.chargement) {
    return (
      <EcranAchat>
        <EtatChargement />
      </EcranAchat>
    );
  }
  if (commande.erreur) {
    return (
      <EcranAchat>
        <EtatErreur message={commande.erreur} onReessayer={commande.recharger} />
      </EcranAchat>
    );
  }
  if (!commande.donnees || commande.donnees.statut !== "confirme") {
    // Les autres statuts (attente, refus, à vérifier, expiré) ont leurs écrans
    // B7 à B10 du design, pris en charge par un autre développeur.
    return (
      <EcranAchat>
        <EtatErreur
          message="Nous n'avons pas pu confirmer ce paiement. Rien n'est affiché comme payé."
          onReessayer={() => router.replace("/")}
        />
      </EcranAchat>
    );
  }

  const donnees = commande.donnees;

  return (
    <EcranAchat>
      <ScrollView contentContainerStyle={styles.contenu}>
        <View style={styles.pastille} accessible={false}>
          <Text style={styles.coche}>✓</Text>
        </View>

        <Text style={styles.titre} accessibilityRole="header">
          Paiement confirmé
        </Text>
        <Text style={styles.sousTitre}>
          Tes billets sont prêts : {donnees.resume}. Ils sont dans « Billets ».
        </Text>

        <View style={styles.carte}>
          <Ligne etiquette="Référence" valeur={donnees.reference} technique />
          <Ligne
            etiquette="Payé par"
            valeur={`${donnees.moyenLibelle} · ${formaterMontant(donnees.montant)} FCFA`}
          />
          <Ligne etiquette="Reçu" valeur="Envoyé par SMS" accent />
        </View>

        <View style={styles.boutons}>
          <BoutonPrincipal libelle="Voir mes billets" onPress={() => router.replace("/billets")} />
          {/* Le partage porte sur l'événement, jamais sur le billet ni son QR */}
          {evenement.donnees && (
            <BoutonSecondaire libelle="Partager l'événement" onPress={() => setPartage(true)} />
          )}
        </View>
      </ScrollView>
      {evenement.donnees && (
        <FeuillePartage
          visible={partage}
          onFermer={() => setPartage(false)}
          evenement={evenement.donnees}
        />
      )}
    </EcranAchat>
  );
}

function Ligne({
  etiquette,
  valeur,
  technique = false,
  accent = false,
}: {
  etiquette: string;
  valeur: string;
  technique?: boolean;
  accent?: boolean;
}) {
  const styles = useStyles();
  return (
    <View style={styles.ligne}>
      <Text style={styles.etiquette}>{etiquette}</Text>
      <Text
        style={[
          styles.valeur,
          technique && styles.valeurTechnique,
          accent && styles.valeurAccent,
        ]}
      >
        {valeur}
      </Text>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  contenu: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.lg,
  },
  pastille: {
    width: 88,
    height: 88,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.accent,
    boxShadow: `0px 0px 40px ${COULEURS.lueurViolette}`,
  },
  coche: {
    color: COULEURS.texte,
    fontSize: TAILLES_POLICE.geant,
    fontFamily: TYPOGRAPHIE.interfaceGras,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titre,
    textAlign: "center",
  },
  sousTitre: {
    textAlign: "center",
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
  },
  carte: {
    alignSelf: "stretch",
    gap: ESPACEMENTS.ms,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.separateur,
    backgroundColor: COULEURS.fondCarte,
  },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: ESPACEMENTS.md,
  },
  etiquette: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
  },
  valeur: {
    flexShrink: 1,
    textAlign: "right",
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
  },
  valeurTechnique: {
    fontFamily: TYPOGRAPHIE.techniqueGras,
  },
  valeurAccent: {
    color: COULEURS.violetClair,
  },
  boutons: {
    alignSelf: "stretch",
    gap: ESPACEMENTS.ms,
    marginTop: ESPACEMENTS.sm,
  },
}));
