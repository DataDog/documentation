## Rastree automáticamente las solicitudes de red {% #automatically-track-network-requests %}

Las solicitudes de red se rastrean automáticamente después de habilitar RUM con la configuración `urlSessionTracking`.

### (Opcional) Habilite el desglose detallado de los tiempos {% #optional-enable-detailed-timing-breakdown %}

Para obtener un desglose detallado de los tiempos (resolución de DNS, protocolo de enlace SSL, tiempo hasta el primer byte, tiempo de conexión y duración de la descarga), habilite `URLSessionInstrumentation` para su tipo de delegado:

{% tabs %}
{% tab label="Swift" %}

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

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDURLSessionInstrumentationConfiguration *config = [[DDURLSessionInstrumentationConfiguration alloc] initWithDelegateClass:[<YourSessionDelegate> class]];
[DDURLSessionInstrumentation enableDurationBreakdownWithConfiguration:config];

NSURLSession *session = [NSURLSession sessionWithConfiguration:[NSURLSessionConfiguration defaultSessionConfiguration]
                                                      delegate:[[<YourSessionDelegate> alloc] init]
                                                 delegateQueue:nil];
```

{% /tab %}
{% /tabs %}

**Notas**:
- `URLSessionInstrumentation` requiere acceso a una clase de delegado `URLSession`. Para bibliotecas de terceros que no exponen un delegado de sesión, [rastree manualmente las solicitudes de red](#manually-track-network-requests).
- Sin `URLSessionInstrumentation`, las solicitudes de red se siguen rastreando. Habilitarlo proporciona un desglose detallado de los tiempos para el análisis de rendimiento.
- En el modo de delegado registrado (`URLSessionInstrumentation.enableDurationBreakdown`), el parámetro `data` pasado a `resourceAttributesProvider` está sujeto a restricciones. Consulte a continuación para obtener todos los detalles.
- Para excluir URL del rastreo, use `disallowList` (consulte [Excluir URL del rastreo de recursos de RUM](#exclude-urls-from-rum-resource-tracking)). Para modificar o descartar eventos de recursos con lógica personalizada, use `resourceEventMapper` (consulte [Modificar o descartar eventos de RUM](/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=ios)).
- Cuando un recurso se sirve desde la caché local del dispositivo, se informa con `resource.delivery_type: "cache"` (versión del SDK 3.18.0 y posteriores; las versiones anteriores informan `resource.local_cache_hit: true`) (consulte [Atributos de recursos](/real_user_monitoring/setup/data_collected/?platform=ios#resource-attributes)). Esta señal solo está disponible en el modo de instrumentación de delegado registrado, no cuando se utiliza la instrumentación automática con swizzling de controladores de finalización.

{% alert level="info" %}
Tenga cuidado con la retención de delegados.
Aunque la instrumentación de Datadog no crea fugas de memoria directamente, depende de los delegados `URLSession`. Según la [documentación de Apple](https://developer.apple.com/documentation/foundation/urlsession/init(configuration:delegate:delegatequeue:)#parameters):
"El objeto de sesión mantiene una referencia fuerte al delegado hasta que su aplicación se cierra o invalida explícitamente la sesión. Si no invalida la sesión llamando al método `invalidateAndCancel()` o `finishTasksAndInvalidate()`, su aplicación tendrá fugas de memoria hasta que se cierre."
Para evitar fugas de memoria, asegúrese de invalidar cualquier instancia de `URLSession` que ya no necesite.
{% /alert %}

Si tiene más de un tipo de delegado en su aplicación que desea instrumentar, puede llamar a `URLSessionInstrumentation.enableDurationBreakdown(with:)` para cada tipo de delegado.

Además, puede configurar servidores de primera parte usando `urlSessionTracking`. Esto clasifica los recursos que coinciden con el dominio dado como "de primera parte" en RUM y propaga la información de rastreo a su backend (si ha habilitado Tracing). Las trazas de red se muestrean con una tasa de muestreo ajustable. De forma predeterminada, se muestrea el 100 % de los rastreos.

Cada entrada acepta un nombre de servidor simple (por ejemplo, `"example.com"`) o un patrón comodín con un solo `*` (por ejemplo, `"*.example.com"` o `"preview-*.example.com"`). Las entradas no válidas se descartan con una advertencia.

Por ejemplo, puede configurar `example.com` como el servidor de primera parte y habilitar las funciones RUM y Tracing:

{% tabs %}
{% tab label="Swift" %}

```swift

