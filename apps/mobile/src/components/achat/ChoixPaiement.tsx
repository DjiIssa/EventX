import { Pressable, Text, View } from "react-native";

import { TuileMoyenPaiement } from "@/components/achat/TuileMoyenPaiement";
import { ChampTelephone } from "@/components/auth/ChampTelephone";
import { BoutonSecondaire } from "@/components/ui/BoutonSecondaire";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { formaterDecompte } from "@eventx/shared/hooks/useDecompte";
import { creerStyles } from "@/hooks/useTheme";
import { INDICATIF_PAYS_DEFAUT } from "@eventx/shared/types/auth";
import type { MoyenPaiement, MoyenPaiementId } from "@eventx/shared/types/billetterie";

// Nom sous chaque tuile : court, pour tenir à cinq sur une ligne
const NOMS_COURTS: Record<MoyenPaiementId, string> = {
  orange: "Orange",
  wave: "Wave",
  mtn: "MTN",
  moov: "Moov",
  carte: "Carte",
};

// Sous ce temps restant, la minuterie passe en ambre
const SECONDES_ALERTE = 60;

interface Props {
  resume: string; // ex. « 2 × Carré Or »
  moyens: MoyenPaiement[];
  moyen: MoyenPaiementId;
  onChoisirMoyen: (id: MoyenPaiementId) => void;
  numero: string; // « 07 58 42 19 03 »
  onChangeNumero: (numero: string) => void;
  modificationNumero: boolean;
  onModifierNumero: () => void;
  onModifierSelection: () => void;
  secondesRestantes: number | null;
  expire: boolean;
  onRecommencer: () => void;
  erreur: string | null;
}

/**
 * Étape « Paiement » de la feuille d'achat : rappel de la sélection (avec
 * retour possible), les cinq moyens en tuiles sur une ligne, le numéro à
 * débiter sur une ligne. Le temps de blocage des places est une pastille
 * discrète, pas un bandeau. Le montant et le bouton sont dans le pied fixe.
 */
export function ChoixPaiement({
  resume,
  moyens,
  moyen,
  onChoisirMoyen,
  numero,
  onChangeNumero,
  modificationNumero,
  onModifierNumero,
  onModifierSelection,
  secondesRestantes,
  expire,
  onRecommencer,
  erreur,
}: Props) {
  const styles = useStyles();
  const mobileMoney = moyens.find((m) => m.id === moyen)?.mobileMoney ?? false;

  if (expire) {
    return (
      <View style={styles.conteneur}>
        <Text style={styles.expire} accessibilityRole="alert">
          Le temps est écoulé : tes places ont été libérées. Tu peux refaire ta sélection.
        </Text>
        <BoutonSecondaire libelle="Recommencer" onPress={onRecommencer} />
      </View>
    );
  }

  return (
    <View style={styles.conteneur}>
      <View style={styles.rappel}>
        <Text style={styles.resume} numberOfLines={1}>
          {resume}
        </Text>
        <Pressable onPress={onModifierSelection} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.lien}>Modifier</Text>
        </Pressable>
      </View>

      {secondesRestantes !== null && (
        <View
          style={[
            styles.minuterie,
            secondesRestantes < SECONDES_ALERTE && styles.minuterieAlerte,
          ]}
          accessibilityRole="timer"
          accessibilityLabel={`Places gardées encore ${formaterDecompte(secondesRestantes)}`}
        >
          <Text
            style={[
              styles.texteMinuterie,
              secondesRestantes < SECONDES_ALERTE && styles.texteAlerte,
            ]}
          >
            Places gardées · {formaterDecompte(secondesRestantes)}
          </Text>
        </View>
      )}

      <View style={styles.tuiles} accessibilityRole="radiogroup">
        {moyens.map((m) => (
          <TuileMoyenPaiement
            key={m.id}
            moyen={m}
            nomCourt={NOMS_COURTS[m.id]}
            choisi={m.id === moyen}
            onChoisir={() => onChoisirMoyen(m.id)}
          />
        ))}
      </View>

      {mobileMoney &&
        (modificationNumero ? (
          <ChampTelephone
            telephone={{ indicatif: INDICATIF_PAYS_DEFAUT, numero }}
            onChangeNumero={onChangeNumero}
          />
        ) : (
          <View style={styles.rappel}>
            <Text style={styles.numero} numberOfLines={1}>
              Débité : {INDICATIF_PAYS_DEFAUT} {numero}
            </Text>
            <Pressable onPress={onModifierNumero} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.lien}>Modifier</Text>
            </Pressable>
          </View>
        ))}

      {erreur && (
        <Text style={styles.erreur} accessibilityRole="alert">
          {erreur}
        </Text>
      )}

      {/* EventX n'écrit pas la politique de remboursement : c'est celle de
          l'organisateur (texte à lier quand l'API le fournira). Déplacée ici
          depuis la barre de la page événement le 2026-12-07. */}
      <Text style={styles.remboursement}>Remboursement : conditions de l&apos;organisateur</Text>
    </View>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  conteneur: {
    gap: ESPACEMENTS.ml,
  },
  rappel: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: ESPACEMENTS.md,
  },
  resume: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  // Lien d'action : seul violet de l'étape avec la tuile choisie (règle I1)
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.violetClair,
  },
  minuterie: {
    alignSelf: "flex-start",
    paddingHorizontal: ESPACEMENTS.ms,
    paddingVertical: ESPACEMENTS.sm,
    borderRadius: RAYONS.pilule,
    backgroundColor: COULEURS.fondChamp,
  },
  minuterieAlerte: {
    backgroundColor: COULEURS.fondAmbre,
  },
  texteMinuterie: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.label,
    color: COULEURS.texteSecondaire,
    fontVariant: ["tabular-nums"],
  },
  texteAlerte: {
    color: COULEURS.ambre,
  },
  tuiles: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  numero: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  erreur: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.erreur,
  },
  expire: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.sousTitre,
    lineHeight: 22,
    color: COULEURS.texte,
  },
  remboursement: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.label,
    color: COULEURS.texteSecondaire,
  },
}));
