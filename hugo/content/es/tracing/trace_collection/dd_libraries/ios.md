---
aliases:
- /es/tracing/setup_overview/setup/ios/
- /es/tracing/setup/ios/
- /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/ios
code_lang: ios
code_lang_weight: 90
description: Recopile trazas de sus aplicaciones de iOS.
further_reading:
- link: https://github.com/DataDog/dd-sdk-ios
  tag: Código fuente
  text: Código fuente de dd-sdk-ios
- link: tracing/visualization/
  tag: Documentación
  text: Explore sus servicios, recursos y trazas
title: Trazado de aplicaciones de iOS
type: multi-code-lang
---
Envíe [trazas][1] a Datadog desde sus aplicaciones de iOS con el [SDK `dd-sdk-ios` del lado del cliente de Datadog][2] y aproveche las siguientes funciones:

* Cree [tramos][3] personalizados para diversas operaciones en su aplicación.
* Envíe registros para cada tramo individualmente.
* Use atributos predeterminados y agregue atributos personalizados a cada tramo.
* Aproveche el uso optimizado de la red con envíos automáticos por lotes.

<div class="alert alert-info">Datadog cobra por los tramos <strong>ingeridos e indexados</strong> enviados desde sus aplicaciones de iOS, pero no cobra por los dispositivos subyacentes. Lea más en la <a href="/account_management/billing/apm_tracing_profiler/">documentación de facturación de APM</a>.</div>

**Nota**: La biblioteca `dd-sdk-ios` también es compatible con macOS 12 o posterior, en versión preliminar. En macOS, instálela con Swift Package Manager. Para obtener más detalles, consulte [Versiones compatibles][13].

## Configuración {#setup}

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

Puede usar [CocoaPods][4] para instalar `dd-sdk-ios`:

```
pod 'DatadogCore'
pod 'DatadogTrace'
```

[4]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}
Puede usar [Carthage][5] para instalar `dd-sdk-ios`:

```
github "DataDog/dd-sdk-ios"
```

En Xcode, vincule los siguientes frameworks:

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogTrace.xcframework
```

[5]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}
2. Inicialice la biblioteca con el contexto de su aplicación y su [token de cliente de Datadog][2]. Por razones de seguridad, debe usar un token de cliente: no puede usar [claves de API de Datadog][3] para configurar la biblioteca `dd-sdk-ios`, ya que quedarían expuestas en el lado del cliente en el código de bytes del IPA de la aplicación de iOS.

    Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][2].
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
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
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
Para cumplir con el reglamento GDPR, el SDK requiere el valor `trackingConsent` en la inicialización.
El `trackingConsent` puede ser uno de los siguientes valores:
    - `.pending`: El SDK comienza a recopilar y procesar los datos por lotes, pero no los envía a Datadog. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos procesados por lotes.
    - `.granted`: El SDK comienza a recopilar los datos y los envía a Datadog.
    - `.notGranted`: El SDK no recopila ningún dato: los registros, las trazas y los eventos de RUM no se envían a Datadog.

    To change the tracking consent value after the SDK is initialized, use the `Datadog.set(trackingConsent:)` API call.
    
    The SDK changes its behavior according to the new value. For example, if the current tracking consent is `.pending`:
    - If changed to `.granted`, the SDK send all current and future data to Datadog;
    - If changed to `.notGranted`, the SDK wipe all current data and stop collecting any future data.

    Before data is uploaded to Datadog, it is stored in cleartext in the cache directory (`Library/Caches`) of your [application sandbox][6]. The cache directory cannot be read by any other app installed on the device.

    When writing your application, enable development logs to log to console all internal messages in the SDK with a priority equal to or higher than the provided level.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
Datadog.verbosityLevel = .debug
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```
DDDatadog.verbosityLevel = DDSDKVerbosityLevelDebug;
```
{{% /tab %}}
{{< /tabs >}}
3. El SDK de Datadog implementa los estándares [OpenTracing][8] y [OpenTelemetry][12]. Configure y habilite el  compartido de OpenTracing`Tracer` como `Tracer.shared()`:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogTrace

Trace.enable(
    with: Trace.Configuration(
        networkInfoEnabled: true
    )
)

let tracer = Tracer.shared()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDTraceConfiguration *configuration = [[DDTraceConfiguration alloc] init];
configuration.networkInfoEnabled = YES;

[DDTrace enableWith:configuration];

DDTracer *tracer = [Tracer shared];
```
{{% /tab %}}
{{< /tabs >}}
4. Instrumente su código utilizando los siguientes métodos:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
let span = tracer.startSpan(operationName: "<span_name>")
// do something you want to measure ...
// ... then, when the operation is finished:
span.finish()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> span = [tracer startSpan:@"<span_name>"];
// do something you want to measure ...
// ... then, when the operation is finished:
[span finish];
```
{{% /tab %}}
{{< /tabs >}}
5. (Opcional) - Establezca una relación padre-hijo entre sus tramos:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
let responseDecodingSpan = tracer.startSpan(
    operationName: "response decoding",
    childOf: networkRequestSpan.context // make it a child of `networkRequestSpan`
)
// ... decode HTTP response data ...
responseDecodingSpan.finish()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> responseDecodingSpan = [tracer startSpan:@"response decoding"
                                                            childOf:networkRequestSpan.context];
// ... decode HTTP response data ...
[responseDecodingSpan finish];
```
{{% /tab %}}
{{< /tabs >}}
6. (Opcional) - Proporcione etiquetas adicionales junto a su tramo:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.setTag(key: "http.url", value: url)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[span setTag:@"http.url" value:url];
```
{{% /tab %}}
{{< /tabs >}}
7. (Opcional) Adjunte un error a un tramo; puede hacerlo registrando la información del error utilizando los [campos de registro estándar de Open Tracing][9]:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.log(
    fields: [
        OTLogFields.event: "error",
        OTLogFields.errorKind: "I/O Exception",
        OTLogFields.message: "File not found",
        OTLogFields.stack: "FileReader.swift:42",
    ]
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[span log:@{
    @"event": @"error",
    @"error.kind": @"I/O Exception",
    @"message": @"File not found",
    @"stack": @"FileReader.swift:42",
}];
```
{{% /tab %}}
{{< /tabs >}}
8. (Opcional) Invalide una decisión de muestreo forzando que una traza se conserve o se descarte. Por ejemplo, conserve siempre la traza de una transacción crítica, o descarte siempre las trazas repetitivas e innecesarias.

    Para conservar manualmente una traza:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.keepTrace()
