## Instrumente sus vistas web {% #instrument-your-web-views %}

El SDK de RUM para Flutter proporciona APIs para que usted controle el seguimiento de vistas web cuando utiliza el paquete [`webview_flutter`][1] o el [`flutter_inappwebview`][2].

### Paquete de Flutter para vistas web (`webview_flutter`) {% #web-view-flutter-package-webview-flutter %}

Para añadir el seguimiento de vistas web al usar `webview_flutter`, añada lo siguiente a su `pubspec.yaml` con la versión más reciente del plugin [`datadog_webview_tracking`][3]:

```yaml
dependencies:
  datadog_webview_tracking: ^x.x.x
```

Luego, llame al método de extensión `trackDatadogEvents` en `WebViewController`, proporcionando la lista de hosts permitidos.

Por ejemplo:

```dart
import 'package:datadog_flutter_plugin/datadog_flutter_plugin.dart';

webViewController = WebViewController()
  ..setJavaScriptMode(JavaScriptMode.unrestricted)
  ..trackDatadogEvents(
    DatadogSdk.instance,
    ['myapp.example'],
  )
  ..loadRequest(Uri.parse('myapp.example'));
```

`JavaScriptMode.unrestricted` es necesario para que el seguimiento funcione en Android. `allowedHosts` coincide con los hosts proporcionados y su subdominio. No se permiten expresiones regulares.

### Paquete Flutter InAppWebView {% #flutter-inappwebview-package %}

Para añadir el seguimiento de vistas web al usar `flutter_inappwebview`, añada lo siguiente a su `pubspec.yaml` con la versión más reciente del plugin [`datadog_inappwebview_tracking`][4]:

```yaml
dependencies:
  datadog_webview_tracking: ^x.x.x
```

Para instrumentar un `InAppWebView`, añada el `DatadogInAppWebViewUserScript` a su `initialUserScripts` y llame al método de extensión `trackDatadogEvents` durante el callback `onWebViewCreated`:

```dart
InAppWebView(
  // Other settings...
  initialUserScripts: UnmodifiableListView([
    DatadogInAppWebViewUserScript(
      datadog: DatadogSdk.instance,
      allowedHosts: {'shopist.io'},
    ),
  ]),
  onWebViewCreated: (controller) async {
    controller.trackDatadogEvents(DatadogSdk.instance);
  },
)
```

Para instrumentar un `InAppBrowser`, añada un override para `onBrowserCreated` y llame al método de extensión `trackDatadogEvents` en `webViewController`; luego, añada un `DatadogInAppWebViewUserScript` al `initialUserScripts` al crear su `InAppBrowser` personalizado:

```dart
class MyInAppBrowser extends InAppBrowser {
  MyInAppBrowser({super.windowId, super.initialUserScripts});

  @override
  void onBrowserCreated() {
    webViewController?.trackDatadogEvents(DatadogSdk.instance);
    super.onBrowserCreated();
  }
}

// Browser creation
_browser = MyInAppBrowser(
  initialUserScripts: UnmodifiableListView(
    [
      DatadogInAppWebViewUserScript(
        datadog: DatadogSdk.instance,
        allowedHosts: {'shopist.io'},
      ),
    ],
  ),
);
```

El parámetro `allowedHosts` de `DatadogInAppWebViewUserScript` coincide con los hosts proporcionados y su subdominio. No se permiten expresiones regulares.

[1]: https://pub.dev/packages/webview_flutter
[2]: https://pub.dev/packages/flutter_inappwebview
[3]: https://pub.dev/packages/datadog_webview_tracking
[4]: https://pub.dev/packages/datadog_inappwebview_tracking
