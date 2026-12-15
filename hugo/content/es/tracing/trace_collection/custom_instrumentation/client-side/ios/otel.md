---
aliases:
- /es/tracing/trace_collection/otel_instrumentation/ios/
- /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/ios
- /es/tracing/trace_collection/custom_instrumentation/ios/otel
description: Instrumente su aplicación de iOS y tvOS con la API de OpenTelemetry para
  enviar trazas a Datadog.
further_reading:
- link: tracing/glossary/
  tag: Documentación
  text: Explore sus servicios, recursos y trazas
- link: /opentelemetry/guide/otel_api_tracing_interoperability
  tag: Documentación
  text: Interoperabilidad de la API de OpenTelemetry y trazas instrumentadas por Datadog
title: Instrumentación personalizada de iOS y tvOS mediante la API de OpenTelemetry
---
{{% otel-custom-instrumentation-lang %}}

## Requisitos y limitaciones {#requirements-and-limitations}

- DatadogTrace para iOS y tvOS versión 2.12.0+.


## Trazado de aplicaciones de iOS con OpenTelemetry {#tracing-ios-applications-with-opentelemetry}

1. Declare la biblioteca como una dependencia según su administrador de paquetes. Se recomienda Swift Package Manager (SPM).

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}

Para integrar usando Swift Package Manager de Apple, agregue lo siguiente como una dependencia a su `Package.swift`:

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.17.0"))
```

En su proyecto, vincule las siguientes bibliotecas:

```
DatadogCore
DatadogTrace
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

Puede usar [CocoaPods][1] para instalar `dd-sdk-ios`:

```
pod 'DatadogCore'
pod 'DatadogTrace'
```

[1]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}

Puede usar [Carthage][1] para instalar `dd-sdk-ios`:

```
github "DataDog/dd-sdk-ios"
```

En Xcode, vincule los siguientes frameworks:

```
OpenTelemetryApi.xcframework
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogTrace.xcframework
```

[1]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}

2. Inicialice la biblioteca con el contexto de su aplicación y su [token de cliente de Datadog][9]. Por razones de seguridad, debe usar un token de cliente: no puede usar [claves de API de Datadog][10] para configurar la biblioteca `dd-sdk-ios`, ya que quedarían expuestas en el lado del cliente en el código de bytes del IPA de la aplicación de iOS.

Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][11].

{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .eu1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us3,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us5,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us1_fed,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us2_fed,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .ap1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .ap2,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .uk1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

Para cumplir con el RGPD, el SDK requiere el valor `trackingConsent` en la inicialización.
El `trackingConsent` puede ser uno de los siguientes valores:

- `.pending`: El SDK comienza a recopilar y procesar los datos por lotes, pero no los envía a Datadog. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos procesados por lotes.
- `.granted`: El SDK comienza a recopilar los datos y los envía a Datadog.
- `.notGranted`: El SDK no recopila ningún dato: los registros, las trazas y los eventos de RUM no se envían a Datadog.

Para cambiar el valor de consentimiento de seguimiento después de que el SDK se haya inicializado, utilice la llamada API `Datadog.set(trackingConsent:)`.

El SDK cambia su comportamiento según el nuevo valor. Por ejemplo, si el consentimiento de seguimiento actual es `.pending`:

- Si se cambia a `.granted`, el SDK envía todos los datos actuales y futuros a Datadog;
- Si se cambia a `.notGranted`, el SDK borra todos los datos actuales y deja de recopilar cualquier dato futuro.

Antes de que los datos se carguen en Datadog, se almacenan en texto plano en el directorio de caché (`Library/Caches`) de su [sandbox de la aplicación][12]. Ninguna otra aplicación instalada en el dispositivo puede leer el directorio de caché.

Al escribir su aplicación, habilite los registros de desarrollo para registrar en la consola todos los mensajes internos del SDK con una prioridad igual o superior al nivel proporcionado.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
Datadog.verbosityLevel = .debug
```
{{% /tab %}}
{{< /tabs >}}

3. El SDK de Datadog implementa el [estándar de Open Telemetry][13]. Habilite el SDK de Datadog, registre el proveedor de rastreadores y obtenga la instancia del rastreador:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogTrace
import OpenTelemetryApi

Trace.enable(
    with: Trace.Configuration(
        networkInfoEnabled: true
    )
)

OpenTelemetry.registerTracerProvider(
    tracerProvider: OTelTracerProvider()
)

let tracer = OpenTelemetry
    .instance
    .tracerProvider
    .get(instrumentationName: "", instrumentationVersion: nil)
```
{{% /tab %}}
{{< /tabs >}}

4. Instrumente su código con la API de OpenTelemetry:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
let span = tracer.spanBuilder(spanName: "<span_name>").startSpan()
// do something you want to measure ...
// ... then, when the operation is finished:
span.end()
```
{{% /tab %}}
{{< /tabs >}}

5. (Opcional) Establezca una relación hijo-padre entre sus tramos:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
let responseDecodingSpan = tracer.spanBuilder(spanName: "response decoding")
    .setParent(networkRequestSpan) // make it child of `networkRequestSpan`
    .startSpan()

// ... decode HTTP response data ...
responseDecodingSpan.end()
```
{{% /tab %}}
{{< /tabs >}}

6. (Opcional) Proporcione atributos adicionales junto con su tramo:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.setAttribute(key: "http.url", value: url)
```
{{% /tab %}}
{{< /tabs >}}

7. (Opcional) Adjunte un error a un tramo:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.status = .error(description: "Failed to decode response")
```
{{% /tab %}}
{{< /tabs >}}

8. (Opcional) Agregue enlaces de tramos a su tramo:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
let linkedSpan = tracer.spanBuilder(spanName: "linked span").startSpan()
linkedSpan.end()

let spanWithLinks = tracer.spanBuilder(spanName: "span with links")
    .addLink(spanContext: linkedSpan.context)
    .startSpan()
spanWithLinks.end()
```
{{% /tab %}}
{{< /tabs >}}

[1]: https://opentelemetry.io/docs/concepts/signals/traces/#span-links
[2]: https://opentelemetry.io/docs/concepts/signals/traces/#attributes
[3]: https://opentelemetry.io/docs/concepts/signals/traces/#span-events
[4]: https://opentelemetry.io/docs/reference/specification/trace/sdk/#span-processor
[5]: https://opentelemetry.io/docs/reference/specification/trace/sdk/#span-exporter
[6]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=ios#opentelemetry-support
[9]: /es/account_management/api-app-keys/#client-tokens
[10]: /es/account_management/api-app-keys/#api-keys
[11]: /es/account_management/api-app-keys/#client-tokens
[12]: https://support.apple.com/en-gb/guide/security/sec15bfe098e/web
[13]: https://opentelemetry.io/docs/concepts/signals/traces/