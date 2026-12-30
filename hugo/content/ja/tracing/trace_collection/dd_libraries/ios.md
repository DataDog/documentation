---
aliases:
- /ja/tracing/setup_overview/setup/ios/
- /ja/tracing/setup/ios/
- /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/ios
code_lang: ios
code_lang_weight: 90
description: iOS アプリケーションからトレースを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-ios
  tag: ソースコード
  text: dd-sdk-ios ソースコード
- link: tracing/visualization/
  tag: ドキュメント
  text: サービス、リソース、トレースを探索する
title: iOSアプリケーションのトレーシング
type: multi-code-lang
---
[Datadog の `dd-sdk-ios` クライアントサイド SDK][2] を使用して、iOS アプリケーションから Datadog に [トレース][1] を送信し、以下の機能を活用します。

* アプリ内のさまざまな操作に対して、カスタム[スパン][3]を作成します。
* 各スパンのログを個別に送信します。
* 各スパンにデフォルトの属性を使用し、カスタム属性を追加します。
* 自動一括送信により、最適化されたネットワーク利用を活用します。

<div class="alert alert-info">Datadog は、iOS アプリケーションから送信され、<strong>取り込みとインデックス化</strong>が行われたスパンに対して課金しますが、基盤となるデバイスには課金しません。詳細は、<a href="/account_management/billing/apm_tracing_profiler/">APM課金ドキュメント</a>をご覧ください。</div>

**注**: `dd-sdk-ios`ライブラリは、プレビュー版として macOS 12 以降もサポートしています。macOSでは、Swift Package Managerを使用してインストールしてください。詳細は、[サポートされているバージョン][13]を参照してください。

## セットアップ{#setup}

1. パッケージマネージャーに応じて、ライブラリを依存関係として宣言します。Swift Package Manager (SPM)が推奨されます。
{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}
Apple の Swift Package Manager を使用して統合するには、`Package.swift` に以下の依存関係を追加します。

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.17.0"))
```

プロジェクトで、以下のライブラリをリンクします。

```
DatadogCore
DatadogTrace
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

[CocoaPods][4]を使用して`dd-sdk-ios`をインストールできます。

```
pod 'DatadogCore'
pod 'DatadogTrace'
```

[4]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}
[Carthage][5]を使用して`dd-sdk-ios`をインストールできます。

```
github "DataDog/dd-sdk-ios"
```

Xcode で、以下のフレームワークをリンクします。

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogTrace.xcframework
```

[5]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}
2. アプリケーションコンテキストと[Datadogクライアントトークン][2]を使用してライブラリを初期化します。セキュリティ上の理由からクライアントトークンを使用する必要があり、[Datadog API キー][3] は iOS アプリケーションの IPA バイトコード内でクライアント側に公開されるため、`dd-sdk-ios` ライブラリの設定には使用できません。

    クライアントトークンの設定に関する詳細については、[クライアントトークンのドキュメント][2]を参照してください。
{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .eu1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us3,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us5,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us1_fed,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us2_fed,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .ap1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .ap2,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .uk1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
GDPR規制を遵守するため、SDKの初期化時に`trackingConsent`の値が必要です。
`trackingConsent`には、以下のいずれかの値を指定できます。
    - `.pending`: SDKはデータの収集とバッチ処理を開始しますが、Datadogには送信しません。SDKは、バッチ処理されたデータの取り扱いを決定するために、新しいトラッキング同意の値が設定されるのを待機します。
    - `.granted`: SDKはデータの収集を開始し、Datadogに送信します。
    - `.notGranted`: SDKはデータを一切収集しません。ログ、トレース、RUMイベントはDatadogに送信されません。

    To change the tracking consent value after the SDK is initialized, use the `Datadog.set(trackingConsent:)` API call.
    
    The SDK changes its behavior according to the new value. For example, if the current tracking consent is `.pending`:
    - If changed to `.granted`, the SDK send all current and future data to Datadog;
    - If changed to `.notGranted`, the SDK wipe all current data and stop collecting any future data.

    Before data is uploaded to Datadog, it is stored in cleartext in the cache directory (`Library/Caches`) of your [application sandbox][6]. The cache directory cannot be read by any other app installed on the device.

    When writing your application, enable development logs to log to console all internal messages in the SDK with a priority equal to or higher than the provided level.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
Datadog.verbosityLevel = .debug
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```
DDDatadog.verbosityLevel = DDSDKVerbosityLevelDebug;
```
{{% /tab %}}
{{< /tabs >}}
3. Datadog SDKは、[OpenTracing][8]と[OpenTelemetry][12]の両方の標準を実装しています。共有のOpenTracing `Tracer`を`Tracer.shared()`として設定し、有効にします。
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogTrace

Trace.enable(
    with: Trace.Configuration(
        networkInfoEnabled: true
    )
)

let tracer = Tracer.shared()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDTraceConfiguration *configuration = [[DDTraceConfiguration alloc] init];
configuration.networkInfoEnabled = YES;

[DDTrace enableWith:configuration];

DDTracer *tracer = [Tracer shared];
```
{{% /tab %}}
{{< /tabs >}}
4. 以下のメソッドを使用してコードをインストルメント化します。
{{< tabs >}}
{{% tab "Swift" %}}

