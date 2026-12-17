## 自動リソース収集 {% #automated-resource-collection %}

[Datadog Tracking HTTP Client][1] パッケージを使用して、ビューからのリソースおよび HTTP 呼び出しの自動追跡を有効にします。

パッケージを`pubspec.yaml`に追加し、初期化ファイルに以下を追加します。

```dart
final configuration = DatadogConfiguration(
  // configuration
  firstPartyHosts: ['example.com'],
)..enableHttpTracking()
```

**注記**: Datadog Tracking HTTP Client は [`HttpOverrides.global`][2] を変更します。独自のカスタム`HttpOverrides`を使用している場合は、[`DatadogHttpOverrides`][3]から継承する必要がある場合があります。この場合、`enableHttpTracking`を呼び出す必要はありません。`datadog_tracking_http_client` のバージョン 1.3 以上では `HttpOverrides.current` の値がチェックされ、クライアントの作成に使用されるため、Datadog を初期化する前に `HttpOverrides.global` を初期化するだけで済みます。

Datadog の [分散トレース][4] を有効にするには、設定オブジェクトの `DatadogConfiguration.firstPartyHosts` プロパティを、分散トレースをサポートするドメインに設定します。また、`DatadogRumConfiguration`の`traceSampleRate`を設定することで、分散トレースのサンプリングレートを変更することもできます。

- `firstPartyHosts`はワイルドカードを許可しませんが、指定されたドメインのサブドメインにはすべて一致します。例えば、`api.example.com`は`staging.api.example.com`と`prod.api.example.com`には一致しますが、`news.example.com`には一致しません。
- `DatadogRumConfiguration.traceSampleRate`はデフォルトのサンプリングレートを20%に設定します。すべてのリソースリクエストで完全な分散トレースを生成するには、この値を `100.0` に設定します。

アプリがバックグラウンドアイソレートからネットワーク呼び出しを実行する場合は、そのアイソレートから `attachToBackgroundIsolate` を呼び出して、それらのリソースの自動追跡を継続します。Tracking HTTP Client 以外のパッケージ(`http` や Dio など)は、バックグラウンドアイソレート上で再初期化する必要があります。詳細については、[バックグラウンドアイソレートからの追跡][5] を参照してください。

### 自動追跡されるリソースへのカスタム属性の追加 {% #add-custom-attributes-to-automatically-tracked-resources %}

`datadog_tracking_http_client` によって追跡されるリソースについては、`DatadogTrackingHttpClientListener` を実装して、個々の RUM リソースイベントにカスタム属性を付与します。SDK を初期化する前に、リスナーを `enableHttpTracking(clientListener: ...)` に渡します。

`requestStarted`および`responseFinished`のコールバックは、各リソースに対して同じ変更可能な`userAttributes`マップを受け取ります。いずれかのコールバックで属性を追加または更新します。`responseFinished` の後に残った属性のみが、そのリソースについて Datadog に送信されます。

```dart
import 'dart:io';

import 'package:datadog_tracking_http_client/datadog_tracking_http_client.dart';

class ResourceAttributesListener implements DatadogTrackingHttpClientListener {
  @override
  void requestStarted({
    required Object resourceKey,
    required HttpClientRequest request,
    required Map<String, Object?> userAttributes,
  }) {
    userAttributes['request_host'] = request.uri.host;
  }

  @override
  void responseFinished({
    required Object resourceKey,
    required HttpClientResponse response,
    required Map<String, Object?> userAttributes,
    Object? error,
  }) {
    userAttributes['response_status'] = response.statusCode;
  }
}

// Add the listener to your configuration before initializing the SDK.
configuration.enableHttpTracking(
  clientListener: ResourceAttributesListener(),
);
```

### リソースヘッダーのキャプチャ {% #capture-resource-headers %}

リソースを自動的に追跡する場合、`DatadogRumConfiguration`で`trackResourceHeaders`を設定することで、RUMリソースのHTTPリクエストおよびレスポンスヘッダーをキャプチャできます。このオプションはすべての Datadog HTTP 追跡クライアント(Tracking HTTP Client、`DatadogClient`、Dio Interceptor、GQL Link)に適用されますが、gRPC Interceptor には適用されません。このオプションはデフォルトで無効になっています。

