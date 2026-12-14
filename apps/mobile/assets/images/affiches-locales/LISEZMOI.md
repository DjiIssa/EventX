# Photos d'affiches locales (jamais publiées)

Photos utilisées **sur ce poste seulement** pour composer les affiches des
événements de démonstration (photo dans ses vraies couleurs + noms en Archivo ;
la page de l'événement prend la couleur mesurée sur la photo).
Les images de ce dossier sont **ignorées par Git** (`.gitignore` racine) :
leurs droits de publication ne sont pas acquis. Ne jamais les committer.

- Nom du fichier = identifiant de l'événement (`didi-b-mood-tour.jpg`).
- Formats : `.jpg`, `.jpeg`, `.png`, `.webp`.
- Lues par `src/lib/photosLocales.ts` (`require.context`) : sans photo, l'app
  garde l'affiche générée. Relancer Metro avec `--clear` après un ajout.

## Couleur d'ambiance mesurée

`couleurs.json` (ignoré aussi) donne, pour chaque photo, sa teinte dominante :
le fond de la page, les cartes et les barres s'y adaptent. Après un ajout ou un
changement de photo, la remesurer depuis ce dossier avec le navigateur de test
(script local `mesurer-couleurs.mjs`, ignoré lui aussi) :

    node <dossier du skill browser-automation>/browser.mjs about:blank --script ./mesurer-couleurs.mjs

Pour les vraies affiches de l'API, cette couleur devra être calculée par le
serveur à l'envoi de l'image (champ `couleurAmbiance`).
