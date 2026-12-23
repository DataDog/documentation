<!--
This partial contains integrated libraries content for the Flutter SDK.
It can be included in the Flutter SDK integrated libraries page or in the unified client_sdks view.
-->

Esta página enumera las bibliotecas integradas que puede usar para aplicaciones de Flutter.

## Enrutamiento y seguimiento automático de vistas {% #routing-and-automatic-view-tracking %}

Si está usando Flutter Navigator v2.0, su configuración para el seguimiento automático de vistas difiere según su middleware de enrutamiento. Esta sección explica cómo integrarse con los paquetes de enrutamiento más populares.

### go_router {% #go-router %}

Debido a que [go_router][2] usa la misma interfaz de observador que Flutter Navigator v1, puede agregar `DatadogNavigationObserver` a otros observadores como un parámetro para `GoRouter`.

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

Si está usando una versión de `go_router` anterior a la 17 y está usando ShellRoutes, necesita proporcionar un observador separado a cada `ShellRoute`, como se muestra a continuación. En la versión 17 y posteriores, esta solución alternativa ya no es necesaria. Consulte [este error][3] para obtener más información.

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

Además, si está usando el parámetro `pageBuilder` de `GoRoute` en lugar de su parámetro `builder`, asegúrese de pasar el valor `state.pageKey` y el valor `name` a su `MaterialPage`.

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

[AutoRoute][4] puede usar un `DatadogNavigationObserver` proporcionado como uno de los `navigatorObservers` en su método `config`.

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

Sin embargo, si está usando el enrutamiento de pestañas de AutoRoute, necesita extender el observador predeterminado de Datadog con la interfaz `AutoRouteObserver` de AutoRoute.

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

Este nuevo objeto reemplaza al `DatadogNavigationObserver` más simple.

### Beamer {% #beamer %}

[Beamer][5] puede usar el `DatadogNavigationObserver` como argumento para `BeamerDelegate`:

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

## Seguimiento de vistas web {% #web-view-tracking %}

Real User Monitoring le permite monitorear vistas web y eliminar puntos ciegos en sus aplicaciones móviles híbridas.

El SDK de Datadog para Flutter tiene paquetes para trabajar tanto con [`webview_flutter`][8] como con [`flutter_inappwebview`][9]. Para obtener más información, consulte la [página de documentación de seguimiento de vistas web][10].

## gRPC {% #grpc %}

Datadog proporciona [`datadog_grpc_interceptor`][6] para su uso con el [paquete grpc de Flutter][7]. El interceptor de gRPC rastrea automáticamente las solicitudes de gRPC como recursos de RUM y habilita el rastreo distribuido con APM.

### Configuración de gRPC {% #grpc-setup %}

Agregue `datadog_grpc_interceptor` a su `pubspec.yaml` o ejecute `flutter pub add datadog_grpc_interceptor` desde su terminal:

```yaml
dependencies:
  # Other dependencies
  datadog_grpc_interceptor: ^1.1.0
```

Para usar este complemento, cree una instancia de `DatadogGrpcInterceptor` y luego pásela a su cliente gRPC generado:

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

Datadog proporciona [`datadog_gql_link`][1] para su uso con la mayoría de las bibliotecas de GraphQL para Flutter, incluidas `graphql_flutter` y `ferry`. El enlace rastrea automáticamente las solicitudes de GraphQL como recursos RUM, agrega nombres de consulta, nombres de mutación y variables como atributos del recurso, y habilita el rastreo distribuido en APM.

### Configuración de GraphQL {% #graphql-setup %}

Agregue `datadog_gql_link` a su `pubspec.yaml` o ejecute `flutter pub add datadog_gql_link` desde su terminal:

```yaml
dependencies:
  # Other dependencies
  datadog_gql_link: ^1.0.0
```

Al crear su enlace de GraphQL, agregue `DatadogGqlLink` antes de su enlace de terminación. Por ejemplo:

```dart
final graphQlUrl = "https://example.com/graphql";

final link = Link.from([
  DatadogGqlLink(DatadogSdk.instance, Uri.parse(graphQlUrl)),
  HttpLink(graphQlUrl),
]);
```

Si está rastreando llamadas de red que no son de GraphQL con `datadog_tracking_http_client`, debe configurar el complemento de rastreo para ignorar las solicitudes a su punto de conexión de GraphQL. De lo contrario, los recursos de GraphQL se informan dos veces y las trazas de APM pueden interrumpirse. Ignore su punto de conexión de GraphQL utilizando el parámetro `ignoreUrlPatterns` agregado a la versión 2.1.0 de `datadog_tracking_http_client`.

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
Para la mayoría de las configuraciones de Dio, utilice Datadog Tracking Http Client en lugar del interceptor especializado de Dio. Utilice el interceptor de Dio solo si está utilizando un `HttpClientAdapter` de Dio no estándar que Datadog Tracking Http Client no pueda rastrear.
{% /alert %}

Datadog proporciona [`datadog_dio`][11] para su uso con el [paquete Dio de Flutter][12]. El interceptor de Dio rastrea automáticamente las solicitudes de un cliente Dio determinado como recursos RUM y habilita el rastreo distribuido con APM.

### Configuración de Dio {% #dio-setup %}

Agregue `datadog_dio` a su `pubspec.yaml` o ejecute `flutter pub add datadog_dio` desde su terminal:

```yaml
dependencies:
  # Other dependencies
  datadog_dio: ^1.0.0
```

Para usar este complemento, llame a `addDatadogInterceptor` al final de su inicialización de Dio:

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

Llamar a `addDatadogInterceptor` agrega el interceptor de Datadog como el primer interceptor en su lista, por lo que todas las solicitudes de red de Dio se envían a Datadog, ya que es posible que otros interceptores no reenvíen la información a lo largo de la cadena. Llame a `addDatadogInterceptor` después de completar toda la demás configuración de Dio.

### Úselo con otros métodos de rastreo de red de Datadog {% #use-with-other-datadog-network-tracking %}

Para rastrear todas las solicitudes de red, incluidas las realizadas por `dart:io` y widgets como `NetworkImage`, use `datadog_tracking_http_client` para capturar estas solicitudes. Sin embargo, según su configuración, el método de anulación global utilizado en `enableHttpTracking` puede hacer que los recursos se informen dos veces (una vez mediante la anulación global y otra mediante el interceptor de Dio).

Para evitar esto, utilice el parámetro `ignoreUrlPatterns` al llamar a `enableHttpTracking` para ignorar las solicitudes realizadas por su cliente Dio.

[1]: https://pub.dev/packages/datadog_gql_link
[2]: https://pub.dev/packages?q=go_router
[3]: https://github.com/flutter/flutter/issues/112196
[4]: https://pub.dev/packages/auto_route
[5]: https://pub.dev/packages/beamer
[6]: https://pub.dev/packages/datadog_grpc_interceptor
[7]: https://pub.dev/packages/grpc
[8]: https://pub.dev/packages/webview_flutter
[9]: https://pub.dev/packages/flutter_inappwebview
[10]: /es/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views?platform=flutter
[11]: https://pub.dev/packages/datadog_dio
[12]: https://pub.dev/packages/dio
