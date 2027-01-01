---
aliases:
- /es/feature_flags/setup/ios/
description: Configure Datadog Feature Flags para aplicaciones iOS y tvOS.
further_reading:
- link: /feature_flags/client/
  tag: Documentación
  text: Feature Flags del lado del cliente
- link: /real_user_monitoring/ios/
  tag: Documentación
  text: Monitoreo de iOS y tvOS
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: Guía
  text: Proxy para el tráfico del SDK de Feature Flag
title: Feature Flags para iOS y tvOS
---
## Descripción general {#overview}

Esta página describe cómo instrumentar su aplicación iOS o tvOS con el SDK de Feature Flags de Datadog. Los marcadores de Datadog proporcionan una forma unificada de controlar de forma remota la disponibilidad de funciones en su aplicación, experimentar de forma segura y ofrecer nuevas experiencias con confianza.

Esta guía explica cómo instalar y habilitar el SDK, crear y usar un `FlagsClient`, y configurar opciones avanzadas.

## Instalación {#installation}

Declare `DatadogFlags` como una dependencia en su proyecto. El método de instalación recomendado es Swift Package Manager (SPM).

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}
Para instalar el SDK de Feature Flags de Datadog usando Swift Package Manager de Apple, agregue lo siguiente como una dependencia a su archivo `Package.swift`:

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
{{< /code-block >}}

En su proyecto, vincule las siguientes bibliotecas:

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}
{{% /tab %}}

{{% tab "CocoaPods" %}}
Para instalar el SDK de Feature Flags de Datadog usando [CocoaPods][1], declare los siguientes pods en su `Podfile`:

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}

[1]: https://cocoapods.org/
{{% /tab %}}

{{% tab "Carthage" %}}
Para instalar el SDK de Feature Flags de Datadog usando [Carthage][1], agregue `dd-sdk-ios` a su `Cartfile`:

{{< code-block lang="swift" >}}
github "DataDog/dd-sdk-ios"
{{< /code-block >}}

**Nota**: Datadog no proporciona binarios de Carthage precompilados. Esto significa que Carthage compila el SDK desde el código fuente. Para compilar e integrar el SDK, ejecute:

{{< code-block lang="bash" >}}
carthage bootstrap --use-xcframeworks --no-use-binaries
{{< /code-block >}}

Después de compilar, agregue los siguientes XCFrameworks a su proyecto de Xcode (en la sección {{< ui >}}Frameworks, Libraries, and Embedded Content{{< /ui >}}):

{{< code-block lang="swift" >}}
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogFlags.xcframework
{{< /code-block >}}

[1]: https://github.com/Carthage/Carthage
{{% /tab %}}
{{< /tabs >}}

## Inicializar el SDK {#initialize-the-sdk}

