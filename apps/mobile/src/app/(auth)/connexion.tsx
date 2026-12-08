import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text } from "react-native";

import { EtapeNumero } from "@/components/auth/EtapeNumero";
import { GabaritAuth } from "@/components/auth/GabaritAuth";
import { ESPACEMENTS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles } from "@/hooks/useTheme";

/**
 * Connexion et création de compte, un seul parcours : le numéro de mobile,
 * puis un code reçu sur WhatsApp. Le serveur crée le compte s'il n'existe pas.
 * `retour` (facultatif) : où aller une fois connecté (voir lib/retour.ts).
 */
export default function EcranConnexion() {
  const styles = useStyles();
  const { retour } = useLocalSearchParams<{ retour?: string }>();

  return (
    <GabaritAuth
      titre="Quel est ton numéro ?"
      sousTitre="Connexion ou création de compte : on t'envoie un code sur WhatsApp. Aucun mot de passe à retenir."
    >
      <EtapeNumero
        onCodeEnvoye={(envoi) =>
          router.push({
            pathname: "/verification",
            params: {
              telephone: envoi.telephone,
              canal: envoi.canal,
              renvoi: String(envoi.renvoiDansSecondes),
              retour,
            },
          })
        }
      />

      {/* Comptes créés avant la connexion par numéro */}
      <Pressable
        onPress={() => router.push({ pathname: "/connexion-email", params: { retour } })}
        accessibilityRole="link"
        hitSlop={8}
        style={styles.lienEmail}
      >
        <Text style={styles.texteLien}>
          Tu as un compte avec mot de passe ?{" "}
          <Text style={styles.texteLienFort}>Connexion par email</Text>
        </Text>
      </Pressable>
    </GabaritAuth>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  lienEmail: {
    minHeight: 44,
    justifyContent: "center",
    marginTop: ESPACEMENTS.xs,
  },
  texteLien: {
    textAlign: "center",
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  texteLienFort: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    color: COULEURS.violetClair,
  },
}));