```swift
let span = tracer.startSpan(operationName: "<span_name>")
// do something you want to measure ...
// ... then, when the operation is finished:
span.finish()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> span = [tracer startSpan:@"<span_name>"];
// do something you want to measure ...
// ... then, when the operation is finished:
[span finish];
```
{{% /tab %}}
{{< /tabs >}}
5. (任意) - スパン間の親子関係を設定します。
{{< tabs >}}
{{% tab "Swift" %}}

```swift
let responseDecodingSpan = tracer.startSpan(
    operationName: "response decoding",
    childOf: networkRequestSpan.context // make it a child of `networkRequestSpan`
)
// ... decode HTTP response data ...
responseDecodingSpan.finish()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> responseDecodingSpan = [tracer startSpan:@"response decoding"
                                                            childOf:networkRequestSpan.context];
// ... decode HTTP response data ...
[responseDecodingSpan finish];
```
{{% /tab %}}
{{< /tabs >}}
6. (任意) - スパンに追加のタグを設定します。
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.setTag(key: "http.url", value: url)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[span setTag:@"http.url" value:url];
```
{{% /tab %}}
{{< /tabs >}}
7. (任意) [標準の Open Tracing ログフィールド][9]を使用してエラー情報を記録し、スパンにエラーを関連付けます。
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.log(
    fields: [
        OTLogFields.event: "error",
        OTLogFields.errorKind: "I/O Exception",
        OTLogFields.message: "File not found",
        OTLogFields.stack: "FileReader.swift:42",
    ]
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[span log:@{
    @"event": @"error",
    @"error.kind": @"I/O Exception",
    @"message": @"File not found",
    @"stack": @"FileReader.swift:42",
}];
```
{{% /tab %}}
{{< /tabs >}}
8. (任意) トレースの保持または破棄を強制することで、サンプリングの決定を上書きします。例えば、重要なトランザクションのトレースは常に保持し、不要で反復的なトレースは常に破棄します。

    トレースを手動で保持するには、以下のようにします。
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.keepTrace()
```
{{% /tab %}}
{{% tab "Objective-C" %}}
[span keepTrace];
{{% /tab %}}
{{< /tabs >}}

    To manually drop a trace:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.dropTrace()
```
{{% /tab %}}
{{% tab "Objective-C" %}}
[span dropTrace];
{{% /tab %}}
{{< /tabs >}}
    <div class="alert alert-danger">
        Always call <code>keepTrace()</code> or <code>dropTrace()</code> on a root span before child spans are created, and before any context propagation. Otherwise, the system can't ensure consistency, resulting in partial traces being ingested.
    </div>