Inicialice Datadog lo antes posible en el ciclo de vida de su aplicación, normalmente en `application(_:didFinishLaunchingWithOptions:)` (o con `@UIApplicationDelegateAdaptor` para aplicaciones SwiftUI). Esto garantiza que todas las evaluaciones de marcador y la telemetría se capturen correctamente. Para crear un token de cliente, consulte [Client tokens][2].

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)
```

## Habilitar marcadores {#enable-flags}

Después de inicializar Datadog, habilite `Flags` para adjuntarlo a la instancia actual del SDK de Datadog para iOS y prepararse para la creación del cliente y la evaluación de marcadores:

{{< code-block lang="swift" >}}
import DatadogFlags

Flags.enable()
{{< /code-block >}}

También puede pasar un objeto de configuración; consulte [Configuración avanzada](#advanced-configuration).

## Crear y recuperar un cliente {#create-and-retrieve-a-client}

Cree un cliente una vez, normalmente durante el inicio de la aplicación:

{{< code-block lang="swift" >}}
FlagsClient.create() // Creates the default client
{{< /code-block >}}

Recupere el mismo cliente en cualquier parte de su aplicación:

{{< code-block lang="swift" >}}
let flagsClient = FlagsClient.shared() // Retrieves the "default" client
{{< /code-block >}}

También puede crear y recuperar varios clientes proporcionando el parámetro `name`:

{{< code-block lang="swift" >}}
FlagsClient.create(name: "checkout")
let flagsClient = FlagsClient.shared(named: "checkout")
{{< /code-block >}}

<div class="alert alert-info">Si ya existe un cliente con el nombre proporcionado, se reutiliza la instancia existente.</div>

## Establezca el contexto de evaluación {#set-the-evaluation-context}

Defina a quién o a qué se aplica la evaluación del marcador mediante un `FlagsEvaluationContext`. El contexto de evaluación incluye información del usuario o de la sesión utilizada para determinar qué variaciones de los marcadores deben devolverse. Llame a este método antes de evaluar los marcadores para garantizar una segmentación adecuada.

<div class="alert alert-warning">Datadog Feature Flags requiere que los atributos del contexto de evaluación sean valores primitivos planos: cadenas, números y booleanos. No pase objetos o arreglos anidados. Si el contexto contiene uno, la solicitud de asignación de flag falla y los flags devuelven sus valores predeterminados. Para otros límites, consulte <a href="/feature_flags/concepts/evaluation_context/#attribute-limits">Límites de atributos</a>.</div>

{{< code-block lang="swift" >}}
flagsClient.setEvaluationContext(
    FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: [
            "email": .string("user@example.com"),
            "tier":  .string("premium")
        ]
    )
)
{{< /code-block >}}

Este método obtiene las asignaciones de los marcadores del servidor de forma asíncrona. Al proporcionar una devolución de llamada de finalización opcional o utilizar la variante async/await, puede manejar el resultado de la evaluación del contexto:

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(evaluationContext)
    // Context set successfully
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

## Evalúe marcadores {#evaluate-flags}

Después de crear el `FlagsClient` y establecer su contexto de evaluación, puede comenzar a leer los valores de los marcadores en toda su app. La evaluación de marcadores es _local e instantánea_: el SDK utiliza datos almacenados en caché localmente, por lo que no se producen solicitudes de red al evaluar marcadores. Esto hace que las evaluaciones sean seguras para realizarse en el hilo principal.

Cada marcador se identifica mediante una _clave_ (una cadena única) y se puede evaluar con un _getter tipado_ que devuelve un valor del tipo esperado. Si el marcador no existe o no se puede evaluar, el SDK devuelve el valor predeterminado proporcionado.

### Marcadores booleanos {#boolean-flags}

Utilice `getBooleanValue(key:defaultValue:)` para Feature Flags que representen condiciones de encendido/apagado o verdadero/falso. Por ejemplo:

{{< code-block lang="swift" >}}
let isNewCheckoutEnabled = flagsClient.getBooleanValue(
    key: "checkout.new",
    defaultValue: false
)

if isNewCheckoutEnabled {
    showNewCheckoutFlow()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### Marcadores de cadena {#string-flags}

Utilice `getStringValue(key:defaultValue:)` para Feature Flags que seleccionen entre múltiples variantes o cadenas de configuración. Por ejemplo:

{{< code-block lang="swift" >}}
let theme = flagsClient.getStringValue(
    key: "ui.theme",
    defaultValue: "light"
)

switch theme {
case "light":
    setLightTheme()
case "dark":
    setDarkTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### Marcadores de tipo entero y doble{#integer-and-double-flags}

Para Feature Flags numéricos, utilice `getIntegerValue(key:defaultValue:)` o `getDoubleValue(key:defaultValue:)`. Estos son apropiados cuando una funcionalidad depende de un parámetro numérico como un límite, porcentaje o multiplicador:

{{< code-block lang="swift" >}}
let maxItems = flagsClient.getIntegerValue(
    key: "cart.items.max",
    defaultValue: 20
)

let priceMultiplier = flagsClient.getDoubleValue(
    key: "pricing.multiplier",
    defaultValue: 1.0
)
{{< /code-block >}}

### Marcadores de objeto {#object-flags}

Para datos estructurados o similares a JSON, utilice `getObjectValue(key:defaultValue:)`. Este método devuelve un `AnyValue`, que puede representar primitivos, arreglos o diccionarios. Los marcadores de objeto son útiles para escenarios de Remote Configuration donde se deben proporcionar múltiples propiedades juntas. Por ejemplo:

{{< code-block lang="swift" >}}
let config = flagsClient.getObjectValue(
    key: "ui.config",
    defaultValue: .dictionary([
        "color": .string("#00A3FF"),
        "fontSize": .integer(14)
    ])
)
{{< /code-block >}}

### Detalles de evaluación de marcadores {#flag-evaluation-details}

Cuando necesite algo más que el valor del marcador, utilice las API `get<Type>Details`. Estos métodos devuelven tanto el valor evaluado como los metadatos que explican la evaluación:

* `getBooleanDetails(key:defaultValue:) -> FlagDetails<Bool>`
* `getStringDetails(key:defaultValue:) -> FlagDetails<String>`
* `getIntegerDetails(key:defaultValue:) -> FlagDetails<Int>`
* `getDoubleDetails(key:defaultValue:) -> FlagDetails<Double>`
* `getObjectDetails(key:defaultValue:) -> FlagDetails<AnyValue>`

Por ejemplo:

{{< code-block lang="swift" >}}
let details = flagsClient.getStringDetails(
    key: "paywall.layout",
    defaultValue: "control"
)

print(details.value)    // Evaluated value (for example: "A", "B", or "control")
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Description of why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.error)    // The error that occurred during evaluation, if any
{{< /code-block >}}

Los detalles del marcador pueden ayudarle a depurar el comportamiento de evaluación y a entender por qué un usuario recibió un valor determinado.

## Observe los cambios de estado {#observe-state-changes}

<div class="alert alert-info">La observación de estado con <code>FlagsClient.state</code> está disponible en <code>dd-sdk-ios</code> 3.11.0 y versiones posteriores.</div>

Utilice `flagsClient.state` para verificar si un `FlagsClient` está listo para evaluar marcadores y para reaccionar cuando su estado cambie. Los cambios de estado ocurren cuando usted llama a `setEvaluationContext` y el SDK obtiene las asignaciones para ese contexto.

{{< code-block lang="swift" >}}
final class FeatureFlagStateObserver: FlagsStateListener {
    func flagsStateDidChange(_ newState: FlagsClientState) {
        switch newState {
        case .notReady:
            // The client has not loaded assignments yet.
            break
        case .reconciling:
            // The client is fetching assignments for a context change.
            break
        case .ready:
            // Assignments are loaded and available for evaluation.
            break
        case .stale:
            // Cached assignments are available, but the latest fetch failed.
            break
        case .error:
            // No assignments are available for evaluation.
            break
        }
    }
}

let observer = FeatureFlagStateObserver()
flagsClient.state.addListener(observer)

let currentState = flagsClient.state.currentState
{{< /code-block >}}

Mantenga una referencia fuerte al oyente durante todo el tiempo que desee recibir actualizaciones. El oyente recibe el estado actual cuando se registra, y luego recibe los cambios de estado futuros.

## Usar con OpenFeature {#use-with-openfeature}

Los ejemplos anteriores utilizan la API de `FlagsClient` de Datadog directamente. Si prefiere la API estándar de [OpenFeature](https://openfeature.dev/), Datadog ofrece un proveedor de OpenFeature para iOS que envuelve `FlagsClient` y lo expone a través de `OpenFeatureAPI.shared`. Los mismos datos de los marcadores se sirven a través de cualquiera de las dos interfaces; elija la API que mejor se adapte a su aplicación.

<div class="alert alert-info">El puente de OpenFeature para iOS (<a href="https://github.com/DataDog/dd-openfeature-provider-swift"><code>dd-openfeature-provider-swift</code></a>) está disponible para su uso como un paquete anterior a la versión 1.0. Hasta que alcance la versión 1.0, las actualizaciones de versión pueden incluir cambios importantes. Utilice esta sección para integrar a través de OpenFeature; utilice <code>FlagsClient</code> directamente para obtener la interfaz de API de iOS más estable.</div>

### Instale el proveedor de OpenFeature {#install-the-openfeature-provider}

Instale el proveedor con Swift Package Manager. Agregue `dd-openfeature-provider-swift` a su `Package.swift`:

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/DataDog/dd-openfeature-provider-swift.git", "0.4.0"..<"0.5.0")
{{< /code-block >}}

Vincule el producto `DatadogOpenFeatureProvider` a su objetivo de aplicación. El proveedor 0.4.0 depende de OpenFeature Swift SDK `>= 0.7.1, < 0.8.0` y de Datadog SDK `>= 3.24.0, < 4.0.0`, y requiere Xcode 26 o posterior. Si su aplicación también declara cualquiera de los SDK directamente, su requisito de versión debe superponerse con estos rangos.

Para instalar el proveedor con CocoaPods, permanezca en la versión 0.3.0 del proveedor y siga la [guía de instalación del proveedor 0.3.0][8].

### Inicialice OpenFeature {#initialize-openfeature}

Inicialice Datadog y habilite los marcadores como se muestra en [Inicialice el SDK](#initialize-the-sdk). Luego, cree un `DatadogProvider` y regístrelo con `OpenFeatureAPI.shared`:

```swift
import DatadogCore
import DatadogFlags
import DatadogOpenFeatureProvider
import OpenFeature

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)

