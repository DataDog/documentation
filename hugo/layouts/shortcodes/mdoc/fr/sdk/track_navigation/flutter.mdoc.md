## Suivi automatique des vues {% #automatically-track-views %}

Si vous utilisez Flutter Navigator v2.0, votre configuration pour le suivi automatique des vues diffère selon votre middleware de routage. Consultez [Bibliothèques intégrées Flutter][1] pour obtenir des instructions sur l'intégration avec [go_router][2], [AutoRoute][3] et [Beamer][4].

### Flutter Navigator v1 {% #flutter-navigator-v1 %}

Le plugin Datadog Flutter peut suivre automatiquement les routes nommées en utilisant le `DatadogNavigationObserver` sur votre MaterialApp :

```dart
MaterialApp(
  home: HomeScreen(),
  navigatorObservers: [
    DatadogNavigationObserver(DatadogSdk.instance),
  ],
);
```

Cela fonctionne si vous utilisez des routes nommées ou si vous avez fourni un nom au paramètre `settings` de votre `PageRoute`.

Si vous n'utilisez pas de routes nommées, vous pouvez utiliser `DatadogRouteAwareMixin` conjointement avec le widget `DatadogNavigationObserverProvider` pour démarrer et arrêter automatiquement vos vues RUM. Avec `DatadogRouteAwareMixin`, déplacez toute logique de `initState` vers `didPush`.

### Flutter Navigator v2 {% #flutter-navigator-v2 %}

Si vous utilisez Flutter Navigator v2.0, qui utilise le constructeur nommé `MaterialApp.router`, la configuration varie en fonction du middleware de routage que vous utilisez, le cas échéant. Puisque [`go_router`][2] utilise la même interface d'observateur que Flutter Navigator v1, `DatadogNavigationObserver` peut être ajouté à d'autres observateurs en tant que paramètre de `GoRouter`.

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
)
```

Pour des exemples utilisant des routeurs autres que `go_router`, consultez [Flutter Navigator v1](#flutter-navigator-v1).

### Renommage des vues {% #renaming-views %}

Pour toutes les configurations, vous pouvez renommer les vues ou définir des chemins personnalisés à l'aide d'un rappel [`viewInfoExtractor`][5]. Cette fonction peut revenir au comportement par défaut de l'observateur en appelant `defaultViewInfoExtractor`. Par exemple :

```dart
RumViewInfo? infoExtractor(Route<dynamic> route) {
  var name = route.settings.name;
  if (name == 'my_named_route') {
    return RumViewInfo(
      name: 'MyDifferentName',
      attributes: {'extra_attribute': 'attribute_value'},
    );
  }

  return defaultViewInfoExtractor(route);
}

var observer = DatadogNavigationObserver(
  datadogSdk: DatadogSdk.instance,
  viewInfoExtractor: infoExtractor,
);
```

## Suivi manuel des vues {% #manually-track-views %}

Si le suivi automatique des vues ne convient pas à votre application (par exemple, si elle n'utilise pas de routes nommées ou un routeur pris en charge), démarrez et arrêtez les vues manuellement avec `startView` et `stopView`. Utilisez le même `key` dans les deux appels afin que le SDK puisse faire correspondre le début d'une vue avec sa fin :

```dart
// When the view appears
DatadogSdk.instance.rum?.startView('<view-key>', 'View Name', {'custom.foo': 'something'});

// When the view disappears
DatadogSdk.instance.rum?.stopView('<view-key>');
```

Pour les attributs collectés pour les vues, consultez [Données collectées][6].

[1]: /fr/real_user_monitoring/setup/additional_plugins/?platform=flutter
[2]: https://pub.dev/packages?q=go_router
[3]: https://pub.dev/packages/auto_route
[4]: https://pub.dev/packages/beamer
[5]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/ViewInfoExtractor.html
[6]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter
