import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { BoutonPrincipal } from "@/components/ui/BoutonPrincipal";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { FeuilleBas } from "@/components/ui/FeuilleBas";
import { Icone } from "@/components/ui/Icone";
import { ESPACEMENTS, RAYONS, TAILLES_POLICE, TYPOGRAPHIE } from "@/constants/theme";
import { usePreferencesAcheteur } from "@/hooks/usePreferencesAcheteur";
import { creerStyles, useCouleurs } from "@/hooks/useTheme";
import { lieuxConnus } from "@/services/creationEvenements";
import { contientTousLesMots } from "@eventx/shared/utils/correspondance";
import { villesDuPays } from "@eventx/shared/utils/localisation";
import type { Lieu } from "@eventx/shared/types/evenement";

interface Props {
  visible: boolean;
  onFermer: () => void;
  onChoisir: (lieu: Lieu) => void;
}

/**
 * Choix du lieu. Aucune API de recherche de lieux n'existe (CreaEvent.mp4
 * cherche dans Apple Plans) : en V1, on choisit un lieu qu'EventX connaît
 * déjà (avec sa position, donc sa carte), ou on saisit un autre lieu à la
 * main. Un lieu saisi n'a pas de position : sa page montre l'adresse sans
 * carte, jamais un point inventé.
 */
export function FeuilleLieu({ visible, onFermer, onChoisir }: Props) {
  const COULEURS = useCouleurs();
  const styles = useStyles();
  const { localisation } = usePreferencesAcheteur();
  const [recherche, setRecherche] = useState("");
  const [saisieLibre, setSaisieLibre] = useState(false);
  const [nom, setNom] = useState("");
  const [quartier, setQuartier] = useState("");
  const villeParDefaut = localisation.ville ?? villesDuPays(localisation.pays)[0] ?? "";
  const [ville, setVille] = useState(villeParDefaut);

  const lieux = useMemo(() => lieuxConnus(), []);
  const trouves = recherche.trim()
    ? lieux.filter((lieu) =>
        contientTousLesMots(`${lieu.nom} ${lieu.quartier} ${lieu.ville}`, recherche),
      )
    : lieux;
  const saisieValide = nom.trim().length >= 2 && ville.trim().length >= 2;

  function fermer() {
    setRecherche("");
    setSaisieLibre(false);
    onFermer();
  }

  function choisir(lieu: Lieu) {
    onChoisir(lieu);
    fermer();
  }

  function ouvrirSaisieLibre() {
    // Ce qui a été tapé dans la recherche devient le nom du lieu
    if (recherche.trim()) setNom(recherche.trim());
    setSaisieLibre(true);
  }

  function validerSaisieLibre() {
    choisir({
      nom: nom.trim(),
      quartier: quartier.trim(),
      ville: ville.trim(),
      pays: localisation.pays,
      capacite: 0, // inconnue (la capacité de l'événement est réglée à part)
    });
  }

  if (saisieLibre) {
    return (
      <FeuilleBas
        visible={visible}
        titre="Autre lieu"
        onFermer={fermer}
        pied={
          <View style={styles.pied}>
            <BoutonPrincipal
              libelle="Utiliser ce lieu"
              onPress={validerSaisieLibre}
              desactive={!saisieValide}
            />
          </View>
        }
      >
        <View style={styles.champs}>
          <ChampTexte
            etiquette="Nom du lieu"
            value={nom}
            onChangeText={setNom}
            placeholder="Ex. Maquis Le Baobab"
            autoFocus
            maxLength={80}
          />
          <ChampTexte
            etiquette="Quartier (facultatif)"
            value={quartier}
            onChangeText={setQuartier}
            placeholder="Ex. Cocody"
            maxLength={60}
          />
          <ChampTexte
            etiquette="Ville"
            value={ville}
            onChangeText={setVille}
            placeholder="Ex. Abidjan"
            maxLength={60}
          />
          <Text style={styles.aide}>
            Sans position exacte, la page de l&apos;événement montre l&apos;adresse, sans carte.
          </Text>
          <Pressable onPress={() => setSaisieLibre(false)} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.lien}>Revenir aux lieux connus</Text>
          </Pressable>
        </View>
      </FeuilleBas>
    );
  }

  return (
    <FeuilleBas visible={visible} titre="Choisir un lieu" onFermer={fermer}>
      <View style={styles.champs}>
        <ChampTexte
          value={recherche}
          onChangeText={setRecherche}
          placeholder="Rechercher un lieu"
          accessibilityLabel="Rechercher un lieu"
          autoCorrect={false}
          gauche={<Icone nom="loupe" couleur={COULEURS.texteSecondaire} taille={18} />}
        />

        <View>
          {trouves.map((lieu) => (
            <Pressable
              key={lieu.nom}
              onPress={() => choisir(lieu)}
              accessibilityRole="button"
              accessibilityLabel={`${lieu.nom}, ${lieu.quartier}, ${lieu.ville}`}
              style={({ pressed }) => [styles.ligne, pressed && styles.presse]}
            >
              <View style={styles.pastilleIcone}>
                <Icone nom="repere" couleur={COULEURS.texteSecondaire} taille={18} />
              </View>
              <View style={styles.textes}>
                <Text style={styles.nomLieu}>{lieu.nom}</Text>
                <Text style={styles.adresse}>
                  {[lieu.quartier, lieu.ville].filter(Boolean).join(", ")}
                </Text>
              </View>
            </Pressable>
          ))}
          {trouves.length === 0 && (
            <Text style={styles.aide}>Aucun lieu connu ne correspond.</Text>
          )}

          <Pressable
            onPress={ouvrirSaisieLibre}
            accessibilityRole="button"
            style={({ pressed }) => [styles.ligne, pressed && styles.presse]}
          >
            <View style={styles.pastilleIcone}>
              <Icone nom="plus" couleur={COULEURS.texte} taille={18} />
            </View>
            <View style={styles.textes}>
              <Text style={styles.nomLieu}>
                {recherche.trim() ? `Utiliser « ${recherche.trim()} »` : "Autre lieu"}
              </Text>
              <Text style={styles.adresse}>Saisir le nom et l&apos;adresse</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </FeuilleBas>
  );
}

const useStyles = creerStyles((COULEURS) => ({
  champs: {
    gap: ESPACEMENTS.md,
  },
  pied: {
    flex: 1,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: ESPACEMENTS.ms,
    paddingVertical: ESPACEMENTS.ms,
  },
  presse: {
    opacity: 0.7,
  },
  pastilleIcone: {
    width: 40,
    height: 40,
    borderRadius: RAYONS.pilule,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COULEURS.fondChamp,
  },
  textes: {
    flex: 1,
    gap: ESPACEMENTS.xxs,
  },
  nomLieu: {
    fontFamily: TYPOGRAPHIE.interfaceGras,
    fontSize: TAILLES_POLICE.sousTitre,
    color: COULEURS.texte,
  },
  adresse: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  aide: {
    fontFamily: TYPOGRAPHIE.interface,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
  },
  lien: {
    fontFamily: TYPOGRAPHIE.interfaceDemiGras,
    fontSize: TAILLES_POLICE.corps,
    color: COULEURS.texteSecondaire,
    textDecorationLine: "underline",
  },
}));
