## Recopilación automatizada de recursos {% #automated-resource-collection %}

Utilice el paquete [Datadog Tracking HTTP Client][1] para habilitar el rastreo automático de recursos y llamadas HTTP desde sus vistas.

Agregue el paquete a su `pubspec.yaml` y añada lo siguiente a su archivo de inicialización:

```dart
final configuration = DatadogConfiguration(
  // configuration
  firstPartyHosts: ['example.com'],
)..enableHttpTracking()
```

**Nota**: El Datadog Tracking HTTP Client modifica [`HttpOverrides.global`][2]. Si está utilizando su propio `HttpOverrides` personalizado, es posible que deba heredar de [`DatadogHttpOverrides`][3]. En este caso, no necesita llamar a `enableHttpTracking`. Las versiones de `datadog_tracking_http_client` >= 1.3 verifican el valor de `HttpOverrides.current` y lo utilizan para la creación del cliente, por lo que solo necesita inicializar `HttpOverrides.global` antes de inicializar Datadog.

Para habilitar el [seguimiento distribuido][4] de Datadog, establezca la propiedad `DatadogConfiguration.firstPartyHosts` en su objeto de configuración en un dominio que admita el seguimiento distribuido. También puede modificar la tasa de muestreo para el seguimiento distribuido configurando `traceSampleRate` en su `DatadogRumConfiguration`.

- `firstPartyHosts` no permite comodines, pero coincide con cualquier subdominio de un dominio determinado. Por ejemplo, `api.example.com` coincide con `staging.api.example.com` y `prod.api.example.com`, pero no con `news.example.com`.
- `DatadogRumConfiguration.traceSampleRate` establece una tasa de muestreo predeterminada del 20 %. Si desea que todas las solicitudes de recursos generen un seguimiento distribuido completo, establezca este valor en `100.0`.

Si su aplicación ejecuta llamadas de red desde un isolate en segundo plano, llame a `attachToBackgroundIsolate` desde ese isolate para continuar rastreando esos recursos automáticamente. Los paquetes distintos al Tracking HTTP Client, como `http` o Dio, deben reinicializarse en el isolate en segundo plano. Para obtener más detalles, consulte [Seguimiento desde isolates en segundo plano][5].

### Agregar atributos personalizados a recursos rastreados automáticamente {% #add-custom-attributes-to-automatically-tracked-resources %}

Para los recursos rastreados por `datadog_tracking_http_client`, implemente `DatadogTrackingHttpClientListener` para adjuntar atributos personalizados a eventos de recursos RUM individuales. Pase el listener a `enableHttpTracking(clientListener: ...)` antes de inicializar el SDK.

Las devoluciones de llamada `requestStarted` y `responseFinished` reciben el mismo mapa `userAttributes` mutable para cada recurso. Agregue o actualice atributos en cualquiera de las devoluciones de llamada. Solo los atributos que quedan después de `responseFinished` se envían a Datadog para ese recurso.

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

### Captura de encabezados de recursos {% #capture-resource-headers %}

Al rastrear recursos automáticamente, puede capturar encabezados de solicitud y respuesta HTTP en recursos RUM configurando `trackResourceHeaders` en `DatadogRumConfiguration`. Esta opción se aplica a todos los clientes de rastreo HTTP de Datadog (Tracking HTTP Client, `DatadogClient`, Dio Interceptor y GQL Link), pero no se aplica al gRPC Interceptor. Esta opción está deshabilitada de forma predeterminada.

Los encabezados capturados aparecen en el evento de recurso RUM, en `resource.request.headers` y `resource.response.headers`. Puede consultarlos en el RUM Explorer.

```dart
DatadogRumConfiguration(
  applicationId: '<rum-application-id>',
  trackResourceHeaders: ResourceHeadersExtractor(),
)
```

Sin argumentos, `ResourceHeadersExtractor` captura un conjunto predefinido de encabezados seguros:

| Dirección | Encabezados |
|-----------|---------|
| Solicitud | `cache-control`, `content-type` |
| Respuesta | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

Para capturar encabezados adicionales además de los predeterminados, páselos a través de `captureHeaders`. Para omitir los predeterminados, establezca `includeDefaults: false`.

```dart
DatadogRumConfiguration(
  applicationId: '<rum-application-id>',
  trackResourceHeaders: ResourceHeadersExtractor(
    captureHeaders: ['x-request-id', 'x-custom-header'],
  ),
)
```

{% alert level="info" %}
Los encabezados confidenciales, como los tokens y las claves de API, se filtran automáticamente, incluso si los enumera explícitamente.
{% /alert %}

### Rastree recursos de otros paquetes {% #track-resources-from-other-packages %}

Si bien el [Datadog Tracking HTTP Client][1] puede rastrear la mayoría de las llamadas de red comunes en Flutter, Datadog proporciona paquetes para la integración con bibliotecas de red específicas, como gRPC, GraphQL y Dio. Para obtener más información sobre estas bibliotecas, consulte [Bibliotecas integradas de Flutter][6].

### Verifique los servidores propios {% #check-first-party-hosts %}

Para determinar si un servidor específico es un servidor propio, utilice `isFirstPartyHost`:

```dart
var host = 'example.com';
if (DatadogSdk.instance.isFirstPartyHost(host)) {
  print('$host is a first party host.');
}
```

## Recopilación manual de recursos {% #manual-resource-collection %}

Además de rastrear recursos automáticamente, puede rastrear recursos personalizados específicos, como solicitudes de red o API de proveedores externos, utilizando los [siguientes métodos][7]:

- `DatadogSdk.instance.rum?.startResource`
- `DatadogSdk.instance.rum?.stopResource`
- `DatadogSdk.instance.rum?.stopResourceWithError`
- `DatadogSdk.instance.rum?.stopResourceWithErrorInfo`

Para adjuntar atributos personalizados a un recurso individual, pase un mapa de atributos a `startResource` o `stopResource`. Los atributos son argumentos posicionales opcionales. Para `stopResource`, pase el tamaño del recurso, o `null` si es desconocido, antes del mapa de atributos.

Por ejemplo:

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

El `String` utilizado para `resourceKey` en ambas llamadas debe ser único para el recurso al que hacen referencia, de modo que el SDK de Datadog para Flutter pueda hacer coincidir el inicio de un recurso con su finalización. Si la solicitud falla, utilice `stopResourceWithErrorInfo` en su lugar.

Para los atributos recopilados para los recursos, consulte [Datos recopilados][8].

[1]: https://pub.dev/packages/datadog_tracking_http_client
[2]: https://api.flutter.dev/flutter/dart-io/HttpOverrides/current.html
[3]: https://pub.dev/documentation/datadog_tracking_http_client/latest/datadog_tracking_http_client/DatadogTrackingHttpOverrides-class.html
[4]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter
[5]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter#tracking-from-background-isolates
[6]: /es/real_user_monitoring/setup/additional_plugins/?platform=flutter
[7]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/
[8]: /es/real_user_monitoring/setup/data_collected/?platform=flutter
