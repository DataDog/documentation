<!--
This partial contains integrated libraries content for the Flutter SDK.
It can be included in the Flutter SDK integrated libraries page or in the unified client_sdks view.
-->

이 페이지는 Flutter 애플리케이션에 사용할 수 있는 통합 라이브러리를 나열합니다.

## 라우팅 및 자동 뷰 추적 {% #routing-and-automatic-view-tracking %}

Flutter Navigator v2.0을 사용하는 경우, 자동 뷰 추적 설정은 라우팅 미들웨어에 따라 다릅니다. 이 섹션에서는 가장 인기 있는 라우팅 패키지와 통합하는 방법을 설명합니다.

### go_router {% #go-router %}

[go_router][2]는 Flutter Navigator v1과 동일한 옵저버 인터페이스를 사용하므로, `GoRouter`의 매개변수로 다른 옵저버에 `DatadogNavigationObserver`를 추가할 수 있습니다.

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

`go_router`의 버전 17 이전 버전을 사용하고 ShellRoutes를 사용하는 경우, 아래와 같이 각 `ShellRoute`에 별도의 옵저버를 제공해야 합니다. 버전 17 이상에서는 이 해결 방법이 더 이상 필요하지 않습니다. 자세한 내용은 [이 버그][3]를 참조하세요.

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

또한 `GoRoute`의 `builder` 매개변수 대신 `pageBuilder` 매개변수를 사용하는 경우, `state.pageKey` 값과 `name` 값을 `MaterialPage`에 전달해야 합니다.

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

[AutoRoute][4]는 `config` 메서드의 일부로 `navigatorObservers` 중 하나로 제공되는 `DatadogNavigationObserver`를 사용할 수 있습니다.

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

하지만 AutoRoute의 탭 라우팅을 사용하는 경우, Datadog의 기본 옵저버를 AutoRoute의 `AutoRouteObserver` 인터페이스로 확장해야 합니다.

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

이 새로운 객체는 더 간단한 `DatadogNavigationObserver`을 대체합니다.

### Beamer {% #beamer %}

[Beamer][5]는 `DatadogNavigationObserver`를 `BeamerDelegate`의 인수로 사용할 수 있습니다.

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

## 웹뷰 추적 {% #web-view-tracking %}

Real User Monitoring을 사용하면 웹뷰를 모니터링하고 하이브리드 모바일 애플리케이션의 사각지대를 제거할 수 있습니다.

Datadog Flutter SDK에는 [`webview_flutter`][8] 및 [`flutter_inappwebview`][9] 모두와 함께 작동하는 패키지가 있습니다. 자세한 내용은 [웹뷰 추적 문서 페이지][10]를 참조하세요.

## gRPC {% #grpc %}

Datadog에서 제공하는 [`datadog_grpc_interceptor`][6]은 [grpc Flutter 패키지][7]와 함께 사용할 수 있습니다. gRPC 인터셉터는 gRPC 요청을 RUM 리소스로 자동 추적하고 APM을 통한 분산 추적을 활성화합니다.

### gRPC 설정 {% #grpc-setup %}

`datadog_grpc_interceptor`을 `pubspec.yaml`에 추가하거나 터미널에서 `flutter pub add datadog_grpc_interceptor`를 실행합니다.

```yaml
dependencies:
  # Other dependencies
  datadog_grpc_interceptor: ^1.1.0
```

이 플러그인을 사용하려면 `DatadogGrpcInterceptor`의 인스턴스를 생성한 다음 생성된 gRPC 클라이언트에 전달합니다.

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

Datadog은 `graphql_flutter` 및 `ferry`를 포함한 대부분의 GraphQL Flutter 라이브러리와 함께 사용할 수 있는 [`datadog_gql_link`][1]을 제공합니다. 이 링크는 GraphQL 요청을 RUM 리소스로 자동 추적하고, 쿼리 이름, 뮤테이션 이름 및 변수를 리소스의 속성으로 추가하며, APM에서 분산 추적을 활성화합니다.

### GraphQL 설정 {% #graphql-setup %}

