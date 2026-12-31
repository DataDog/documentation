---
description: Recopile registros de sus aplicaciones de iOS.
further_reading:
- link: https://github.com/DataDog/dd-sdk-ios
  tag: Código fuente
  text: Código fuente de dd-sdk-ios
- link: logs/explorer
  tag: Documentación
  text: Aprenda a explorar sus registros
title: Log Collection de iOS
---
## Descripción general {#overview}

Envíe registros a Datadog desde sus aplicaciones de iOS con la [biblioteca de registro del lado del cliente de Datadog `dd-sdk-ios`][1] y aproveche las siguientes funciones:

* Envíe registros a Datadog de forma nativa en formato JSON.
* Use atributos predeterminados y agregue atributos personalizados a cada registro enviado.
* Registre las direcciones IP reales del cliente y los User-Agents.
* Aproveche el uso optimizado de la red con envíos automáticos por lotes.

La biblioteca `dd-sdk-ios` es compatible con iOS 15 o posterior.

**Nota**: La biblioteca también es compatible con macOS 12 o posterior, en versión preliminar. En macOS, instálela con Swift Package Manager. Para obtener más detalles, consulte [Versiones compatibles][8].

## Configuración {#setup}

1. Declare la biblioteca como una dependencia según su administrador de paquetes. Se recomienda Swift Package Manager.

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}

Para integrar usando Swift Package Manager de Apple, agregue lo siguiente como una dependencia a su `Package.swift`:

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "2.0.0"))
```

En su proyecto, vincule las siguientes bibliotecas:

```
DatadogCore
DatadogLogs
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

Puede usar [CocoaPods][6] para instalar `dd-sdk-ios`:

```
pod 'DatadogCore'
pod 'DatadogLogs'
```

[6]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}

Puede usar [Carthage][7] para instalar `dd-sdk-ios`:

```
github "DataDog/dd-sdk-ios"
```

En Xcode, vincule los siguientes frameworks:

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogLogs.xcframework
```

[7]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}

2. Inicialice la biblioteca con el contexto de su aplicación y su [token de cliente de Datadog][2]. Por razones de seguridad, debe usar un token de cliente: no puede usar [claves de API de Datadog][3] para configurar la biblioteca `dd-sdk-ios`, ya que quedarían expuestas en el lado del cliente en el código de bytes del IPA de la aplicación de iOS.

Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][2].

{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .eu1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us3,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us5,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us1_fed,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us2_fed,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .ap1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .ap2,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .uk1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

Para cumplir con el reglamento GDPR, el SDK requiere el valor `trackingConsent` en la inicialización.
El `trackingConsent` puede ser uno de los siguientes valores:

- `.pending`: El SDK comienza a recopilar y procesar los datos por lotes, pero no los envía a Datadog. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos procesados por lotes.
- `.granted`: El SDK comienza a recopilar los datos y los envía a Datadog.
- `.notGranted`: El SDK no recopila ningún dato: los registros, los rastreos y los eventos de RUM no se envían a Datadog.

Para cambiar el valor de consentimiento de seguimiento después de que el SDK se haya inicializado, utilice la llamada API `Datadog.set(trackingConsent:)`.

El SDK cambia su comportamiento según el nuevo valor. Por ejemplo, si el consentimiento de seguimiento actual es `.pending`:

- Si se cambia a `.granted`, el SDK envía todos los datos actuales y futuros a Datadog;
- Si se cambia a `.notGranted`, el SDK borrará todos los datos actuales y dejará de recopilar cualquier dato futuro.

Antes de que los datos se carguen en Datadog, se almacenan en texto plano en el directorio de caché (`Library/Caches`) del [sandbox de su aplicación][6]. El directorio de caché no puede ser leído por ninguna otra aplicación instalada en el dispositivo.

Al escribir su aplicación, habilite los registros de desarrollo para registrar en la consola todos los mensajes internos del SDK con una prioridad igual o superior al nivel proporcionado.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
Datadog.verbosityLevel = .debug
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDDatadog.verbosityLevel = DDSDKVerbosityLevelDebug;
```
{{% /tab %}}
{{< /tabs >}}

