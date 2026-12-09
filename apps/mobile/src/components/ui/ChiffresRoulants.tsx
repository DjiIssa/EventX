import { useState } from "react";
import { View, type StyleProp, type TextStyle } from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutDown,
  FadeOutUp,
  LayoutAnimationConfig,
} from "react-native-reanimated";

interface Props {
  valeur: number; // sert à connaître le sens (hausse ou baisse)
  texte: string; // ce qui est affiché, ex. « 24 000 »
  style: StyleProp<TextStyle>;
  libelle: string; // lu par les lecteurs d'écran à la place des caractères
}

const DUREE = 180;

/**
 * Nombre dont seuls les caractères qui changent « roulent », comme un
 * compteur mécanique (référence context/design/ParcourAchat.mp4) : à la
 * hausse, l'ancien chiffre monte et sort, le nouveau arrive par le bas ; à la
 * baisse, l'inverse. Pas de défilement de toutes les valeurs intermédiaires :
 * sur un montant, ce serait lu comme une hésitation.
 *
 * Chaque caractère a pour clé sa position depuis la droite et sa valeur :
 * quand un chiffre change, sa clé change, React remplace le Text, et
 * Reanimated joue la sortie de l'ancien et l'entrée du nouveau. Les autres
 * gardent leur clé et ne bougent pas. Prévoir une police à chasse fixe pour
 * les montants, ou des chiffres tabulaires (`fontVariant: ["tabular-nums"]`,
 * Plus Jakarta les a) : la largeur ne saute pas.
 * « Réduire les animations » : Reanimated coupe ces animations de lui-même.
 */
export function ChiffresRoulants({ valeur, texte, style, libelle }: Props) {
  // Sens de la dernière variation, déduit pendant le rendu (pas d'effet)
  const [precedente, setPrecedente] = useState(valeur);
  const [hausse, setHausse] = useState(true);
  if (valeur !== precedente) {
    setHausse(valeur > precedente);
    setPrecedente(valeur);
  }

  const entree = (hausse ? FadeInDown : FadeInUp).duration(DUREE);
  const sortie = (hausse ? FadeOutUp : FadeOutDown).duration(DUREE);
  const caracteres = texte.split("");

  return (
    <View
      accessible
      accessibilityLabel={libelle}
      style={{ flexDirection: "row", overflow: "hidden" }}
    >
      {/* Pas d'animation à l'apparition ni à la disparition du nombre entier
          (ouverture de la feuille) : seulement quand un chiffre change */}
      <LayoutAnimationConfig skipEntering skipExiting>
        {caracteres.map((caractere, index) => (
          <Animated.Text
            key={`${caracteres.length - index}:${caractere}`}
            entering={entree}
            exiting={sortie}
            style={style}
            importantForAccessibility="no"
          >
            {caractere}
          </Animated.Text>
        ))}
      </LayoutAnimationConfig>
    </View>
  );
}
