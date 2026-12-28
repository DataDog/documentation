---
description: Configurez et gérez plusieurs instances nommées de SDK mobiles RUM pour
  les architectures d'applications complexes et les scénarios multi-locataires.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: Visualiser vos données RUM dans l'Explorer
title: Utiliser plusieurs instances du SDK mobile
---
## Présentation {#overview}


<div class="alert alert-info">Pour utiliser plusieurs instances du SDK, vous devez utiliser la version <code>2.0.0</code> ou supérieure. Consultez le guide <a href="https://docs.datadoghq.com/real_user_monitoring/guide/mobile-sdk-upgrade">Mise à niveau des SDK mobiles RUM</a>.</div>

Suivez ce guide pour utiliser plusieurs instances nommées du SDK. De nombreuses méthodes du SDK prennent facultativement une instance de SDK comme argument. Si aucune n'est fournie, l'appel est associé à l'instance de SDK par défaut (sans nom).

**Remarque** : le nom de l'instance de SDK doit rester identique d'une exécution de l'application à l'autre. Les chemins de stockage des événements du SDK en dépendent.

**Remarque** : Session Replay ne peut s'exécuter que sur un seul cœur à la fois. Pour passer à un autre cœur, arrêtez d'abord celui sur lequel Session Replay s'exécute actuellement.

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

**Note** :
Pour que l'instrumentation fonctionne sur le composant WebView, il est très important que JavaScript soit activé sur ce composant. Pour l'activer, vous pouvez utiliser l'extrait de code suivant :

```kotlin
webView.settings.javaScriptEnabled = true
```

Vous pouvez récupérer l'instance de SDK nommée en appelant `Datadog.getInstance(<name>)` et utiliser la méthode `Datadog.isInitialized(<name>)` pour vérifier si l'instance de SDK concernée est initialisée.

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

Une fois l'instance de SDK nommée initialisée, vous pouvez la récupérer en appelant `Datadog.sdkInstance(named: "<name>")` et l'utiliser comme indiqué ci-dessous.

```swift
import DatadogCore

let core = Datadog.sdkInstance(named: "my-instance")
```

### Logs {#logs}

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


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}