import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    uiKitViewsPredicate: DefaultUIKitRUMViewsPredicate(),
    uiKitActionsPredicate: DefaultUIKitRUMActionsPredicate(),
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        firstPartyHostsTracing: .trace(hosts: ["example.com"], sampleRate: 20)
    )
  )
)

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

Esto rastrea todas las solicitudes enviadas con el `session` instrumentado. Las solicitudes que coinciden con el dominio `example.com` se marcan como "de primera parte" y la información de rastreo se envía a su backend para [conectar el recurso RUM con su Trace](/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=ios).
{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
DDRUMURLSessionTracking *urlSessionTracking = [DDRUMURLSessionTracking new];
[urlSessionTracking setFirstPartyHostsTracing:[[DDRUMFirstPartyHostsTracing alloc] initWithHosts:@[@"example.com"] sampleRate:20]];
[configuration setURLSessionTracking:urlSessionTracking];

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

Para agregar atributos personalizados a los recursos, use la opción `URLSessionTracking.resourceAttributesProvider` al habilitar RUM. Al configurar el cierre del proveedor de atributos, puede devolver atributos adicionales para adjuntarlos al recurso rastreado.

Por ejemplo, es posible que desee agregar encabezados de solicitud y respuesta HTTP al recurso RUM:

```swift
RUM.enable(
  with: RUM.Configuration(
    ...
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        resourceAttributesProvider: { request, response, data, error in
            return [
                "request.headers" : redactedHeaders(from: request),
                "response.headers" : redactedHeaders(from: response)
            ]
        }
    )
  )
)
```

**Nota**: `data` puede ser `nil` por razones no relacionadas con el tamaño de la respuesta, como tareas sin un controlador de finalización (por ejemplo, async/await) o tareas de descarga. En el modo de delegado registrado (al usar `URLSessionInstrumentation.enableDurationBreakdown`), `data` también es `nil` en estos casos:
- Respuestas multimedia (`image/*`, `video/*`, `audio/*`, `application/octet-stream`): el cuerpo nunca se almacena en búfer.
- Respuestas de otros tipos cuyo cuerpo supera los 512 KB: los datos almacenados en búfer se descartan por completo, no se truncan.

### Capturar encabezados de recursos {% #capture-resource-headers %}

Al [rastrear solicitudes de red automáticamente](#automatically-track-network-requests), puede capturar encabezados de solicitud y respuesta HTTP en recursos RUM configurando `trackResourceHeaders` en `RUM.Configuration.URLSessionTracking`. Esta opción está deshabilitada de forma predeterminada.

Los encabezados capturados aparecen en el evento de recurso RUM bajo `resource.request.headers` y `resource.response.headers` y se pueden consultar en RUM Explorer.

Use `.defaults` para capturar un conjunto predefinido de encabezados comunes:

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        trackResourceHeaders: .defaults
    )
  )
)
```

Los siguientes encabezados se capturan con `.defaults`:

| Dirección | Encabezados |
|-----------|---------|
| Solicitud | `cache-control`, `content-type` |
| Respuesta | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

Para capturar encabezados adicionales además de los predeterminados, use `.custom` con `.matchHeaders`. Por ejemplo, para capturar también `x-request-id` y `x-datadog-trace` tanto en la solicitud como en la respuesta:

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        trackResourceHeaders: .custom([
            .defaults,
            .matchHeaders(["x-request-id", "x-datadog-trace"])
        ])
    )
  )
)
```

**Nota**: Los encabezados confidenciales (como tokens, claves de API y cookies) se filtran automáticamente, incluso si se enumeran explícitamente.

Si no desea rastrear solicitudes, puede deshabilitar URLSessionInstrumentation para el tipo de delegado:

