## ネットワークリクエストを自動的に追跡する {% #automatically-track-network-requests %}

`urlSessionTracking`設定でRUMを有効にすると、ネットワークリクエストが自動的に追跡されます。

### (オプション) 詳細なタイミングの内訳を有効にする {% #optional-enable-detailed-timing-breakdown %}

詳細なタイミングの内訳(DNS 解決、SSL ハンドシェイク、最初のバイトまでの時間、接続時間、ダウンロード時間)を取得するには、デリゲートタイプに対して `URLSessionInstrumentation` を有効にします:

{% tabs %}
{% tab label="Swift" %}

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

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDURLSessionInstrumentationConfiguration *config = [[DDURLSessionInstrumentationConfiguration alloc] initWithDelegateClass:[<YourSessionDelegate> class]];
[DDURLSessionInstrumentation enableDurationBreakdownWithConfiguration:config];

NSURLSession *session = [NSURLSession sessionWithConfiguration:[NSURLSessionConfiguration defaultSessionConfiguration]
                                                      delegate:[[<YourSessionDelegate> alloc] init]
                                                 delegateQueue:nil];
```

{% /tab %}
{% /tabs %}

**注**:
- `URLSessionInstrumentation`には、`URLSession`デリゲートクラスへのアクセスが必要です。セッションデリゲートを公開しないサードパーティライブラリの場合は、[ネットワークリクエストを手動で追跡します](#manually-track-network-requests)。
- `URLSessionInstrumentation`がなくても、ネットワークリクエストは引き続き追跡されます。有効にすると、パフォーマンス分析のための詳細なタイミングの内訳が提供されます。
- 登録済みデリゲートモード（`URLSessionInstrumentation.enableDurationBreakdown`）では、`resourceAttributesProvider`に渡される`data`パラメータには制約があります。詳細については以下を参照してください。
- URL を追跡から除外するには、`disallowList` を使用します([RUM リソース追跡から URL を除外する](#exclude-urls-from-rum-resource-tracking)を参照)。カスタムロジックでリソースイベントを変更または破棄するには、`resourceEventMapper`を使用します（[RUMイベントの変更または破棄](/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=ios)を参照）。
- リソースがデバイスのローカルキャッシュから提供される場合、`resource.delivery_type: "cache"` として報告されます(SDK バージョン 3.18.0 以降。それより前のバージョンでは `resource.local_cache_hit: true` として報告されます)([リソース属性](/real_user_monitoring/setup/data_collected/?platform=ios#resource-attributes)を参照)。このシグナルは、登録済みデリゲートのインストルメンテーションモードでのみ利用可能であり、完了ハンドラのスイズリングを使用した自動インストルメンテーションでは利用できません。

{% alert level="info" %}
デリゲートの保持には注意してください。
Datadogのインストルメンテーションは直接メモリリークを引き起こすことはありませんが、`URLSession`デリゲートに依存しています。[Apple のドキュメント](https://developer.apple.com/documentation/foundation/urlsession/init(configuration:delegate:delegatequeue:)#parameters)によると:
「セッションオブジェクトは、アプリが終了するか、セッションを明示的に無効にするまで、デリゲートへの強参照を保持します。`invalidateAndCancel()`または`finishTasksAndInvalidate()`メソッドを呼び出してセッションを無効にしないと、アプリが終了するまでメモリリークが発生します。」
メモリリークを回避するため、不要になった `URLSession` インスタンスは必ず無効にしてください。
{% /alert %}

アプリ内にインストゥルメントしたいデリゲート型が複数ある場合は、デリゲート型ごとに `URLSessionInstrumentation.enableDurationBreakdown(with:)` を呼び出すことができます。

また、`urlSessionTracking` を使用してファーストパーティホストを設定することもできます。これにより、指定されたドメインに一致するリソースが RUM で「ファーストパーティ」として分類され、トレーシング情報がバックエンドに伝播されます（トレーシングを有効にしている場合）。ネットワークトレースは、調整可能なサンプリングレートでサンプリングされます。デフォルトでは、トレースの 100% がサンプリングされます。

各エントリは、単純なホスト名（例: `"example.com"`）または単一の `*` を含むワイルドカードパターン（例: `"*.example.com"` または `"preview-*.example.com"`）を受け入れます。無効なエントリは警告とともに破棄されます。

例えば、`example.com` をファーストパーティホストとして設定し、RUM と Tracing の両方の機能を有効にできます:

{% tabs %}
{% tab label="Swift" %}

```swift

