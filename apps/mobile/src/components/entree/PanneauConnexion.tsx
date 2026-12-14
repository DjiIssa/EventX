import { Image } from "expo-image";
import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { Pressable, Text, View, type LayoutChangeEvent } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { BoutonVerre } from "@/components/ui/BoutonVerre";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { marquerBienvenueVue } from "@/services/premierLancement";

const ICONE_APPLE = require("@/assets/images/icones/apple.svg");
const ICONE_GOOGLE = require("@/assets/images/icones/google.svg");
const TAILLE_LOGO_SOCIAL = 20;

type Fournisseur = "Apple" | "Google";

interface Props {
  margeBas: number; // zone de sécurité du bas de l'écran
  onLayout?: (evenement: LayoutChangeEvent) => void;
}

/**
 * Panneau de choix de l'écran d'entrée (étape 2, 2026-12-14, d'après
 * context/design/Inscription.mp4) : numéro (parcours actuel, code WhatsApp),
 * email (connexion, et lien vers la création de compte), puis une
 * rangée Apple · Google · Invité, et les conditions d'utilisation.
 *
 * Apple et Google : affichés sur décision de l'utilisateur alors qu'aucune
 * route serveur n'existe encore (exception à la règle UX-02, voir AGENTS.md).
 * Un toucher le dit honnêtement, sous la rangée, et propose les deux voies
 * qui marchent. Message affiché dans la page (et non par Alert, qui ne
 * s'affiche pas sur le web), annoncé aux lecteurs d'écran.
 */
export function PanneauConnexion({ margeBas, onLayout }: Props) {
  const styles = useStyles();
  const COULEURS = useCouleurs();
  const [bientot, setBientot] = useState<Fournisseur | null>(null);

  function continuerAvecNumero() {
    void marquerBienvenueVue();
    // `push` : fermer la connexion ramène ici. Une fois connecté, l'accueil
    // remplace tout le parcours (retour "/").
    router.push({ pathname: "/connexion", params: { retour: "/" } });
  }

  function continuerAvecEmail() {
    void marquerBienvenueVue();
    router.push({ pathname: "/connexion-email", params: { retour: "/" } });
  }

  function explorer() {
    void marquerBienvenueVue();
    // `replace` : le retour arrière ne doit pas ramener à l'entrée
    router.replace("/");
  }

  return (
    <View style={[styles.panneau, { paddingBottom: margeBas + ESPACEMENTS.md }]} onLayout={onLayout}>
      <Text style={styles.texte}>
        Trouve les événements autour de toi, achète tes billets et retrouve-les au même endroit.
      </Text>

      <View style={styles.boutons}>
        <BoutonPrincipal libelle="Continuer avec mon numéro" onPress={continuerAvecNumero} />
        <BoutonVerre
          libelle="Continuer avec l'email"
          onPress={continuerAvecEmail}
          accessibilityHint="Connexion ou création de compte avec ton email"
        />
      </View>

      <View style={styles.rangee}>
        <BoutonRangee
          libelleAccessible="Continuer avec Apple"
          onPress={() => setBientot("Apple")}
        >
          <Image
            source={ICONE_APPLE}
            tintColor={COULEURS.blanc}
            style={styles.logoSocial}
            contentFit="contain"
            accessible={false}
          />
        </BoutonRangee>
        <BoutonRangee
          libelleAccessible="Continuer avec Google"
          onPress={() => setBientot("Google")}
        >
          <Image
            source={ICONE_GOOGLE}
            style={styles.logoSocial}
            contentFit="contain"
            accessible={false}
          />
        </BoutonRangee>
        <BoutonRangee
          libelleAccessible="Explorer en tant qu'invité"
          indice="Découvre les événements sans créer de compte"
          onPress={explorer}
        >
          <Icone nom="profil" couleur={COULEURS.blanc} taille={TAILLE_LOGO_SOCIAL} />
          <Text style={styles.libelleInvite}>Invité</Text>
        </BoutonRangee>
      </View>

      {bientot !== null && (
        <Text style={styles.bientot} accessibilityLiveRegion="polite" accessibilityRole="alert">
          La connexion avec {bientot} arrive bientôt. En attendant, continue avec ton numéro ou
          ton email.
        </Text>
      )}

      <Text style={styles.conditions}>
        En continuant, tu acceptes les{" "}
        <Text
          style={styles.lien}
          accessibilityRole="link"
          onPress={() => router.push("/conditions")}
        >
          conditions d&apos;utilisation
        </Text>{" "}
        d&apos;EventX.
      </Text>
    </View>
  );
}

/** Petit bouton de la rangée du bas : même verre que « Continuer avec l'email ». */
function BoutonRangee({
  libelleAccessible,
  indice,
  onPress,
  children,
}: {
  libelleAccessible: string;
  indice?: string;
  onPress: () => void;
  children: ReactNode;
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={libelleAccessible}
      accessibilityHint={indice}
      style={({ pressed }) => [styles.boutonRangee, pressed && styles.presse]}
    >
      {children}
    </Pressable>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  panneau: {
    paddingHorizontal: ESPACEMENTS.lg,
    paddingTop: ESPACEMENTS.lg,
    gap: ESPACEMENTS.md,
  },
  texte: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    textAlign: "center",
    color: COULEURS.texteSecondaire,
  },
  boutons: {
    gap: ESPACEMENTS.ms,
  },
  rangee: {
    flexDirection: "row",
    gap: ESPACEMENTS.ms,
  },
  // Même verre que BoutonVerre, en plus bas (rangée secondaire)
  boutonRangee: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    gap: ESPACEMENTS.sm,
    borderRadius: RAYONS.pilule,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.32)",
    backgroundColor: "rgba(255, 255, 255, 0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  presse: {
    opacity: 0.7,
  },
  logoSocial: {
    width: TAILLE_LOGO_SOCIAL,
    height: TAILLE_LOGO_SOCIAL,
  },
  libelleInvite: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.blanc,
  },
  bientot: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    lineHeight: 17,
    textAlign: "center",
    color: COULEURS.ambre,
  },
  conditions: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    lineHeight: 17,
    textAlign: "center",
    color: COULEURS.texteSecondaire,
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.texte,
    textDecorationLine: "underline",
  },
}));