{% tabs %}
{% tab label="Swift" %}

```swift
URLSessionInstrumentation.disable(delegateClass: <YourSessionDelegate>.self)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDURLSessionInstrumentation disableWithDelegateClass:[<YourSessionDelegate> class]];
```

{% /tab %}
{% /tabs %}

### Excluir URL del rastreo de recursos de RUM {% #exclude-urls-from-rum-resource-tracking %}

Cuando [se rastrean solicitudes de red automáticamente](#automatically-track-network-requests), puede excluir URL específicas del rastreo de recursos de RUM configurando `disallowList` en `RUM.Configuration.URLSessionTracking`. Utilice este parámetro para excluir puntos de conexión que generan ruido o aportan poco valor, como los de comprobaciones de estado o las solicitudes de sondeo.

El SDK compara cada patrón con la URL completa de la solicitud, incluida la cadena de consulta. Un patrón sin `*` debe coincidir exactamente con la URL. Un patrón puede incluir uno o más comodines `*`. Cada `*` coincide con cualquier secuencia de caracteres, incluido `/`, por lo que un patrón no se limita a un solo segmento de ruta.

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        disallowList: ["https://api.example.com/health", "https://example.com/api/*/status"]
    )
  )
)
```

**Nota**: El SDK no crea un recurso RUM para una URL que coincida con un patrón en `disallowList`. Tampoco reconstruye un tramo de APM a partir de ese recurso. Si una URL coincide tanto con `disallowList` como con `firstPartyHostsTracing`, `disallowList` tiene prioridad.

### Instrumentación de Apollo {% #apollo-instrumentation %}

Instrumentar Apollo en su aplicación iOS brinda a RUM visibilidad sobre los errores y el rendimiento de GraphQL. Debido a que todas las solicitudes de GraphQL van a un único punto de conexión y a menudo devuelven 200 OK incluso en caso de error, la instrumentación HTTP predeterminada carece de contexto. Permite que RUM capture el nombre de la operación, el tipo de operación y las variables (y, opcionalmente, la carga útil). Esto proporciona un contexto más detallado para cada solicitud de red.

Esta integración es compatible tanto con Apollo iOS 1.0+ como con Apollo iOS 2.0+. Siga las instrucciones que aparecen a continuación para la versión de Apollo iOS que tenga.

1. [Configure](/real_user_monitoring/setup/install/?platform=ios) el monitoreo de RUM con Datadog iOS RUM.

2. Agregue lo siguiente al archivo `Package.swift` de su aplicación:

   ```swift
   dependencies: [
       // For Apollo iOS 1.0+
       .package(url: "https://github.com/DataDog/dd-sdk-ios-apollo-interceptor", .upToNextMajor(from: "1.0.0"))

       // For Apollo iOS 2.0+
       .package(url: "https://github.com/DataDog/dd-sdk-ios-apollo-interceptor", .upToNextMajor(from: "2.0.0"))
   ]
   ```

   Alternativamente, puede agregarlo usando Xcode:
   1. Vaya a **File** → **Add Package Dependencies**.
   2. Ingrese la URL del repositorio: `https://github.com/DataDog/dd-sdk-ios-apollo-interceptor`.
   3. Seleccione la versión del paquete que coincida con su versión principal de Apollo (elija `1.x.x` para Apollo iOS 1.0+ o `2.x.x` para Apollo iOS 2.0+).

3. Configure la instrumentación de red según su versión de Apollo iOS:

{% tabs %}
{% tab label="Apollo iOS 1.0+" %}
Configure la instrumentación de red para el URLSessionClient integrado de Apollo:

```swift
import Apollo

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: URLSessionClient.self))
```

Agregue el interceptor de Datadog a su configuración de Apollo Client:

```swift
import Apollo
import DatadogApollo

class CustomInterceptorProvider: DefaultInterceptorProvider {
    override func interceptors<Operation: GraphQLOperation>(for operation: Operation) -> [ApolloInterceptor] {
        var interceptors = super.interceptors(for: operation)
        interceptors.insert(DatadogApolloInterceptor(), at: 0)
        return interceptors
    }
}
```

