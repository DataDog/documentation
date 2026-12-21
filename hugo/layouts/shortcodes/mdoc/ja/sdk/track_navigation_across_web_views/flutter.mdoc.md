## Web ビューの計測 {% #instrument-your-web-views %}

RUM Flutter SDK は、[`webview_flutter`][1] または [`flutter_inappwebview`][2] パッケージを使用する際に、Web ビューの追跡を制御するための API を提供します。

### Flutter の Web ビューパッケージ (`webview_flutter`) {% #web-view-flutter-package-webview-flutter %}

`webview_flutter` を使用する際に Web ビューの追跡を追加するには、最新バージョンの [`datadog_webview_tracking`][3] プラグインを `pubspec.yaml` に追加します: 

```yaml
dependencies:
  datadog_webview_tracking: ^x.x.x
```

次に、許可するホストのリストを指定し、`WebViewController` に対して `trackDatadogEvents` 拡張メソッドを呼び出します。

例: 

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

Android で追跡を機能させるには `JavaScriptMode.unrestricted` が必要です。`allowedHosts` は、指定されたホストとそのサブドメインに一致します。正規表現は使用できません。

### Flutter InAppWebView package {% #flutter-inappwebview-package %}

`flutter_inappwebview` を使用する際に Web ビューの追跡を追加するには、最新バージョンの [`datadog_inappwebview_tracking`][4] プラグインを `pubspec.yaml` に追加します: 

```yaml
dependencies:
  datadog_webview_tracking: ^x.x.x
```

`InAppWebView` を計測するには、`DatadogInAppWebViewUserScript` を `initialUserScripts` に追加し、`onWebViewCreated` コールバック中に `trackDatadogEvents` 拡張メソッドを呼び出します: 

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

`InAppBrowser` を計測するには、`onBrowserCreated` のオーバーライドを追加し、`webViewController` に対して `trackDatadogEvents` 拡張メソッドを呼び出します。次に、カスタム `InAppBrowser` の作成時に `initialUserScripts` に `DatadogInAppWebViewUserScript` を追加します: 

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

`DatadogInAppWebViewUserScript` の `allowedHosts` パラメーターは、指定されたホストとそのサブドメインに一致します。正規表現は使用できません。

[1]: https://pub.dev/packages/webview_flutter
[2]: https://pub.dev/packages/flutter_inappwebview
[3]: https://pub.dev/packages/datadog_webview_tracking
[4]: https://pub.dev/packages/datadog_inappwebview_tracking
