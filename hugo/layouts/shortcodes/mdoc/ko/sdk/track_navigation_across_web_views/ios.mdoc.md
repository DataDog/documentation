## `DatadogWebViewTracking`을 종속성으로 선언합니다{% #declare-datadogwebviewtracking-as-a-dependency %}

1. [RUM][1], [Logs][2] 또는 둘 다 활성화합니다.
2. 사용 중인 종속성 관리자에 따라 `DatadogWebViewTracking` 라이브러리를 추가합니다.
3. 아래와 같이 `DatadogWebViewTracking`을 종속성으로 선언하여 초기화 스니펫을 업데이트합니다.

{% collapse-content title="CocoaPods" level="h4" %}
[CocoaPods][3]을 사용하여 `dd-sdk-ios`를 설치할 수 있습니다.

```
pod 'DatadogWebViewTracking'
```
{% /collapse-content %}

{% collapse-content title="Swift Package Manager (SPM)" level="h4" %}
Apple의 Swift Package Manager를 사용하여 통합하려면 다음 항목을 `Package.swift`에 종속성으로 추가합니다.

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
```

프로젝트에서 다음 라이브러리를 연결합니다.

```
DatadogCore
DatadogWebViewTracking
```
{% /collapse-content %}

{% collapse-content title="Carthage" level="h4" %}
[Carthage][4]를 사용하여 `dd-sdk-ios`를 설치할 수 있습니다.

```
github "DataDog/dd-sdk-ios"
```

Xcode에서 다음 프레임워크를 연결합니다.

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogWebViewTracking.xcframework
```
{% /collapse-content %}

## 웹 뷰 계측{% #instrument-your-web-views %}

RUM iOS SDK는 웹 뷰 추적을 제어할 수 있는 API를 제공합니다. Web View Tracking을 활성화하려면 `WKWebView` 인스턴스를 제공합니다.

```swift
import WebKit
import DatadogWebViewTracking

let webView = WKWebView(...)
WebViewTracking.enable(webView: webView, hosts: ["example.com", "*.example.com"])
```

Web View Tracking 비활성화:

```swift
WebViewTracking.disable(webView: webView)
```

`hosts`은 일반 호스트 이름(예: `"example.com"`, 하위 도메인도 일치함)과 단일 `*`이 포함된 Wildcard 패턴(예: `"*.example.com"` 또는 `"preview-*.example.com"`)을 허용합니다. Wildcard 패턴을 사용하려면 SDK 버전 3.13.0 이상이 필요합니다. 유효하지 않은 항목은 경고와 함께 삭제됩니다.

[1]: /ko/real_user_monitoring/setup/install/?platform=ios
[2]: https://docs.datadoghq.com/ko/logs/log_collection/ios
[3]: https://cocoapods.org/
[4]: https://github.com/Carthage/Carthage
