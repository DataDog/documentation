## Declare `DatadogWebViewTracking` como dependencia {% #declare-datadogwebviewtracking-as-a-dependency %}

1. Habilite [RUM][1], [Logs][2] o ambos.
2. Agregue la biblioteca `DatadogWebViewTracking` de acuerdo con su administrador de dependencias.
3. Actualice su fragmento de inicialización declarando `DatadogWebViewTracking` como dependencia, como se muestra a continuación.

{% collapse-content title="CocoaPods" level="h4" %}
Puede usar [CocoaPods][3] para instalar `dd-sdk-ios`:

```
pod 'DatadogWebViewTracking'
```
{% /collapse-content %}

{% collapse-content title="Swift Package Manager (SPM)" level="h4" %}
Para integrar usando Swift Package Manager de Apple, agregue lo siguiente como una dependencia a su `Package.swift`:

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
```

En su proyecto, vincule las siguientes bibliotecas:

```
DatadogCore
DatadogWebViewTracking
```
{% /collapse-content %}

{% collapse-content title="Carthage" level="h4" %}
Puede usar [Carthage][4] para instalar `dd-sdk-ios`:

```
github "DataDog/dd-sdk-ios"
```

En Xcode, vincule los siguientes frameworks:

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogWebViewTracking.xcframework
```
{% /collapse-content %}

## Instrumente sus vistas web {% #instrument-your-web-views %}

El SDK de RUM para iOS proporciona APIs para que usted controle el seguimiento de vistas web. Para habilitar Web View Tracking, proporcione la instancia de `WKWebView`.

```swift
import WebKit
import DatadogWebViewTracking

let webView = WKWebView(...)
WebViewTracking.enable(webView: webView, hosts: ["example.com", "*.example.com"])
```

Para deshabilitar Web View Tracking:

```swift
WebViewTracking.disable(webView: webView)
```

`hosts` acepta nombres de servidor simples (por ejemplo, `"example.com"`, que también coincide con sus subdominios) y patrones Wildcard con un solo `*` (por ejemplo, `"*.example.com"` o `"preview-*.example.com"`). Los patrones Wildcard requieren la versión 3.13.0 o posterior del SDK. Las entradas no válidas se descartan con una advertencia.

[1]: /es/real_user_monitoring/setup/install/?platform=ios
[2]: https://docs.datadoghq.com/es/logs/log_collection/ios
[3]: https://cocoapods.org/
[4]: https://github.com/Carthage/Carthage
