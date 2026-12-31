## Déclarer `DatadogWebViewTracking` comme dépendance {% #declare-datadogwebviewtracking-as-a-dependency %}

1. Activez [RUM][1], [Logs][2] ou les deux.
2. Ajoutez la bibliothèque `DatadogWebViewTracking` selon votre gestionnaire de dépendances.
3. Mettez à jour votre extrait d'initialisation en déclarant `DatadogWebViewTracking` comme dépendance, comme indiqué ci-dessous.

{% collapse-content title="CocoaPods" level="h4" %}
Vous pouvez utiliser [CocoaPods][3] pour installer `dd-sdk-ios` :

```
pod 'DatadogWebViewTracking'
```
{% /collapse-content %}

{% collapse-content title="Swift Package Manager (SPM)" level="h4" %}
Pour effectuer l'intégration à l'aide de Swift Package Manager d'Apple, ajoutez ce qui suit en tant que dépendance à votre `Package.swift` :

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
```

Dans votre projet, associez les bibliothèques suivantes :

```
DatadogCore
DatadogWebViewTracking
```
{% /collapse-content %}

{% collapse-content title="Carthage" level="h4" %}
Vous pouvez utiliser [Carthage][4] pour installer `dd-sdk-ios` :

```
github "DataDog/dd-sdk-ios"
```

Dans Xcode, associez les frameworks suivants :

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogWebViewTracking.xcframework
```
{% /collapse-content %}

## Instrumenter vos vues Web {% #instrument-your-web-views %}

Le SDK RUM iOS fournit des API pour vous permettre de contrôler le suivi des vues Web. Pour activer le suivi des vues Web, fournissez l'instance `WKWebView`.

```swift
import WebKit
import DatadogWebViewTracking

let webView = WKWebView(...)
WebViewTracking.enable(webView: webView, hosts: ["example.com", "*.example.com"])
```

Pour désactiver le suivi des vues Web :

```swift
WebViewTracking.disable(webView: webView)
```

`hosts` accepte les noms de host simples (par exemple, `"example.com"`, qui correspond également à ses sous-domaines) et les motifs Wildcard avec un seul `*` (par exemple, `"*.example.com"` ou `"preview-*.example.com"`). Les motifs Wildcard nécessitent la version 3.13.0 ou ultérieure du SDK. Les entrées non valides sont ignorées avec un avertissement.

[1]: /fr/real_user_monitoring/setup/install/?platform=ios
[2]: https://docs.datadoghq.com/fr/logs/log_collection/ios
[3]: https://cocoapods.org/
[4]: https://github.com/Carthage/Carthage