```
{{% /tab %}}
{{% tab "Objective-C" %}}
[span keepTrace];
{{% /tab %}}
{{< /tabs >}}

    To manually drop a trace:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.dropTrace()
```
{{% /tab %}}
{{% tab "Objective-C" %}}
[span dropTrace];
{{% /tab %}}
{{< /tabs >}}
    <div class="alert alert-danger">
        Always call <code>keepTrace()</code> or <code>dropTrace()</code> on a root span before child spans are created, and before any context propagation. Otherwise, the system can't ensure consistency, resulting in partial traces being ingested.
    </div>
9. (Opcional) Para distribuir trazas entre sus entornos, por ejemplo, desde el frontend al backend, puede hacerlo manualmente o utilizar la instrumentación automática. En ambos casos, puede optar por inyectar el contexto de la traza en todas las solicitudes o solo en las muestreadas. De forma predeterminada, se aplica un muestreo del 100%.

    * Para propagar manualmente la traza, inyecte el contexto del tramo en los encabezados `URLRequest`:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
var request: URLRequest = ... // the request to your API

let span = tracer.startSpan(operationName: "network request")
let traceContextInjection = ... // either `.all` or `.sampled`

let headersWriter = HTTPHeadersWriter(traceContextInjection: traceContextInjection)
tracer.inject(spanContext: span.context, writer: headersWriter)

for (headerField, value) in headersWriter.traceHeaderFields {
    request.addValue(value, forHTTPHeaderField: headerField)
}
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> span = [tracer startSpan:@"network request"];
DDTraceContextInjection traceContextInjection = ...; // either `DDTraceContextInjectionAll` or `DDTraceContextInjectionSampled`
DDHTTPHeadersWriter *headersWriter = [[DDHTTPHeadersWriter alloc] initWithTraceContextInjection:traceContextInjection];

NSError *error = nil;
[tracer inject:span.context
        format:OT.formatTextMap
    carrier:headersWriter
        error:&error];

