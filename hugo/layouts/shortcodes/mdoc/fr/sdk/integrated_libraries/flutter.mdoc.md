<!--
This partial contains integrated libraries content for the Flutter SDK.
It can be included in the Flutter SDK integrated libraries page or in the unified client_sdks view.
-->

Cette page répertorie les bibliothèques intégrées que vous pouvez utiliser pour les applications Flutter.

## Routage et suivi automatique des vues {% #routing-and-automatic-view-tracking %}

Si vous utilisez Flutter Navigator v2.0, votre configuration pour le suivi automatique des vues diffère selon votre middleware de routage. Cette section explique comment intégrer les packages de routage les plus populaires.

### go_router {% #go-router %}

Comme [go_router][2] utilise la même interface d'observateur que Flutter Navigator v1, vous pouvez ajouter `DatadogNavigationObserver` aux autres observateurs en tant que paramètre de `GoRouter`.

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

Si vous utilisez `go_router` dans une version antérieure à la version 17 et que vous utilisez ShellRoutes, vous devez fournir un observateur distinct à chaque `ShellRoute`, comme indiqué ci-dessous. Dans la version 17 et les versions ultérieures, cette solution de contournement n'est plus nécessaire. Consultez [ce bug][3] pour plus d'informations.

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

De plus, si vous utilisez le paramètre `pageBuilder` de `GoRoute` plutôt que son paramètre `builder`, assurez-vous de transmettre la valeur `state.pageKey` et la valeur `name` à votre `MaterialPage`.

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

[AutoRoute][4] peut utiliser un `DatadogNavigationObserver` fourni comme l'un des `navigatorObservers` dans le cadre de sa méthode `config`.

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

Cependant, si vous utilisez le routage par onglets d'AutoRoute, vous devez étendre l'observateur par défaut de Datadog avec l'interface `AutoRouteObserver` d'AutoRoute.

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

Ce nouvel objet remplace le `DatadogNavigationObserver` plus simple.

### Beamer {% #beamer %}

[Beamer][5] peut utiliser le `DatadogNavigationObserver` comme argument pour `BeamerDelegate` :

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

## Suivi des vues Web {% #web-view-tracking %}

Le Real User Monitoring vous permet de surveiller les vues Web et d'éliminer les angles morts dans vos applications mobiles hybrides.

Le SDK Datadog pour Flutter propose des packages pour travailler avec [`webview_flutter`][8] et [`flutter_inappwebview`][9]. Pour plus d'informations, consultez la [page de documentation sur le suivi des vues Web][10].

## gRPC {% #grpc %}

Datadog fournit [`datadog_grpc_interceptor`][6] pour une utilisation avec le [package Flutter grpc][7]. L'intercepteur gRPC suit automatiquement les requêtes gRPC en tant que ressources RUM et active le traçage distribué avec l'APM.

### Configuration de gRPC {% #grpc-setup %}

Ajoutez `datadog_grpc_interceptor` à votre `pubspec.yaml` ou exécutez `flutter pub add datadog_grpc_interceptor` dans votre terminal :

```yaml
dependencies:
  # Other dependencies
  datadog_grpc_interceptor: ^1.1.0
```

Pour utiliser ce plugin, créez une instance de `DatadogGrpcInterceptor`, puis passez-la à votre client gRPC généré :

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

Datadog fournit [`datadog_gql_link`][1] pour une utilisation avec la plupart des bibliothèques GraphQL Flutter, y compris `graphql_flutter` et `ferry`. Le lien suit automatiquement les requêtes GraphQL en tant que ressources RUM, ajoute les noms de requête, les noms de mutation et les variables en tant qu'attributs de la ressource, et active le traçage distribué dans l'APM.

### Configuration de GraphQL {% #graphql-setup %}

Ajoutez `datadog_gql_link` à votre `pubspec.yaml` ou exécutez `flutter pub add datadog_gql_link` dans votre terminal :

```yaml
dependencies:
  # Other dependencies
  datadog_gql_link: ^1.0.0
```

Lors de la création de votre lien GraphQL, ajoutez le `DatadogGqlLink` au-dessus de votre lien de terminaison. Par exemple :

```dart
final graphQlUrl = "https://example.com/graphql";

final link = Link.from([
  DatadogGqlLink(DatadogSdk.instance, Uri.parse(graphQlUrl)),
  HttpLink(graphQlUrl),
]);
```

Si vous effectuez le suivi d'appels réseau non-GraphQL avec `datadog_tracking_http_client`, vous devez configurer le plugin de suivi pour ignorer les requêtes vers votre endpoint GraphQL. Sinon, les ressources GraphQL sont signalées deux fois et les traces APM peuvent être rompues. Ignorez votre endpoint GraphQL en utilisant le paramètre `ignoreUrlPatterns` ajouté à la version 2.1.0 de `datadog_tracking_http_client`.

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
Pour la plupart des configurations Dio, utilisez Datadog Tracking Http Client plutôt que l'intercepteur Dio spécialisé. N'utilisez l'intercepteur Dio que si vous utilisez un `HttpClientAdapter` Dio non standard qui ne peut pas être suivi par Datadog Tracking Http Client.
{% /alert %}

Datadog fournit [`datadog_dio`][11] à utiliser avec le [package Flutter Dio][12]. L'intercepteur Dio suit automatiquement les requêtes d'un client Dio donné en tant que ressources RUM et active le traçage distribué avec l'APM.

### Configuration de Dio {% #dio-setup %}

Ajoutez `datadog_dio` à votre `pubspec.yaml` ou exécutez `flutter pub add datadog_dio` dans votre terminal :

```yaml
dependencies:
  # Other dependencies
  datadog_dio: ^1.0.0
```

Pour utiliser ce plugin, appelez `addDatadogInterceptor` à la fin de votre initialisation Dio :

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

L'appel de `addDatadogInterceptor` ajoute l'intercepteur Datadog en tant que premier intercepteur de votre liste, de sorte que toutes les requêtes réseau de Dio soient envoyées à Datadog, car d'autres intercepteurs pourraient ne pas transmettre les informations dans la chaîne. Appelez `addDatadogInterceptor` après avoir terminé le reste de la configuration de Dio.

### Utiliser avec d'autres outils de suivi réseau Datadog {% #use-with-other-datadog-network-tracking %}

Pour suivre toutes les requêtes réseau, y compris celles effectuées par `dart:io` et des widgets comme `NetworkImage`, utilisez `datadog_tracking_http_client` pour capturer ces requêtes. Cependant, selon votre configuration, la méthode de remplacement global utilisée dans `enableHttpTracking` peut entraîner le signalement des ressources en double (une fois par le remplacement global et une fois par l'intercepteur Dio).

Pour éviter cela, utilisez le paramètre `ignoreUrlPatterns` lors de l'appel de `enableHttpTracking` pour ignorer les requêtes effectuées par votre client Dio.

[1]: https://pub.dev/packages/datadog_gql_link
[2]: https://pub.dev/packages?q=go_router
[3]: https://github.com/flutter/flutter/issues/112196
[4]: https://pub.dev/packages/auto_route
[5]: https://pub.dev/packages/beamer
[6]: https://pub.dev/packages/datadog_grpc_interceptor
[7]: https://pub.dev/packages/grpc
[8]: https://pub.dev/packages/webview_flutter
[9]: https://pub.dev/packages/flutter_inappwebview
[10]: /fr/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views?platform=flutter
[11]: https://pub.dev/packages/datadog_dio
[12]: https://pub.dev/packages/dio