3. Configure el `Logger`: <br>
**Nota**: Debe crear el logger *después* de llamar a `Logs.enable()`.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
let logger = Logger.create(
	with: Logger.Configuration(
		name: "<logger name>",
		networkInfoEnabled: true,
		remoteLogThreshold: .info,
		consoleLogFormat: .shortWith(prefix: "[iOS App] ")
	)
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDLoggerConfiguration *configuration = [[DDLoggerConfiguration alloc] init];
configuration.networkInfoEnabled = YES;
configuration.remoteLogThreshold = [DDLogLevel info];
configuration.printLogsToConsole = YES;

DDLogger *logger = [DDLogger createWithConfiguration:configuration];
```
{{% /tab %}}
{{< /tabs >}}

4. Envíe una entrada de registro personalizada directamente a Datadog con uno de los siguientes métodos:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
logger.debug("A debug message.")
logger.info("Some relevant information?")
logger.notice("Have you noticed?")
logger.warn("An important warning…")
logger.error("An error was met!")
logger.critical("Something critical happened!")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger debug:@"A debug message."];
[logger info:@"Some relevant information?"];
[logger notice:@"Have you noticed?"];
[logger warn:@"An important warning…"];
[logger error:@"An error was met!"];
[logger critical:@"Something critical happened!"];
```
{{% /tab %}}
{{< /tabs >}}

**Nota:** Para agregar un registro de iOS personalizado a una vista de RUM recién creada, asócielo mediante el método `viewDidAppear`. Si el registro se asocia antes de que ocurra `viewDidAppear`, como en `viewDidLoad`, queda asociado a la vista de RUM anterior, que técnicamente sigue siendo la vista activa.

5. (Opcional) Proporcione un mapa de `attributes` junto con su mensaje de registro para agregar atributos al registro emitido. Cada entrada del mapa se agrega como un atributo.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
logger.info("Clicked OK", attributes: ["context": "onboarding flow"])
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger info:@"Clicked OK" attributes:@{@"context": @"onboarding flow"}];
```
{{% /tab %}}
{{< /tabs >}}

## Registro avanzado {#advanced-logging}

### Inicialización {#initialization}

Los siguientes métodos en `Logger.Configuration` se pueden utilizar al inicializar el logger para enviar registros a Datadog:

| Método | Descripción |
|---|---|
| `Logger.Configuration.networkInfoEnabled` | Agregar `network.client.*` atributos a todos los registros. Los datos registrados de forma predeterminada son: `reachability` (`yes`, `no`, `maybe`), `available_interfaces` (`wifi`, `cellular` y más), `sim_carrier.name` (por ejemplo: `AT&T - US`), `sim_carrier.technology` (`3G`, `LTE` y más) y `sim_carrier.iso_country` (por ejemplo: `US`). |
| `Logger.Configuration.service` | Establecer el valor para el `service` [atributo estándar][4] adjunto a todos los registros enviados a Datadog. |
| `Logger.Configuration.consoleLogFormat` | Enviar registros a la consola del depurador. |
| `Logger.Configuration.remoteSampleRate` | Establecer la tasa de muestreo de los registros enviados a Datadog. |
| `Logger.Configuration.name` | Establecer el valor para el atributo `logger.name` adjunto a todos los registros enviados a Datadog. |

### Configuración global {#global-configuration}

Utilice los siguientes métodos para agregar o eliminar etiquetas y atributos de todos los registros enviados por un logger determinado.

#### Etiquetas globales {#global-tags}

##### Agregar etiquetas {#add-tags}

Utilice el método `addTag(withKey:value:)` para agregar etiquetas a todos los registros enviados por un logger específico:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds a tag "build_configuration:debug"
logger.addTag(withKey: "build_configuration", value: "debug")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger addTagWithKey:@"build_configuration" value:@"debug"];
```
{{% /tab %}}
{{< /tabs >}}

El `<TAG_VALUE>` debe ser un `String`.

##### Eliminar etiquetas {#remove-tags}

Utilice el método `removeTag(withKey:)` para eliminar etiquetas de todos los registros enviados por un logger específico:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes any tag starting with "build_configuration"
logger.removeTag(withKey: "build_configuration")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger removeTagWithKey:@"build_configuration"];
```
{{% /tab %}}
{{< /tabs >}}

Para obtener más información, consulte [Introducción a las etiquetas][5].

#### Atributos globales {#global-attributes}

##### Agregar atributos {#add-attributes}

De forma predeterminada, los siguientes atributos se agregan a todos los registros enviados por un logger:

* `http.useragent` y sus propiedades `device` y `OS` extraídas
* `network.client.ip` y sus propiedades geográficas extraídas (`country`, `city`)
* `logger.version`, versión del SDK de Datadog
* `logger.thread_name`, (`main`, `background`)
* `version`, versión de la aplicación del cliente extraída de `Info.plist`
* `environment`, el nombre del entorno utilizado para inicializar el SDK

Utilice el método `addAttribute(forKey:value:)` para agregar un atributo personalizado a todos los registros enviados por un logger específico:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds an attribute "device-model" with a string value for this logger instance.
logger.addAttribute(forKey: "device-model", value: UIDevice.current.model)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger addAttributeForKey:@"device-model" value:UIDevice.currentDevice.model];
```
{{% /tab %}}
{{< /tabs >}}

Los atributos se pueden agregar globalmente en todas las instancias de Logs (por ejemplo, nombre del servicio y entorno) utilizando:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds an attribute "device-model" with a string value in all Logs instances.
Logs.addAttribute(forKey: "device-model", value: UIDevice.current.model)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[Logs addAttributeForKey:@"device-model" value:UIDevice.currentDevice.model];
```
{{% /tab %}}
{{< /tabs >}}

El `<ATTRIBUTE_VALUE>` puede ser cualquier cosa que cumpla con `Encodable`, como `String`, `Date`, un modelo de datos `Codable` personalizado y más.

##### Eliminar atributos {#remove-attributes}

Utilice el método `removeAttribute(forKey:)` para eliminar un atributo personalizado de todos los registros enviados por un logger específico:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes the attribute "device-model" from all further logs sent from this logger instance.
logger.removeAttribute(forKey: "device-model")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger removeAttributeForKey:@"device-model"];
```
{{% /tab %}}
{{< /tabs >}}

Para eliminar un atributo global de todas las instancias de Logs:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes the attribute "device-model" from all further logs sent from all logger instances.
Logs.removeAttribute(forKey: "device-model")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[Logs removeAttributeForKey:@"device-model"];
```
{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-ios
[2]: /es/account_management/api-app-keys/#client-tokens
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/logs/processing/attributes_naming_convention/
[5]: /es/getting_started/tagging/
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[8]: /es/real_user_monitoring/setup/install/?platform=ios#supported-versions