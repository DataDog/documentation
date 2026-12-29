<!--
This partial contains integrated libraries content for the iOS SDK.
It can be included in the iOS SDK integrated libraries page or in the unified client_sdks view.
-->

Cette page répertorie les bibliothèques intégrées que vous pouvez utiliser pour vos applications sur les plateformes Apple.

## Alamofire {% #alamofire %}

À partir de la version `3.7.0`, le SDK RUM iOS suit automatiquement les requêtes [Alamofire][1] après avoir activé RUM avec la configuration `urlSessionTracking`.

1. Configurez la surveillance RUM en suivant le guide de [Configuration][2].
2. _(Facultatif)_ Pour une **analyse détaillée des temps** (résolution DNS, négociation SSL, temps jusqu'au premier octet, temps de connexion, durée de téléchargement), activez `URLSessionInstrumentation` pour `Alamofire.SessionDelegate` :

```swift
import Alamofire
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: Alamofire.SessionDelegate.self))
```
Pour plus d'informations sur le taux d'échantillonnage, le traçage distribué et l'ajout d'attributs personnalisés aux ressources RUM suivies, consultez [Suivi des requêtes réseau][4].

## Apollo GraphQL {% #apollo-graphql %}

À partir de la version `3.7.0`, le SDK RUM iOS suit automatiquement les requêtes [Apollo GraphQL][3] après avoir activé RUM avec la configuration `urlSessionTracking`.

1. Configurez la surveillance RUM en suivant le guide de [Configuration][2].
2. _(Facultatif)_ Pour une **analyse détaillée des temps** (résolution DNS, négociation SSL, temps jusqu'au premier octet, temps de connexion, durée de téléchargement), activez `URLSessionInstrumentation` pour `Apollo.URLSessionClient` :

```swift
import Apollo
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: Apollo.URLSessionClient.self))
```

Pour plus d'informations sur le taux d'échantillonnage, le traçage distribué et l'ajout d'attributs personnalisés aux ressources RUM suivies, consultez [Suivi des requêtes réseau][4].

Pour une intégration Apollo plus avancée utilisant Datadog Apollo interceptor, consultez le [package Datadog Apollo interceptor][7] et l'[instrumentation Apollo][8].

## SDWebImage {% #sdwebimage %}

À partir de la version `3.7.0`, le SDK RUM iOS suit automatiquement les requêtes [SDWebImage][5] après avoir activé RUM avec la configuration `urlSessionTracking`.

1. Configurez la surveillance RUM en suivant le guide de [Configuration][2].
2. _(Facultatif)_ Pour une **analyse détaillée des temps** (résolution DNS, négociation SSL, temps jusqu'au premier octet, temps de connexion, durée de téléchargement), activez `URLSessionInstrumentation` pour `SDWebImageDownloader` :

```swift
import SDWebImage
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: SDWebImageDownloader.self as! URLSessionDataDelegate.Type))
```
Pour plus d'informations sur le taux d'échantillonnage, le traçage distribué et l'ajout d'attributs personnalisés aux ressources RUM suivies, consultez [Suivi des requêtes réseau][4].

## OpenAPI Generator {% #openapi-generator %}

À partir de la version `3.7.0`, le SDK RUM iOS suit automatiquement les requêtes [OpenAPI Generator][6] après avoir activé RUM avec la configuration `urlSessionTracking`.

Pour **une analyse détaillée des temps** (résolution DNS, négociation SSL, temps jusqu'au premier octet, temps de connexion, durée de téléchargement), suivez ces étapes :

1. Configurez la surveillance RUM en suivant le guide de [Configuration][2].
2. Créez un `URLSessionDataDelegate` factice.
3. Activez `URLSessionInstrumentation` pour `EmptySessionDelegate`.
4. Configurez `URLSession` avec votre `URLSessionDataDelegate` factice.
5. Créez un client OpenAPI avec le mode de traitement `.buffered`.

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
Pour plus d'informations sur le taux d'échantillonnage, le traçage distribué et l'ajout d'attributs personnalisés aux ressources RUM suivies, consultez [Suivi des requêtes réseau][4].

[1]: https://github.com/Alamofire/Alamofire
[2]: /fr/real_user_monitoring/setup/install/?platform=ios
[3]: https://github.com/apollographql/apollo-ios
[4]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#automatically-track-network-requests
[5]: https://github.com/SDWebImage/SDWebImage
[6]: https://github.com/OpenAPITools/openapi-generator
[7]: https://github.com/DataDog/dd-sdk-ios-apollo-interceptor
[8]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#apollo-instrumentation
