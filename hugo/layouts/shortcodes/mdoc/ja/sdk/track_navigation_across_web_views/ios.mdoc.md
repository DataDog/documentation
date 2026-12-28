## `DatadogWebViewTracking`を依存関係として宣言する{% #declare-datadogwebviewtracking-as-a-dependency %}

1. [RUM][1]、[Logs][2]、またはその両方を有効にします。
2. 使用している依存関係マネージャーに応じて`DatadogWebViewTracking`ライブラリを追加します。
3. 以下に示すように、`DatadogWebViewTracking`を依存関係として宣言して、初期化スニペットを更新します。

{% collapse-content title="CocoaPods" level="h4" %}
[CocoaPods][3] を使用して `dd-sdk-ios` をインストールできます: 

```
pod 'DatadogWebViewTracking'
```
{% /collapse-content %}

{% collapse-content title="Swift Package Manager (SPM)" level="h4" %}
Apple の Swift Package Manager を使用して統合するには、`Package.swift` に依存関係として以下を追加します: 

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
```

プロジェクトで、以下のライブラリをリンクします: 

```
DatadogCore
DatadogWebViewTracking
```
{% /collapse-content %}

{% collapse-content title="Carthage" level="h4" %}
[Carthage][4] を使用して `dd-sdk-ios` をインストールできます: 

```
github "DataDog/dd-sdk-ios"
```

Xcode で、以下のフレームワークをリンクします: 

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogWebViewTracking.xcframework
```
{% /collapse-content %}

## Webビューを計測する{% #instrument-your-web-views %}

RUM iOS SDKには、Webビューのトラッキングを制御するためのAPIが用意されています。Webビューのトラッキングを有効にするには、`WKWebView`インスタンスを提供します。

```swift
import WebKit
import DatadogWebViewTracking

let webView = WKWebView(...)
WebViewTracking.enable(webView: webView, hosts: ["example.com", "*.example.com"])
```

Web ビューのトラッキングを無効にするには: 

```swift
WebViewTracking.disable(webView: webView)
```

`hosts` は、通常のホスト名 (例: サブドメインにも一致する `"example.com"`) と、単一の `*` を使用したワイルドカードパターン (例: `"*.example.com"` または `"preview-*.example.com"`) を受け入れます。ワイルドカードパターンには、SDKバージョン3.13.0以降が必要です。無効なエントリは警告とともに破棄されます。

[1]: /ja/real_user_monitoring/setup/install/?platform=ios
[2]: https://docs.datadoghq.com/ja/logs/log_collection/ios
[3]: https://cocoapods.org/
[4]: https://github.com/Carthage/Carthage
