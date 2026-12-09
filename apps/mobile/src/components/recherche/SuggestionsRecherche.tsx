import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { AfficheEvenement } from "@/components/evenements/AfficheEvenement";
import {
  AvatarArtiste,
  LigneSuggestion,
  PictoLieu,
  TAILLE_VISUEL_SUGGESTION,
} from "@/components/recherche/LigneSuggestion";
import { Icone } from "@/components/ui/Icone";
import { Squelette } from "@/components/ui/Squelette";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { useSuggestions } from "@/hooks/useRecherche";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { formaterDateCourte } from "@eventx/shared/utils/format";

interface Props {
  saisie: string;
  // Artiste, lieu ou « Voir les résultats » : lance la recherche sur ce texte
  onRechercher: (texte: string) => void;
}

const pluriel = (nombre: number, mot: string) => `${nombre} ${mot}${nombre > 1 ? "s" : ""}`;

/**
 * Résultats typés pendant la saisie (maquette A4) : artistes, événements,
 * lieux, la partie saisie en gras. La page Artiste (A10) n'existe pas
 * encore : un artiste ou un lieu lance la recherche sur son nom.
 */
export function SuggestionsRecherche({ saisie, onRechercher }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { donnees, chargement, erreur, recharger } = useSuggestions(saisie);

  if (erreur) {
    return (
      <View style={styles.etat}>
        <Text style={styles.texteEtat}>{erreur}</Text>
        <Pressable onPress={recharger} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.lien}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  const rienTrouve =
    donnees !== null &&
    donnees.total === 0 &&
    donnees.artistes.length === 0 &&
    donnees.lieux.length === 0;

  // Pas de « aucun résultat » qui clignote pendant qu'une frappe est en route
  if (!donnees || (rienTrouve && chargement)) return <SqueletteSuggestions />;

  if (rienTrouve) {
    return (
      <View style={styles.etat} accessibilityLiveRegion="polite">
        <Text style={styles.titreEtat}>Aucun résultat pour « {donnees.texte} »</Text>
        <Text style={styles.texteEtat}>
          Vérifie l&apos;orthographe, ou essaie un nom d&apos;artiste, de salle ou de quartier.
        </Text>
      </View>
    );
  }

  const { texte } = donnees;

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={styles.contenu}
    >
      {donnees.artistes.length > 0 && (
        <Groupe titre={donnees.artistes.length > 1 ? "Artistes" : "Artiste"}>
          {donnees.artistes.map((artiste) => (
            <LigneSuggestion
              key={artiste.nom}
              visuel={<AvatarArtiste nom={artiste.nom} />}
              titre={artiste.nom}
              requete={texte}
              sousTitre={`${pluriel(artiste.datesAVenir, "date")} à venir`}
              accessibilityLabel={`${artiste.nom}, artiste, ${pluriel(artiste.datesAVenir, "date")} à venir`}
              onPress={() => onRechercher(artiste.nom)}
            />
          ))}
        </Groupe>
      )}

      {donnees.evenements.length > 0 && (
        <Groupe titre={donnees.evenements.length > 1 ? "Événements" : "Événement"}>
          {donnees.evenements.map((evenement) => {
            const detail = `${formaterDateCourte(evenement.dateDebut)} · ${evenement.lieu.nom}`;
            return (
              <LigneSuggestion
                key={evenement.id}
                visuel={<AfficheEvenement evenement={evenement} compacte style={styles.vignette} />}
                titre={evenement.titre}
                requete={texte}
                sousTitre={detail}
                accessibilityLabel={`${evenement.titre}, ${detail}`}
                onPress={() =>
                  router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } })
                }
              />
            );
          })}
        </Groupe>
      )}

      {donnees.lieux.length > 0 && (
        <Groupe titre={donnees.lieux.length > 1 ? "Lieux" : "Lieu"}>
          {donnees.lieux.map((lieu) => (
            <LigneSuggestion
              key={`${lieu.nom}|${lieu.quartier}`}
              visuel={<PictoLieu />}
              titre={`${lieu.nom}, ${lieu.quartier}`}
              requete={texte}
              sousTitre={pluriel(lieu.evenements, "événement")}
              accessibilityLabel={`${lieu.nom}, ${lieu.quartier}, ${pluriel(lieu.evenements, "événement")}`}
              onPress={() => onRechercher(lieu.nom)}
            />
          ))}
        </Groupe>
      )}

      {donnees.total > 0 && (
        <Pressable
          onPress={() => onRechercher(saisie)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.toutVoir, pressed && styles.presse]}
        >
          <Text style={styles.texteToutVoir} numberOfLines={1}>
            Voir {donnees.total > 1 ? `les ${donnees.total} résultats` : "le résultat"} pour «{" "}
            {saisie.trim()} »
          </Text>
          <Icone nom="chevron" couleur={COULEURS.violetClair} taille={18} />
        </Pressable>
      )}
    </ScrollView>
  );
}

function Groupe({ titre, children }: { titre: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.groupe}>
      <Text style={styles.titreGroupe} accessibilityRole="header">
        {titre.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

function SqueletteSuggestions() {
  const styles = useStyles();
  return (
    <View style={[styles.contenu, styles.squelettes]}>
      <Squelette style={styles.squeletteTitre} />
      {[0, 1, 2].map((index) => (
        <View key={index} style={styles.ligneSquelette}>
          <Squelette style={styles.vignette} />
          <View style={styles.textesSquelette}>
            <Squelette style={styles.squeletteLigne} />
            <Squelette style={styles.squeletteSousLigne} />
          </View>
        </View>
      ))}
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  contenu: {
    gap: ESPACEMENTS.lg,
    paddingHorizontal: ESPACEMENTS.ml,
    paddingTop: ESPACEMENTS.lg,
    paddingBottom: ESPACEMENTS.xxl,
  },
  groupe: {
    gap: ESPACEMENTS.xs,
  },
  titreGroupe: {
    marginBottom: ESPACEMENTS.sm,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    letterSpacing: 0.5,
    color: COULEURS.texteSecondaire,
  },
  vignette: {
    width: TAILLE_VISUEL_SUGGESTION,
    height: TAILLE_VISUEL_SUGGESTION,
    borderRadius: RAYONS.moyen,
  },
  toutVoir: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.sm,
    minHeight: 52,
    paddingHorizontal: ESPACEMENTS.md,
    borderRadius: RAYONS.moyen,
    borderWidth: 1,
    borderColor: COULEURS.bordureCarte,
    backgroundColor: COULEURS.bulleOnglet,
  },
  presse: {
    opacity: 0.8,
  },
  texteToutVoir: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texte,
  },
  etat: {
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingHorizontal: ESPACEMENTS.xl,
    paddingTop: ESPACEMENTS.xxl,
  },
  titreEtat: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: TAILLES_POLICE.titreCarte,
    color: COULEURS.texte,
    textAlign: "center",
  },
  texteEtat: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
    textAlign: "center",
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.violetClair,
  },
  squelettes: {
    gap: ESPACEMENTS.sm,
  },
  ligneSquelette: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.md,
    paddingVertical: ESPACEMENTS.sm,
  },
  textesSquelette: {
    flex: 1,
    gap: ESPACEMENTS.sm,
  },
  squeletteTitre: {
    width: 80,
    height: 10,
    marginBottom: ESPACEMENTS.sm,
  },
  squeletteLigne: {
    width: "70%",
    height: 14,
  },
  squeletteSousLigne: {
    width: "45%",
    height: 11,
  },
}));
