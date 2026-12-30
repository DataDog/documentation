<!--
This partial contains advanced configuration instructions for the Flutter SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si aún no ha configurado el SDK de Datadog Flutter para RUM, siga las [instrucciones de configuración en la aplicación][1] o consulte la [documentación de configuración de RUM Flutter][2]. Aprenda a configurar [OpenTelemetry con RUM Flutter](/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter#opentelemetry-support). Para integraciones con otras bibliotecas de Flutter, consulte [Plugins e Integrations adicionales][3].

## Parámetros de inicialización {% #initialization-parameters %}

Puede especificar los siguientes parámetros en su configuración al inicializar el SDK.

`clientToken`
: Obligatorio  
**Tipo**: Cadena  
Un token de cliente para RUM o registros/APM. Puede obtener este token en Datadog.

`env`
: Obligatorio  
**Tipo**: Cadena  
El nombre del entorno enviado a Datadog. Puede usar `env` para filtrar eventos por entorno (por ejemplo, `staging` o `production`).

`site`
: Obligatorio  
**Tipo**: Enum  
El sitio de Datadog al que se envían los datos. Valores de Enum: `us1`, `us3`, `us5`, `eu1`, `us1Fed`, `ap1` y `ap2`.

`nativeCrashReportEnabled`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `false`  
Habilita el reporte de fallos nativo.

`service`
: Opcional  
**Tipo**: Cadena  
El nombre del servicio para la aplicación.

`uploadFrequency`
: Opcional  
**Tipo**: Enum  
**Predeterminado**: `average`  
La frecuencia con la que el SDK de Datadog intenta enviar lotes de datos. Valores de Enum: `frequent`, `average` y `rare`.

`batchSize`
: Opcional  
**Tipo**: Enum  
**Predeterminado**: `medium`  
Define la política del SDK de Datadog para agrupar los datos en lotes antes de enviarlos a los servidores de Datadog. Los lotes más grandes resultan en solicitudes de red más grandes (pero menos numerosas). Los lotes más pequeños resultan en solicitudes de red más pequeñas (pero más numerosas). Valores de enumeración: `small`, `medium` y `large`.

`batchProcessingLevel`
: Opcional  
**Tipo**: Enum  
**Predeterminado**: `medium`  
Define el número máximo de lotes procesados secuencialmente sin demora, dentro de un ciclo de lectura y carga. Con niveles más altos, se envían más datos en un solo ciclo de carga, y se utiliza más CPU y memoria para procesar los datos. Con niveles más bajos, se envían menos datos en un solo ciclo de carga, y se utiliza menos CPU y memoria para procesar los datos. Valores de enumeración: `low`, `medium` y `high`.

`version`
: Opcional  
**Tipo**: Cadena  
El número de versión de la aplicación. Debido a que `version` es una etiqueta de Datadog, debe cumplir con las reglas de [Definición de etiquetas][4].

`flavor`
: Opcional  
**Tipo**: Cadena  
El flavor (variante) de la aplicación. Para la desofuscación de la traza de pila, el flavor debe coincidir con el establecido durante la carga de símbolos.

`firstPartyHosts`
: Opcional  
**Tipo**: List&lt;String&gt;  
Una lista de servidores propios, utilizada junto con los paquetes de seguimiento de red de Datadog. Reemplaza cualquier valor establecido en `firstPartyHostsWithTracingHeaders`. Para especificar encabezados diferentes por servidor, utilice `firstPartyHostsWithTracingHeaders` en su lugar.

`firstPartyHostsWithTracingHeaders`
: Opcional  
**Tipo**: Map&lt;String, Set&lt;TracingHeaderType&gt;&gt;  
Un mapa de servidores propios y los tipos de encabezados de rastreo que Datadog inyecta automáticamente en las llamadas a recursos, utilizado junto con los paquetes de seguimiento de red de Datadog. Por ejemplo:
  ```dart
  final configuration = DatadogConfiguration(
   clientToken: <CLIENT_TOKEN>,
   env: `prod`,
   site: DatadogSite.us1,
   firstPartyHostsWithTracingHeaders: {
    'example.com': {TracingHeaderType.b3},
   },
  );
  ```
  La enumeración `TracingHeaderType` tiene los siguientes valores:
  - `datadog`: [encabezado `x-datadog-*`][5] de Datadog
  - `b3`: OpenTelemetry B3 [encabezado único][6]
  - `b3multi`: OpenTelemetry B3 [múltiples encabezados][7]
  - `tracecontext`: W3C [encabezado de contexto de traza][8]

`rumConfiguration`
: Opcional  
**Tipo**: Objeto  
Consulte la [configuración de RUM](#rum-configuration-flutter).

### Configuración de RUM {% #rum-configuration-flutter %}

Utilice los siguientes parámetros para la clase `DatadogRumConfiguration`.

`applicationId`
: Obligatorio  
**Tipo**: Cadena  
El ID de la aplicación RUM.

`sessionSamplingRate`
: Opcional  
**Tipo**: Double  
**Predeterminado**: `100.0`  
La tasa de muestreo para las sesiones RUM. Debe estar entre `0.0` (no se envían eventos RUM) y `100.0` (se envían todos los eventos RUM). Para obtener más información, consulte [Administración de sesiones][25].

`traceSampleRate`
: Opcional  
**Tipo**: Double  
**Predeterminado**: `20.0`  
La tasa de muestreo para el rastreo de recursos. Debe estar entre `0.0` (ningún recurso incluye rastreo APM) y `100.0` (todos los recursos incluyen rastreo APM).

`traceContextInjection`
: Opcional  
**Tipo**: Enum  
**Predeterminado**: `all`  
La estrategia para inyectar el contexto de rastreo en las solicitudes. Los valores de Enum pueden ser `all` (inyectar contexto de rastreo en todas las solicitudes) o `sampled` (inyectar contexto de rastreo solo en las solicitudes muestreadas).

`detectLongTasks`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `true`  
Habilite o deshabilite la detección de tareas largas. Esta capacidad intenta detectar cuándo una aplicación está realizando demasiado trabajo en el isolate principal o en el hilo nativo, lo que podría impedir que la aplicación se renderice con una frecuencia de fotogramas fluida.

`longTaskThreshold`
: Opcional  
**Tipo**: Double  
**Predeterminado**: `0.1`  
La cantidad de tiempo transcurrido que distingue una _tarea larga_, en segundos. Si el isolate principal tarda más de este tiempo en procesar una microtarea, esta aparece como una tarea larga en Datadog RUM Explorer. Valor mínimo: `0.02`. En Flutter Web, que siempre utiliza un valor de `0.05` segundos, este argumento se ignora.

`trackFrustrations`
: Opcional  
**Tipo**: Booleano  
**Predeterminado**: `true`  
Habilita la [recopilación automática de frustraciones del usuario][9].

`vitalUpdateFrequency`
: Opcional  
**Tipo**: Enum  
**Predeterminado**: `average`  
La frecuencia preferida para recopilar mobile vitals. Valores de Enum: `frequent` (100ms),`average` (500ms) y `rare` (1000ms). Para deshabilitar la recopilación de mobile vitals, establezca este parámetro en `null`.

`reportFlutterPerformance`
: Opcional  
**Tipo**: Boolean  
**Predeterminado**: `false`  
Habilita la generación de informes de métricas de rendimiento específicas de Flutter, incluidos los tiempos de compilación y rasterización.

`customEndpoint`
: Opcional  
**Tipo**: String  
Un punto de conexión personalizado para enviar datos de RUM.

`telemetrySampleRate`
: Opcional  
**Tipo**: Double  
**Predeterminado**: `20.0`  
La tasa de muestreo para datos de telemetría, como errores y registros de depuración.

## Seguimiento desde isolates en segundo plano {% #tracking-from-background-isolates %}

A partir de la v3, el Datadog Flutter SDK puede monitorear desde varios isolates, pero el monitoreo debe inicializarse desde el isolate en segundo plano:

Al inicializar su isolate en segundo plano, llame a `DatadogSdk.instance.attachToBackgroundIsolate`. Por ejemplo:

```dart
Future<void> _spawnIsolate() async {
    final receivePort = ReceivePort();
    receivePort.listen((message) {
      //
    });
    await Isolate.spawn(_backgroundWork, receivePort.sendPort);
  }

void _backgroundWork(SendPort port) async {
  await DatadogSdk.instance.attachToBackgroundIsolate();

  // Your background work
}
```

`attachToBackgroundIsolate` debe llamarse **después de** que Datadog se inicialice en su isolate principal; de lo contrario, la llamada falla sin mostrar ningún error y el seguimiento no está disponible.

Si está utilizando [Datadog Tracking HTTP Client][10] para [rastrear recursos automáticamente][23], `attachToBackgroundIsolate` comienza a rastrear recursos automáticamente desde el isolate que realiza la llamada. Sin embargo, usar `Client` del paquete `http` o `Dio` requiere que vuelva a inicializar el seguimiento HTTP para esos paquetes desde el isolate en segundo plano.

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar atributos globales, rastrear usuarios y cuentas, o modificar y descartar eventos, consulte [Enriquecer datos de RUM][27].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /es/real_user_monitoring/setup/install/?platform=flutter
[3]: /es/real_user_monitoring/setup/additional_plugins/?platform=flutter
[4]: /es/getting_started/tagging/#defining-tags
[5]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter#how-rum-resources-are-linked-to-traces
[6]: https://github.com/openzipkin/b3-propagation#single-headers
[7]: https://github.com/openzipkin/b3-propagation#multiple-headers
[8]: https://www.w3.org/TR/trace-context/#tracestate-header
[9]: /es/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=flutter
[10]: https://pub.dev/packages/datadog_tracking_http_client
[23]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
[25]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[27]: /es/real_user_monitoring/enrich_rum_data/
