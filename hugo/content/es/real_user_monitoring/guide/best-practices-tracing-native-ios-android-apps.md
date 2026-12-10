---
description: Aprenda a instrumentar, usar y optimizar el SDK de rastreo de Datadog
  para aplicaciones nativas de iOS y Android.
further_reading:
- link: /real_user_monitoring/connect_rum_and_traces
  tag: Documentación
  text: Conectar RUM y rastreos
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/ios
  tag: Documentación
  text: SDK de rastreo para iOS
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/android/
  tag: Documentación
  text: SDK de rastreo para Android
- link: /tracing/trace_collection/custom_instrumentation/client-side/ios/otel/
  tag: Documentación
  text: OpenTelemetry para iOS
- link: /tracing/trace_collection/custom_instrumentation/client-side/android/otel/
  tag: Documentación
  text: OpenTelemetry para Android
title: Prácticas recomendadas para el rastreo de aplicaciones nativas de iOS y Android
---
# Descripción general {#overview}

El rastreo móvil nativo le brinda un control preciso sobre qué operaciones se miden mediante la instrumentación manual de tramos en el código de su aplicación de iOS o Android. Este enfoque funciona independientemente de Datadog RUM, pero también puede utilizarse junto con él para obtener una visibilidad más profunda de las experiencias de usuario, el rendimiento a nivel de código y las interacciones de backend. También puede usar [OpenTelemetry para iOS][3] o [OpenTelemetry para Android][4] para la instrumentación personalizada.

El SDK de rastreo de Datadog para [iOS][1] y [Android][2] le permite agregar tramos de APM a sus aplicaciones móviles. Esta guía cubre el uso, los casos de uso clave y las tasas de muestreo, con o sin el uso del SDK de Datadog RUM.

**Nota**: Al usar el SDK de rastreo de forma independiente (sin el SDK de RUM), los tramos raíz para las solicitudes de red salientes no se crean automáticamente. Por lo tanto, debe iniciar y detener manualmente los tramos en el lado del cliente para crear rastreos de APM distribuidos de frontend a backend.

Esta guía se centra en aplicaciones nativas de iOS y Android. Para otras plataformas móviles, consulte la siguiente documentación:

- [RUM y APM para React Native][8]
- [RUM y APM para Flutter][9]
- [RUM y APM para Kotlin Multiplatform][10]
- [RUM y APM para Unity][11]

Para obtener una descripción general completa sobre cómo correlacionar RUM con otros datos de telemetría, consulte [Correlacionar RUM con otros datos de telemetría][12].

## Casos de uso {#use-cases}

### Agrupe un rastreo distribuido de frontend a backend en un tramo nativo {#wrap-a-frontend-to-backend-distributed-trace-under-a-native-span}

Puede crear rastreos distribuidos que se extiendan desde su frontend móvil hasta sus servicios de backend. El SDK de RUM proporciona una forma automatizada de producir tramos de cliente para solicitudes de red salientes. El SDK de rastreo de Datadog proporciona una capacidad similar, pero también le permite agrupar uno o más rastreos del frontend al backend bajo tramos creados manualmente.

{{< tabs >}}
{{% tab "iOS" %}}
Utilice la [propagación de contexto manual][1] (consulte el paso 8) para inyectar encabezados de rastreo en las solicitudes de red. Utilice `setActive()` para vincular tramos secundarios a un tramo principal ([referencia de API][2]).

[1]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/ios?tab=swiftpackagemanagerspm
[2]: https://swiftpackageindex.com/datadog/dd-sdk-ios/develop/documentation/datadogtrace/otspan/setactive()

{{% /tab %}}
{{% tab "Android" %}}

Utilice [funciones auxiliares de tramo principal de OkHttp][1] (consulte el paso 10 en la página vinculada) o [OpenTelemetry addParentSpan][2] para vincular tramos entre hilos.

[1]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/android/?tab=kotlin#okhttp
[2]: /es/tracing/trace_collection/custom_instrumentation/client-side/android/otel/?tab=kotlin

{{% /tab %}}
{{< /tabs >}}