import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    uiKitViewsPredicate: DefaultUIKitRUMViewsPredicate(),
    uiKitActionsPredicate: DefaultUIKitRUMActionsPredicate(),
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        firstPartyHostsTracing: .trace(hosts: ["example.com"], sampleRate: 20)
    )
  )
)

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

これは、インストゥルメントされた `session` で送信されたすべてのリクエストを追跡します。`example.com` ドメインに一致するリクエストは「ファーストパーティ」としてマークされ、[RUM リソースとそのトレースを関連付ける](/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=ios)ために、トレーシング情報がバックエンドに送信されます。
{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
DDRUMURLSessionTracking *urlSessionTracking = [DDRUMURLSessionTracking new];
[urlSessionTracking setFirstPartyHostsTracing:[[DDRUMFirstPartyHostsTracing alloc] initWithHosts:@[@"example.com"] sampleRate:20]];
[configuration setURLSessionTracking:urlSessionTracking];

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

リソースにカスタム属性を追加するには、RUM を有効にする際に `URLSessionTracking.resourceAttributesProvider` オプションを使用します。属性プロバイダークロージャを設定することで、追跡対象のリソースに付加する追加の属性を返すことができます。

例えば、HTTP リクエストヘッダーとレスポンスヘッダーを RUM リソースに追加したい場合があります:

```swift
RUM.enable(
  with: RUM.Configuration(
    ...
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        resourceAttributesProvider: { request, response, data, error in
            return [
                "request.headers" : redactedHeaders(from: request),
                "response.headers" : redactedHeaders(from: response)
            ]
        }
    )
  )
)
```

**注**: `data` は、完了ハンドラのないタスク（async/await など）やダウンロードタスクなど、レスポンスサイズとは無関係の理由で `nil` になることがあります。登録済みデリゲートモード(`URLSessionInstrumentation.enableDurationBreakdown` を使用する場合)では、以下の場合にも `data` は `nil` になります:
- メディアレスポンス(`image/*`、`video/*`、`audio/*`、`application/octet-stream`): ボディはバッファリングされません。
- その他のタイプのレスポンスで、ボディが 512 KB を超える場合、バッファされたデータは切り捨てられるのではなく、完全に破棄されます。

### リソースヘッダーをキャプチャする {% #capture-resource-headers %}

[ネットワークリクエストを自動的に追跡](#automatically-track-network-requests)している場合、`RUM.Configuration.URLSessionTracking` で `trackResourceHeaders` を設定することで、RUM リソースの HTTP リクエストヘッダーとレスポンスヘッダーをキャプチャできます。このオプションはデフォルトで無効になっています。

キャプチャされたヘッダーは、RUM リソースイベントの `resource.request.headers` および `resource.response.headers` の下に表示され、RUM エクスプローラーでクエリできます。

一般的なヘッダーの定義済みセットをキャプチャするには、`.defaults` を使用します:

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        trackResourceHeaders: .defaults
    )
  )
)
```

以下のヘッダーは `.defaults` でキャプチャされます:

| 方向 | ヘッダー |
|-----------|---------|
| リクエスト | `cache-control`、`content-type` |
| レスポンス | `age`、`cache-control`、`content-encoding`、`content-length`、`content-type`、`etag`、`expires`、`server-timing`、`vary`、`x-cache` |

デフォルトに加えて追加のヘッダーをキャプチャするには、`.custom`と`.matchHeaders`を使用します。例えば、リクエストとレスポンスの両方で `x-request-id` と `x-datadog-trace` もキャプチャするには、次のようにします:

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        trackResourceHeaders: .custom([
            .defaults,
            .matchHeaders(["x-request-id", "x-datadog-trace"])
        ])
    )
  )
)
```

**注**: 機密性の高いヘッダー(トークン、API キー、Cookie など)は、明示的にリストされている場合でも、自動的に除外されます。

