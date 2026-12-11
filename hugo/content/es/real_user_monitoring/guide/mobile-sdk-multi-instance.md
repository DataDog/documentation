---
description: Configure y administre varias instancias con nombre de los SDK móviles
  de RUM para arquitecturas de aplicaciones complejas y escenarios multiinquilino.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Visualice sus datos de RUM en el explorador
title: Utilice varias instancias del SDK móvil
---
## Descripción general {#overview}


<div class="alert alert-info">Para utilizar varias instancias del SDK, deberá adoptar la versión <code>2.0.0</code> o superior. Consulte la guía <a href="https://docs.datadoghq.com/real_user_monitoring/guide/mobile-sdk-upgrade">Actualizar los SDK móviles de RUM</a>.</div>

Siga esta guía para utilizar varias instancias con nombre del SDK. Muchos métodos del SDK aceptan opcionalmente una instancia del SDK como argumento. Si no se proporciona ninguna, la llamada se asocia con la instancia del SDK predeterminada (sin nombre).

**Nota**: El nombre de la instancia del SDK debe ser coherente entre las ejecuciones de la aplicación. Las rutas de almacenamiento para los eventos del SDK dependen de esto.

**Nota**: Session Replay solo puede ejecutarse en un núcleo a la vez. Para cambiar a uno diferente, primero detenga el núcleo existente en el que se está ejecutando.

{{< tabs >}}
{{% tab "Android" %}}

```kotlin
val namedSdkInstance = Datadog.initialize("myInstance", context, configuration, trackingConsent)

val userInfo = UserInfo(...)
Datadog.setUserInfo(userInfo, sdkCore = namedSdkInstance)

Logs.enable(logsConfig, namedSdkInstance)
val logger = Logger.Builder(namedSdkInstance)
    // ...
    .build()

Trace.enable(traceConfig, namedSdkInstance)

// OpenTelemetry (recommended)
val tracer  = GlobalOpenTelemetry.get().getTracer("...")

// Datadog API
val tracer = DatadogTracing.newTracerBuilder(namedSdkInstance)
    // ...
    .build()

Rum.enable(rumConfig, namedSdkInstance)
GlobalRumMonitor.get(namedSdkInstance)

NdkCrashReports.enable(namedSdkInstance)

WebViewTracking.enable(webView, allowedHosts, namedSdkInstance)

SessionReplay.enable(sessionReplayConfig, namedSdkInstance)
```

**Nota**:
Para que la instrumentación funcione en el componente WebView, es muy importante que JavaScript esté habilitado en el WebView. Para habilitarlo, puede utilizar el siguiente fragmento de código:

```kotlin
webView.settings.javaScriptEnabled = true
```

Puede recuperar la instancia del SDK con nombre llamando a `Datadog.getInstance(<name>)` y utilizar el método `Datadog.isInitialized(<name>)` para comprobar si la instancia del SDK en particular está inicializada.

{{% /tab %}}
{{% tab "iOS" %}}

```swift
import DatadogCore
import DatadogRUM
import DatadogLogs
import DatadogTrace

let core = Datadog.initialize(
    with: configuration,
    trackingConsent: trackingConsent,
    instanceName: "my-instance"
)

RUM.enable(
    with: RUM.Configuration(applicationID: "<RUM Application ID>"),
    in: core
)

Logs.enable(in: core)

Trace.enable(in: core)

SessionReplay.enable(with: sessionReplayConfig, in: core)
```

Una vez que la instancia del SDK con nombre esté inicializada, puede recuperarla llamando a `Datadog.sdkInstance(named: "<name>")` y utilizarla como se muestra a continuación.

```swift
import DatadogCore

let core = Datadog.sdkInstance(named: "my-instance")
```

### Registros {#logs}

```swift
import DatadogLogs

let logger = Logger.create(in: core)
```

### Trace {#trace}

```swift
import DatadogRUM

let monitor = RUMMonitor.shared(in: core)
```

### RUM {#rum}

```swift
import DatadogRUM

let monitor = RUMMonitor.shared(in: core)
```

{{% /tab %}}
{{< /tabs >}}


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}