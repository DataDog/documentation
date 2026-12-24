## Rastrear vistas automáticamente {% #automatically-track-views %}

Si está utilizando Flutter Navigator v2.0, su configuración para el rastreo automático de vistas difiere según su middleware de enrutamiento. Consulte [Bibliotecas integradas de Flutter][1] para obtener instrucciones sobre cómo integrar [go_router][2], [AutoRoute][3] y [Beamer][4].

### Flutter Navigator v1 {% #flutter-navigator-v1 %}

El Datadog Flutter Plugin puede rastrear automáticamente las rutas con nombre mediante `DatadogNavigationObserver` en su MaterialApp:

```dart
MaterialApp(
  home: HomeScreen(),
  navigatorObservers: [
    DatadogNavigationObserver(DatadogSdk.instance),
  ],
);
```

Esto funciona si está utilizando rutas con nombre o si ha proporcionado un nombre al parámetro `settings` de su `PageRoute`.

Si no está utilizando rutas con nombre, puede utilizar `DatadogRouteAwareMixin` junto con el widget `DatadogNavigationObserverProvider` para iniciar y detener sus vistas RUM automáticamente. Con `DatadogRouteAwareMixin`, mueva cualquier lógica de `initState` a `didPush`.

### Flutter Navigator v2 {% #flutter-navigator-v2 %}

Si está utilizando Flutter Navigator v2.0, que usa el constructor con nombre `MaterialApp.router`, la configuración varía según el middleware de enrutamiento que esté utilizando, si es que usa alguno. Dado que [`go_router`][2] utiliza la misma interfaz de observador que Flutter Navigator v1, `DatadogNavigationObserver` puede agregarse a otros observadores como un parámetro para `GoRouter`.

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

Para ejemplos que utilizan enrutadores distintos a `go_router`, consulte [Flutter Navigator v1](#flutter-navigator-v1).

### Cambiar el nombre de las vistas {% #renaming-views %}

En todas las configuraciones, puede cambiar el nombre de las vistas o proporcionar rutas personalizadas mediante un callback [`viewInfoExtractor`][5]. Esta función puede recurrir al comportamiento predeterminado del observador llamando a `defaultViewInfoExtractor`. Por ejemplo:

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

## Rastrear vistas manualmente {% #manually-track-views %}

Si el rastreo automático de vistas no se adapta a su aplicación (por ejemplo, si no utiliza rutas con nombre o un enrutador compatible), inicie y detenga las vistas manualmente con `startView` y `stopView`. Utilice el mismo `key` en ambas llamadas para que el SDK pueda hacer coincidir el inicio de una vista con su finalización:

```dart
// When the view appears
DatadogSdk.instance.rum?.startView('<view-key>', 'View Name', {'custom.foo': 'something'});

// When the view disappears
DatadogSdk.instance.rum?.stopView('<view-key>');
```

Para conocer los atributos recopilados para las vistas, consulte [Datos recopilados][6].

[1]: /es/real_user_monitoring/setup/additional_plugins/?platform=flutter
[2]: https://pub.dev/packages?q=go_router
[3]: https://pub.dev/packages/auto_route
[4]: https://pub.dev/packages/beamer
[5]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/ViewInfoExtractor.html
[6]: /es/real_user_monitoring/setup/data_collected/?platform=flutter