リクエストを追跡したくない場合は、デリゲートタイプに対して URLSessionInstrumentation を無効にできます:

{% tabs %}
{% tab label="Swift" %}

```swift
URLSessionInstrumentation.disable(delegateClass: <YourSessionDelegate>.self)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDURLSessionInstrumentation disableWithDelegateClass:[<YourSessionDelegate> class]];
```

{% /tab %}
{% /tabs %}

### RUM リソースの追跡から URL を除外する {% #exclude-urls-from-rum-resource-tracking %}

[ネットワークリクエストを自動的に追跡](#automatically-track-network-requests)している場合、`RUM.Configuration.URLSessionTracking` で `disallowList` を設定することで、特定の URL を RUM リソースの追跡から除外できます。このパラメータを使用して、ヘルスチェックやポーリングリクエストなど、ノイズの多い、または価値の低いエンドポイントを除外します。

SDKは、クエリ文字列を含む完全なリクエストURLに対して各パターンを照合します。`*`を含まないパターンは、URLと完全に一致する必要があります。パターンには、1 つ以上の `*` ワイルドカードを含めることができます。各 `*` は、`/` を含む任意の文字列と一致するため、パターンは単一のパスセグメントに限定されません。

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        disallowList: ["https://api.example.com/health", "https://example.com/api/*/status"]
    )
  )
)
```

**注**：SDK は、`disallowList` 内のパターンと一致する URL に対して RUM リソースを作成しません。また、そのリソースから APM スパンを再構築することもありません。URL が `disallowList` と `firstPartyHostsTracing` の両方に一致する場合、`disallowList` が優先されます。

### Apollo インストルメンテーション {% #apollo-instrumentation %}

iOS アプリケーションで Apollo をインスツルメントすると、GraphQL のエラーとパフォーマンスを RUM で可視化できます。GraphQL リクエストはすべて単一のエンドポイントに送信され、エラーが発生しても 200 OK が返されることが多いため、デフォルトの HTTP インスツルメンテーションではコンテキストが不足します。これにより、RUM はオペレーション名、オペレーションタイプ、変数（およびオプションでペイロード）をキャプチャできるようになります。これにより、各ネットワークリクエストのより詳細なコンテキストが提供されます。

この統合は、Apollo iOS 1.0+ と Apollo iOS 2.0+ の両方をサポートしています。お使いの Apollo iOS バージョンに応じて、以下の手順に従います。

1. [Datadog iOS RUM を使用して RUM モニタリングをセットアップします](/real_user_monitoring/setup/install/?platform=ios)。

2. アプリケーションの `Package.swift` ファイルに以下を追加します。

   ```swift
   dependencies: [
       // For Apollo iOS 1.0+
       .package(url: "https://github.com/DataDog/dd-sdk-ios-apollo-interceptor", .upToNextMajor(from: "1.0.0"))

       // For Apollo iOS 2.0+
       .package(url: "https://github.com/DataDog/dd-sdk-ios-apollo-interceptor", .upToNextMajor(from: "2.0.0"))
   ]
   ```

   または、Xcode を使用して追加することもできます。
   1. [**File**](ファイル) → [**Add Package Dependencies**](パッケージの依存関係を追加) に移動します。
   2. リポジトリ URL を入力します: `https://github.com/DataDog/dd-sdk-ios-apollo-interceptor`。
   3. Apollo のメジャーバージョンに対応するパッケージバージョンを選択します(Apollo iOS 1.0+ の場合は `1.x.x`、Apollo iOS 2.0+ の場合は `2.x.x` を選択します)。

3. Apollo iOS のバージョンに応じて、ネットワークインスツルメンテーションをセットアップします: 

{% tabs %}
{% tab label="Apollo iOS 1.0+" %}
Apollo の組み込み URLSessionClient のネットワークインスツルメンテーションをセットアップします: 

```swift
import Apollo

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: URLSessionClient.self))
```

Datadog インターセプターを Apollo Client の設定に追加します: 

