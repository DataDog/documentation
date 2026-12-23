## 웹 뷰 계측 {% #instrument-your-web-views %}

1. [공식 설치 문서][1]에 따라 애플리케이션에 `react-native-webview`를 추가하세요.

2. `react-native-webview` 대신 `@datadog/mobile-react-native-webview`에서 `WebView`을 가져오세요.

   ```javascript
   import { WebView } from '@datadog/mobile-react-native-webview';
   // or
   import WebView from '@datadog/mobile-react-native-webview';
   ```

3. `@datadog/mobile-react-native-webview`의 `WebView` 컴포넌트가 `react-native-webview` 컴포넌트를 래핑하므로 `react-native-webview`의 모든 기존 기능을 사용할 수 있습니다.

4. 웹 뷰 내에서 Datadog이 추적할 호스트 목록을 `WebView` 컴포넌트의 `allowedHosts` 속성을 사용하여 제공하세요.

   ```javascript
   <WebView
       source={ { uri: 'https://www.example.com' } }
       allowedHosts={['example.com']}
   />
   ```

`allowedHosts`은 지정된 호스트 및 해당 하위 도메인과 일치합니다. 정규 표현식은 허용되지 않습니다.

[1]: https://github.com/react-native-webview/react-native-webview/blob/master/docs/Getting-Started.md
