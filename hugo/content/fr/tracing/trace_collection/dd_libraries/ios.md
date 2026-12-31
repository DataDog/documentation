---
aliases:
- /fr/tracing/setup_overview/setup/ios/
- /fr/tracing/setup/ios/
- /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/ios
code_lang: ios
code_lang_weight: 90
description: Recueillez des traces à partir de vos applications iOS.
further_reading:
- link: https://github.com/DataDog/dd-sdk-ios
  tag: Code source
  text: Code source de dd-sdk-ios
- link: tracing/visualization/
  tag: Documentation
  text: Explorer vos services, ressources et traces
title: Traçage des applications iOS
type: multi-code-lang
---
Envoyez des [traces][1] vers Datadog depuis vos applications iOS avec le [SDK client `dd-sdk-ios` de Datadog][2] et tirez parti des fonctionnalités suivantes :

* Créez des [spans][3] personnalisés pour diverses opérations dans votre application.
* Envoyez des logs pour chaque span individuellement.
* Utilisez des attributs par défaut et ajoutez des attributs personnalisés à chaque span.
* Tirez parti d'une utilisation réseau optimisée avec des envois groupés automatiques.

<div class="alert alert-info">Datadog facture les spans <strong>ingérés et indexés</strong> envoyés depuis vos applications iOS, mais ne facture pas les appareils sous-jacents. En savoir plus dans la <a href="/account_management/billing/apm_tracing_profiler/">documentation de facturation APM</a>.</div>

**Remarque** : La bibliothèque `dd-sdk-ios` prend également en charge macOS 12 ou version ultérieure, en version Preview. Sur macOS, installez-la avec Swift Package Manager. Pour plus de détails, consultez [Versions prises en charge][13].

## Configuration {#setup}

1. Déclarez la bibliothèque comme dépendance en fonction de votre gestionnaire de paquets. Swift Package Manager (SPM) est recommandé.
{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}
Pour effectuer l'intégration à l'aide de Swift Package Manager d'Apple, ajoutez ce qui suit en tant que dépendance à votre `Package.swift` :

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.17.0"))
```

Dans votre projet, associez les bibliothèques suivantes :

```
DatadogCore
DatadogTrace
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

Vous pouvez utiliser [CocoaPods][4] pour installer `dd-sdk-ios` :

```
pod 'DatadogCore'
pod 'DatadogTrace'
```

[4]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}
Vous pouvez utiliser [Carthage][5] pour installer `dd-sdk-ios` :

```
github "DataDog/dd-sdk-ios"
```

Dans Xcode, associez les frameworks suivants :

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogTrace.xcframework
```

[5]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}
2. Initialisez la bibliothèque avec le contexte de votre application et votre [jeton client Datadog][2]. Pour des raisons de sécurité, vous devez utiliser un jeton client : vous ne pouvez pas utiliser de [clés d'API Datadog][3] pour configurer la bibliothèque `dd-sdk-ios`, car elles seraient exposées côté client dans le bytecode du fichier IPA de l'application iOS.

    Pour plus d'informations sur la configuration d'un jeton client, consultez la [documentation sur le jeton client][2].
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
Pour être conforme au RGPD, le SDK nécessite la valeur `trackingConsent` lors de l'initialisation.
Le `trackingConsent` peut prendre l'une des valeurs suivantes :
    - `.pending` : le SDK commence à collecter et à regrouper les données, mais ne les envoie pas à Datadog. Le SDK attend la nouvelle valeur du consentement au suivi pour décider quoi faire des données regroupées.
    - `.granted` : le SDK commence à collecter les données et les envoie à Datadog.
    - `.notGranted` : le SDK ne collecte aucune donnée : les logs, les traces et les événements RUM ne sont pas envoyés à Datadog.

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
3. Le SDK Datadog implémente les normes [OpenTracing][8] et [OpenTelemetry][12]. Configurez et activez le `Tracer` OpenTracing partagé en tant que `Tracer.shared()` :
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
4. Instrumentez votre code en utilisant les méthodes suivantes :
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
5. (Facultatif) - Définissez une relation parent-enfant entre vos spans :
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
6. (Facultatif) - Fournissez des tags supplémentaires avec votre span :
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
7. (Facultatif) Attachez une erreur à un span - vous pouvez le faire en consignant les informations d'erreur à l'aide des [champs de log Open Tracing standard][9] :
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
8. (Facultatif) Remplacez une décision d'échantillonnage en forçant la conservation ou l'abandon d'une trace. Par exemple, conservez toujours la trace d'une transaction critique, ou abandonnez toujours les traces répétitives inutiles.

    Pour conserver manuellement une trace :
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
9. (Facultatif) Pour distribuer les traces entre vos environnements, par exemple du frontend au backend, vous pouvez le faire manuellement ou utiliser l'auto-instrumentation. Dans les deux cas, vous pouvez choisir d'injecter le contexte de trace dans toutes les requêtes ou uniquement dans celles échantillonnées. Un échantillonnage de 100 % est appliqué par défaut.

    * Pour propager manuellement la trace, injectez le contexte de span dans les en-têtes `URLRequest` :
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
Cela définit des en-têtes de traçage supplémentaires sur votre requête afin que votre backend puisse extraire la requête et poursuivre le traçage distribué. Une fois la requête terminée, appelez `span.finish()` dans un gestionnaire de fin. Si votre backend est également instrumenté avec [Datadog APM & Distributed Tracing][10], la trace complète de bout en bout apparaît dans le dashboard Datadog.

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
Cela trace automatiquement toutes les requêtes vers les hôtes `example.com` et `api.yourdomain.com` (par exemple, `https://api.yourdomain.com/v2/users` ou `https://subdomain.example.com/image.png`).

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