```swift
import Apollo
import DatadogApollo

class CustomInterceptorProvider: DefaultInterceptorProvider {
    override func interceptors<Operation: GraphQLOperation>(for operation: Operation) -> [ApolloInterceptor] {
        var interceptors = super.interceptors(for: operation)
        interceptors.insert(DatadogApolloInterceptor(), at: 0)
        return interceptors
    }
}
```

{% /tab %}
{% tab label="Apollo iOS 2.0+" %}
提供されている `DatadogApolloDelegate` と `DatadogApolloURLSession` を使用してネットワークインスツルメンテーションを設定します: 

```swift
import Apollo
import DatadogApollo
import DatadogCore

// Create the Datadog delegate
let delegate = DatadogApolloDelegate()

// Create the custom URLSession wrapper
let customSession = DatadogApolloURLSession(
    configuration: .default,
    delegate: delegate
)

// Enable Datadog instrumentation for the delegate
URLSessionInstrumentation.enableDurationBreakdown(
    with: .init(delegateClass: DatadogApolloDelegate.self)
)

// Configure Apollo Client with the custom session
let networkTransport = RequestChainNetworkTransport(
    urlSession: customSession,
    interceptorProvider: NetworkInterceptorProvider(),
    store: store,
    endpointURL: url
)
```

Datadog インターセプターを使用してインターセプタープロバイダーを作成します: 

```swift
import Apollo
import DatadogApollo

struct NetworkInterceptorProvider: InterceptorProvider {
    func graphQLInterceptors<Operation>(for operation: Operation) -> [any GraphQLInterceptor] where Operation : GraphQLOperation {
        return [DatadogApolloInterceptor()] + DefaultInterceptorProvider.shared.graphQLInterceptors(for: operation)
    }
}
```

{% /tab %}
{% /tabs %}

これにより、Datadog RUM はリクエストからオペレーションタイプ、オペレーション名、変数、ペイロード(任意)を自動的に抽出し、GraphQL Requests RUM Resources を充実させます。

{% alert level="info" %}
- この統合は、Apollo iOS バージョン `1.0+` と `2.0+` をサポートしています。
- `query` と `mutation` タイプのオペレーションは追跡されますが、`subscription` オペレーションは追跡されません。
- GraphQL ペイロードの送信はデフォルトで無効になっています。有効にするには、次のように `DatadogApolloInterceptor` コンストラクターで `sendGraphQLPayloads` フラグを設定します: 

  ```swift
  let datadogInterceptor = DatadogApolloInterceptor(sendGraphQLPayloads: true)
  ```
  
{% /alert %}

## ネットワークリクエストの手動追跡{% #manually-track-network-requests %}

[リソースを自動的に追跡する](#automatically-track-network-requests)ことに加えて、ネットワークリクエストやサードパーティプロバイダーの API など、特定のカスタムリソースも追跡できます。これは、`URLSession` デリゲートを公開していないサードパーティライブラリに推奨される方法です。RUM リソースを手動で収集するには、`RUMMonitor.shared()` で次のメソッドを使用します: 

- `.startResource(resourceKey:request:)`
- `.stopResource(resourceKey:response:)`
- `.stopResourceWithError(resourceKey:error:)`
- `.stopResourceWithError(resourceKey:message:)`

例: 

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

// in your network client:

let rum = RUMMonitor.shared()

rum.startResource(
    resourceKey: "resource-key",
    request: request
)

rum.stopResource(
    resourceKey: "resource-key",
    response: response
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
// in your network client:

[[DDRUMMonitor shared] startResourceWithResourceKey:@"resource-key"
                                            request:request
                                         attributes:@{}];

[[DDRUMMonitor shared] stopResourceWithResourceKey:@"resource-key"
                                          response:response
                                              size:nil
                                        attributes:@{}];
```

{% /tab %}
{% /tabs %}

**注**: 両方の呼び出しで `resourceKey` に使用する `String` は、呼び出すリソースごとに一意である必要があります。これは、RUM iOS SDK がリソースの開始と完了を対応付けるために必要です。

詳細および利用可能なオプションについては、[GitHub の `RUMMonitorProtocol`][1] を参照してください。

収集される属性については、[収集されるデータ](/real_user_monitoring/setup/data_collected/?platform=ios#resource-attributes) を参照してください。

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
