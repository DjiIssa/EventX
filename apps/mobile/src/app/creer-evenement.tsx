import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { FormulaireEvenement } from "@/components/creation/FormulaireEvenement";
import { SuccesCreation } from "@/components/creation/SuccesCreation";
import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { Icone } from "@/components/ui/Icone";
import { DEGRADE_ACCENT, ESPACEMENTS, LARGEUR_MAX_CONTENU, TYPOGRAPHIE } from "@/constants/theme";
import { useSession } from "@/hooks/useSession";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { partagerEvenement } from "@/lib/partage";
import {
  creerEvenement,
  modifierEvenement,
  teinteAuHasard,
  trouverEvenementCree,
} from "@/services/creationEvenements";
import {
  brouillonDepuisEvenement,
  brouillonVierge,
  deplacerDebut,
  erreursBrouillon,
} from "@eventx/shared/utils/creation";
import type { BrouillonEvenement } from "@eventx/shared/types/creation";
import type { Evenement } from "@eventx/shared/types/evenement";

// Après une connexion lancée depuis le bouton de l'Accueil, cet écran a
// remplacé tout l'historique (terminerAuthentification) : on retombe alors
// sur l'Accueil au lieu d'un retour impossible.
function quitter() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

/**
 * Création (ou modification, avec `?id=`) d'un événement, présentée en
 * fenêtre (feuille sur iOS) au-dessus de l'Accueil, d'après CreaEvent.mp4.
 * Le ✓ en haut à droite enregistre ; tant que le formulaire est incomplet,
 * il reste estompé et, touché, signale ce qui manque.
 *
 * Tout compte peut créer (décision du 2026-12-08) ; un invité est envoyé
 * vers la connexion par le bouton de l'Accueil, avant d'arriver ici.
 * SIMULATION : voir services/creationEvenements.ts.
 */
