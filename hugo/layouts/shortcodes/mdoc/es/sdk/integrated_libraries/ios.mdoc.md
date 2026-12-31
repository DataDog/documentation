<!--
This partial contains integrated libraries content for the iOS SDK.
It can be included in the iOS SDK integrated libraries page or in the unified client_sdks view.
-->

Esta página enumera las bibliotecas integradas que puede utilizar para sus aplicaciones de plataforma Apple.

## Alamofire {% #alamofire %}

A partir de la versión `3.7.0`, el SDK de RUM para iOS rastrea automáticamente las solicitudes de [Alamofire][1] después de habilitar RUM con la configuración `urlSessionTracking`.

1. Configure el monitoreo de RUM siguiendo la guía de [Configuración][2].
2. _(Opcional)_ Para un **desglose detallado de los tiempos** (resolución DNS, negociación SSL, tiempo hasta el primer byte, tiempo de conexión, duración de la descarga), habilite `URLSessionInstrumentation` para `Alamofire.SessionDelegate`:

```swift
import Alamofire
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: Alamofire.SessionDelegate.self))
```
Para obtener información adicional sobre la tasa de muestreo, el rastreo distribuido y cómo agregar atributos personalizados a los recursos de RUM rastreados, consulte [Rastrear solicitudes de red][4].

## Apollo GraphQL {% #apollo-graphql %}

A partir de la versión `3.7.0`, el SDK de RUM para iOS rastrea automáticamente las solicitudes de [Apollo GraphQL][3] después de habilitar RUM con la configuración `urlSessionTracking`.

1. Configure el monitoreo de RUM siguiendo la guía de [Configuración][2].
2. _(Opcional)_ Para un **desglose detallado de los tiempos** (resolución DNS, negociación SSL, tiempo hasta el primer byte, tiempo de conexión, duración de la descarga), habilite `URLSessionInstrumentation` para `Apollo.URLSessionClient`:

```swift
import Apollo
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: Apollo.URLSessionClient.self))
```

Para obtener información adicional sobre la tasa de muestreo, el rastreo distribuido y cómo agregar atributos personalizados a los recursos de RUM rastreados, consulte [Rastrear solicitudes de red][4].

Para una integración más avanzada de Apollo utilizando el interceptor de Datadog Apollo, consulte el [paquete del interceptor de Datadog Apollo][7] y la [instrumentación de Apollo][8].

## SDWebImage {% #sdwebimage %}

A partir de la versión `3.7.0`, el SDK de RUM para iOS rastrea automáticamente las solicitudes de [SDWebImage][5] después de habilitar RUM con la configuración `urlSessionTracking`.

1. Configure el monitoreo de RUM siguiendo la guía de [Configuración][2].
2. _(Opcional)_ Para un **desglose detallado de los tiempos** (resolución DNS, negociación SSL, tiempo hasta el primer byte, tiempo de conexión, duración de la descarga), habilite `URLSessionInstrumentation` para `SDWebImageDownloader`:

```swift
import SDWebImage
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: SDWebImageDownloader.self as! URLSessionDataDelegate.Type))
```
Para obtener información adicional sobre la tasa de muestreo, el rastreo distribuido y cómo agregar atributos personalizados a los recursos de RUM rastreados, consulte [Rastrear solicitudes de red][4].

## OpenAPI Generator {% #openapi-generator %}

A partir de la versión `3.7.0`, el SDK de RUM para iOS rastrea automáticamente las solicitudes de [OpenAPI Generator][6] después de habilitar RUM con la configuración `urlSessionTracking`.

Para un **desglose detallado de los tiempos** (resolución DNS, negociación SSL, tiempo hasta el primer byte, tiempo de conexión, duración de la descarga), siga estos pasos:

1. Configure el monitoreo de RUM siguiendo la guía de [Configuración][2].
2. Cree un `URLSessionDataDelegate` ficticio.
3. Habilite `URLSessionInstrumentation` para `EmptySessionDelegate`.
4. Configure `URLSession` con su `URLSessionDataDelegate` ficticio.
5. Cree un cliente OpenAPI con el modo de procesamiento `.buffered`.

```swift
import DatadogRUM
import OpenAPIRuntime
import OpenAPIURLSession

// Dummy delegate
class EmptySessionDelegate: NSObject, URLSessionDataDelegate {}

// Create `URLSession` with your delegate
let delegate = EmptySessionDelegate()
let urlSession = URLSession(configuration: .default, delegate: delegate, delegateQueue: nil)

// Enable instrumentation for your delegate class
URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: EmptySessionDelegate.self))

// Create transport with `.buffered` processing mode (required for proper instrumentation)
let transport = URLSessionTransport(configuration: .init(
    session: urlSession,
    httpBodyProcessingMode: .buffered
))

// Create the OpenAPI client
bufferedClient = Client(
    serverURL: try! Servers.Server1.url(),
    transport: transport
)
```
Para obtener información adicional sobre la tasa de muestreo, el rastreo distribuido y cómo agregar atributos personalizados a los recursos de RUM rastreados, consulte [Rastrear solicitudes de red][4].

[1]: https://github.com/Alamofire/Alamofire
[2]: /es/real_user_monitoring/setup/install/?platform=ios
[3]: https://github.com/apollographql/apollo-ios
[4]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#automatically-track-network-requests
[5]: https://github.com/SDWebImage/SDWebImage
[6]: https://github.com/OpenAPITools/openapi-generator
[7]: https://github.com/DataDog/dd-sdk-ios-apollo-interceptor
[8]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#apollo-instrumentation