キャプチャされたヘッダーは、RUMリソースイベントの`resource.request.headers`および`resource.response.headers`の下に表示されます。[RUM Explorer](RUM エクスプローラー)でそれらをクエリできます。

```dart
DatadogRumConfiguration(
  applicationId: '<rum-application-id>',
  trackResourceHeaders: ResourceHeadersExtractor(),
)
```

引数がない場合、`ResourceHeadersExtractor` は事前定義された安全なヘッダーのセットをキャプチャします: 

| 方向 | ヘッダー |
|-----------|---------|
| リクエスト | `cache-control`、`content-type` |
| レスポンス | `age`、`cache-control`、`content-encoding`、`content-length`、`content-type`、`etag`、`expires`、`server-timing`、`vary`、`x-cache` |

デフォルトのヘッダーに加えて他のヘッダーもキャプチャするには、`captureHeaders`で指定します。デフォルトをスキップするには、`includeDefaults: false`を設定します。

```dart
DatadogRumConfiguration(
  applicationId: '<rum-application-id>',
  trackResourceHeaders: ResourceHeadersExtractor(
    captureHeaders: ['x-request-id', 'x-custom-header'],
  ),
)
```

{% alert level="info" %}
トークンや API キーなどの機密ヘッダーは、明示的にリストした場合でも自動的に除外されます。
{% /alert %}

### 他のパッケージからのリソース追跡 {% #track-resources-from-other-packages %}

[Datadog Tracking HTTP Client][1] は Flutter の一般的なネットワーク呼び出しのほとんどを追跡できますが、Datadog は gRPC、GraphQL、Dio などの特定のネットワークライブラリに統合するためのパッケージを提供しています。これらのライブラリの詳細については、[Flutter Integrated Libraries][6] を参照してください。

### ファーストパーティホストの確認 {% #check-first-party-hosts %}

特定のホストがファーストパーティホストであるかどうかを判断するには、`isFirstPartyHost`を使用します。

```dart
var host = 'example.com';
if (DatadogSdk.instance.isFirstPartyHost(host)) {
  print('$host is a first party host.');
}
```

## 手動リソース収集 {% #manual-resource-collection %}

リソースを自動的に追跡することに加え、[以下のメソッド][7]を使用して、ネットワークリクエストやサードパーティプロバイダーのAPIなどの特定のカスタムリソースを追跡できます。

- `DatadogSdk.instance.rum?.startResource`
- `DatadogSdk.instance.rum?.stopResource`
- `DatadogSdk.instance.rum?.stopResourceWithError`
- `DatadogSdk.instance.rum?.stopResourceWithErrorInfo`

個々のリソースにカスタム属性を付与するには、属性マップを`startResource`または`stopResource`に渡します。属性はオプションの位置引数です。`stopResource`の場合は、リソースサイズを渡すか、不明な場合は`null`を属性マップの前に渡します。

例: 

```dart
// in your network client:

DatadogSdk.instance.rum?.startResource(
    "resource-key",
    RumHttpMethod.get,
    url,
    {'image_source': 'catalog'},
);

// Later

DatadogSdk.instance.rum?.stopResource(
    "resource-key",
    200,
    RumResourceType.image,
    null,
    {'cache_hit': false},
);
```

Flutter Datadog SDK がリソースの開始と完了を照合できるように、両方の呼び出しで `resourceKey` に使用する `String` は、対象のリソースごとに一意である必要があります。リクエストが失敗した場合は、代わりに `stopResourceWithErrorInfo` を使用します。

リソースに対して収集される属性については、[収集されるデータ][8]を参照してください。

[1]: https://pub.dev/packages/datadog_tracking_http_client
[2]: https://api.flutter.dev/flutter/dart-io/HttpOverrides/current.html
[3]: https://pub.dev/documentation/datadog_tracking_http_client/latest/datadog_tracking_http_client/DatadogTrackingHttpOverrides-class.html
[4]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter
[5]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter#tracking-from-background-isolates
[6]: /ja/real_user_monitoring/setup/additional_plugins/?platform=flutter
[7]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/
[8]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
