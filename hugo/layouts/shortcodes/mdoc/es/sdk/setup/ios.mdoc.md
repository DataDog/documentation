<!--
This partial contains setup instructions for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus aplicaciones para plataformas de Apple con el SDK de iOS de Datadog.

El SDK de iOS es compatible con el ecosistema de Apple, incluidos iOS, iPadOS, macOS, tvOS, watchOS y visionOS. Es compatible con [Real User Monitoring (RUM)][1], [Error Tracking][2], [Product Analytics][3] y [Session Replay][4]. Para conocer las versiones compatibles por plataforma, consulte [Versiones compatibles](#supported-versions).

## Requisitos previos {% #prerequisites %}

Antes de comenzar, necesita:
- Xcode 26 o posterior
- Un destino de implementación compatible con una plataforma de Apple (consulte [Versiones compatibles](#supported-versions) para conocer las versiones mínimas del sistema operativo por plataforma)
- Una cuenta de Datadog con RUM o Error Tracking habilitado

## Configuración {% #setup %}

**Elija su método de configuración:**

- **[Agentic Onboarding (en vista previa)][5]**: Utilice agentes de codificación de IA (Cursor, Claude Code) para instrumentar automáticamente su aplicación iOS con un solo prompt. El agente detecta la estructura de su proyecto y configura el SDK de RUM por usted.
- **Configuración manual** (a continuación): Siga las instrucciones para agregar y configurar manualmente el SDK de RUM en su aplicación iOS.

### Configuración manual {% #manual-setup %}

Para enviar datos de RUM desde su aplicación para plataformas de Apple a Datadog, complete los siguientes pasos.

{% stepper level="h4" %}

{% step title="Agregar las dependencias" %}
Agregue el SDK de iOS a su proyecto utilizando su administrador de paquetes preferido. Datadog recomienda usar Swift Package Manager (SPM).

**Nota**: Para aplicaciones de macOS, utilice Swift Package Manager con la versión 3.23.0 o posterior del SDK. CocoaPods y Carthage no son compatibles con macOS.

{% tabs %}
{% tab label="Swift Package Manager (SPM)" %}

Para integrar usando Swift Package Manager de Apple, agregue lo siguiente como una dependencia a su `Package.swift`:

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.17.0"))
```

En su proyecto, vincule las siguientes bibliotecas:

```
DatadogCore
DatadogRUM
```

{% /tab %}
{% tab label="CocoaPods" %}

Puede usar [CocoaPods][20] para instalar `dd-sdk-ios`:

```
pod 'DatadogCore'
pod 'DatadogRUM'
```


{% /tab %}
{% tab label="Carthage" %}

Puede usar [Carthage][21] para instalar `dd-sdk-ios`:

```
github "DataDog/dd-sdk-ios"
```

{% alert level="info" %}
Datadog no proporciona binarios de Carthage precompilados. Esto significa que Carthage compila el SDK desde el código fuente.
{% /alert %}

Para compilar e integrar el SDK, ejecute:

```
carthage bootstrap --use-xcframeworks --no-use-binaries
```

Después de compilar, agregue los siguientes XCFrameworks a su proyecto de Xcode (en la sección "Frameworks, Libraries, and Embedded Content"):

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogRUM.xcframework
```


{% /tab %}
{% /tabs %}
{% /step %}

{% step title="Inicializar el SDK" %}

En el fragmento de inicialización, establezca un nombre de entorno, un nombre de servicio y un token de cliente.

El SDK debe inicializarse lo antes posible en el ciclo de vida de la aplicación, específicamente en la devolución de llamada `application(_:didFinishLaunchingWithOptions:)` de `AppDelegate`. El `AppDelegate` es el punto de entrada principal de su aplicación que maneja los eventos del ciclo de vida de la aplicación. 

Inicializar aquí permite que el SDK capture correctamente todas las mediciones, incluida la duración del inicio de la aplicación. Para aplicaciones creadas con SwiftUI, puede usar `@UIApplicationDelegateAdaptor` para conectarse a `AppDelegate`.

**Nota**: En macOS, inicialice el SDK en su `NSApplicationDelegate`, lo antes posible, por ejemplo en `applicationWillFinishLaunching(_:)`. Para aplicaciones creadas con SwiftUI, use `@NSApplicationDelegateAdaptor`.

{% alert level="warning" %}
Inicializar el SDK en otro lugar (por ejemplo, más tarde durante la carga de la vista) puede resultar en telemetría inexacta o faltante, especialmente en relación con el rendimiento del inicio de la aplicación.
{% /alert %}

Para administrar la configuración compatible del SDK desde Datadog sin implementar una nueva versión de su aplicación, establezca el parámetro opcional `remoteConfiguration` en su ID de configuración remota. Para obtener más información, consulte [Remote Configuration][9].

Utilice un token de cliente para ayudar a proteger sus datos. El uso exclusivo de [claves de API de Datadog][6] para configurar la biblioteca `dd-sdk-ios` las expondría en el lado del cliente en el código de bytes de su aplicación iOS. Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][7].

{% site-region region="us" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

// Initialize Datadog SDK with your configuration
Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",  // From Datadog UI
    env: "<environment>",             // for example, "production", "staging"
    service: "<service name>",        // Your app's service name
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent  // GDPR compliance setting
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

// Initialize Datadog SDK with your configuration
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";  // Your app's service name
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];  // GDPR compliance setting
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .eu1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us3" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us3,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us5,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us1_fed,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us2_fed,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap2,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="uk1" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .uk1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

El SDK de iOS rastrea automáticamente las sesiones de usuario según las opciones que proporcione durante la inicialización del SDK. Para otros parámetros de inicialización, consulte [Configuración avanzada][10].

Puede ajustar la tasa de muestreo de la sesión con el parámetro `sessionSampleRate`, pero Datadog recomienda usar [filtros de retención][18] para controlar el volumen retenido. Para obtener más detalles, consulte [Administrar sesiones][19].

{% /step %}

{% step title="Configurar el consentimiento para el seguimiento (cumplimiento del RGPD)" %}

Para cumplir con el RGPD (obligatorio para las aplicaciones dirigidas a usuarios europeos), el SDK de iOS requiere el valor del consentimiento para el seguimiento durante la inicialización.

El ajuste `trackingConsent` puede ser uno de los siguientes valores:

1. `.pending`: El SDK de iOS comienza a recopilar y procesar los datos por lotes, pero no los envía a Datadog. El SDK de iOS espera el nuevo valor del consentimiento para el seguimiento para decidir qué hacer con los datos procesados por lotes.
2. `.granted`: El SDK de iOS comienza a recopilar los datos y los envía a Datadog.
3. `.notGranted`: El SDK de iOS no recopila ningún dato. No se envían registros, trazas ni eventos a Datadog.

Para **cambiar el valor de consentimiento de seguimiento** después de que el SDK de iOS se haya inicializado, utilice la llamada API `Datadog.set(trackingConsent:)`. El SDK de iOS cambia su comportamiento según el nuevo valor.

Por ejemplo, si el consentimiento de seguimiento actual es `.pending`:

- Si cambia el valor a `.granted`, el SDK de iOS envía todos los datos actuales y futuros a Datadog.
- Si cambia el valor a `.notGranted`, el SDK de iOS borra todos los datos actuales y no recopila datos futuros.
{% /step %}

{% step title="Habilitar RUM para comenzar a enviar datos" %}

Para configurar e iniciar RUM, consulte [Habilitar el módulo Datadog RUM](/real_user_monitoring/setup/enable_rum/?platform=ios).
{% /step %}

{% /stepper %}

## Enviar datos cuando el dispositivo está desconectado {% #sending-data-when-device-is-offline %}

El SDK de iOS mantiene la disponibilidad de los datos cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red o cuando la batería está baja, todos los eventos se almacenan primero en lotes en el dispositivo local. Los lotes se envían cuando la red está disponible y la batería es suficiente. Si falla el envío por red, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

**Nota**: Los datos en el disco se descartan automáticamente si son demasiado antiguos, lo que ayuda al SDK de iOS a evitar el uso excesivo de espacio en disco.

## Versiones compatibles {% #supported-versions %}

El SDK de iOS de Datadog es el único SDK para instrumentar Real User Monitoring en todas las plataformas de Apple: iOS, iPadOS, macOS, tvOS, watchOS y visionOS. Utilice esta sección para confirmar la versión mínima del SO, el administrador de dependencias y los módulos de Datadog disponibles para cada plataforma.

El SDK de RUM para iOS admite las siguientes plataformas y versiones:

| Plataforma | Compatible | Versión | Notas |
|--------|-------------|---------|-------|
| iOS | {% x/ %} | 15+ | |
| iPadOS | {% x/ %} | 15+ | |
| tvOS | {% x/ %} | 15+ | |
| visionOS | {% x/ %} | 1.0+ | |
| watchOS | {% x/ %} | 9+ | |
| macOS (Designed for iPad) | {% x/ %} | 15+ | |
| macOS (Catalyst) | parcialmente compatible | 12+ | Catalyst es compatible solo en modo de compilación, lo que significa que los objetivos de macOS se compilan, pero las funcionalidades del SDK podrían no funcionar para este objetivo. |
| macOS | {% x/ %} | 12+ | En vista previa. Requiere SDK 3.23.0 o posterior y Swift Package Manager. Consulte la sección de [soporte para macOS](#macos-support). |
| Linux | | n/a | |

### Compatibilidad de módulos por plataforma {% #module-support-by-platform %}

| Módulo | iOS | macOS | tvOS | watchOS | visionOS | Notas |
|--------|-----|-------|------|---------|----------|-------|
| DatadogCore | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogLogs | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogTrace | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogCrashReporting | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogRUM | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | watchOS: el seguimiento automático de vistas/acciones, el monitoreo de la tasa de fotogramas y la detección de advertencias de memoria no están disponibles. macOS: consulte la sección de [soporte para macOS](#macos-support) para conocer las diferencias. |
| DatadogFlags | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogProfiling | {% x/ %} | | {% x/ %} | | {% x/ %} | No disponible en watchOS y macOS. |
| DatadogSessionReplay | {% x/ %} | | | | | No disponible en macOS, tvOS, watchOS y visionOS. |
| DatadogWebViewTracking | {% x/ %} | {% x/ %} | | | {% x/ %} | No disponible en tvOS y watchOS. WebViewTracking requiere capacidades de renderizado de navegador que no están disponibles en estas plataformas. |

### Soporte para macOS {% #macos-support %}

{% alert level="info" %}
El soporte para macOS está en vista previa.
{% /alert %}

El SDK de iOS es compatible con aplicaciones nativas de macOS creadas con AppKit o SwiftUI, a partir de la versión 3.23.0 del SDK. La mayoría de las funciones funcionan igual que en iOS. Las diferencias principales son:

- Instale el SDK con Swift Package Manager. CocoaPods y Carthage no son compatibles con macOS.
- Session Replay y Profiling no están disponibles.
- Para rastrear vistas y acciones automáticamente, configure `appKitViewsPredicate` y `macOSActionsPredicate` cuando habilite RUM. Para obtener más detalles, consulte [Seguimiento de la navegación][23] y [Seguimiento de las interacciones de los usuarios][24].
- Las acciones rastreadas automáticamente se reportan con el tipo `click`, no `tap`.
- Después de que inicia la primera vista, los eventos como errores, recursos y acciones rastreadas mientras no hay ninguna vista activa se mantienen en una vista llamada `NoActiveView`. La opción `trackBackgroundEvents` no existe en macOS. Para obtener más detalles, consulte [Seguimiento de eventos en segundo plano][25].
- Las terminaciones de Watchdog, las advertencias de memoria, los fotogramas lentos y las tareas de carga en segundo plano no están disponibles.
- Las excepciones que AppKit captura no se reportan como fallas. Para obtener más detalles, consulte [Informes de fallas y aplicaciones que dejan de responder en macOS][26].

Estas opciones no existen en macOS:

- `uiKitViewsPredicate`
- `uiKitActionsPredicate`
- `swiftUIActionsPredicate`
- `trackBackgroundEvents`
- `trackWatchdogTerminations`
- `trackMemoryWarnings`
- `trackSlowFrames`
- `backgroundTasksEnabled`

Si las usa en código que también se compila para macOS, la compilación fallará. Swift no permite `#if` dentro de una lista de argumentos, así que establezca estas opciones como propiedades en un bloque `#if !os(macOS)` en lugar de pasarlas al inicializador, por ejemplo `configuration.trackBackgroundEvents = true`.

**Nota**: Las aplicaciones de Mac Catalyst y las aplicaciones de iPad que se ejecutan en una Mac están cubiertas por las filas de macOS (Catalyst) y macOS (Designed for iPad) en la tabla anterior, no por el soporte nativo de macOS.

### Xcode {% #xcode %}

El SDK se compila utilizando la versión más reciente de [Xcode][11], pero siempre es compatible con versiones anteriores hasta la [versión de Xcode mínima admitida][12] para el envío a la App Store.

### Gestores de dependencias {% #dependency-managers %}

El SDK de iOS admite los siguientes gestores de dependencias:

- Swift Package Manager
- CocoaPods
- Carthage

**Nota**: En macOS, solo se admite Swift Package Manager.

### Idiomas {% #languages %}

| Idioma | Versión |
|----------|---------|
| Swift | 6 |
| Objective-C | 2.0 |

### Instrumentación del framework de interfaz de usuario {% #ui-framework-instrumentation %}

| Framework | Automático | Manual |
|--------|-------|-------|
| UIKit | {% x/ %} | {% x/ %} |
| AppKit (macOS) | {% x/ %} | {% x/ %} |
| SwiftUI | {% x/ %} | {% x/ %} |

### Compatibilidad de red {% #network-compatibility %}

| Framework | Automático | Manual |
|--------|-------|-------|
| URLSession | {% x/ %} | {% x/ %} |
| [Alamofire][13] | {% x/ %} | {% x/ %} |
| [Apollo GraphQL][14] | {% x/ %} | {% x/ %} |
| [SDWebImage][15] | {% x/ %} | {% x/ %} |
| [OpenAPI Generator][16] | {% x/ %} | {% x/ %} |
| SwiftNIO | | |

### Dependencias {% #dependencies %}

El SDK de Datadog para iOS depende de las siguientes bibliotecas de terceros:

- [KSCrash][17] 2.5.1, utilizado por `DatadogCrashReporting`
- [opentelemetry-swift-core][22] 2.5.0, utilizado por `DatadogTrace`

[1]: /es/real_user_monitoring/
[2]: /es/error_tracking/
[3]: /es/product_analytics/
[4]: /es/session_replay/
[5]: /es/agentic_onboarding/?tab=realusermonitoring
[6]: /es/account_management/api-app-keys/#api-keys
[7]: /es/account_management/api-app-keys/#client-tokens
[9]: /es/real_user_monitoring/remote_configuration/
[10]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#initialization-parameters
[11]: https://developer.apple.com/xcode/
[12]: https://developer.apple.com/news/?id=fxu2qp7b
[13]: /es/real_user_monitoring/setup/additional_plugins/?platform=ios#alamofire
[14]: /es/real_user_monitoring/setup/additional_plugins/?platform=ios#apollo-graphql
[15]: /es/real_user_monitoring/setup/additional_plugins/?platform=ios#sdwebimage
[16]: /es/real_user_monitoring/setup/additional_plugins/?platform=ios#openapi-generator
[17]: https://github.com/kstenerud/KSCrash
[18]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[19]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[20]: https://cocoapods.org/
[21]: https://github.com/Carthage/Carthage
[22]: https://github.com/open-telemetry/opentelemetry-swift-core
[23]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#appkit
[24]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#appkit
[25]: /es/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios
[26]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#crash-and-app-hang-reporting-on-macos
