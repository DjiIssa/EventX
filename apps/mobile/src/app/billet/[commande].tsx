import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";

import { EcranAchat } from "@/components/achat/EcranAchat";
import { BilletPapier } from "@/components/billets/BilletPapier";
import { BoutonRetour } from "@/components/ui/BoutonRetour";
import { EcranIntrouvable } from "@/components/ui/EcranIntrouvable";
import { EtatChargement, EtatErreur } from "@/components/ui/EtatRequete";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useGroupeBillets } from "@/hooks/useMesBillets";
import { useLuminositeMax } from "@/hooks/useLuminositeMax";
import { creerStyles } from "@/hooks/useTheme";

const MARGE_LATERALE = ESPACEMENTS.md;

/**
 * « Mon billet » : un billet par page, on glisse vers le suivant. La
 * luminosité est poussée au maximum pendant l'affichage. Le QR est statique
 * (jeton signé par le serveur) : pas de renouvellement, pas de transfert, pas
 * d'Apple Wallet tant que ces fonctions n'existent pas côté serveur.
 */
export default function EcranMonBillet() {
  const styles = useStyles();
  const { commande } = useLocalSearchParams<{ commande: string }>();
  const groupe = useGroupeBillets(commande);
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  useLuminositeMax();

  const largeurPage = Math.min(width, LARGEUR_MAX_CONTENU);
  const largeurBillet = largeurPage - MARGE_LATERALE * 2;

  if (groupe.chargement) {
    return (
      <EcranAchat>
        <EtatChargement />
      </EcranAchat>
    );
  }
  if (groupe.erreur) {
    return (
      <EcranAchat>
        <EtatErreur message={groupe.erreur} onReessayer={groupe.recharger} />
      </EcranAchat>
    );
  }
  if (!groupe.donnees) return <EcranIntrouvable />;

  const { billets, evenement } = groupe.donnees;

  return (
    <EcranAchat>
      <View style={styles.entete}>
        <BoutonRetour />
        <Text style={styles.titre} accessibilityRole="header">
          Mon billet
        </Text>
        <View style={styles.espace} />
      </View>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        // onScroll (et non onMomentumScrollEnd) : seul il est émis partout,
        // y compris dans le navigateur ; l'indicateur suit le billet affiché.
        onScroll={(e) =>
          setPage(Math.round(e.nativeEvent.contentOffset.x / largeurPage))
        }
        scrollEventThrottle={16}
        style={styles.pages}
      >
        {billets.map((billet, index) => (
          <ScrollView
            key={billet.id}
            style={{ width: largeurPage }}
            contentContainerStyle={styles.page}
            showsVerticalScrollIndicator={false}
          >
            <BilletPapier
              billet={billet}
              evenement={evenement}
              rang={index + 1}
              total={billets.length}
              largeur={largeurBillet}
            />
          </ScrollView>
        ))}
      </ScrollView>

      {billets.length > 1 && (
        <View style={styles.indice} accessibilityLiveRegion="polite">
          <View style={styles.points}>
            {billets.map((billet, index) => (
              <View
                key={billet.id}
                style={[styles.point, index === page && styles.pointActif]}
              />
            ))}
          </View>
          <Text style={styles.texteIndice}>
            Billet {page + 1} sur {billets.length} · glisse pour afficher le suivant
          </Text>
        </View>
      )}
    </EcranAchat>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  entete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.sm,
  },
  titre: {
    color: COULEURS.texte,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.bouton,
  },
  espace: {
    width: 40,
  },
  pages: {
    flex: 1,
  },
  page: {
    paddingHorizontal: MARGE_LATERALE,
    paddingVertical: ESPACEMENTS.sm,
  },
  indice: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.md,
  },
  points: {
    flexDirection: "row",
    gap: ESPACEMENTS.sm,
  },
  point: {
    width: 8,
    height: 8,
    borderRadius: RAYONS.pilule,
    backgroundColor: COULEURS.bordureChamp,
  },
  pointActif: {
    backgroundColor: COULEURS.violetClair,
  },
  texteIndice: {
    color: COULEURS.texteSecondaire,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
  },
}));