`datadog_gql_link`을 `pubspec.yaml`에 추가하거나 터미널에서 `flutter pub add datadog_gql_link`을 실행합니다.

```yaml
dependencies:
  # Other dependencies
  datadog_gql_link: ^1.0.0
```

GraphQL 링크를 생성할 때 종료 링크 위에 `DatadogGqlLink`을 추가합니다. 예를 들면 다음과 같습니다.

```dart
final graphQlUrl = "https://example.com/graphql";

final link = Link.from([
  DatadogGqlLink(DatadogSdk.instance, Uri.parse(graphQlUrl)),
  HttpLink(graphQlUrl),
]);
```

`datadog_tracking_http_client`을 사용하여 GraphQL이 아닌 네트워크 호출을 추적하는 경우, GraphQL 엔드포인트에 대한 요청을 무시하도록 추적 플러그인을 구성해야 합니다. 그렇지 않으면 GraphQL 리소스가 두 번 보고되고 APM 추적이 손상될 수 있습니다. `datadog_tracking_http_client` 버전 2.1.0에 추가된 `ignoreUrlPatterns` 매개변수를 사용하여 GraphQL 엔드포인트를 무시합니다.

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
대부분의 Dio 설정에서는 Dio 전용 인터셉터 대신 Datadog Tracking Http Client를 사용하세요. Datadog Tracking Http Client로 추적할 수 없는 비표준 Dio `HttpClientAdapter`를 사용하는 경우에만 Dio 인터셉터를 사용하세요.
{% /alert %}

Datadog은 [Dio Flutter 패키지][12]와 함께 사용할 수 있는 [`datadog_dio`][11]을 제공합니다. Dio 인터셉터는 특정 Dio 클라이언트의 요청을 RUM 리소스로 자동 추적하고 APM을 통한 분산 추적을 활성화합니다.

### Dio 설정 {% #dio-setup %}

`datadog_dio`을 `pubspec.yaml`에 추가하거나 터미널에서 `flutter pub add datadog_dio`을 실행합니다.

```yaml
dependencies:
  # Other dependencies
  datadog_dio: ^1.0.0
```

이 플러그인을 사용하려면 Dio 초기화가 끝날 때 `addDatadogInterceptor`을 호출합니다.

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

다른 인터셉터는 정보를 체인의 다음 단계로 전달하지 않을 수 있으므로, `addDatadogInterceptor`을 호출하면 Datadog 인터셉터가 목록의 첫 번째 인터셉터로 추가되어 Dio의 모든 네트워크 요청이 Datadog으로 전송됩니다. 다른 모든 Dio 구성을 완료한 후 `addDatadogInterceptor`를 호출합니다.

### 다른 Datadog 네트워크 추적과 함께 사용{% #use-with-other-datadog-network-tracking %}

`dart:io` 및 `NetworkImage`과 같은 위젯에서 발생한 요청을 포함하여 모든 네트워크 요청을 추적하려면 `datadog_tracking_http_client`를 사용하여 이러한 요청을 캡처합니다. 그러나 설정에 따라 `enableHttpTracking`에서 사용되는 전역 재정의 메서드로 인해 리소스가 이중으로 보고될 수 있습니다(전역 재정의에 의해 한 번, Dio 인터셉터에 의해 한 번).

이를 방지하려면 `enableHttpTracking`를 호출할 때 `ignoreUrlPatterns` 매개변수를 사용하여 Dio 클라이언트에서 수행된 요청을 무시합니다.

[1]: https://pub.dev/packages/datadog_gql_link
[2]: https://pub.dev/packages?q=go_router
[3]: https://github.com/flutter/flutter/issues/112196
[4]: https://pub.dev/packages/auto_route
[5]: https://pub.dev/packages/beamer
[6]: https://pub.dev/packages/datadog_grpc_interceptor
[7]: https://pub.dev/packages/grpc
[8]: https://pub.dev/packages/webview_flutter
[9]: https://pub.dev/packages/flutter_inappwebview
[10]: /ko/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views?platform=flutter
[11]: https://pub.dev/packages/datadog_dio
[12]: https://pub.dev/packages/dio
