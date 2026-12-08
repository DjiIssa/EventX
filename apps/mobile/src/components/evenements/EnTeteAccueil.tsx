import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { FeuilleDate } from "@/components/evenements/FeuilleDate";
import { FeuilleLocalisation } from "@/components/evenements/FeuilleLocalisation";
import { Drapeau } from "@/components/ui/Drapeau";
import { Icone } from "@/components/ui/Icone";
import { TYPOGRAPHIE } from "@/constants/theme";
import { usePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import { useSession } from "@/hooks/useSession";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterDepuisJour } from "@eventx/shared/utils/format";
import { libelleLocalisation } from "@eventx/shared/utils/localisation";

/**
 * Haut de l'Accueil : drapeau et lieu à gauche (ouvre le choix de la
 * localisation), notifications et avatar à droite ; juste dessous, la date à
 * partir de laquelle les événements sont listés (ouvre le calendrier).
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
  const { profil } = useSession();
  const initiale = profil?.nom.trim().charAt(0).toUpperCase() ?? "";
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

      <Pressable
        onPress={() => setChoixDateOuvert(true)}
        accessibilityRole="button"
        accessibilityLabel={`Date : ${date}. Choisir une date`}
        style={({ pressed }) => [styles.pastilleDate, pressed && styles.presse]}
      >
        <Icone nom="calendrier" couleur={COULEURS.texteSecondaire} taille={15} />
        <Text style={styles.texteDate}>{date}</Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      <FeuilleLocalisation visible={choixVilleOuvert} onFermer={() => setChoixVilleOuvert(false)} />
      <FeuilleDate visible={choixDateOuvert} onFermer={() => setChoixDateOuvert(false)} />
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  bloc: {
    gap: 12,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  ville: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  nomVille: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 24,
    color: COULEURS.texte,
  },
  chevron: {
    fontSize: 13,
    color: COULEURS.texteSecondaire,
  },
  pastilleDate: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
    backgroundColor: COULEURS.fondChamp,
  },
  // Police de l'interface (plus Space Mono) : lisible, cohérente avec l'accueil
  texteDate: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: 13,
    color: COULEURS.texte,
  },
  presse: {
    opacity: 0.7,
  },
  boutonRond: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
    borderRadius: 23,
    padding: 2,
    borderWidth: 1,
    borderColor: COULEURS.bordureChamp,
  },
  avatar: {
    flex: 1,
    borderRadius: 21,
    backgroundColor: COULEURS.fondChamp,
    alignItems: "center",
    justifyContent: "center",
  },
  initiale: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 17,
    color: COULEURS.texte,
  },
}));
