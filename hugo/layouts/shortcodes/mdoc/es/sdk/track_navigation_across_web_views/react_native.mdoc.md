## Instrumente sus vistas web {% #instrument-your-web-views %}

1. Agregue `react-native-webview` a su aplicación siguiendo la [documentación oficial de instalación][1].

2. Importe `WebView` desde `@datadog/mobile-react-native-webview` en lugar de `react-native-webview`:

   ```javascript
   import { WebView } from '@datadog/mobile-react-native-webview';
   // or
   import WebView from '@datadog/mobile-react-native-webview';
   ```

3. Puede utilizar todas las funcionalidades existentes de `react-native-webview` ya que el componente `WebView` de `@datadog/mobile-react-native-webview` envuelve al componente `react-native-webview`.

4. Proporcione la lista de hosts que Datadog rastreará dentro de la vista web utilizando la propiedad `allowedHosts` de su componente `WebView`:

   ```javascript
   <WebView
       source={ { uri: 'https://www.example.com' } }
       allowedHosts={['example.com']}
   />
   ```

`allowedHosts` coincide con los hosts indicados y el subdominio de cada uno. No se permiten expresiones regulares.

[1]: https://github.com/react-native-webview/react-native-webview/blob/master/docs/Getting-Started.md
