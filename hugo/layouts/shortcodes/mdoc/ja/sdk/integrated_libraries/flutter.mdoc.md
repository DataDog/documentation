<!--
This partial contains integrated libraries content for the Flutter SDK.
It can be included in the Flutter SDK integrated libraries page or in the unified client_sdks view.
-->

このページでは、Flutter アプリケーションで使用できる統合ライブラリを一覧表示しています。

## ルーティングと自動ビュー追跡 {% #routing-and-automatic-view-tracking %}

Flutter Navigator v2.0 を使用している場合、自動ビュー追跡の設定はルーティングミドルウェアによって異なります。このセクションでは、最も一般的なルーティングパッケージと統合する方法を説明します。

### go_router {% #go-router %}

[go_router][2] は Flutter Navigator v1 と同じオブザーバーインターフェースを使用するため、`GoRouter` のパラメータとして `DatadogNavigationObserver` を他のオブザーバーに追加できます。

```dart
final _router = GoRouter(
  routes: [
    // Your route information here
  ],
  observers: [
    DatadogNavigationObserver(datadogSdk: DatadogSdk.instance),
  ],
);
MaterialApp.router(
  routerConfig: _router,
  // Your remaining setup
);
```

バージョン 17 より前の `go_router` を使用していて ShellRoutes を使用している場合は、以下に示すように、各 `ShellRoute` に個別のオブザーバーを指定する必要があります。バージョン 17 以降では、この回避策は不要になりました。詳細については、[このバグ][3]を参照してください。

```dart
final _router = GoRouter(
  routes: [
    ShellRoute(build: shellBuilder),
    routes: [
      // Additional routes
    ],
    observers: [
      DatadogNavigationObserver(datadogSdk: DatadogSdk.instance),
    ],
  ],
  observers: [
    DatadogNavigationObserver(datadogSdk: DatadogSdk.instance),
  ],
);
MaterialApp.router(
  routerConfig: _router,
  // Your remaining setup
);
```

さらに、`GoRoute` の `builder` パラメータではなく `pageBuilder` パラメータを使用している場合は、`state.pageKey` 値と `name` 値を `MaterialPage` に渡していることを確認してください。

```dart
GoRoute(
  name: 'My Home',
  path: '/path',
  pageBuilder: (context, state) {
    return MaterialPage(
      key: state.pageKey,       // Necessary for GoRouter to call Observers
      name: name,               // Needed for Datadog to get the right route name
      child: _buildContent(),
    );
  },
),
```

### AutoRoute {% #autoroute %}

[AutoRoute][4] では、`config` メソッドで `navigatorObservers` の 1 つとして渡される `DatadogNavigationObserver` を使用できます。

```dart
return MaterialApp.router(
  routerConfig: _router.config(
    navigatorObservers: () => [
      DatadogNavigationObserver(
        datadogSdk: DatadogSdk.instance,
      ),
    ],
  ),
  // Your remaining setup
);
```

ただし、AutoRoute のタブルーティングを使用している場合は、Datadog のデフォルトのオブザーバーを AutoRoute の `AutoRouteObserver` インターフェースで拡張する必要があります。

```dart
class DatadogAutoRouteObserver extends DatadogNavigationObserver
    implements AutoRouterObserver {
  DatadogAutoRouteObserver({required super.datadogSdk});

  // only override to observer tab routes
  @override
  void didInitTabRoute(TabPageRoute route, TabPageRoute? previousRoute) {
    datadogSdk.rum?.startView(route.path, route.name);
  }

  @override
  void didChangeTabRoute(TabPageRoute route, TabPageRoute previousRoute) {
    datadogSdk.rum?.startView(route.path, route.name);
  }
}
```

この新しいオブジェクトは、よりシンプルな `DatadogNavigationObserver` を置き換えます。

### Beamer {% #beamer %}

[Beamer][5] は、`BeamerDelegate` への引数として `DatadogNavigationObserver` を使用できます: 

```dart
final routerDelegate = BeamerDelegate(
  locationBuilder: RoutesLocationBuilder(
    routes: {
      // Your route config
    },
  ),
  navigatorObservers: [
    DatadogNavigationObserver(DatadogSdk.instance),
  ]
);
```

## Web ビューの追跡 {% #web-view-tracking %}

Real User Monitoring を使用すると、Web ビューを監視し、ハイブリッドモバイルアプリケーションの死角をなくすことができます。

Datadog Flutter SDK には、[`webview_flutter`][8] と [`flutter_inappwebview`][9] の両方に対応するパッケージが用意されています。詳細については、[Web ビュー追跡のドキュメントページ][10] を参照してください。

## gRPC {% #grpc %}

Datadog は、[grpc Flutter パッケージ][7] で使用するための [`datadog_grpc_interceptor`][6] を提供しています。gRPC インターセプターは、gRPC リクエストを RUM リソースとして自動的に追跡し、APM による分散トレースを有効にします。

### gRPC のセットアップ {% #grpc-setup %}

`datadog_grpc_interceptor` を `pubspec.yaml` に追加するか、ターミナルから `flutter pub add datadog_grpc_interceptor` を実行して追加します: 

```yaml
dependencies:
  # Other dependencies
  datadog_grpc_interceptor: ^1.1.0
```

このプラグインを使用するには、`DatadogGrpcInterceptor` のインスタンスを作成し、それを生成された gRPC クライアントに渡します: 