for (NSString *key in headersWriter.traceHeaderFields) {
    NSString *value = headersWriter.traceHeaderFields[key];
    [request addValue:value forHTTPHeaderField:key];
}
```
{{% /tab %}}
{{< /tabs >}}
Esto establece encabezados de traza adicionales en su solicitud para que su backend pueda extraer la solicitud y continuar con la traza distribuida. Una vez finalizada la solicitud, llame a `span.finish()` dentro de un completion handler. Si su backend también está instrumentado con [Datadog APM & Distributed Tracing][10], la traza completa de principio a fin aparecerá en el panel de Datadog.

    * To automatically trace all network requests made to the given hosts, specify the `firstPartyHosts` array in the Trace configuration with `urlSessionTracking`. Each entry accepts a plain hostname (for example, `"example.com"`) or a wildcard pattern with a single `*` (for example, `"*.example.com"`):
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogTrace

Trace.enable(
    with: Trace.Configuration(
        urlSessionTracking: Trace.Configuration.URLSessionTracking(
            firstPartyHostsTracing: .trace(hosts: ["example.com", "api.yourdomain.com", "*.api.yourdomain.com"])
        )
    )
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogObjc;

DDTraceFirstPartyHostsTracing *firstPartyHosts = [DDTraceFirstPartyHostsTracing alloc] initWithHosts:@[@"example.com", @"api.yourdomain.com"]
                                                                                            sampleRate: 20];

DDTraceURLSessionTracking *urlSessionTracking = [DDTraceURLSessionTracking alloc] initWithFirstPartyHostsTracing:firstPartyHosts];
DDTraceConfiguration *configuration = [[DDTraceConfiguration] alloc] init];
[configuration setURLSessionTracking:urlSessionTracking];

[DDTrace enableWith:configuration];
```
{{% /tab %}}
{{< /tabs >}}
Esto rastrea automáticamente todas las solicitudes a los hosts `example.com` y `api.yourdomain.com` (por ejemplo, `https://api.yourdomain.com/v2/users` o `https://subdomain.example.com/image.png`).

    _(Optional)_ For **more accurate trace timings**, enable `URLSessionInstrumentation` for your delegate type:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
URLSessionInstrumentation.enableDurationBreakdown(
    with: .init(
        delegateClass: <YourSessionDelegate>.self
    )
)

let session = URLSession(
    configuration: .default,
    delegate: <YourSessionDelegate>(),
    delegateQueue: nil
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDURLSessionInstrumentationConfiguration *config = [[DDURLSessionInstrumentationConfiguration alloc] initWithDelegateClass:[<YourSessionDelegate> class]];
[DDURLSessionInstrumentation enableDurationBreakdownWithConfiguration:config];

NSURLSession *session = [NSURLSession sessionWithConfiguration:[NSURLSessionConfiguration defaultSessionConfiguration]
                                                        delegate:[[<YourSessionDelegate> alloc] init]
                                                    delegateQueue:nil];
```
{{% /tab %}}
{{< /tabs >}}

**Notas**:
- La auto-instrumentación de trazas utiliza swizzling de `URLSession` y es opcional. Si no especifica las configuraciones `urlSessionTracking` y `firstPartyHosts`, no se aplica el swizzling.
- El rastreo funciona automáticamente sin `URLSessionInstrumentation`, pero los tiempos de las trazas son más precisos después de habilitarlo.

## Recopilación por lotes {#batch-collection}

Todos los tramos se almacenan primero en el dispositivo local en lotes. Cada lote sigue la especificación de ingesta. Se envían periódicamente si la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

Los datos en el disco se descartarán automáticamente si se vuelven demasiado antiguos para garantizar que el SDK no utilice demasiado espacio en disco.

## Inicialización {#initialization}

Los siguientes atributos en `Trace.Configuration` se pueden usar al crear el Tracer:

| Método | Descripción |
|---|---|
| `bundleWithRumEnabled` | Establezca en `true` para permitir que los tramos se enriquezcan con la información de la RUM View actual. Esto le permite ver todos los tramos producidos durante el ciclo de vida de una Vista específica en el Explorador de RUM. |
| `customEndpoint` | Establezca la URL para enviar trazas a un servidor personalizado. |
| `eventMapper` | Configure el mapper para modificar los eventos de tramo antes de que se envíen. |
| `networkInfoEnabled` | Establezca en `true` para enriquecer las trazas con información de la conexión de red (estado de conectividad, tipo de conexión, nombre del operador móvil y más).|
| `sampleRate` | Establezca un valor `0-100` para definir el porcentaje de trazas a recopilar. |
| `service` | Establezca el valor para `service`. |
| `tags` | Establezca un par de etiquetas `<KEY>:<VALUE>` para añadir a los tramos creados por el Tracer. |
| `urlSessionTracking` | Establézcalo para configurar el rastreo automático de solicitudes de red. Define los hosts propios, la tasa de muestreo y la estrategia de inyección del contexto de rastreo. No establezca esto si ya está configurado por otra función como `RUM`. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/es/tracing/visualization/#trace
[2]: https://github.com/DataDog/dd-sdk-ios
[3]: https://docs.datadoghq.com/es/tracing/visualization/#spans
[6]: https://docs.datadoghq.com/es/account_management/api-app-keys/#client-tokens
[7]: https://docs.datadoghq.com/es/account_management/api-app-keys/#api-keys
[8]: https://opentracing.io
[9]: https://github.com/opentracing/specification/blob/master/semantic_conventions.md#log-fields-table
[10]: https://docs.datadoghq.com/es/tracing/
[11]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[12]: /es/tracing/trace_collection/custom_instrumentation/client-side/ios/otel
[13]: /es/real_user_monitoring/setup/install/?platform=ios#supported-versions