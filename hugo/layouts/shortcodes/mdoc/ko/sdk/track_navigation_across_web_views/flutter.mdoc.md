## 웹 뷰 계측 {% #instrument-your-web-views %}

RUM Flutter SDK는 [`webview_flutter`][1] 또는 [`flutter_inappwebview`][2] 패키지를 사용할 때 웹 뷰 추적을 제어할 수 있는 API를 제공합니다.

### 웹 뷰 Flutter 패키지 (`webview_flutter`) {% #web-view-flutter-package-webview-flutter %}

`webview_flutter` 사용 시 웹 뷰 추적을 추가하려면 최신 버전의 [`datadog_webview_tracking`][3] 플러그인을 사용하여 다음을 `pubspec.yaml`에 추가합니다.

```yaml
dependencies:
  datadog_webview_tracking: ^x.x.x
```

그런 다음 `WebViewController`에서 `trackDatadogEvents` 확장 메서드를 호출하고 허용된 호스트 목록을 전달합니다.

예를 들면 다음과 같습니다.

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

Android에서 추적이 작동하려면 `JavaScriptMode.unrestricted` 항목이 필요합니다. `allowedHosts`는 지정된 호스트와 해당 하위 도메인에 일치합니다. 정규식은 허용되지 않습니다.

### Flutter InAppWebView 패키지 {% #flutter-inappwebview-package %}

`flutter_inappwebview` 사용 시 웹 뷰 추적을 추가하려면 최신 버전의 [`datadog_inappwebview_tracking`][4] 플러그인을 사용하여 다음을 `pubspec.yaml`에 추가합니다.

```yaml
dependencies:
  datadog_webview_tracking: ^x.x.x
```

`InAppWebView` 계측을 위해 `initialUserScripts`에 `DatadogInAppWebViewUserScript` 항목을 추가하고 `onWebViewCreated` 콜백 중에 `trackDatadogEvents` 확장 메서드를 호출합니다.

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

`InAppBrowser` 계측을 위해 `onBrowserCreated`에 대한 재정의를 추가하고 `webViewController`에서 `trackDatadogEvents` 확장 메서드를 호출한 다음, 사용자 지정 `InAppBrowser` 생성 시 `initialUserScripts`에 `DatadogInAppWebViewUserScript` 항목을 추가합니다.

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

`DatadogInAppWebViewUserScript`의 `allowedHosts` 매개변수는 지정된 호스트 및 해당 하위 도메인과 일치합니다. 정규식은 허용되지 않습니다.

[1]: https://pub.dev/packages/webview_flutter
[2]: https://pub.dev/packages/flutter_inappwebview
[3]: https://pub.dev/packages/datadog_webview_tracking
[4]: https://pub.dev/packages/datadog_inappwebview_tracking
