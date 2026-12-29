## Web ビューを計測する {% #instrument-your-web-views %}

1. [公式インストールドキュメント][1] に従って、`react-native-webview` をアプリケーションに追加します。

2. `react-native-webview` の代わりに `@datadog/mobile-react-native-webview` から `WebView` をインポートします:

   ```javascript
   import { WebView } from '@datadog/mobile-react-native-webview';
   // or
   import WebView from '@datadog/mobile-react-native-webview';
   ```

3. `@datadog/mobile-react-native-webview`の`WebView`コンポーネントが`react-native-webview`コンポーネントをラップしているため、`react-native-webview`の既存のすべての機能を使用できます。

4. Web ビュー内で Datadog が追跡するホストのリストを、`WebView` コンポーネントの `allowedHosts` プロップを使用して指定します:

   ```javascript
   <WebView
       source={ { uri: 'https://www.example.com' } }
       allowedHosts={['example.com']}
   />
   ```

`allowedHosts`は、指定されたホストとそのサブドメインに一致します。正規表現は使用できません。

[1]: https://github.com/react-native-webview/react-native-webview/blob/master/docs/Getting-Started.md
