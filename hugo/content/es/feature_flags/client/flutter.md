---
description: Configure las Feature Flags de Datadog para aplicaciones Dart y Flutter
  con OpenFeature.
further_reading:
- link: /feature_flags/client/
  tag: Documentación
  text: Feature Flags del lado del cliente
- link: /real_user_monitoring/application_monitoring/flutter/
  tag: Documentación
  text: Monitoreo de Flutter
- link: https://github.com/DataDog/dd-sdk-flutter/tree/develop/packages/datadog_flags
  tag: Código fuente
  text: código fuente de datadog_flags
- link: https://github.com/DataDog/dd-sdk-flutter/tree/develop/packages/datadog_flags_flutter
  tag: Código fuente
  text: código fuente de datadog_flags_flutter
title: Feature Flags de Dart y Flutter
---
## Descripción general {#overview}

Utilice el [SDK de cliente de OpenFeature para Dart][2] para evaluar los marcadores de Datadog en aplicaciones Dart y Flutter. `datadog_flags` proporciona `DatadogProvider`. El proveedor obtiene asignaciones precalculadas, evalúa los marcadores localmente y envía telemetría de exposición y evaluación a Datadog.

Las aplicaciones Flutter pueden usar el proveedor directamente. Registre `DatadogRumHook` de `datadog_flags_flutter` para asociar las evaluaciones exitosas con la vista de RUM activa.