**Nota**: Agrupar tramos de recursos de RUM bajo un tramo nativo funciona automáticamente si el tramo principal está en el mismo hilo que la llamada de red. De lo contrario, utilice las funciones auxiliares proporcionadas para establecer el tramo principal manualmente.

### Perfilado del rendimiento de aplicaciones nativas {#profiling-native-application-performance}

Instrumentar múltiples tramos nativos y vincularlos (usando `setActive` en iOS o `activateSpan` en Android) le permite perfilar partes clave de su aplicación. Esto le ayuda a:
- Comprender cómo interactúan los diferentes métodos y componentes
- Desglosar los cuellos de botella de rendimiento
- Obtener información procesable sobre el comportamiento de la aplicación

A continuación se explica cómo instrumentar manualmente un tramo en su aplicación móvil utilizando el SDK de rastreo:

{{< tabs >}}
{{% tab "iOS" %}}

```swift
let span = tracer.startSpan(operationName: "<span_name>")
// ... code to measure ...
span.finish()
```
Consulte [más ejemplos de iOS][1].

[1]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/ios?tab=swiftpackagemanagerspm

{{% /tab %}}
{{% tab "Android" %}}

{{% android-otel-note %}}

Enfoque de OpenTelemetry (recomendado):

```kotlin
import io.opentelemetry.api.GlobalOpenTelemetry
import io.opentelemetry.api.trace.Tracer

val tracer: Tracer = GlobalOpenTelemetry.get().getTracer("<tracer_name>")
val span = tracer.spanBuilder("<span_name>").startSpan()

span.end()
```

Enfoque de Datadog API:

```kotlin
import com.datadog.android.trace.GlobalDatadogTracer
import com.datadog.android.trace.api.tracer.DatadogTracer

val tracer: DatadogTracer = GlobalDatadogTracer.get()
val span = tracer.buildSpan("<span_name>").start()

span.finish()
```
Consulte [más ejemplos de Android][1].

[1]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/android/?tab=kotlin

{{% /tab %}}
{{< /tabs >}}

## Muestreo {#sampling}

El muestreo en el rastreo móvil nativo controla qué tramos y trazas se ingieren en Datadog, lo que le ayuda a equilibrar la visibilidad con el volumen de datos. Cuando usted instrumenta manualmente tramos en su aplicación, los seleccionados por muestreo pasan por los filtros de retención de APM, los cuales determinan cuáles terminan mostrándose para su análisis en la interfaz de Datadog.

### Cómo funciona el muestreo {#how-sampling-works}

El muestreo afecta a los diferentes tipos de tramos que usted crea en su aplicación móvil:

**Nota**: El comportamiento de muestreo descrito a continuación se aplica al SDK de iOS `v2.9.0+` y al SDK de Android `v1.18.0+`. Para versiones anteriores, consulte la documentación del SDK respectivo para conocer el comportamiento de muestreo específico de la plataforma.

- **El muestreo de tramos locales** se aplica a los tramos instrumentados manualmente (como los tramos de perfilado de rendimiento). Está controlado por el parámetro `Trace.sampleRate`. Por ejemplo, si establece esta tasa en 50, el SDK de rastreo produce tramos en el 50 % de los casos y los envía todos a Datadog. La visibilidad de esos tramos en la interfaz de usuario depende de sus filtros de retención de APM. Cada evento de tramo incluye el campo `_dd.agent_psr` (la tasa de muestreo) y `metrics._sampling_priority_v1` (1 para muestreado, 0 para no muestreado).

- **El muestreo de trazas distribuidas** se aplica a las trazas que cruzan los límites del servicio, como las solicitudes de red a su backend (relevante para el caso de uso "Envolver una traza distribuida de frontend a backend"). Esto está controlado por el parámetro `urlSessionTracking.firstPartyHostsTracing.sampleRate` para iOS y el parámetro `DatadogInterceptor.Builder.setTraceSampleRate` para Android. Si se establece en 50, solo la mitad de las solicitudes de backend tienen la marca de muestreo establecida en true, como lo indica el [contexto de traza W3C][7]. Todos los agentes de Datadog respetan esta decisión, por lo que usted ve el 50 % de las trazas distribuidas en la interfaz de usuario.

