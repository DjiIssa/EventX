import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { PropsWithChildren } from "react";

/**
 * Document HTML de la version web. La page est en français : sans `lang="fr"`,
 * le navigateur la croit en anglais et la traduit tout seul (« Wave » devenait
 * « Vague »). `notranslate` coupe aussi la traduction automatique pour les
 * noms de marque.
 * Depuis le SDK 58, `bodyNodes` contient les scripts d'hydratation : sans eux
 * la page web reste inerte. `lang` et `translate` sont placés après les
 * attributs d'Expo pour rester prioritaires.
 */
export default function Racine({ children }: PropsWithChildren) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang="fr" translate="no">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="google" content="notranslate" />
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