{% /tab %}
{% tab label="Apollo iOS 2.0+" %}
Configure la instrumentación de red utilizando los `DatadogApolloDelegate` y `DatadogApolloURLSession` proporcionados:

```swift
import Apollo
import DatadogApollo
import DatadogCore

// Create the Datadog delegate
let delegate = DatadogApolloDelegate()

// Create the custom URLSession wrapper
let customSession = DatadogApolloURLSession(
    configuration: .default,
    delegate: delegate
)

// Enable Datadog instrumentation for the delegate
URLSessionInstrumentation.enableDurationBreakdown(
    with: .init(delegateClass: DatadogApolloDelegate.self)
)

// Configure Apollo Client with the custom session
let networkTransport = RequestChainNetworkTransport(
    urlSession: customSession,
    interceptorProvider: NetworkInterceptorProvider(),
    store: store,
    endpointURL: url
)
```

Cree un proveedor de interceptores con el interceptor de Datadog:

```swift
import Apollo
import DatadogApollo

struct NetworkInterceptorProvider: InterceptorProvider {
    func graphQLInterceptors<Operation>(for operation: Operation) -> [any GraphQLInterceptor] where Operation : GraphQLOperation {
        return [DatadogApolloInterceptor()] + DefaultInterceptorProvider.shared.graphQLInterceptors(for: operation)
    }
}
```

{% /tab %}
{% /tabs %}

Esto permite que Datadog RUM extraiga automáticamente el tipo de operación, el nombre, las variables y, opcionalmente, las cargas útiles de las solicitudes para enriquecer los GraphQL Requests RUM Resources.

{% alert level="info" %}
- La integración es compatible con las versiones `1.0+` y `2.0+` de Apollo iOS.
- Se rastrean las operaciones de tipo `query` y `mutation`; las operaciones `subscription` no.
- El envío de cargas útiles de GraphQL está deshabilitado de forma predeterminada. Para habilitarlo, establezca la bandera `sendGraphQLPayloads` en el constructor `DatadogApolloInterceptor` de la siguiente manera:

  ```swift
  let datadogInterceptor = DatadogApolloInterceptor(sendGraphQLPayloads: true)
  ```
  
{% /alert %}

## Realice un seguimiento manual de las solicitudes de red {% #manually-track-network-requests %}

Además de [realizar un seguimiento automático de los recursos](#automatically-track-network-requests), también puede realizar un seguimiento de recursos personalizados específicos, como solicitudes de red o API de proveedores externos. Este es el enfoque recomendado para bibliotecas de terceros que no exponen un delegado `URLSession`. Utilice los siguientes métodos en `RUMMonitor.shared()` para recopilar manualmente los recursos de RUM:

- `.startResource(resourceKey:request:)`
- `.stopResource(resourceKey:response:)`
- `.stopResourceWithError(resourceKey:error:)`
- `.stopResourceWithError(resourceKey:message:)`

Por ejemplo:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

// in your network client:

let rum = RUMMonitor.shared()

rum.startResource(
    resourceKey: "resource-key",
    request: request
)

rum.stopResource(
    resourceKey: "resource-key",
    response: response
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
// in your network client:

[[DDRUMMonitor shared] startResourceWithResourceKey:@"resource-key"
                                            request:request
                                         attributes:@{}];

[[DDRUMMonitor shared] stopResourceWithResourceKey:@"resource-key"
                                          response:response
                                              size:nil
                                        attributes:@{}];
```

{% /tab %}
{% /tabs %}

**Nota**: El `String` utilizado para `resourceKey` en ambas llamadas debe ser único para el recurso en cuestión. Esto es necesario para que el SDK de RUM para iOS pueda hacer coincidir el inicio de un recurso con su finalización.

Para obtener más detalles y opciones disponibles, consulte [`RUMMonitorProtocol` en GitHub][1].

Para conocer los atributos recopilados, consulte [Datos recopilados](/real_user_monitoring/setup/data_collected/?platform=ios#resource-attributes).

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