OpenFeature es la API de aplicación recomendada. Para aplicaciones existentes, consulte [Migrar desde la API heredada](#migrate-from-the-legacy-api).

## Instalación {#installation}

Esta integración requiere:

- `datadog_flags` 1.2.0 o posterior (o `datadog_flags_flutter` 1.2.0 o posterior para Flutter con RUM).
- Dart 3.10 o posterior.
- `openfeature_dart_client_sdk` 0.0.1.
- Para aplicaciones Flutter, Flutter 3.38.1 o posterior.

Para uso independiente de Dart o Flutter, instale `datadog_flags` y el SDK de cliente de OpenFeature:

{{< tabs >}}
{{% tab "Dart" %}}
{{< code-block lang="bash" >}}
dart pub add datadog_flags:^1.2.0 openfeature_dart_client_sdk:^0.0.1
{{< /code-block >}}
{{% /tab %}}

{{% tab "Flutter" %}}
{{< code-block lang="bash" >}}
flutter pub add datadog_flags:^1.2.0 openfeature_dart_client_sdk:^0.0.1
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

Para Flutter con RUM, instale la integración de Flutter en su lugar:

{{< code-block lang="bash" >}}
flutter pub add datadog_flags_flutter:^1.2.0 datadog_flutter_plugin openfeature_dart_client_sdk:^0.0.1
{{< /code-block >}}

`datadog_flags_flutter` admite las versiones de `datadog_flutter_plugin` de la 3.4.0 a la 4.x. Exporta el proveedor y los tipos de configuración de `datadog_flags`.

## Configuración de Dart {#dart-setup}

Configure el proveedor una vez durante el inicio de la aplicación. Establezca el contexto de evaluación antes de registrar el proveedor para cargar las asignaciones para el sujeto previsto. Para crear un token de cliente, consulte [Tokens de cliente][1].

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Las Feature Flags de Dart y Flutter no son compatibles con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

```dart
import 'package:datadog_flags/datadog_flags.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

final api = OpenFeatureAPI.instance;
await api.setEvaluationContextAndWait(
  EvaluationContext(
    targetingKey: 'user-123',
    attributes: {
      'companyId': 'company-456',
      'plan': 'enterprise',
    },
  ),
);

final configuration = DatadogFlagsConfiguration(
  initializationTimeout: const Duration(seconds: 2),
  datadogConfig: const DatadogFlagsConfig(
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENV_NAME>',
    site: DatadogFlagsSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
    service: '<SERVICE_NAME>',
    version: '<APP_VERSION>',
  ),
);
final provider = DatadogProvider.fromConfiguration(configuration);

final client = api.getClient();
client.addHandler(ProviderEventType.ready, (_) {
  // Reevaluate flags and update the UI after readiness or recovery.
});

try {
  await api.setProviderAndWait(provider);
} on OpenFeatureException {
  // Continue startup with matching cached assignments or defaults.
}

final enabled = client.getBooleanValue('checkout.enabled', false);
```

`clientToken`, `env` y `site` son necesarios para las asignaciones en vivo. Utilice el sitio que corresponda a la organización de Datadog. `applicationId`, `service` y `version` son campos de telemetría opcionales.

`setProviderAndWait()` espera la inicialización del proveedor. El registro puede fallar cuando no hay asignaciones disponibles. La carga inicial aún puede tener éxito más tarde y emitir un evento `ready`. Las asignaciones almacenadas en caché que coincidan siguen siendo utilizables en el estado `stale`. Consulte [Ciclo de vida y actualización del proveedor](#provider-life-cycle-and-refresh).

## Configuración integrada con Flutter {#flutter-integrated-setup}

Inicialice `datadog_flutter_plugin` para RUM, luego configure el proveedor de OpenFeature. Registre `DatadogRumHook` una vez con la API de OpenFeature para que se aplique a cada cliente.

```dart
import 'package:datadog_flags_flutter/datadog_flags_flutter.dart';
import 'package:datadog_flutter_plugin/datadog_flutter_plugin.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

await DatadogSdk.instance.initialize(
  DatadogConfiguration(
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENV_NAME>',
    site: DatadogSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
    service: '<SERVICE_NAME>',
    version: '<APP_VERSION>',
    rumConfiguration: DatadogRumConfiguration(
      applicationId: '<RUM_APPLICATION_ID>',
    ),
  ),
  TrackingConsent.granted,
);

final api = OpenFeatureAPI.instance;
api.addHooks([DatadogRumHook()]);

await api.setEvaluationContextAndWait(
  EvaluationContext(targetingKey: 'user-123'),
);
final configuration = DatadogFlagsConfiguration(
  initializationTimeout: const Duration(seconds: 2),
  datadogConfig: const DatadogFlagsConfig(
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENV_NAME>',
    site: DatadogFlagsSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
    applicationId: '<RUM_APPLICATION_ID>',
    service: '<SERVICE_NAME>',
    version: '<APP_VERSION>',
  ),
);
final provider = DatadogProvider.fromConfiguration(configuration);

final client = api.getClient();
client.addHandler(ProviderEventType.ready, (_) {
  // Reevaluate flags and update the UI after readiness or recovery.
});
try {
  await api.setProviderAndWait(provider);
} on OpenFeatureException {
  // Continue startup with matching cached assignments or defaults.
}

final enabled = client.getBooleanValue('checkout.enabled', false);
```

Configure el proveedor explícitamente. No deriva su configuración o contexto de evaluación del SDK de Flutter. Mantenga los campos de token, entorno, sitio y telemetría opcional consistentes en ambas configuraciones.

El hook agrega la variante de cada evaluación exitosa a la vista RUM activa. Omite las evaluaciones con errores y los resultados sin una variante. Omita el hook para deshabilitar la asociación RUM. El proveedor aún controla la telemetría de exposición y evaluación por separado.

Registre el hook con `OpenFeatureAPI.instance.addHooks()`. Un hook agregado a un cliente se aplica solo a ese objeto cliente, y cada llamada a `getClient()` devuelve un nuevo cliente. Después de `api.shutdown()`, registre el hook nuevamente.

Para una instancia de `DatadogSdk` personalizada, use `DatadogRumHook(sdk: instance)`. RUM requiere el aislamiento principal. Para la evaluación en segundo plano, inicialice un proveedor Dart puro separado en ese aislamiento.

<div class="alert alert-warning">No registre <code>DatadogFlagsPluginConfiguration</code> (API heredada) junto con <code>DatadogRumHook</code> para los mismos marcadores. El plugin heredado inicializa un cliente de Flags separado e informa las evaluaciones heredadas a RUM. No asocia las evaluaciones de OpenFeature con RUM; use el hook para esas evaluaciones. Evaluar los mismos marcadores a través de ambas API puede reportarlos a RUM dos veces.</div>

## Crear y recuperar un cliente {#create-and-retrieve-a-client}

Recupere un cliente de OpenFeature después de configurar el proveedor:

{{< code-block lang="dart" >}}
final client = OpenFeatureAPI.instance.getClient();
{{< /code-block >}}

Para contextos de evaluación independientes, utilice dominios de OpenFeature con nombre. Un dominio asocia a un cliente con su propio proveedor y contexto. Cree una instancia de proveedor independiente para cada dominio:

{{< code-block lang="dart" >}}
await api.setEvaluationContextForDomainAndWait(
  'organization',
  EvaluationContext(targetingKey: 'org-123'),
);
final organizationProvider = DatadogProvider.fromConfiguration(configuration);
await api.setProviderForDomainAndWait('organization', organizationProvider);
final organizationClient = api.getClient('organization');
{{< /code-block >}}

El proveedor utiliza el nombre del dominio como su nombre de cliente de Datadog para el almacenamiento de asignaciones, o `default` para el dominio predeterminado. Cada aislamiento de Dart tiene su propio estado de OpenFeature y del proveedor. Inicialice el proveedor de forma independiente en cada aislamiento que evalúe marcadores.

## Establezca el contexto de evaluación {#set-the-evaluation-context}

Utilice `EvaluationContext` para identificar al sujeto de evaluación y proporcionar atributos de segmentación. El contexto pertenece al dominio de OpenFeature del proveedor; no pase un contexto diferente para cada evaluación.

<div class="alert alert-warning">Los atributos del contexto de evaluación deben ser valores primitivos planos: cadenas, números y booleanos. Los objetos y arreglos anidados no son compatibles y pueden provocar que los datos de exposición se descarten.</div>

{{< code-block lang="dart" >}}
await api.setEvaluationContextAndWait(
  EvaluationContext(
    targetingKey: 'user-456',
    attributes: {
      'companyId': 'company-456',
      'plan': 'enterprise',
      'loggedIn': true,
    },
  ),
);
{{< /code-block >}}

El `targetingKey` identifica al sujeto de aleatorización para los despliegues porcentuales. Es opcional. Una clave de segmentación faltante y una clave de segmentación vacía identifican al mismo sujeto.

Cuando solo cambian los atributos de segmentación, las evaluaciones mantienen las asignaciones anteriores mientras se cargan las nuevas asignaciones y después de una carga fallida. Cuando la clave de segmentación cambia, las evaluaciones devuelven los valores predeterminados de la aplicación hasta que se carguen las asignaciones para la nueva clave. Si el cambio falla, OpenFeature conserva el contexto activo anterior.

Para cerrar la sesión, borre el contexto:

{{< code-block lang="dart" >}}
await api.setEvaluationContextAndWait(EvaluationContext.empty);
{{< /code-block >}}

El cierre de sesión es un cambio de clave de segmentación, por lo que las asignaciones privadas dejan de utilizarse inmediatamente. Después de un cambio de contexto fallido, `refresh()` lanza `StateError` hasta que un cambio de contexto posterior tenga éxito. Para dominios con nombre, utilice `setEvaluationContextForDomainAndWait()` para actualizar o borrar el contexto de ese dominio.

### Cambio de contexto estricto {#strict-context-switching}

Para usar asignaciones solo cuando tanto la clave de segmentación como los atributos de segmentación coincidan, establezca `strictContextSwitchingAttribute` en `true`:

{{< code-block lang="dart" >}}
await api.setEvaluationContextAndWait(
  EvaluationContext(
    targetingKey: 'user-123',
    attributes: {strictContextSwitchingAttribute: true},
  ),
);
{{< /code-block >}}

En modo estricto, las evaluaciones devuelven valores predeterminados durante un cambio de atributo y después de una carga fallida. Solo el valor booleano `true` habilita el modo estricto. El SDK elimina este atributo de las solicitudes de asignación, las asignaciones almacenadas y la telemetría. Otros hooks y proveedores de OpenFeature aún lo reciben.

## Evalúe marcadores {#evaluate-flags}

Las evaluaciones son sincrónicas y utilizan asignaciones locales. Cada método requiere una clave de marcador y un valor predeterminado como argumentos posicionales. Los marcadores faltantes, las asignaciones no disponibles y las discrepancias de tipo devuelven el valor predeterminado en lugar de generar un error de evaluación.

### Marcadores booleanos {#boolean-flags}

{{< code-block lang="dart" >}}
final enabled = client.getBooleanValue('checkout.enabled', false);
{{< /code-block >}}

### Marcadores de cadena {#string-flags}

{{< code-block lang="dart" >}}
final theme = client.getStringValue('ui.theme', 'light');
{{< /code-block >}}

### Marcadores de tipo entero y doble{#integer-and-double-flags}

{{< code-block lang="dart" >}}
final maxItems = client.getIntegerValue('cart.items.max', 20);
final priceMultiplier = client.getDoubleValue('pricing.multiplier', 1.0);
{{< /code-block >}}

### Marcadores de objeto {#object-flags}

Use `getStructureValue()` o `getStructureDetails()` para objetos JSON:

{{< code-block lang="dart" >}}
final config = client.getStructureValue(
  'ui.config',
  const <String, Object?>{
    'color': '#00A3FF',
    'fontSize': 14,
  },
);
{{< /code-block >}}

Las evaluaciones de estructura aceptan valores `Map<String, Object?>`. Una asignación de lista o escalar devuelve el valor predeterminado con `ErrorCode.typeMismatch`. Los valores de estructura obtenidos correctamente son inmutables.

### Detalles de evaluación de marcadores {#flag-evaluation-details}

Cada método de valor tiene un método `get...Details()` correspondiente. Use estos métodos para inspeccionar `FlagEvaluationDetails<T>`:

{{< code-block lang="dart" >}}
final details = client.getStringDetails('checkout.copy', 'Continue');

print(details.value);
print(details.variant);
print(details.reason);
print(details.errorCode);
print(details.flagMetadata[DatadogProvider.allocationKeyMetadata]);
{{< /code-block >}}

`errorCode` identifica fallas de evaluación, tales como `ErrorCode.providerNotReady`, `ErrorCode.flagNotFound` o `ErrorCode.typeMismatch`. Los detalles de las evaluaciones exitosas pueden incluir una variante y un motivo. Las asignaciones restauradas desde el almacén configurado informan `CACHED` hasta que una respuesta de red las reemplace.

El proveedor suministra las claves de metadatos `allocationKey`, `doLog` y `variationType`. Acceda a los dos primeros con `DatadogProvider.allocationKeyMetadata` y `DatadogProvider.doLogMetadata`. Las claves de metadatos que comienzan con `__dd_` son internas y pueden cambiar, excepto las claves de función de división que comienzan con `__dd_feature.`.

## Ciclo de vida y actualización del proveedor {#provider-life-cycle-and-refresh}

Registre los controladores de eventos antes del registro del proveedor para observar la disponibilidad inicial:

{{< code-block lang="dart" >}}
final readySubscription = client.addHandler(ProviderEventType.ready, (_) {
  // Reevaluate flags and update the UI.
});
final contextSubscription = client.addHandler(
  ProviderEventType.contextChanged,
  (_) {
    // Reevaluate flags and update the UI after a context change.
  },
);

await provider.refresh();

// Remove handlers when the subscribing component is disposed.
readySubscription.cancel();
contextSubscription.cancel();
{{< /code-block >}}

`ready` señala asignaciones utilizables después de la inicialización, actualización o recuperación. `contextChanged` señala que las asignaciones para el nuevo contexto están disponibles. Una actualización exitosa emite `ready` y, luego, `configurationChanged`; este ejemplo utiliza solo `ready` para la reevaluación. `stale` significa que las asignaciones siguen siendo utilizables mientras las asignaciones nuevas no están disponibles. Un evento `error` informa sobre un fallo en la carga o la actualización. Los eventos no reconstruyen los widgets de Flutter automáticamente; actualice el estado de la aplicación en los controladores.

`refresh()` vuelve a cargar las asignaciones para el contexto activo. Espera a que finalicen la inicialización pendiente o los cambios de contexto antes de comenzar. Una actualización fallida emite `error` y, luego, `stale` cuando las asignaciones anteriores siguen siendo utilizables. En modo estricto, una actualización fallida emite `error` y las evaluaciones devuelven valores predeterminados hasta que se realice una carga exitosa. `refresh()` lanza `StateError` antes de la inicialización y después del apagado.

El proveedor no realiza sondeos automáticamente. Cada cambio de contexto vuelve a cargar las asignaciones, incluso cuando el contexto no ha cambiado. No llame a `refresh()` desde cada evento `error`: los reintentos repetidos pueden impedir que se complete una solicitud lenta.

## Registrar la exposición en una evaluación posterior {#record-the-exposure-at-a-later-evaluation}

Algunas aplicaciones asignan una variante antes de que el sujeto la experimente. Por ejemplo, una aplicación elige qué versión de una notificación mostrar, y el sujeto ve esa versión cuando abre la notificación. Para registrar la exposición solo en la evaluación posterior, registre un segundo `DatadogProvider` con las exposiciones y la telemetría de evaluación desactivadas, en su propio dominio de OpenFeature. Mantenga el proveedor predeterminado para todas las demás evaluaciones:

```dart
import 'package:datadog_flags/datadog_flags.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

final configuration = DatadogFlagsConfiguration(
  datadogConfig: const DatadogFlagsConfig(
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENV_NAME>',
    site: DatadogFlagsSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
  ),
);

final api = OpenFeatureAPI.instance;
await api.setEvaluationContextAndWait(EvaluationContext(targetingKey: 'user-123'));
await api.setProviderAndWait(DatadogProvider.fromConfiguration(configuration));
await api.setProviderForDomainAndWait(
  'no-exposures',
  DatadogProvider.fromConfiguration(
    configuration,
    trackExposures: false,
    trackEvaluations: false,
  ),
);

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
final planned = api.getClient('no-exposures').getStringValue('notification-copy', 'control');

// When the subject opens the notification: the same variant, and the exposure.
final seen = api.getClient().getStringValue('notification-copy', 'control');
```

`trackExposures`
: Cuando `false`, las evaluaciones a través del proveedor no envían eventos de exposición y no entran en la caché de deduplicación de exposiciones. Una evaluación posterior del mismo flag y sujeto a través de otro proveedor sigue registrando la exposición. `ExposureHook` recibe estas evaluaciones con `isExposure` establecido en `false`.

`trackEvaluations`
: Cuando `false`, las evaluaciones a través del proveedor no envían eventos de evaluación, y `DatadogRumHook` de `datadog_flags_flutter` no los añade a la vista RUM. Para omitirlos en sus propios hooks, verifique `DatadogProvider.isTrackedEvaluation(details)` en `finallyAfter`.

Ambas opciones tienen como valor predeterminado `true` y se aplican solo al proveedor que usted cree con ellas. Solo pueden restringir los ajustes de `DatadogFlagsConfiguration`, `trackExposures` y `trackEvaluations`, y nunca volver a activar el seguimiento. Ninguna de las opciones cambia los valores de los flags ni la asignación.

- Cada proveedor obtiene y almacena sus propias asignaciones, por lo que el segundo proveedor añade solicitudes de asignación. Si las asignaciones cambian entre las dos obtenciones, los proveedores pueden devolver variantes diferentes.
- Registre el proveedor para su dominio antes de realizar evaluaciones a través de él, y de nuevo después de `shutdown()`. OpenFeature evalúa un dominio sin proveedor a través del proveedor predeterminado, el cual registra las exposiciones y la telemetría de evaluación.
- Actualice `datadog_flags` y `datadog_flags_flutter` juntos, para que `DatadogRumHook` reconozca la opción `trackEvaluations`.
- Los resultados de los experimentos solo cuentan las exposiciones registradas. Si un sujeto experimenta una variante sin una evaluación a través del proveedor predeterminado, el sujeto no aparecerá en los resultados. Utilice el segundo proveedor solo para las evaluaciones que se realicen antes de una evaluación que registre la exposición.

## Configuración avanzada {#advanced-configuration}

Pase un `DatadogFlagsConfiguration` a `DatadogProvider.fromConfiguration()`:

{{< code-block lang="dart" >}}
final provider = DatadogProvider.fromConfiguration(
  DatadogFlagsConfiguration(
    datadogConfig: const DatadogFlagsConfig(
      clientToken: '<CLIENT_TOKEN>',
      env: '<ENV_NAME>',
      site: DatadogFlagsSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
    ),
    initializationTimeout: const Duration(seconds: 2),
    trackExposures: true,
    trackEvaluations: true,
    evaluationFlushInterval: const Duration(seconds: 10),
    flagSelection: const FlagSelection(tags: ['checkout']),
    store: MyFlagsStore(),
  ),
);
{{< /code-block >}}

`trackExposures`
: El valor predeterminado es `true`. Registra eventos de exposición para evaluaciones exitosas cuyas asignaciones permiten el registro. Las evaluaciones fallidas no emiten exposiciones. Establezca en `false` para deshabilitar el seguimiento de exposición. `ExposureHook` aún recibe exposiciones cuando esta opción es `false`. Consulte la sección [Registrar exposiciones en su propio almacén de datos](#record-exposures-in-your-own-data-store).

`trackEvaluations`
: El valor predeterminado es `true`. Registra telemetría agregada de las evaluaciones con asignaciones activas, incluidos los valores predeterminados por flags inexistentes y por falta de coincidencia de tipo. Los valores predeterminados devueltos antes de que las asignaciones estén disponibles no se registran. Establezca en `false` para deshabilitar la telemetría de evaluación.

`initializationTimeout`
: El valor predeterminado es 5 segundos. El proveedor requiere una duración positiva de 20 segundos como máximo. No utilice los valores de tiempo de espera deshabilitado de la API heredada. Una configuración faltante o un tiempo de espera no válido produce `PROVIDER_FATAL`, y las evaluaciones devuelven valores predeterminados. La recuperación requiere un nuevo proveedor con una configuración corregida. OpenFeature también aplica su propio plazo de inicialización, que se establece de forma predeterminada en 30 segundos. Si configura una API de OpenFeature aislada con un plazo más corto, establezca `initializationTimeout` en un valor menor que ese plazo. Esto permite que el proveedor maneje su tiempo de espera antes de que OpenFeature deje de esperar.

  El proveedor aplica el tiempo de espera a la inicialización, a cada cambio de contexto y a cada actualización. El presupuesto cubre la carga de caché, la solicitud de asignación, la decodificación, la publicación de la asignación y el almacenamiento. Limita la espera del llamador sin cancelar la operación subyacente. El trabajo sincrónico puede retrasar la entrega del temporizador.

  El proveedor maneja `FlagsInitializationTimeoutException` internamente. Las asignaciones almacenadas en caché coincidentes producen un estado `stale`. Sin asignaciones, el registro falla y las evaluaciones devuelven los valores predeterminados. Una respuesta exitosa tardía emite `ready` y hace que las asignaciones estén disponibles antes de que se complete el almacenamiento en caché.

`evaluationFlushInterval`
: El valor predeterminado es 10 segundos. Los valores fuera del rango de 1 a 60 segundos se ajustan al límite más cercano.

`flagSelection`
: Opcional. Carga solo los flags que tienen cualquiera de las `tags` seleccionadas o cuya clave coincide con cualquiera de los `keyPatterns`. Los tags y los patrones de clave distinguen entre mayúsculas y minúsculas. En un patrón de clave, `*` coincide con cualquier secuencia de caracteres. Cada lista acepta como máximo 31 valores, y cada valor tiene como máximo 200 bytes UTF-8. Si una selección excede un límite, el SDK registra un error y carga todos los flags. La evaluación de un flag fuera de la selección devuelve el valor predeterminado. Las asignaciones almacenadas se restauran solo bajo la misma selección.

`store`
: Almacenamiento de asignación opcional. Consulte [Almacenamiento de la última asignación conocida](#last-known-assignment-storage).

`httpClient`, `customFlagsEndpoint`, `customFlagsHeaders`, `customExposureEndpoint` y `customEvaluationEndpoint`
: Anule la configuración de transporte para proxies, pruebas o enrutamiento personalizado. Un cliente HTTP proporcionado por la aplicación sigue siendo propiedad de la aplicación.

El proveedor envía telemetría de exposición y evaluación independientemente de `DatadogRumHook`. OpenFeature `track()` no envía eventos de exposición de Datadog a través de este proveedor.

## Almacenamiento de la última asignación conocida {#last-known-assignment-storage}

Proporcione un `DatadogFlagsStore` para restaurar las asignaciones entre instancias del proveedor:

{{< code-block lang="dart" >}}
class MyFlagsStore implements DatadogFlagsStore {
  @override
  Future<FlagsData?> read(String clientName) async {
    // Decode stored JSON with FlagsData.fromJson().
    return null;
  }

  @override
  Future<void> write(String clientName, FlagsData data) async {
    // Persist the complete data.toJson() result.
  }

  @override
  Future<void> delete(String clientName) async {
    // Delete stored assignments for this client name.
  }
}
{{< /code-block >}}

Implemente las operaciones de almacenamiento con el mecanismo de almacenamiento de la aplicación. El paquete no proporciona un almacenamiento en disco. Conserve el resultado completo de `FlagsData.toJson()` y restáurelo con `FlagsData.fromJson()`, incluyendo los metadatos para las asignaciones ofuscadas.

El proveedor utiliza una instantánea almacenada solo cuando su contexto de evaluación y su contexto de configuración coinciden con la solicitud. El contexto es un resumen del sitio, el entorno y el token del cliente. Las instantáneas sin contexto, como las instantáneas de versiones anteriores del SDK, no se utilizan. Después de una actualización o una rotación del token del cliente, las evaluaciones utilizan los valores predeterminados hasta que se carguen las nuevas asignaciones.

Los cambios de contexto y el apagado no eliminan las instantáneas almacenadas. Para eliminar los datos almacenados, llame a `delete()` en su almacenamiento con el nombre de dominio, o a `default` para el dominio predeterminado.

El proveedor serializa las escrituras y eliminaciones para cada instancia de almacenamiento y nombre de cliente. Haga que cada operación de almacenamiento se complete. Una operación que nunca se completa puede bloquear operaciones de persistencia posteriores.

## Registrar exposiciones en su propio almacén de datos {#record-exposures-in-your-own-data-store}

Use `ExposureHook` para registrar las exposiciones en su propio almacén de datos o canalización de análisis. Llama a su código después de cada evaluación de un flag con la misma decisión de exposición que el proveedor usa para Datadog. Para dejar de enviar exposiciones a Datadog, establezca `trackExposures: false` en `DatadogFlagsConfiguration`. Consulte [Registrar exposiciones de Feature Flag en su propio almacén de datos][4] para conocer los requisitos mínimos del SDK y otros detalles.

## Diagnósticos {#diagnostics}

El SDK escribe diagnósticos en el registro de desarrollador de Dart bajo el nombre `datadog_flags`. Las compilaciones de lanzamiento y las compilaciones web no muestran este registro. Para imprimir también los diagnósticos en cualquier modo de compilación, establezca el nivel mínimo que se imprimirá:

{{< code-block lang="dart" >}}
DatadogProvider.verbosity = FlagsLoggerLevel.warning;
{{< /code-block >}}

La configuración se aplica a cada componente `datadog_flags` del isolate. Los niveles disponibles son `debug`, `warning` y `error`. El valor predeterminado es `null`, que no imprime nada.

## Cierre {#shutdown}

Cierre OpenFeature cuando la aplicación ya no necesite sus proveedores:

{{< code-block lang="dart" >}}
await api.shutdown();
{{< /code-block >}}

El cierre borra las asignaciones activas, evita la publicación de asignaciones pendientes y vacía la telemetría pendiente. Cerrar OpenFeature varias veces es seguro. El proveedor cierra su propio cliente HTTP. Cierre por separado un cliente proporcionado por la aplicación. Vuelva a registrar los hooks de nivel de API antes de registrar un nuevo proveedor.

## Pruebas {#testing}

Utilice `InMemoryProvider` de OpenFeature para probar el comportamiento de la aplicación sin contactar a Datadog:

{{< code-block lang="dart" >}}
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

final api = OpenFeatureAPI.instance;
await api.setProviderAndWait(
  InMemoryProvider({'checkout.enabled': true}),
);

try {
  final client = api.getClient();
  final enabled = client.getBooleanValue('checkout.enabled', false);
  assert(enabled);
} finally {
  await api.shutdown();
}
{{< /code-block >}}

Registre el proveedor de prueba durante la configuración de la prueba. Cierre la API durante el teardown para borrar el estado compartido. Para probar el proveedor real, utilice un entorno de prueba de Datadog dedicado.

## Migrar de la API heredada {#migrate-from-the-legacy-api}

La API de evaluación heredada de Datadog está obsoleta y se planea eliminarla en la próxima versión principal. Los clientes existentes siguen funcionando durante la migración.

| API heredada | Reemplazo de OpenFeature |
| --- | --- |
| `DatadogFlags.enable()` y `sharedClient()` | `DatadogProvider.fromConfiguration()`, `setProviderAndWait()` y `getClient()` |
| `DatadogFlagsClient.initialize()` | `setEvaluationContextAndWait()` |
| `FlagsEvaluationContext` | `EvaluationContext` |
| `FlagDetails` y `details.error?.code` | `FlagEvaluationDetails` y `details.errorCode` |
| `FlagEvaluationError` | `ErrorCode` |
| `getObjectDetails()` | `getStructureDetails()` para objetos JSON |
| Clientes compartidos con nombre | Proveedores separados registrados con `setProviderForDomainAndWait()` |
| `DatadogFlags.disable()` | `OpenFeatureAPI.instance.shutdown()` |
| `DatadogFlags.reset()` y `DatadogFlagsClient.reset()` | `delete()` en su store con el nombre de dominio, o `default` |
| `DatadogFlagsPluginConfiguration` y `DatadogSdk.flags` | Configuración explícita del proveedor y `DatadogRumHook` |
| `rumIntegrationEnabled` | Registrar u omitir `DatadogRumHook` |

Cambie las llamadas de evaluación de argumentos con nombre `key:` y `defaultValue:` a argumentos posicionales. Las interfaces de configuración y almacenamiento siguen estando disponibles.

Para Flutter, elimine el registro del plugin heredado y registre el hook de RUM una vez con `OpenFeatureAPI.instance.addHooks()`. El proveedor no lee la configuración del SDK de Datadog, así que pase `applicationId`, `service` y `version` para mantener estos campos en la telemetría de evaluación. No ejecute ambas integraciones para las mismas evaluaciones. Consulte la [guía de migración del paquete][3] para obtener detalles adicionales.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/api-app-keys/#client-tokens
[2]: https://pub.dev/packages/openfeature_dart_client_sdk
[3]: https://github.com/DataDog/dd-sdk-flutter/blob/develop/packages/datadog_flags/MIGRATING.md
[4]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/