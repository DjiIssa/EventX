import { useState } from "react";
import { Switch, Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { CAPACITE_MAX } from "@eventx/shared/utils/creation";

interface Props {
  visible: boolean;
  valeur: number | null; // null : illimitée
  onFermer: () => void;
  onChoisir: (valeur: number | null) => void;
}

/**
 * Capacité maximale : illimitée par défaut, ou un nombre de places. La liste
 * d'attente de CreaEvent.mp4 viendra plus tard (il faut des inscriptions).
 */
export function FeuilleCapacite({ visible, valeur, onFermer, onChoisir }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const [limitee, setLimitee] = useState(valeur !== null);
  const [texte, setTexte] = useState(valeur !== null ? String(valeur) : "");

  // Repart de la valeur du formulaire à chaque ouverture
  const [ouverturePrecedente, setOuverturePrecedente] = useState(visible);
  if (visible !== ouverturePrecedente) {
    setOuverturePrecedente(visible);
    if (visible) {
      setLimitee(valeur !== null);
      setTexte(valeur !== null ? String(valeur) : "");
    }
  }

  const nombre = Number(texte);
  const nombreValide = Number.isInteger(nombre) && nombre >= 1 && nombre <= CAPACITE_MAX;

  return (
    <FeuilleBas
      visible={visible}
      titre="Capacité maximale"
      onFermer={onFermer}
      pied={
        <View style={styles.pied}>
          <BoutonPrincipal
            libelle="Confirmer"
            desactive={limitee && !nombreValide}
            onPress={() => {
              onChoisir(limitee ? nombre : null);
              onFermer();
            }}
          />
        </View>
      }
    >
      <View style={styles.contenu}>
        <Text style={styles.explication}>
          Les inscriptions s&apos;arrêtent quand ce nombre de places est atteint.
        </Text>
        <View style={styles.ligne}>
          <Text style={styles.libelle}>Limiter le nombre de places</Text>
          <Switch
            value={limitee}
            onValueChange={setLimitee}
            trackColor={{ false: COULEURS.bordureChamp, true: COULEURS.violetVif }}
            thumbColor={COULEURS.blanc}
            accessibilityLabel="Limiter le nombre de places"
          />
        </View>
        {limitee && (
          <ChampTexte
            etiquette="Nombre de places"
            value={texte}
            onChangeText={(saisie) => setTexte(saisie.replace(/\D/g, ""))}
            keyboardType="number-pad"
            placeholder="Ex. 150"
            maxLength={6}
            autoFocus
            aide={texte && !nombreValide ? `Entre 1 et ${CAPACITE_MAX.toLocaleString("fr-FR")}.` : undefined}
          />
        )}
      </View>
    </FeuilleBas>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  pied: {
    flex: 1,
  },
  contenu: {
    gap: ESPACEMENTS.md,
  },
  explication: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    lineHeight: 20,
    color: COULEURS.texteSecondaire,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
    padding: ESPACEMENTS.md,
    borderRadius: RAYONS.carte,
    backgroundColor: COULEURS.fondChamp,
  },
  libelle: {
    flex: 1,
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
}));