9. (任意) フロントエンドからバックエンドなど、環境間でトレースを分散させるには、手動で行うか、自動インストルメンテーションを使用します。どちらの場合も、トレースコンテキストをすべてのリクエストに注入するか、サンプリングされたリクエストのみに注入するかを選択できます。デフォルトでは100%のサンプリングが適用されます。

    * トレースを手動で伝播するには、スパンコンテキストを`URLRequest`ヘッダーに注入します。
{{< tabs >}}
{{% tab "Swift" %}}

```swift
var request: URLRequest = ... // the request to your API

let span = tracer.startSpan(operationName: "network request")
let traceContextInjection = ... // either `.all` or `.sampled`

let headersWriter = HTTPHeadersWriter(traceContextInjection: traceContextInjection)
tracer.inject(spanContext: span.context, writer: headersWriter)

for (headerField, value) in headersWriter.traceHeaderFields {
    request.addValue(value, forHTTPHeaderField: headerField)
}
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> span = [tracer startSpan:@"network request"];
DDTraceContextInjection traceContextInjection = ...; // either `DDTraceContextInjectionAll` or `DDTraceContextInjectionSampled`
DDHTTPHeadersWriter *headersWriter = [[DDHTTPHeadersWriter alloc] initWithTraceContextInjection:traceContextInjection];

NSError *error = nil;
[tracer inject:span.context
        format:OT.formatTextMap
    carrier:headersWriter
        error:&error];

for (NSString *key in headersWriter.traceHeaderFields) {
    NSString *value = headersWriter.traceHeaderFields[key];
    [request addValue:value forHTTPHeaderField:key];
}
```
{{% /tab %}}
{{< /tabs >}}
これにより、リクエストに追加のトレースヘッダーが設定されるため、バックエンドでリクエストからトレースコンテキストを抽出して分散トレースを継続できます。リクエストが完了したら、完了ハンドラー内で `span.finish()` を呼び出します。バックエンドも [Datadog APM & Distributed Tracing][10] でインストルメント化されている場合、フロントエンドからバックエンドまでのトレース全体が Datadog ダッシュボードに表示されます。

    * To automatically trace all network requests made to the given hosts, specify the `firstPartyHosts` array in the Trace configuration with `urlSessionTracking`. Each entry accepts a plain hostname (for example, `"example.com"`) or a wildcard pattern with a single `*` (for example, `"*.example.com"`):
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogTrace

Trace.enable(
    with: Trace.Configuration(
        urlSessionTracking: Trace.Configuration.URLSessionTracking(
            firstPartyHostsTracing: .trace(hosts: ["example.com", "api.yourdomain.com", "*.api.yourdomain.com"])
        )
    )
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogObjc;

DDTraceFirstPartyHostsTracing *firstPartyHosts = [DDTraceFirstPartyHostsTracing alloc] initWithHosts:@[@"example.com", @"api.yourdomain.com"]
                                                                                            sampleRate: 20];

DDTraceURLSessionTracking *urlSessionTracking = [DDTraceURLSessionTracking alloc] initWithFirstPartyHostsTracing:firstPartyHosts];
DDTraceConfiguration *configuration = [[DDTraceConfiguration] alloc] init];
[configuration setURLSessionTracking:urlSessionTracking];

[DDTrace enableWith:configuration];
```
{{% /tab %}}
{{< /tabs >}}
これにより、`example.com` および `api.yourdomain.com` ホスト(例: `https://api.yourdomain.com/v2/users` または `https://subdomain.example.com/image.png`)へのすべてのリクエストが自動的にトレースされます。

    _(Optional)_ For **more accurate trace timings**, enable `URLSessionInstrumentation` for your delegate type:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
URLSessionInstrumentation.enableDurationBreakdown(
    with: .init(
        delegateClass: <YourSessionDelegate>.self
    )
)

