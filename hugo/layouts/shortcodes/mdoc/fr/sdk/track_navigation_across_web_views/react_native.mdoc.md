## Instrumenter vos vues web {% #instrument-your-web-views %}

1. Ajoutez `react-native-webview` à votre application en suivant la [documentation d'installation officielle][1].

2. Importez `WebView` depuis `@datadog/mobile-react-native-webview` au lieu de `react-native-webview` :

   ```javascript
   import { WebView } from '@datadog/mobile-react-native-webview';
   // or
   import WebView from '@datadog/mobile-react-native-webview';
   ```

3. Vous pouvez utiliser toutes les fonctionnalités existantes de `react-native-webview` car le composant `WebView` de `@datadog/mobile-react-native-webview` encapsule le composant `react-native-webview`.

4. Fournissez la liste des hôtes à suivre par Datadog dans la vue web en utilisant la prop `allowedHosts` de votre composant `WebView` :

   ```javascript
   <WebView
       source={ { uri: 'https://www.example.com' } }
       allowedHosts={['example.com']}
   />
   ```

`allowedHosts` correspond aux hôtes indiqués et à leur sous-domaine. Aucune expression régulière n'est autorisée.

[1]: https://github.com/react-native-webview/react-native-webview/blob/master/docs/Getting-Started.md
