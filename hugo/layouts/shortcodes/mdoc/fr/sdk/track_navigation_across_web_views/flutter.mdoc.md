## Instrumenter vos vues web {% #instrument-your-web-views %}

Le SDK RUM Flutter fournit des API pour vous permettre de contrôler le suivi des vues web lors de l'utilisation du package [`webview_flutter`][1] ou [`flutter_inappwebview`][2].

### Package Flutter pour les vues web (`webview_flutter`) {% #web-view-flutter-package-webview-flutter %}

Pour ajouter le suivi des vues web lors de l'utilisation de `webview_flutter`, ajoutez ce qui suit à votre `pubspec.yaml` avec la version la plus récente du plugin [`datadog_webview_tracking`][3] :

```yaml
dependencies:
  datadog_webview_tracking: ^x.x.x
```

Ensuite, appelez la méthode d'extension `trackDatadogEvents` sur `WebViewController`, en fournissant la liste des hôtes autorisés.

Par exemple :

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

`JavaScriptMode.unrestricted` est requis pour que le suivi fonctionne sur Android. `allowedHosts` correspond aux hôtes indiqués et à leur sous-domaine. Aucune expression régulière n'est autorisée.

### Package Flutter InAppWebView {% #flutter-inappwebview-package %}

Pour ajouter le suivi des vues web lors de l'utilisation de `flutter_inappwebview`, ajoutez ce qui suit à votre `pubspec.yaml` avec la version la plus récente du plugin [`datadog_inappwebview_tracking`][4] :

```yaml
dependencies:
  datadog_webview_tracking: ^x.x.x
```

Pour instrumenter une `InAppWebView`, ajoutez le `DatadogInAppWebViewUserScript` à votre `initialUserScripts`, et appelez la méthode d'extension `trackDatadogEvents` pendant le rappel `onWebViewCreated` :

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

Pour instrumenter une `InAppBrowser`, redéfinissez `onBrowserCreated` et appelez la méthode d'extension `trackDatadogEvents` sur `webViewController`, puis ajoutez un `DatadogInAppWebViewUserScript` au `initialUserScripts` lors de la création de votre `InAppBrowser` personnalisé :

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

Le paramètre `allowedHosts` de `DatadogInAppWebViewUserScript` correspond aux hôtes indiqués et à leur sous-domaine. Aucune expression régulière n'est autorisée.

[1]: https://pub.dev/packages/webview_flutter
[2]: https://pub.dev/packages/flutter_inappwebview
[3]: https://pub.dev/packages/datadog_webview_tracking
[4]: https://pub.dev/packages/datadog_inappwebview_tracking