let session = URLSession(
    configuration: .default,
    delegate: <YourSessionDelegate>(),
    delegateQueue: nil
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDURLSessionInstrumentationConfiguration *config = [[DDURLSessionInstrumentationConfiguration alloc] initWithDelegateClass:[<YourSessionDelegate> class]];
[DDURLSessionInstrumentation enableDurationBreakdownWithConfiguration:config];

NSURLSession *session = [NSURLSession sessionWithConfiguration:[NSURLSessionConfiguration defaultSessionConfiguration]
                                                        delegate:[[<YourSessionDelegate> alloc] init]
                                                    delegateQueue:nil];
```
{{% /tab %}}
{{< /tabs >}}

**注**: 
- トレースの自動インストルメンテーションは `URLSession` スウィズリングを使用しており、オプトイン方式です。`urlSessionTracking` および `firstPartyHosts` の設定を指定しない場合、スウィズリングは適用されません。
- トレースは `URLSessionInstrumentation` なしでも自動的に機能しますが、有効にするとトレースのタイミングがより正確になります。

## バッチ収集 {#batch-collection}

すべてのスパンは、まずローカルデバイスにバッチ単位で保存されます。各バッチは取り込み仕様に従います。ネットワークが利用可能で、Datadog SDK がエンドユーザーのエクスペリエンスに影響を与えないようバッテリー残量が十分にある場合、定期的に送信されます。アプリケーションがフォアグラウンドにあるときにネットワークが利用できない場合、またはデータのアップロードに失敗した場合、バッチは正常に送信できるようになるまで保持されます。

つまり、ユーザーがオフラインの状態でアプリケーションを開いたとしても、データが失われることはありません。

ディスク上のデータは、SDK がディスク容量を過度に使用しないように、古くなりすぎると自動的に破棄されます。

## 初期化{#initialization}

トレーサーを作成する際、`Trace.Configuration` の以下の属性を使用できます。

| メソッド| 説明|
|---|---|
| `bundleWithRumEnabled` | `true` に設定すると、現在の RUM ビュー情報でスパンを強化できます。これにより、特定のビューの存続期間中に生成されたすべてのスパンを RUM エクスプローラーで確認できるようになります。|
| `customEndpoint` | カスタムサーバーにトレースを送信するための URL を設定します。|
| `eventMapper` | スパンイベントが送信される前に変更するためのマッパーを設定します。|
| `networkInfoEnabled` | `true` に設定すると、ネットワーク接続情報(到達可能性ステータス、接続タイプ、モバイルキャリア名など)でトレースを強化できます。|
| `sampleRate` | 収集するトレースの割合を定義する値 `0-100` を設定します。|
| `service` | `service` の値を設定します。|
| `tags` | トレーサーによって作成されたスパンに追加する `<KEY>:<VALUE>` タグのペアを設定します。|
| `urlSessionTracking` | ネットワークリクエストの自動トレースを設定するために、これを設定します。これは、ファーストパーティホスト、サンプルレート、およびトレースコンテキストの注入戦略を定義します。`RUM`のような他の機能によってすでに設定されている場合は、これを設定しないでください。|

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ja/tracing/visualization/#trace
[2]: https://github.com/DataDog/dd-sdk-ios
[3]: https://docs.datadoghq.com/ja/tracing/visualization/#spans
[6]: https://docs.datadoghq.com/ja/account_management/api-app-keys/#client-tokens
[7]: https://docs.datadoghq.com/ja/account_management/api-app-keys/#api-keys
[8]: https://opentracing.io
[9]: https://github.com/opentracing/specification/blob/master/semantic_conventions.md#log-fields-table
[10]: https://docs.datadoghq.com/ja/tracing/
[11]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[12]: /ja/tracing/trace_collection/custom_instrumentation/client-side/ios/otel
[13]: /ja/real_user_monitoring/setup/install/?platform=ios#supported-versions