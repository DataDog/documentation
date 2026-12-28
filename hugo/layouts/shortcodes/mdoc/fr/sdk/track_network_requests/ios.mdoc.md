## Suivre automatiquement les requêtes réseau {% #automatically-track-network-requests %}

Les requêtes réseau sont automatiquement suivies après l'activation de RUM avec la configuration `urlSessionTracking`.

### (Facultatif) Activer la répartition détaillée des durées {% #optional-enable-detailed-timing-breakdown %}

Pour obtenir une répartition détaillée des durées (résolution DNS, négociation SSL, temps jusqu'au premier octet, temps de connexion et durée du téléchargement), activez `URLSessionInstrumentation` pour votre type de délégué :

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

**Remarques** :
- `URLSessionInstrumentation` nécessite l'accès à une classe de délégué `URLSession`. Pour les bibliothèques tierces qui n'exposent pas de délégué de session, [suivez manuellement les requêtes réseau](#manually-track-network-requests).
- Sans `URLSessionInstrumentation`, les requêtes réseau sont toujours suivies. Son activation fournit une répartition détaillée des durées pour l'analyse des performances.
- En mode délégué enregistré (`URLSessionInstrumentation.enableDurationBreakdown`), le paramètre `data` transmis à `resourceAttributesProvider` est soumis à des contraintes. Consultez les détails complets ci-dessous.
- Pour exclure des URL du suivi, utilisez `disallowList` (voir [Exclure des URL du suivi des ressources RUM](#exclude-urls-from-rum-resource-tracking)). Pour modifier ou supprimer des événements de ressource avec une logique personnalisée, utilisez `resourceEventMapper` (voir [Modifier ou supprimer des événements RUM](/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=ios)).
- Lorsqu'une ressource est servie depuis le cache local de l'appareil, elle est signalée avec `resource.delivery_type: "cache"` (à partir de la version 3.18.0 du SDK ; les versions antérieures signalent `resource.local_cache_hit: true`) (voir [Attributs de ressource](/real_user_monitoring/setup/data_collected/?platform=ios#resource-attributes)). Ce signal n'est disponible qu'en mode d'instrumentation par délégué enregistré, et non lors de l'utilisation de l'instrumentation automatique avec swizzling de gestionnaire de complétion.

{% alert level="info" %}
Soyez attentif à la rétention des délégués.
Bien que l'instrumentation Datadog ne crée pas directement de fuites de mémoire, elle s'appuie sur des délégués `URLSession`. Selon la [documentation Apple](https://developer.apple.com/documentation/foundation/urlsession/init(configuration:delegate:delegatequeue:)#parameters) :
« L'objet session conserve une référence forte vers le délégué jusqu'à ce que votre application se ferme ou invalide explicitement la session. Si vous n'invalidez pas la session en appelant la méthode `invalidateAndCancel()` ou `finishTasksAndInvalidate()`, votre application présente des fuites de mémoire jusqu'à sa fermeture. »
Pour éviter les fuites de mémoire, assurez-vous d'invalider toutes les instances `URLSession` dont vous n'avez plus besoin.
{% /alert %}

Si vous avez plus d'un type de délégué dans votre application que vous souhaitez instrumenter, vous pouvez appeler `URLSessionInstrumentation.enableDurationBreakdown(with:)` pour chaque type de délégué.

De plus, vous pouvez configurer les hosts de première partie à l'aide de `urlSessionTracking`. Cela classe les ressources correspondant au domaine donné comme « de première partie » dans RUM et transmet les informations de traçage à votre backend (si vous avez activé Tracing). Les traces réseau sont échantillonnées avec un taux d'échantillonnage réglable. Par défaut, 100 % des traces sont échantillonnées.

Chaque entrée accepte un nom de host simple (par exemple, `"example.com"`) ou un modèle générique avec un seul `*` (par exemple, `"*.example.com"` ou `"preview-*.example.com"`). Les entrées non valides sont ignorées avec un avertissement.

Par exemple, vous pouvez configurer `example.com` comme host de première partie et activer les fonctionnalités RUM et Tracing :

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

Cela suit toutes les requêtes envoyées avec le `session` instrumenté. Les requêtes correspondant au domaine `example.com` sont marquées comme « de première partie » et les informations de traçage sont envoyées à votre backend pour [relier la ressource RUM à sa Trace](/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=ios).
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

Pour ajouter des attributs personnalisés aux ressources, utilisez l'option `URLSessionTracking.resourceAttributesProvider` lors de l'activation de RUM. En définissant une closure de fournisseur d'attributs, vous pouvez renvoyer des attributs supplémentaires à joindre à la ressource suivie.

Par exemple, vous pouvez souhaiter ajouter des en-têtes de requête et de réponse HTTP à la ressource RUM :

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

**Remarque** : `data` peut être `nil` pour des raisons sans rapport avec la taille de la réponse, telles que des tâches sans gestionnaire de complétion (par exemple, async/await) ou des tâches de téléchargement. En mode délégué enregistré (lors de l'utilisation de `URLSessionInstrumentation.enableDurationBreakdown`), `data` est en outre `nil` dans ces cas :
- Réponses multimédias (`image/*`, `video/*`, `audio/*`, `application/octet-stream`) : le corps n'est jamais mis en mémoire tampon.
- Réponses d'autres types dont le corps dépasse 512 KB — les données mises en mémoire tampon sont entièrement supprimées, et non tronquées.

### Capturer les en-têtes de ressource {% #capture-resource-headers %}

Lors du [suivi automatique des requêtes réseau](#automatically-track-network-requests), vous pouvez capturer les en-têtes de requête et de réponse HTTP sur les ressources RUM en définissant `trackResourceHeaders` sur `RUM.Configuration.URLSessionTracking`. Cette option est désactivée par défaut.

Les en-têtes capturés apparaissent sur l'événement de ressource RUM sous `resource.request.headers` et `resource.response.headers` et peuvent être interrogés dans RUM Explorer.

Utilisez `.defaults` pour capturer un ensemble prédéfini d'en-têtes courants :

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

Les en-têtes suivants sont capturés avec `.defaults` :

| Direction | En-têtes |
|-----------|---------|
| Requête | `cache-control`, `content-type` |
| Réponse | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

Pour capturer des en-têtes supplémentaires en plus des valeurs par défaut, utilisez `.custom` avec `.matchHeaders`. Par exemple, pour capturer également `x-request-id` et `x-datadog-trace` sur la requête et la réponse :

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

**Remarque** : les en-têtes sensibles (tels que les jetons, les clés d'API et les cookies) sont automatiquement filtrés, même s'ils sont explicitement listés.

Si vous ne souhaitez pas suivre les requêtes, vous pouvez désactiver URLSessionInstrumentation pour le type de délégué :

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

### Exclure des URL du suivi des ressources RUM {% #exclude-urls-from-rum-resource-tracking %}

Lorsque vous [effectuez le suivi automatique des requêtes réseau](#automatically-track-network-requests), vous pouvez exclure des URL spécifiques du suivi des ressources RUM en définissant `disallowList` sur `RUM.Configuration.URLSessionTracking`. Utilisez ce paramètre pour exclure les endpoints qui génèrent beaucoup de bruit ou présentent peu d'intérêt, tels que les vérifications d'état ou les requêtes de scrutation.

Le SDK fait correspondre chaque modèle à l'URL complète de la requête, y compris la chaîne de requête. Un modèle sans `*` doit correspondre exactement à l'URL. Un modèle peut inclure un ou plusieurs caractères génériques `*`. Chaque `*` correspond à n'importe quelle séquence de caractères, y compris `/`, de sorte qu'un modèle n'est pas limité à un seul segment de chemin.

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

**Remarque** : le SDK ne crée pas de ressource RUM pour une URL qui correspond à un modèle dans `disallowList`. Il ne reconstruit pas non plus de span APM à partir de cette ressource. Si une URL correspond à la fois à `disallowList` et à `firstPartyHostsTracing`, `disallowList` est prioritaire.

### Instrumentation Apollo {% #apollo-instrumentation %}

L'instrumentation d'Apollo dans votre application iOS permet de suivre les erreurs et les performances GraphQL dans RUM. Comme les requêtes GraphQL sont toutes envoyées vers un endpoint unique et renvoient souvent 200 OK même en cas d'erreur, l'instrumentation HTTP par défaut manque de contexte. Elle permet à RUM de capturer le nom de l'opération, le type d'opération et les variables (et éventuellement la charge utile). Cela fournit un contexte plus détaillé pour chaque requête réseau.

Cette intégration prend en charge Apollo iOS 1.0+ et Apollo iOS 2.0+. Suivez les instructions ci-dessous pour la version d'Apollo iOS que vous utilisez.

1. [Configurez](/real_user_monitoring/setup/install/?platform=ios) la surveillance RUM avec Datadog iOS RUM.

2. Ajoutez ce qui suit au fichier `Package.swift` de votre application :

   ```swift
   dependencies: [
       // For Apollo iOS 1.0+
       .package(url: "https://github.com/DataDog/dd-sdk-ios-apollo-interceptor", .upToNextMajor(from: "1.0.0"))

       // For Apollo iOS 2.0+
       .package(url: "https://github.com/DataDog/dd-sdk-ios-apollo-interceptor", .upToNextMajor(from: "2.0.0"))
   ]
   ```

   Vous pouvez aussi l'ajouter avec Xcode :
   1. Allez dans **File** → **Add Package Dependencies**.
   2. Entrez l'URL du dépôt : `https://github.com/DataDog/dd-sdk-ios-apollo-interceptor`.
   3. Sélectionnez la version du package qui correspond à votre version majeure d'Apollo (choisissez `1.x.x` pour Apollo iOS 1.0+ ou `2.x.x` pour Apollo iOS 2.0+).

3. Configurez l'instrumentation réseau en fonction de votre version d'Apollo iOS :

{% tabs %}
{% tab label="Apollo iOS 1.0+" %}
Configurez l'instrumentation réseau pour le client URLSessionClient intégré d'Apollo :

```swift
import Apollo

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: URLSessionClient.self))
```

Ajoutez l'intercepteur Datadog à votre configuration Apollo Client :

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
Configurez l'instrumentation réseau en utilisant les `DatadogApolloDelegate` et `DatadogApolloURLSession` fournis :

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

Créez un fournisseur d'intercepteurs avec l'intercepteur Datadog :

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

Cela permet à Datadog RUM d'extraire automatiquement le type d'opération, le nom, les variables et, éventuellement, les charges utiles des requêtes pour enrichir les ressources RUM des requêtes GraphQL.

{% alert level="info" %}
- L'intégration prend en charge les versions `1.0+` et `2.0+` d'Apollo iOS.
- Les opérations de type `query` et `mutation` sont suivies ; les opérations `subscription` ne le sont pas.
- L'envoi de la charge utile GraphQL est désactivé par défaut. Pour l'activer, définissez l'indicateur `sendGraphQLPayloads` dans le constructeur `DatadogApolloInterceptor` comme suit :

  ```swift
  let datadogInterceptor = DatadogApolloInterceptor(sendGraphQLPayloads: true)
  ```
  
{% /alert %}

## Suivre manuellement les requêtes réseau {% #manually-track-network-requests %}

En plus du [suivi automatique des ressources](#automatically-track-network-requests), vous pouvez également suivre des ressources personnalisées spécifiques telles que des requêtes réseau ou des API de fournisseurs tiers. Il s'agit de l'approche recommandée pour les bibliothèques tierces qui n'exposent pas de délégué `URLSession`. Utilisez les méthodes suivantes sur `RUMMonitor.shared()` pour collecter manuellement les ressources RUM :

- `.startResource(resourceKey:request:)`
- `.stopResource(resourceKey:response:)`
- `.stopResourceWithError(resourceKey:error:)`
- `.stopResourceWithError(resourceKey:message:)`

Par exemple :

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

**Remarque** : Le `String` utilisé pour `resourceKey` dans les deux appels doit être unique pour la ressource concernée. Ceci est nécessaire pour que le SDK RUM iOS puisse faire correspondre le début d'une ressource avec sa fin.

Pour plus de détails et les options disponibles, consultez [`RUMMonitorProtocol` sur GitHub][1].

Pour les attributs collectés, consultez [Data Collected](/real_user_monitoring/setup/data_collected/?platform=ios#resource-attributes).

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