```dart
import 'package:datadog_grpc_interceptor/datadog_grpc_interceptor.dart'

// Initialize Datadog - be sure to set the [DatadogConfiguration.firstPartyHosts] member
// Enable Datadog Distributed Tracing
final config = DatadogConfiguration(
  // ...
  firstPartyHosts = ['localhost']
)

// Create the gRPC channel
final channel = ClientChannel(
  'localhost',
  port: 50051,
  options: ChannelOptions(
    // ...
  ),
);

// Create the gRPC interceptor with the supported channel
final datadogInterceptor = DatadogGrpcInterceptor(DatadogSdk.instance, channel);

// Create the gRPC client, passing in the Datadog interceptor
final stub = GreeterClient(channel, interceptors: [datadogInterceptor]);
```

## GraphQL (gql_link) {% #graphql-gql-link %}

Datadog は、`graphql_flutter` や `ferry` を含むほとんどの GraphQL Flutter ライブラリで使用するための [`datadog_gql_link`][1] を提供しています。このリンクは、GraphQL リクエストを RUM リソースとして自動的に追跡し、クエリ名、ミューテーション名、変数をリソースの属性として追加し、APM での分散トレースを有効にします。

### GraphQL setup {% #graphql-setup %}

`datadog_gql_link` を `pubspec.yaml` に追加するか、ターミナルから `flutter pub add datadog_gql_link` を実行して追加します: 

```yaml
dependencies:
  # Other dependencies
  datadog_gql_link: ^1.0.0
```

GraphQL リンクを作成する際は、終端リンクの上に `DatadogGqlLink` を追加します。例: 

```dart
final graphQlUrl = "https://example.com/graphql";

final link = Link.from([
  DatadogGqlLink(DatadogSdk.instance, Uri.parse(graphQlUrl)),
  HttpLink(graphQlUrl),
]);
```

`datadog_tracking_http_client` を使用して GraphQL 以外のネットワーク呼び出しを追跡している場合は、GraphQL エンドポイントへのリクエストを無視するように追跡プラグインを設定する必要があります。そうしないと、GraphQL リソースが二重に報告され、APM トレースが途切れる可能性があります。`datadog_tracking_http_client` バージョン 2.1.0 で追加された `ignoreUrlPatterns` パラメータを使用して、GraphQL エンドポイントを無視します。

```dart
final datadogConfig = DatadogConfiguration(
    // Your configuration
  )..enableHttpTracking(
      ignoreUrlPatterns: [
        RegExp('example.com/graphql'),
      ],
    );
```

## Dio {% #dio %}

{% alert level="info" %}
ほとんどの Dio 設定では、専用の Dio インターセプターの代わりに Datadog Tracking Http Client を使用します。Datadog Tracking Http Client で追跡できない非標準の Dio `HttpClientAdapter` を使用している場合にのみ、Dio インターセプターを使用します。
{% /alert %}

Datadog は、[Dio Flutter パッケージ][12] で使用するための [`datadog_dio`][11] を提供しています。Dio インターセプターは、特定の Dio クライアントからのリクエストを RUM リソースとして自動的に追跡し、APM による分散トレースを有効にします。

### Dio のセットアップ {% #dio-setup %}

`datadog_dio` を `pubspec.yaml` に追加するか、ターミナルから `flutter pub add datadog_dio` を実行します: 

```yaml
dependencies:
  # Other dependencies
  datadog_dio: ^1.0.0
```

このプラグインを使用するには、Dio の初期化の最後に `addDatadogInterceptor` を呼び出します: 

```dart
import 'package:datadog_dio/datadog_dio.dart'

// Initialize Datadog - be sure to set the [DatadogConfiguration.firstPartyHosts] member
// Enable Datadog Distributed Tracing
final config = DatadogConfiguration(
  // ...
  firstPartyHosts = ['localhost']
)

// Create our Dio client
final dio = Dio()
  // Dio configuration...
  ..addDatadogInterceptor(DatadogSdk.instance);
```

他のインターセプターが情報をチェーンの下位に転送しない可能性があるため、`addDatadogInterceptor` を呼び出して Datadog インターセプターをリストの最初に追加することで、Dio からのすべてのネットワークリクエストが Datadog に送信されます。他のすべての Dio 設定が完了した後に `addDatadogInterceptor` を呼び出します。

### 他の Datadog ネットワーク追跡機能との併用{% #use-with-other-datadog-network-tracking %}

`dart:io` によるリクエストや、`NetworkImage` のようなウィジェットによるリクエストを含む、すべてのネットワークリクエストを追跡するには、`datadog_tracking_http_client` を使用してこれらのリクエストをキャプチャします。ただし、設定によっては、`enableHttpTracking` で使用されるグローバルオーバーライド方式により、リソースが二重に報告される可能性があります (グローバルオーバーライドによって 1 回、Dio インターセプターによって 1 回)。

これを回避するには、`enableHttpTracking` を呼び出す際に `ignoreUrlPatterns` パラメーターを使用して、Dio クライアントによるリクエストを無視します。

[1]: https://pub.dev/packages/datadog_gql_link
[2]: https://pub.dev/packages?q=go_router
[3]: https://github.com/flutter/flutter/issues/112196
[4]: https://pub.dev/packages/auto_route
[5]: https://pub.dev/packages/beamer
[6]: https://pub.dev/packages/datadog_grpc_interceptor
[7]: https://pub.dev/packages/grpc
[8]: https://pub.dev/packages/webview_flutter
[9]: https://pub.dev/packages/flutter_inappwebview
[10]: /ja/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views?platform=flutter
[11]: https://pub.dev/packages/datadog_dio
[12]: https://pub.dev/packages/dio
