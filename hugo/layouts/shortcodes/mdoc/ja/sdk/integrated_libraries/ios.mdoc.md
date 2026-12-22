<!--
This partial contains integrated libraries content for the iOS SDK.
It can be included in the iOS SDK integrated libraries page or in the unified client_sdks view.
-->

このページでは、Apple プラットフォーム向けアプリケーションで使用できる統合ライブラリを一覧表示しています。

## Alamofire {% #alamofire %}

バージョン `3.7.0` 以降、RUM iOS SDK は、`urlSessionTracking` 設定で RUM を有効にすると、[Alamofire][1] リクエストを自動的に追跡します。

1. [セットアップ][2] ガイドに従って、RUM モニタリングを設定します。
2. _(任意)_ **詳細なタイミングの内訳** (DNS 解決、SSL ハンドシェイク、最初のバイトを受信するまでの時間、接続時間、ダウンロード時間) を確認するには、`Alamofire.SessionDelegate` 用に `URLSessionInstrumentation` を有効にします。

```swift
import Alamofire
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: Alamofire.SessionDelegate.self))
```
サンプリングレート、分散トレーシング、および追跡対象の RUM リソースへのカスタム属性の追加について詳しくは、[ネットワークリクエストの追跡][4] を参照してください。

## Apollo GraphQL {% #apollo-graphql %}

バージョン `3.7.0` 以降、RUM iOS SDK は、`urlSessionTracking` 設定で RUM を有効にすると、[Apollo GraphQL][3] リクエストを自動的に追跡します。

1. [セットアップ][2] ガイドに従って、RUM モニタリングを設定します。
2. _(任意)_ **詳細なタイミングの内訳** (DNS 解決、SSL ハンドシェイク、最初のバイトを受信するまでの時間、接続時間、ダウンロード時間) を確認するには、`Apollo.URLSessionClient` 用に `URLSessionInstrumentation` を有効にします。

```swift
import Apollo
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: Apollo.URLSessionClient.self))
```

サンプリングレート、分散トレーシング、および追跡対象の RUM リソースへのカスタム属性の追加について詳しくは、[ネットワークリクエストの追跡][4] を参照してください。

Datadog Apollo interceptor を使用した、より高度な Apollo 統合については、[Datadog Apollo interceptor パッケージ][7] および [Apollo インスツルメンテーション][8] を参照してください。

## SDWebImage {% #sdwebimage %}

バージョン `3.7.0` 以降、RUM iOS SDK は、`urlSessionTracking` 設定で RUM を有効にすると、[SDWebImage][5] リクエストを自動的に追跡します。

1. [セットアップ][2] ガイドに従って、RUM モニタリングを設定します。
2. _(任意)_ **詳細なタイミングの内訳** (DNS 解決、SSL ハンドシェイク、最初のバイトを受信するまでの時間、接続時間、ダウンロード時間) を確認するには、`SDWebImageDownloader` 用に `URLSessionInstrumentation` を有効にします。

```swift
import SDWebImage
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: SDWebImageDownloader.self as! URLSessionDataDelegate.Type))
```
サンプリングレート、分散トレーシング、および追跡対象の RUM リソースへのカスタム属性の追加について詳しくは、[ネットワークリクエストの追跡][4] を参照してください。

## OpenAPI Generator {% #openapi-generator %}

バージョン `3.7.0` 以降、RUM iOS SDK は、`urlSessionTracking` 設定で RUM を有効にすると、[OpenAPI Generator][6] リクエストを自動的に追跡します。

**詳細なタイミングの内訳** (DNS 解決、SSL ハンドシェイク、最初のバイトを受信するまでの時間、接続時間、ダウンロード時間) を確認するには、以下の手順に従います。

1. [セットアップ][2] ガイドに従って、RUM モニタリングを設定します。
2. ダミーの `URLSessionDataDelegate` を作成します。
3. `URLSessionInstrumentation` を `EmptySessionDelegate` 用に有効にします。
4. ダミーの `URLSessionDataDelegate` を使用して `URLSession` を設定します。
5. `.buffered` 処理モードで OpenAPI クライアントを作成します。

```swift
import DatadogRUM
import OpenAPIRuntime
import OpenAPIURLSession

// Dummy delegate
class EmptySessionDelegate: NSObject, URLSessionDataDelegate {}

// Create `URLSession` with your delegate
let delegate = EmptySessionDelegate()
let urlSession = URLSession(configuration: .default, delegate: delegate, delegateQueue: nil)

// Enable instrumentation for your delegate class
URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: EmptySessionDelegate.self))

// Create transport with `.buffered` processing mode (required for proper instrumentation)
let transport = URLSessionTransport(configuration: .init(
    session: urlSession,
    httpBodyProcessingMode: .buffered
))

// Create the OpenAPI client
bufferedClient = Client(
    serverURL: try! Servers.Server1.url(),
    transport: transport
)
```
サンプリングレート、分散トレーシング、および追跡対象の RUM リソースへのカスタム属性の追加について詳しくは、[ネットワークリクエストの追跡][4] を参照してください。

[1]: https://github.com/Alamofire/Alamofire
[2]: /ja/real_user_monitoring/setup/install/?platform=ios
[3]: https://github.com/apollographql/apollo-ios
[4]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#automatically-track-network-requests
[5]: https://github.com/SDWebImage/SDWebImage
[6]: https://github.com/OpenAPITools/openapi-generator
[7]: https://github.com/DataDog/dd-sdk-ios-apollo-interceptor
[8]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#apollo-instrumentation