**Remarques** :
- L'auto-instrumentation du traçage utilise le swizzling `URLSession` et doit être activée explicitement. Si vous ne spécifiez pas les configurations `urlSessionTracking` et `firstPartyHosts`, le swizzling n'est pas appliqué.
- Le traçage fonctionne automatiquement sans `URLSessionInstrumentation`, mais les durées des traces sont plus précises après son activation.

## Collecte par lots {#batch-collection}

Tous les spans sont d'abord stockés sur l'appareil local par lots. Chaque lot suit la spécification d'ingestion. Ils sont envoyés périodiquement si le réseau est disponible et que la batterie est suffisamment chargée pour garantir que le SDK Datadog ne nuit pas à l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Ce qui signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue.

Les données stockées sont automatiquement supprimées si elles sont trop anciennes pour limiter l'espace utilisé par le SDK.

## Initialisation {#initialization}

Les attributs suivants dans `Trace.Configuration` peuvent être utilisés lors de la création du Tracer :

| Méthode | Description |
|---|---|
| `bundleWithRumEnabled` | Définissez sur `true` pour permettre aux spans d'être enrichis avec les informations de la vue RUM actuelle. Cela vous permet de voir tous les spans produits pendant la durée de vie d'une vue spécifique dans l'explorateur RUM. |
| `customEndpoint` | Définissez l'URL pour envoyer les traces vers un serveur personnalisé. |
| `eventMapper` | Définissez le mapper pour modifier les événements des spans avant leur envoi. |
| `networkInfoEnabled` | Définissez sur `true` pour enrichir les traces avec des informations sur la connexion réseau (statut de connectivité, type de connexion, nom de l'opérateur mobile, etc.).|
| `sampleRate` | Définissez une valeur `0-100` pour déterminer le pourcentage de traces à collecter. |
| `service` | Définissez la valeur pour le `service`. |
| `tags` | Définissez une paire `<KEY>:<VALUE>` de tags à ajouter aux spans créés par le Tracer. |
| `urlSessionTracking` | Définissez-le pour configurer le traçage automatique des requêtes réseau. Il définit les hôtes de première partie, le taux d'échantillonnage et la stratégie d'injection du contexte de trace. Ne définissez pas ceci s'il est déjà configuré par une autre fonctionnalité comme `RUM`. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/fr/tracing/visualization/#trace
[2]: https://github.com/DataDog/dd-sdk-ios
[3]: https://docs.datadoghq.com/fr/tracing/visualization/#spans
[6]: https://docs.datadoghq.com/fr/account_management/api-app-keys/#client-tokens
[7]: https://docs.datadoghq.com/fr/account_management/api-app-keys/#api-keys
[8]: https://opentracing.io
[9]: https://github.com/opentracing/specification/blob/master/semantic_conventions.md#log-fields-table
[10]: https://docs.datadoghq.com/fr/tracing/
[11]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[12]: /fr/tracing/trace_collection/custom_instrumentation/client-side/ios/otel
[13]: /fr/real_user_monitoring/setup/install/?platform=ios#supported-versions