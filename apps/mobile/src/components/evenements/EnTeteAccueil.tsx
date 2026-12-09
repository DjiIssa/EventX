import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { FeuilleDate } from "@/components/evenements/FeuilleDate";
import { FeuilleLocalisation } from "@/components/evenements/FeuilleLocalisation";
import { Drapeau } from "@/components/ui/Drapeau";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { usePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import { useSession } from "@/hooks/useSession";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterDepuisJour } from "@eventx/shared/utils/format";
import { libelleLocalisation } from "@eventx/shared/utils/localisation";

/**
 * Haut de l'Accueil : drapeau et lieu à gauche (ouvre le choix de la
 * localisation), notifications et avatar à droite ; juste dessous, la date
 * à partir de laquelle les événements sont listés (ouvre le calendrier) et,
 * au bout de la même ligne, « + Créer » (création d'événement). Ce bouton
 * remplace le bouton flottant le 2026-12-08 (refonte P0 : il masquait le bas
 * des listes) ; un troisième rond sur la première ligne tronquait le nom du
 * pays (« Côte d'Iv… »), d'où sa place sur la ligne de la date.
 * Références : context/design/GlissementSelecteur.mp4 et date.jpeg (2026-12-07).
 * La recherche n'est plus ici : elle s'ouvre depuis le cercle Recherche de
 * la barre d'onglets (2026-11-22).
 */
export function EnTeteAccueil() {
  const [choixVilleOuvert, setChoixVilleOuvert] = useState(false);
  const [choixDateOuvert, setChoixDateOuvert] = useState(false);
  const { localisation, jour } = usePreferencesAcheteur();
  const lieu = libelleLocalisation(localisation);
  const date = jour ? formaterDepuisJour(jour) : "Aujourd'hui";
  const COULEURS = useCouleurs();
  const styles = useStyles();
  // Avatar : initiale du nom si on la connaît, sinon le pictogramme profil
  // (jamais d'image vide ou hachurée qui ressemble à un chargement raté)
  const { profil, statut } = useSession();
  const initiale = profil?.nom.trim().charAt(0).toUpperCase() ?? "";

  // Tout compte peut créer (2026-12-08) ; un invité se connecte d'abord,
  // puis arrive directement sur la création
  function creerEvenement() {
    if (statut === "connecte") router.push("/creer-evenement");
    else if (statut === "invite") {
      router.push({ pathname: "/connexion", params: { retour: "/creer-evenement" } });
    }
  }
  return (
    <View style={styles.bloc}>
      <View style={styles.ligne}>
        <Pressable
          onPress={() => setChoixVilleOuvert(true)}
          accessibilityRole="button"
          accessibilityLabel={`Localisation : ${lieu}. Changer de localisation`}
          hitSlop={6}
          style={styles.ville}
        >
          <Drapeau pays={localisation.pays} taille={30} />
          <Text style={styles.nomVille} numberOfLines={1}>
            {lieu}
          </Text>
          <Text style={styles.chevron}>▾</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push("/notifications")}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          style={styles.boutonRond}
        >
          <Icone nom="cloche" couleur={COULEURS.texte} taille={18} />
        </Pressable>
        <Pressable
          onPress={() => router.push("/profil")}
          accessibilityRole="button"
          accessibilityLabel="Mon profil"
        >
          {/* Contour neutre : le violet est réservé aux actions principales */}
          <View style={styles.contourAvatar}>
            <View style={styles.avatar}>
              {initiale ? (
                <Text style={styles.initiale}>{initiale}</Text>
              ) : (
                <Icone nom="profil" couleur={COULEURS.texteSecondaire} taille={20} />
              )}
            </View>
          </View>
        </Pressable>
      </View>

      <View style={styles.ligneDate}>
        <Pressable
          onPress={() => setChoixDateOuvert(true)}
          accessibilityRole="button"
          accessibilityLabel={`Date : ${date}. Choisir une date`}
          style={({ pressed }) => [styles.pastille, pressed && styles.presse]}
        >
          <Icone nom="calendrier" couleur={COULEURS.texteSecondaire} taille={15} />
          <Text style={styles.texteDate}>{date}</Text>
          <Text style={styles.chevron}>▾</Text>
        </Pressable>
        <Pressable
          onPress={creerEvenement}
          accessibilityRole="button"
          accessibilityLabel="Créer un événement"
          hitSlop={4}
          style={({ pressed }) => [styles.pastille, pressed && styles.presse]}
        >
          <Icone nom="plus" couleur={COULEURS.texte} taille={15} />
          <Text style={styles.texteDate}>Créer</Text>
        </Pressable>
      </View>

      <FeuilleLocalisation visible={choixVilleOuvert} onFermer={() => setChoixVilleOuvert(false)} />
      <FeuilleDate visible={choixDateOuvert} onFermer={() => setChoixDateOuvert(false)} />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: ESPACEMENTS.ms,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
  },
  ville: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
  },
  nomVille: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.titres,
    fontSize: TAILLES_POLICE.titreSection,
    color: COULEURS.texte,
  },
  chevron: {
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  ligneDate: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.ms,
  },
  // Même pastille pour la date et « Créer » : le violet reste réservé à
  // l'action principale d'un écran (acheter)
  pastille: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.sm,
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
  },
  // Police de l'interface (plus Space Mono) : lisible, cohérente avec l'accueil
  texteDate: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
  presse: {
    opacity: 0.7,
  },
  boutonRond: {
    width: 44,
    height: 44,
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: COULEURS.ombreCarte,
  },
  contourAvatar: {
    width: 46,
    height: 46,
    borderRadius: RAYONS.pilule,
    padding: ESPACEMENTS.xxs,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
  },
  avatar: {
    flex: 1,
    borderRadius: RAYONS.pilule,
    backgroundColor: COULEURS.fondChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  initiale: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreCarte,
    color: COULEURS.texte,
  },
}));