Las tasas de muestreo se aplican de forma independiente. La tasa más restrictiva determina qué datos son visibles en la interfaz de usuario para una sesión o traza determinada. Por ejemplo:
- Si establece una tasa de muestreo de sesiones de RUM baja (por ejemplo, 1 %), solo se registra el 1 % de las sesiones de usuario para RUM, pero aún puede rastrear todas las solicitudes de red de esas sesiones si establece la tasa de muestreo del rastreo de red en 100 %.
- Si establece una tasa de muestreo de trazas alta pero una tasa de muestreo de RUM baja, es posible que vea trazas sin los datos de RUM correspondientes.

**Escenario de ejemplo:**
Para muestrear el 1 % de todas las sesiones de la aplicación y rastrear todas las solicitudes de red de la API dentro de esas sesiones:
- Establezca `RUM.sessionSampleRate = 1` (controla solo el muestreo de sesiones de RUM)
- Establezca `urlSessionTracking.firstPartyHostsTracing.sampleRate = 100` (controla el muestreo de trazas para solicitudes de red)

Las decisiones de muestreo se comunican a través de los encabezados de traza, lo que garantiza que todos los servicios en una traza distribuida utilicen la misma opción de muestreo.

### Parámetros de muestreo {#sampling-parameters}

Los siguientes parámetros de tasa de muestreo controlan diferentes aspectos de la recopilación de datos:

{{< tabs >}}
{{% tab "iOS" %}}

| Parámetro                                              | Descripción                                                                     | Ejemplo                  |
|--------------------------------------------------------|---------------------------------------------------------------------------------|--------------------------|
| `Trace.Configuration.sampleRate`                       | Controla el porcentaje de tramos instrumentados manualmente que recopila el SDK. | `50` = 50% de los tramos      |
| `urlSessionTracking.firstPartyHostsTracing.sampleRate` | Controla el porcentaje de solicitudes de red rastreadas para hosts propios.       | `100` = 100% de las solicitudes |

**Nota**: `RUM.sessionSampleRate` controla el muestreo de sesiones de RUM y no afecta las tasas de muestreo de trazas. Al utilizar el SDK de Trace independientemente de RUM, el muestreo de trazas se controla únicamente mediante los parámetros enumerados anteriormente.

{{% /tab %}}
{{% tab "Android" %}}

| Parámetro                                    | Descripción                                                                                                               | Ejemplo                  |
|----------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|--------------------------|
| `OtelTracerProvider.Builder.setSampleRate()` | Enfoque de OpenTelemetry (**recomendado**). Controla el porcentaje de spans instrumentados manualmente recopilados por el SDK. | `50` = 50% de los spans      |
| `DatadogTracerBuilder.withSampleRate`        | Enfoque de Datadog API. Controla el porcentaje de spans instrumentados manualmente recopilados por el SDK.                     | `50` = 50% de los spans      |
| `DatadogInterceptor.Builder.setTraceSampleRate` | Controla el porcentaje de solicitudes de red rastreadas para hosts de primera parte.                                                 | `100` = 100% de las solicitudes |

**Nota**: `RUM.sessionSampleRate` controla el muestreo de sesiones de RUM y no afecta las tasas de muestreo de trazas. Al utilizar el SDK de Trace independientemente de RUM, el muestreo de trazas se controla únicamente mediante los parámetros enumerados anteriormente.

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/ios
[2]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/android
[3]: /es/tracing/trace_collection/custom_instrumentation/client-side/ios/otel
[4]: /es/tracing/trace_collection/custom_instrumentation/client-side/android/otel
[5]: https://github.com/DataDog/dd-sdk-ios/blob/develop/DatadogTrace/Sources/TraceConfiguration.swift#L32
[6]: https://github.com/DataDog/dd-sdk-ios/blob/develop/DatadogTrace/Sources/TraceConfiguration.swift#L106
[7]: https://www.w3.org/TR/trace-context/#sampled-flag
[8]: /es/real_user_monitoring/setup/install/?platform=react_native
[9]: /es/real_user_monitoring/setup/install/?platform=flutter
[10]: /es/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[11]: /es/real_user_monitoring/setup/install/?platform=unity
[12]: /es/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/