import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ApercuLieu } from "@/components/decouvrir/ApercuLieu";
import { BoutonCarte, TAILLE_BOUTON_CARTE } from "@/components/decouvrir/BoutonCarte";
import { CARTE_DISPONIBLE, CarteDecouverte } from "@/components/decouvrir/CarteDecouverte";
import { ListeDecouverte } from "@/components/decouvrir/ListeDecouverte";
import { FeuilleLocalisation } from "@/components/evenements/FeuilleLocalisation";
import { espaceBarreOnglets } from "@/components/navigation/espaceOnglets";
import { BarreEtat } from "@/components/ui/BarreEtat";
import { ESPACEMENTS, LARGEUR_MAX_CONTENU, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useEvenementsDeLaLocalisation } from "@/hooks/useEvenements";
import { creerStyles } from "@/hooks/useTheme";
import { grouperParLieu } from "@eventx/shared/utils/carte";

type Mode = "carte" | "liste";

/**
 * Découvrir : carte des événements de la ville choisie (inspirée de la
 * référence Luma : affiches posées sur la carte), avec un mode liste qui
 * montre aussi les événements sans position exacte. Sur le web, liste seule.
 * Toucher un lieu ouvre son aperçu ; la pastille du haut change de ville.
 */
export default function EcranDecouvrir() {
  const styles = useStyles();
  const marges = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>(CARTE_DISPONIBLE ? "carte" : "liste");
  const [selection, setSelection] = useState<string | null>(null);
  const [choixVilleOuvert, setChoixVilleOuvert] = useState(false);
  // lieu : la ville choisie, ou le pays entier (« Tout »)
  const { lieu, evenements, donnees, chargement, erreur, recharger } =
    useEvenementsDeLaLocalisation();

  // La carte montre tous les lieux connus (vus du globe) ; ceux de la ville
  // choisie cadrent la caméra. Les événements sans position restent ceux de
  // la ville (pastille vers la liste, qui reste celle de la ville).
  const { groupes } = grouperParLieu(donnees ?? []);
  const { groupes: groupesVille, sansPosition } = grouperParLieu(evenements);
  // Dérivé : un lieu qui n'est plus affiché n'est plus sélectionné
  const groupeSelectionne = groupes.find((groupe) => groupe.cle === selection) ?? null;
  const vide = !chargement && !erreur && evenements.length === 0;

  // Repères verticaux : sous la barre du haut, au-dessus de la barre d'onglets
  const haut = marges.top + 8;
  const basCommandes = espaceBarreOnglets(marges.bottom, 12) + 14;
  const enCarte = mode === "carte" && CARTE_DISPONIBLE;

  return (
    <View style={styles.ecran}>
      <BarreEtat />

      {enCarte ? (
        <>
          <CarteDecouverte
            groupes={groupes}
            cadrage={groupesVille.map((groupe) => groupe.coordonnees)}
            ville={lieu}
            selection={groupeSelectionne?.cle ?? null}
            onSelection={setSelection}
            basCommandes={basCommandes}
          />

          {/* Messages posés sur la carte : erreur, ville vide, événements hors carte */}
          {(erreur !== null || vide) && (
            <View style={[styles.bandeau, { top: haut + TAILLE_BOUTON_CARTE + 12 }]}>
              <Text style={styles.texteBandeau}>
                {erreur ?? `Aucun événement à ${lieu} pour le moment.`}
              </Text>
              {erreur !== null ? (
                <Pressable onPress={recharger} accessibilityRole="button" hitSlop={8}>
                  <Text style={styles.lien}>Réessayer</Text>
                </Pressable>
              ) : null}
            </View>
          )}
          {sansPosition.length > 0 && !groupeSelectionne && (
            <Pressable
              onPress={() => setMode("liste")}
              accessibilityRole="button"
              accessibilityHint="Ouvre la liste de tous les événements"
              style={[styles.pastille, { bottom: basCommandes + 6 }]}
            >
              <Text style={styles.textePastille}>
                + {sansPosition.length} sans position exacte
              </Text>
            </Pressable>
          )}
          {groupeSelectionne && (
            <ApercuLieu
              groupe={groupeSelectionne}
              bas={basCommandes - 8}
              onFermer={() => setSelection(null)}
            />
          )}
        </>
      ) : (
        <ListeDecouverte
          evenements={evenements}
          ville={lieu}
          premierChargement={chargement && donnees === null}
          vide={vide}
          erreur={erreur}
          onReessayer={recharger}
          onChangerLieu={() => setChoixVilleOuvert(true)}
          haut={haut + TAILLE_BOUTON_CARTE + 20}
          bas={basCommandes + 16}
          note={
            CARTE_DISPONIBLE
              ? undefined
              : "La carte des événements est disponible dans l'application iOS et Android."
          }
        />
      )}

      {/* Barre du haut : ville (comme l'accueil) et bascule carte / liste */}
      <View style={[styles.barreHaut, { top: haut }]}>
        <Pressable
          onPress={() => setChoixVilleOuvert(true)}
          accessibilityRole="button"
          accessibilityLabel={`Découvrir à ${lieu}. Changer de localisation`}
          style={styles.pastilleVille}
        >
          <Text style={styles.titre} accessibilityRole="header">
            Découvrir
          </Text>
          <Text style={styles.ville} numberOfLines={1}>
            {lieu} ▾
          </Text>
        </Pressable>
        {CARTE_DISPONIBLE && (
          <BoutonCarte
            icone={enCarte ? "liste" : "carte"}
            libelle={enCarte ? "Afficher la liste" : "Afficher la carte"}
            onPress={() => {
              setSelection(null);
              setMode(enCarte ? "liste" : "carte");
            }}
          />
        )}
      </View>

      <FeuilleLocalisation
        visible={choixVilleOuvert}
        onFermer={() => setChoixVilleOuvert(false)}
      />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  barreHaut: {
    position: "absolute",
    left: 16,
    right: 16,
    maxWidth: LARGEUR_MAX_CONTENU - 32,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.ms,
  },
  pastilleVille: {
    flexShrink: 1,
    height: TAILLE_BOUTON_CARTE,
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.ml,
    borderRadius: TAILLE_BOUTON_CARTE / 2,
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
    backgroundColor: COULEURS.fondBarre,
    boxShadow: `0px 8px 22px ${COULEURS.ombreBarre}`,
  },
  titre: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  ville: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texteSecondaire,
  },
  bandeau: {
    position: "absolute",
    left: 16,
    right: 16,
    gap: ESPACEMENTS.sm,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
    backgroundColor: COULEURS.fondBarre,
  },
  texteBandeau: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.violetClair,
  },
  pastille: {
    position: "absolute",
    left: 16,
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.sm,
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: COULEURS.bordureBoutonContour,
    backgroundColor: COULEURS.fondBarre,
  },
  textePastille: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
}));