export default function EcranCreerEvenement() {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { statut, profil } = useSession();
  const defilement = useRef<ScrollViewInstance>(null);

  // Modification : seulement un événement que ce profil a créé
  const [existant] = useState<Evenement | null>(() => {
    const trouve = id ? trouverEvenementCree(id) : null;
    return trouve && trouve.creation?.creePar === profil?.id ? trouve : null;
  });
  const [brouillon, setBrouillon] = useState<BrouillonEvenement>(
    () => (existant && brouillonDepuisEvenement(existant)) || brouillonVierge(),
  );
  const [teinte] = useState(() => existant?.couleurAmbiance ?? teinteAuHasard());
  const [maintenant] = useState(() => new Date().toISOString());
  const [verifier, setVerifier] = useState(false); // erreurs affichées après un premier essai
  const [envoi, setEnvoi] = useState(false);
  const [echec, setEchec] = useState(false);
  const [resultat, setResultat] = useState<Evenement | null>(null);
  const [modifie, setModifie] = useState(false);

  const erreurs = erreursBrouillon(brouillon);
  const valide = erreurs.length === 0;
  const champsEnErreur = new Set(verifier ? erreurs.map((e) => e.champ) : []);

  // L'événement tel qu'il sera créé, pour l'affiche générée de l'aperçu
  const apercu: Evenement = {
    id: "apercu",
    titre: brouillon.titre.trim() || "Ton événement",
    artistes: [],
    categorie: brouillon.categorie ?? "conference",
    genres: [],
    dateDebut: brouillon.dateDebut,
    ouverturePortes: brouillon.dateDebut,
    lieu: brouillon.lieu ?? { nom: "", quartier: "", ville: "", pays: "CI", capacite: 0 },
    prixMinimum: 0,
    placesTotales: 0,
    placesRestantes: 1,
    description: brouillon.description,
    couleurAmbiance: teinte,
    affiche: brouillon.affiche,
    aLaUne: false,
  };

  function modifier(modification: Partial<BrouillonEvenement>) {
    setModifie(true);
    setEchec(false);
    setBrouillon((actuel) => ({ ...actuel, ...modification }));
  }

  function fermer() {
    if (!modifie || resultat) {
      quitter();
      return;
    }
    const message = existant ? "Tes modifications seront perdues." : "Ce que tu as saisi sera perdu.";
    if (Platform.OS === "web") {
      if (globalThis.confirm?.(`Abandonner ? ${message}`) ?? true) quitter();
      return;
    }
    Alert.alert("Abandonner ?", message, [
      { text: "Continuer", style: "cancel" },
      { text: "Abandonner", style: "destructive", onPress: () => quitter() },
    ]);
  }

  async function enregistrer() {
    if (envoi) return;
    if (!valide) {
      setVerifier(true);
      defilement.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    if (!profil) return;
    setEnvoi(true);
    setEchec(false);
    try {
      const evenement = existant
        ? await modifierEvenement(existant.id, brouillon, profil)
        : await creerEvenement(brouillon, profil, teinte);
      setResultat(evenement);
    } catch {
      setEchec(true);
    } finally {
      setEnvoi(false);
    }
  }

  function voirEvenement(evenement: Evenement) {
    // Modification : on revient sur la page de l'événement, déjà ouverte
    if (existant && router.canGoBack()) {
      quitter();
      return;
    }
    quitter();
    router.push({ pathname: "/evenements/[id]", params: { id: evenement.id } });
  }

  const titre = existant ? "Modifier l'événement" : "Créer un événement";

  // Session lue au démarrage : rien à afficher tant qu'elle n'est pas connue
  if (statut === "verification") {
    return (
      <SafeAreaView style={styles.ecran}>
        <ActivityIndicator color={COULEURS.texteSecondaire} style={styles.attente} />
      </SafeAreaView>
    );
  }

  // Arrivée sans être connecté (lien direct) ou id inconnu : on explique
  if (statut !== "connecte" || !profil || (id && !existant)) {
    const connecte = statut === "connecte" && profil;
    return (
      <SafeAreaView style={styles.ecran}>
        <EnTete titre={titre} onFermer={() => quitter()} />
        <View style={styles.bloque}>
          <Text style={styles.titreBloque}>
            {connecte ? "Événement introuvable" : "Connecte-toi pour créer un événement"}
          </Text>
          <Text style={styles.texteBloque}>
            {connecte
              ? "Tu ne peux modifier que les événements que tu as créés sur ce téléphone."
              : "Ton événement sera rattaché à ton compte, pour que tu puisses le modifier."}
          </Text>
          {!connecte && (
            <BoutonPrincipal
              libelle="Me connecter"
              onPress={() =>
                router.replace({ pathname: "/connexion", params: { retour: "/creer-evenement" } })
              }
            />
          )}
        </View>
      </SafeAreaView>
    );
  }

  if (resultat) {
    return (
      <SafeAreaView style={styles.ecran}>
        <EnTete titre="" onFermer={() => quitter()} />
        <Animated.View entering={FadeIn.duration(250)} style={styles.succes}>
          <SuccesCreation
            evenement={resultat}
            modification={existant !== null}
            onVoir={() => voirEvenement(resultat)}
            onInviter={() => partagerEvenement(resultat)}
          />
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.ecran}>
      <EnTete
        titre={titre}
        onFermer={fermer}
        droite={
          <Pressable
            onPress={enregistrer}
            accessibilityRole="button"
            accessibilityLabel={existant ? "Enregistrer les modifications" : "Créer l'événement"}
            accessibilityState={{ busy: envoi }}
            hitSlop={6}
            style={({ pressed }) => [styles.valider, !valide && styles.validerEstompe, pressed && styles.presse]}
          >
            {valide && (
              <LinearGradient
                colors={DEGRADE_ACCENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.degrade}
              />
            )}
            {envoi ? (
              <ActivityIndicator color={COULEURS.texteBoutonPrincipal} />
            ) : (
              <Icone
                nom="coche"
                couleur={valide ? COULEURS.texteBoutonPrincipal : COULEURS.texteSecondaire}
                taille={22}
              />
            )}
          </Pressable>
        }
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={defilement}
          contentContainerStyle={styles.contenu}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {verifier && !valide && (
            <View style={styles.alerte} accessibilityRole="alert">
              <Text style={styles.titreAlerte}>Il manque quelques informations</Text>
              {erreurs.map((erreur) => (
                <Text key={erreur.champ} style={styles.texteAlerte}>
                  · {erreur.message}
                </Text>
              ))}
            </View>
          )}
          {echec && (
            <View style={styles.alerte} accessibilityRole="alert">
              <Text style={styles.titreAlerte}>L&apos;enregistrement n&apos;a pas abouti</Text>
              <Text style={styles.texteAlerte}>Vérifie ta connexion et réessaie.</Text>
            </View>
          )}
          <FormulaireEvenement
            brouillon={brouillon}
            apercu={apercu}
            maintenant={maintenant}
            champsEnErreur={champsEnErreur}
            onChange={modifier}
            onDebut={(debut) => {
              setModifie(true);
              setBrouillon((actuel) => deplacerDebut(actuel, debut));
            }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function EnTete({
  titre,
  onFermer,
  droite,
}: {
  titre: string;
  onFermer: () => void;
  droite?: ReactNode;
}) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  return (
    <View style={styles.enTete}>
      <Pressable
        onPress={onFermer}
        accessibilityRole="button"
        accessibilityLabel="Fermer"
        hitSlop={6}
        style={({ pressed }) => [styles.rond, pressed && styles.presse]}
      >
        <Icone nom="croix" couleur={COULEURS.texte} taille={20} />
      </Pressable>
      <Text style={styles.titre} accessibilityRole="header" numberOfLines={1}>
        {titre}
      </Text>
      {droite ?? <View style={styles.rondVide} />}
    </View>
  );
}

const TAILLE_ROND = 42;

const useStyles = creerStyles((COULEURS) => ({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fondSombre2,
  },
  flex: {
    flex: 1,
  },
  attente: {
    marginTop: ESPACEMENTS.xxl,
  },
  enTete: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.sm,
    paddingHorizontal: 16,
    paddingTop: ESPACEMENTS.sm + 4,
    paddingBottom: ESPACEMENTS.sm,
  },
  titre: {
    flex: 1,
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 17,
    color: COULEURS.texte,
  },
  rond: {
    width: TAILLE_ROND,
    height: TAILLE_ROND,
    borderRadius: TAILLE_ROND / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.fondChamp,
  },
  rondVide: {
    width: TAILLE_ROND,
  },
  valider: {
    width: TAILLE_ROND,
    height: TAILLE_ROND,
    borderRadius: TAILLE_ROND / 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: COULEURS.fondChamp,
  },
  validerEstompe: {
    opacity: 0.8,
  },
  degrade: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  presse: {
    opacity: 0.7,
  },
  contenu: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: ESPACEMENTS.sm,
    paddingBottom: ESPACEMENTS.xxl,
  },
  alerte: {
    gap: 4,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COULEURS.erreur,
  },
  titreAlerte: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: 14,
    color: COULEURS.erreur,
  },
  texteAlerte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 13,
    color: COULEURS.texte,
  },
  bloque: {
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    gap: ESPACEMENTS.md,
    padding: ESPACEMENTS.lg,
  },
  titreBloque: {
    fontFamily: TYPOGRAPHIE.interfaceExtraGras,
    fontSize: 20,
    color: COULEURS.texte,
  },
  texteBloque: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: 15,
    lineHeight: 21,
    color: COULEURS.texteSecondaire,
  },
  succes: {
    flex: 1,
    width: "100%",
    maxWidth: LARGEUR_MAX_CONTENU,
    alignSelf: "center",
    paddingHorizontal: ESPACEMENTS.lg,
    paddingBottom: ESPACEMENTS.lg,
  },
}));