let flagsConfiguration = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: flagsConfiguration)

let context = ImmutableContext(targetingKey: "user-123")
let provider = DatadogProvider()
await OpenFeatureAPI.shared.setProviderAndWait(provider: provider, initialContext: context)
```

`setProviderAndWait` es `async` y no genera excepciones. Después de que regrese, el proveedor estará listo y las evaluaciones de marcadores utilizarán valores almacenados en caché.

### Establezca el contexto de evaluación {#set-the-evaluation-context-1}

El contexto de evaluación identifica a quién o a qué se aplica la evaluación del marcador. Páselo durante el registro del proveedor, como se muestra arriba, o actualícelo más tarde:

{{< code-block lang="swift" >}}
let updatedContext = ImmutableContext(
    targetingKey: "user-123",
    structure: ImmutableStructure(attributes: [
        "email": Value.string("user@example.com"),
        "tier":  Value.string("premium")
    ])
)

await OpenFeatureAPI.shared.setEvaluationContextAndWait(evaluationContext: updatedContext)
{{< /code-block >}}

La `targetingKey` es el sujeto de aleatorización para los despliegues porcentuales: la misma clave siempre recibe la misma variante para un marcador determinado.

### Evalúe marcadores {#evaluate-flags-1}

Recupere el cliente global de OpenFeature y llame a los getters tipados:

{{< code-block lang="swift" >}}
let client = OpenFeatureAPI.shared.getClient()

let isNewCheckoutEnabled = client.getBooleanValue(key: "checkout.new", defaultValue: false)

let theme = client.getStringValue(key: "ui.theme", defaultValue: "light")

let maxItems = client.getIntegerValue(key: "cart.items.max", defaultValue: 20)

let priceMultiplier = client.getDoubleValue(key: "pricing.multiplier", defaultValue: 1.0)

let config = client.getObjectValue(
    key: "ui.config",
    defaultValue: Value.structure([
        "color": Value.string("#00A3FF"),
        "fontSize": Value.integer(14)
    ])
)
{{< /code-block >}}

Las evaluaciones son sincrónicas y seguras de realizar en el hilo principal; leen desde la caché local del SDK y no realizan solicitudes de red. Tenga en cuenta que `getIntegerValue` devuelve `Int64`; conviértalo a `Int` en el sitio de la llamada si es necesario.

### Detalles de evaluación de marcadores {#flag-evaluation-details-1}

Utilice los métodos `get<Type>Details` cuando necesite el motivo, la variante o cualquier error de evaluación además del valor:

{{< code-block lang="swift" >}}
let details = client.getStringDetails(key: "paywall.layout", defaultValue: "control")

print(details.value)    // Evaluated value
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Reason (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.errorCode) // Error code, if evaluation failed
{{< /code-block >}}

### Observe eventos del proveedor {#observe-provider-events}

<div class="alert alert-info">La observación de eventos del proveedor para el proveedor OpenFeature de Datadog está disponible en <code>dd-openfeature-provider-swift</code> 0.2.0 o posterior. La versión 0.2.0 depende de <code>dd-sdk-ios</code> 3.13.0 o posterior.</div>

Use `OpenFeatureAPI.shared.observe()` para reaccionar a los eventos del proveedor OpenFeature. El proveedor OpenFeature de Datadog emite `.ready`, `.stale` y `.error` según el estado del `FlagsClient` subyacente. El SDK de OpenFeature también puede emitir eventos de ciclo de vida como `.reconciling` y `.contextChanged` cuando cambia el contexto de evaluación.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature

final class FeatureFlagEventObserver {
    private var cancellable: AnyCancellable?

    func startObserving() {
        cancellable = OpenFeatureAPI.shared.observe().sink { event in
            switch event {
            case .ready:
                // The provider is ready to evaluate flags.
                break
            case .stale:
                // Cached assignments are available, but they may be out of date.
                break
            case .error:
                // The provider cannot evaluate flags.
                break
            case .reconciling:
                // The provider is reconciling after a context change.
                break
            case .contextChanged:
                // The context change completed.
                break
            case .configurationChanged:
                // The provider configuration changed.
                break
            }
        }
    }
}
{{< /code-block >}}

### Registre las exposiciones en su propio almacén de datos {#record-exposures-in-your-own-data-store}

Utilice `ExposureHook` de `DatadogOpenFeatureProvider` para registrar las exposiciones en su propio almacén de datos o canalización de análisis. Llama a su código después de cada evaluación de flag con la misma decisión de exposición que utiliza el proveedor para Datadog. Para dejar de enviar exposiciones a Datadog, establezca `trackExposures` en `false` en el `Flags.Configuration` que pasa a `Flags.enable(with:)`. Consulte [Registrar exposiciones de Feature Flag en su propio almacén de datos][7] para conocer los requisitos mínimos del SDK y otros detalles.

## Controle la telemetría de evaluación de flags y la participación en experimentos {#control-flag-evaluation-telemetry-and-experiment-participation}

La exclusión de la telemetría de evaluación de flags requiere la versión `3.21.0` o posterior de `dd-sdk-ios`. La exclusión de Experimentation requiere la versión `3.22.0` o posterior. Ambos controles son independientes y están deshabilitados de forma predeterminada. Consulte [Exclusión de la evaluación de flags y Experimentation][3] para conocer los conceptos compartidos.

### Controle la telemetría de evaluación de flags {#control-flag-evaluation-telemetry}

En la versión `3.21.0` o posterior, habilite la exclusión de telemetría al crear el cliente. Proporcione la preferencia del usuario como Boolean `true`:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true
))
let context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "dd_evaluation_telemetry_opt_out": .bool(true)
])
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

La actualización de contexto más reciente suprime la telemetría de inmediato, incluso durante una actualización de asignación pendiente o fallida. El control también suprime la telemetría mientras la política almacenada en caché inicial es desconocida. No elimina los eventos registrados previamente ni las anotaciones RUM.

### Configure el cliente {#configure-the-client}

Después de inicializar Datadog y habilitar Flags, configure ambos controles cuando cree el cliente por primera vez. El siguiente ejemplo requiere la versión `3.22.0` o posterior. Suprime la telemetría de evaluación de flags y excluye inmediatamente al usuario de las asignaciones de experimentos:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true,
    experimentationOptOutMode: .immediate
))

let preferenceTimestamp = "2026-10-30T12:00:00Z" // Use the user's stored preference.
var context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "tier": .string("premium"),
    "dd_evaluation_telemetry_opt_out": .bool(true),
    "dd_experimentation_opt_out_at": .string(preferenceTimestamp)
])

try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

Ejecute la llamada asíncrona desde una función async y maneje los errores utilizando la experiencia predeterminada de la aplicación. Configure un cliente existente en su sitio de creación original; volver a crearlo con el mismo nombre conserva su configuración original.

Cuando está habilitada, la exclusión de la evaluación de flags suprime los nuevos eventos de evaluación, los conteos agregados y las anotaciones automáticas de flags en RUM. Solo el valor Boolean `true` activa el atributo de contexto. No cambia los valores de los flags ni suprime las exposiciones a experimentos, y no elimina la telemetría registrada anteriormente.

La versión `3.22.0` añade `FlagsError.invalidContext` y `FlagEvaluationError.invalidContext`. Actualice las instrucciones switch exhaustivas para el manejo de errores al realizar la actualización.

### Elija una política de experimentación {#choose-an-experimentation-policy}

| Modo | Comportamiento con una marca de tiempo de exclusión válida |
| --- | --- |
| `.disabled` | Ignore la marca de tiempo. Esta es la opción predeterminada. |
| `.immediate` | Excluya todas las asignaciones de experimentos. Las asignaciones de features habituales siguen estando disponibles. |
| `.futureExperimentsOnly` | Excluya las asignaciones activadas en la marca de tiempo o después de ella, o que no tengan metadata de activación. Las asignaciones anteriores siguen siendo elegibles. |

El modo de solo experimentos futuros verifica el momento de activación de la asignación, no la inscripción previa. Una asignación anterior puede asignar a un usuario por primera vez. Ambos modos habilitados surten efecto de inmediato; una marca de tiempo futura no programa un cambio de preferencia.

Almacene la marca de tiempo cuando el usuario decida optar por no participar. Reutilícela después de reiniciar la aplicación y en los clientes que comparten la preferencia. Use una marca de tiempo válida con una zona horaria, como `2026-10-30T12:00:00Z`. Las marcas de tiempo no válidas en un modo habilitado impiden las solicitudes de asignación y provocan que las evaluaciones devuelvan el valor predeterminado de la aplicación con un error de contexto no válido.

Los modos de experimentación habilitados requieren soporte de backend para la política seleccionada. Durante los cambios de contexto, las evaluaciones devuelven los valores predeterminados de la aplicación hasta que las asignaciones coincidentes estén disponibles. Esto también se aplica cuando el contexto no tiene una marca de tiempo de exclusión.

### Actualice la preferencia {#update-the-preference}

Actualice el contexto en el cliente existente en lugar de crear otro cliente. Conserve la clave de segmentación y otros atributos de la aplicación. Para reanudar la telemetría de evaluación de flags, establezca `dd_evaluation_telemetry_opt_out` en el valor Boolean `false`. Para permitir la experimentación de nuevo, elimine `dd_experimentation_opt_out_at`.

{{< code-block lang="swift" >}}
var updatedAttributes = context.attributes
updatedAttributes["dd_evaluation_telemetry_opt_out"] = .bool(false)
updatedAttributes.removeValue(forKey: "dd_experimentation_opt_out_at")
context = FlagsEvaluationContext(
    targetingKey: context.targetingKey,
    attributes: updatedAttributes
)
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

Estos controles no reemplazan un sistema de consentimiento de la aplicación. Las solicitudes de asignación y las exposiciones a experimentos permitidas aún pueden contener datos del usuario.

## Registre la exposición en una evaluación posterior {#record-the-exposure-at-a-later-evaluation}

Algunas aplicaciones asignan una variante antes de que el sujeto la experimente. Por ejemplo, una aplicación elige qué versión de una notificación mostrar, y el sujeto ve esa versión cuando abre la notificación. Para registrar la exposición solo en la evaluación posterior, cree un segundo cliente con las exposiciones y la telemetría de evaluación desactivadas. Mantenga el cliente predeterminado para todas las demás evaluaciones:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create()
let noExposuresClient = FlagsClient.create(
    configuration: .init(trackExposures: false, trackEvaluations: false),
    name: "no-exposures"
)

let context = FlagsEvaluationContext(targetingKey: "user-123")
try await flagsClient.setEvaluationContext(context)
try await noExposuresClient.setEvaluationContext(context)

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
let planned = noExposuresClient.getStringValue(key: "notification-copy", defaultValue: "control")

// When the subject opens the notification: the same variant, and the exposure.
let seen = flagsClient.getStringValue(key: "notification-copy", defaultValue: "control")
{{< /code-block >}}

`trackExposures`
: Cuando `false`, las evaluaciones a través del cliente no son exposiciones. El cliente no envía eventos de exposición y no registra nada en su caché de exposición, y el `ExposureHook` del proveedor de Datadog OpenFeature no recibe ninguna exposición para estas evaluaciones. Una evaluación posterior del mismo flag y sujeto a través de otro cliente aún envía la exposición.

`trackEvaluations`
: Cuando `false`, las evaluaciones a través del cliente no envían eventos de evaluación ni añaden evaluaciones de marcadores a RUM.

Ambas opciones tienen como valor predeterminado `true` y se aplican solo al cliente que usted crea con ellas. Solo pueden restringir los ajustes `Flags.Configuration` `trackExposures`, `trackEvaluations` y `rumIntegrationEnabled`, y nunca volver a activar el seguimiento. Ninguna de las opciones cambia los valores de los flags ni la asignación.

- Cada cliente obtiene sus propias asignaciones. Establezca el mismo contexto de evaluación en ambos clientes para que devuelvan la misma variante. Si las asignaciones cambian entre las dos obtenciones, los clientes pueden devolver variantes diferentes.
- Si ya existe un cliente con el mismo nombre, `create` devuelve ese cliente con su configuración original y registra una advertencia.
- Los resultados del experimento cuentan solo las exposiciones registradas. Si un sujeto experimenta una variante sin una evaluación a través del cliente predeterminado, el sujeto no aparece en los resultados. Utilice el segundo cliente solo para evaluaciones que ocurran antes de una evaluación que registre la exposición.

## Autorice las descargas de asignaciones {#authorize-assignment-downloads}

Utilice la autorización de sujetos para restringir las descargas de asignaciones a usuarios o cuentas autenticados. Siga [Subject Authorization][6] para registrar un proveedor OIDC y configurar el entorno.

En la versión `3.23.0` o posterior de `dd-sdk-ios`, pase un JWT desde su backend en el atributo reservado `dd_assignment_token` de `FlagsEvaluationContext`.

El token debe ser una cadena no vacía de caracteres ASCII imprimibles sin espacios en blanco. Otros valores se omiten de las solicitudes de asignación.

{{< code-block lang="swift" >}}
// Obtain this token from your authenticated backend session.
let assignmentToken = "<SUBJECT_JWT>"
let flagsClient = FlagsClient.shared()

do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string(assignmentToken)
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

El `sub` del token debe coincidir con `targetingKey`, y su `environment_id` debe identificar el entorno seleccionado por `Datadog.Configuration.env`. El SDK envía el token en el encabezado de solicitud `DD-Assignment-Token`. No analiza las declaraciones del JWT ni renueva los tokens automáticamente.

Si una solicitud de asignación devuelve `401 ASSIGNMENT_AUTHORIZATION_FAILED`, `setEvaluationContext` lanza `FlagsError.assignmentAuthorizationFailed`. Consulte [Solución de problemas de descargas de asignaciones][5] para comprobaciones de tokens y proveedores.

### Renovar tokens y cambiar sujetos {#refresh-tokens-and-change-subjects}

Obtenga un token de reemplazo de su backend antes de que expire. Llame a `setEvaluationContext` nuevamente con el contexto completo, incluyendo la clave de segmentación y los atributos de segmentación:

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string("<REPLACEMENT_SUBJECT_JWT>")
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

Para un sujeto diferente, actualice `targetingKey` y proporcione un token emitido para ese sujeto en la misma actualización de contexto. Omitir `dd_assignment_token` o establecerlo en `.null` o en una cadena vacía elimina la credencial. Eliminar un token no deshabilita la autorización en el entorno. Cada actualización de token activa una descarga de asignación. El vencimiento o la eliminación de un token no borra las asignaciones ya descargadas por el SDK.

### Manejo de tokens y proxies {#token-handling-and-proxies}

El SDK excluye `dd_assignment_token` de los atributos de segmentación, el contexto almacenado y la telemetría de Datadog. Mantenga los tokens fuera de los registros de la aplicación y mantenga la clave privada de firma en su backend.

Si utiliza un [proxy][4], reenvíe `DD-Assignment-Token` y establezca `customFlagsEndpoint` en la URL HTTPS final para evitar redirecciones. Establezca la credencial a través del contexto de evaluación. El SDK ignora un encabezado `DD-Assignment-Token` personalizado.

## Configuración avanzada {#advanced-configuration}

La API `Flags.enable()` acepta una configuración opcional con las opciones enumeradas a continuación.

{{< code-block lang="swift" >}}
let config = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: config)
{{< /code-block >}}

`initializationTimeout`
: Tiempo máximo, en segundos, para esperar a que el primer contexto de evaluación esté listo. El tiempo de espera cubre la carga de datos en caché, la obtención de asignaciones, la lectura y decodificación de la respuesta y la publicación del estado de disponibilidad. No cambia el tiempo de espera del cliente HTTP. La operación de asignación continúa después del tiempo de espera y puede mover al cliente a `ready` cuando se complete.

El tiempo de espera se aplica solo a la primera llamada a `setEvaluationContext`. Esa llamada consume el tiempo de espera incluso si la operación falla o nunca comienza. Las llamadas posteriores no tienen temporizador de inicialización. El valor predeterminado es `5` segundos. Establézcalo en `nil`, cero, un valor negativo o un valor no finito para desactivar el tiempo de espera.

<div class="alert alert-info"><code>initializationTimeout</code> está disponible en <code>dd-sdk-ios</code> 3.17.0 y versiones posteriores.</div>

`trackExposures`
: Cuando `true` (predeterminado), el SDK registra automáticamente un _evento de exposición_ cuando se evalúa un marcador. Estos eventos contienen metadatos sobre qué marcador se accedió, qué variante se entregó y bajo qué contexto. Se envían a Datadog para que el usuario pueda analizar posteriormente la adopción de funciones. Si solo necesita una evaluación local sin telemetría, puede desactivar esta opción.

`rumIntegrationEnabled`
: Cuando `true` (predeterminado), las evaluaciones de marcadores se rastrean en RUM, lo que permite correlacionarlos con las sesiones de usuario. Esto permite análisis como _“¿Los usuarios en la variante B experimentan más errores?”_. Si su aplicación no utiliza RUM, este marcador no tiene efecto y puede dejarse de forma segura en su valor predeterminado.

`gracefulModeEnabled`
: Controla cómo el SDK maneja el uso incorrecto de la API `FlagsClient`: por ejemplo, crear un cliente antes de llamar a `Flags.enable()`, crear un cliente duplicado con el mismo nombre o recuperar un cliente que aún no se ha creado.

  El comportamiento exacto del Graceful Mode depende de su configuración de compilación:

  * **Compilaciones de lanzamiento**: El SDK siempre aplica Graceful Mode: cualquier uso indebido solo se registra internamente si `Datadog.verbosityLevel` está configurado.
  * **Compilaciones de depuración** con `gracefulModeEnabled = true` (predeterminado): El SDK siempre registra advertencias en la consola.
  * **Compilaciones de depuración** con `gracefulModeEnabled = false`: El SDK genera `fatalError` por el uso incorrecto de la API, lo que aplica un enfoque de falla rápida que ayuda a detectar errores de configuración a tiempo.

  Puede ajustar `gracefulModeEnabled` según su fase de desarrollo o control de calidad.

`customFlagsEndpoint`
: Configura una URL de servidor personalizada para recuperar las asignaciones de marcadores.

`customExposureEndpoint`
: Configura una URL de servidor personalizada para enviar datos de exposición de marcadores.

`customEvaluationEndpoint`
: Configura una URL de servidor personalizada para enviar telemetría de evaluación de marcadores.

`customFlagsHeaders`
: Establece encabezados HTTP adicionales para adjuntar a las solicitudes realizadas a `customFlagsEndpoint`. Puede ser útil para la autenticación o el enrutamiento al utilizar su propio servicio de marcadores.

## Pruebas {#testing}

Los ejemplos anteriores utilizan la API de `FlagsClient` de Datadog directamente. Si utiliza el puente [OpenFeature](https://openfeature.dev/) o escribe pruebas en torno a la API de OpenFeature, sustituya un proveedor en memoria para obtener valores de marcadores controlados por código.

Puede probar en un entorno de prueba dedicado de Datadog con el `DatadogProvider` real, o cambiarlo por un `FeatureProvider` en memoria para controlar directamente los valores de los marcadores en el código de prueba. Esta sección muestra el enfoque en memoria con un pequeño `FeatureProvider` personalizado, que mantiene las pruebas herméticas y sin conexión.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature
import XCTest
@testable import MyApp

// Minimal in-memory provider for tests. Copy into your test target.
final class InMemoryTestProvider: FeatureProvider {
    var hooks: [any Hook] = []
    var metadata: ProviderMetadata = Metadata(name: "in-memory-test")
    private let statusTracker = ProviderStatusTracker()
    private let bools: [String: Bool]
    private let strings: [String: String]

    init(bools: [String: Bool] = [:], strings: [String: String] = [:]) {
        self.bools = bools
        self.strings = strings
    }

    var status: ProviderStatus { statusTracker.status }

    func observe() -> AnyPublisher<ProviderEvent, Never> { statusTracker.observe() }

    func initialize(initialContext: EvaluationContext?) -> Future<Void, Never> {
        Future { promise in
            self.statusTracker.send(.ready(nil))
            promise(.success(()))
        }
    }

    func onContextSet(oldContext: EvaluationContext?, newContext: EvaluationContext) -> Future<Void, Never> {
        Future { promise in promise(.success(())) }
    }

    func getBooleanEvaluation(key: String, defaultValue: Bool, context: EvaluationContext?) throws -> ProviderEvaluation<Bool> {
        ProviderEvaluation(value: bools[key] ?? defaultValue, variant: bools[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getStringEvaluation(key: String, defaultValue: String, context: EvaluationContext?) throws -> ProviderEvaluation<String> {
        ProviderEvaluation(value: strings[key] ?? defaultValue, variant: strings[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getIntegerEvaluation(key: String, defaultValue: Int64, context: EvaluationContext?) throws -> ProviderEvaluation<Int64> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getDoubleEvaluation(key: String, defaultValue: Double, context: EvaluationContext?) throws -> ProviderEvaluation<Double> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getObjectEvaluation(key: String, defaultValue: Value, context: EvaluationContext?) throws -> ProviderEvaluation<Value> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    private struct Metadata: ProviderMetadata { var name: String? }
}

final class CheckoutFlagTests: XCTestCase {
    override func tearDown() {
        OpenFeatureAPI.shared.clearProvider()
    }

    func testNewCheckoutEnabled() async throws {
        let provider = InMemoryTestProvider(bools: ["new-checkout-flow": true])
        await OpenFeatureAPI.shared.setProviderAndWait(provider: provider)

        let client = OpenFeatureAPI.shared.getClient()
        XCTAssertTrue(client.getBooleanValue(key: "new-checkout-flow", defaultValue: false))
    }
}
{{< /code-block >}}

`OpenFeatureAPI.shared` es un singleton global, así que llame a `clearProvider()` en `tearDown` para evitar que los marcadores de una prueba se filtren en otra. `setProviderAndWait(provider:)` es `async` y no lanza excepciones, por lo que no se requiere `try`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /es/account_management/api-app-keys/#client-tokens
[3]: /es/feature_flags/concepts/opt_out/
[4]: /es/feature_flags/guide/proxy_sdk_traffic/
[5]: /es/feature_flags/concepts/subject_authorization/#troubleshoot-assignment-downloads
[6]: /es/feature_flags/concepts/subject_authorization/
[7]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: https://github.com/DataDog/dd-openfeature-provider-swift/blob/0.3.0/INSTALLATION.md