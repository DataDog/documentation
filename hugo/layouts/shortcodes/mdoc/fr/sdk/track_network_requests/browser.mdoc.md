## Collecte automatisée des ressources {% #automated-resource-collection %}

Une fois RUM activé, le SDK Browser collecte automatiquement les ressources et les actifs pour chaque vue RUM (chargement de page) : [XMLHttpRequest][1] (XHR) et requêtes Fetch, mais aussi les images, les fichiers CSS, les actifs JavaScript et les fichiers de police. Un événement de ressource RUM est généré pour chacune d'entre elles, avec des minutages et des métadonnées détaillés.

Les ressources RUM héritent de tout le contexte lié à la vue RUM active au moment de la collecte.

### Collecte précoce des données {% #early-data-collection %}

À partir de la version 7 du SDK Browser, le SDK collecte automatiquement les requêtes XHR et Fetch ainsi que les ressources présentes avant son initialisation. Certaines ressources collectées avant l'initialisation peuvent ne pas comporter certaines propriétés, comme le code de statut.

Pour les versions 6.21.0 à 6.x du SDK Browser, définissez le paramètre d'initialisation `trackEarlyRequests` sur `true` pour activer la collecte précoce des données. Le paramètre a été supprimé dans la v7. Consultez le [guide de mise à niveau du SDK Browser][16].

{% alert level="danger" %}
Si vous utilisez `beforeSend`, les propriétés associées aux requêtes précoces peuvent être indéfinies.
{% /alert %}

Par exemple :

```javascript
window.DD_RUM.init({
    ...
    beforeSend(event, eventContext) {
      if (event.type === 'resource' && event.resource.type === 'xhr') {
        eventContext.xhr.response // This might now break because `eventContext.xhr` is not necessarily defined
      }
    }
})
```

### Identifier les ressources tierces {% #identify-third-party-resources %}

RUM déduit le nom et la catégorie du fournisseur de ressources à partir de la partie host de l'URL de la ressource. Si le host de l'URL de la ressource correspond au host de l'URL de la page actuelle, la catégorie est définie sur `first party`. Sinon, la catégorie est `cdn`, `analytics` ou `social`, par exemple.

## Suivre les requêtes GraphQL {% #track-graphql-requests %}

Le SDK Browser peut enrichir automatiquement les requêtes GraphQL avec des métadonnées spécifiques à l'opération, facilitant ainsi l'identification et le débogage des opérations individuelles dans RUM.

Configurez `allowedGraphQlUrls` lors de l'initialisation du SDK pour spécifier quels points de terminaison doivent être traités comme GraphQL :

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: 'datadoghq.com',
    allowedGraphQlUrls: [
        "https://api.example.com/graphql",
    ]
})
```

Pour collecter des données supplémentaires, utilisez la configuration étendue :

```javascript
datadogRum.init({
    allowedGraphQlUrls: [
        {
            match: "https://api.example.com/graphql",
            trackPayload: true,          // Include GraphQL query (limited to 32 KB)
            trackResponseErrors: true    // Capture GraphQL errors from responses
        }
    ]
})
```

Pour les requêtes correspondantes, le SDK extrait automatiquement le type d'opération, le nom de l'opération, les variables et, éventuellement, la charge utile de la requête GraphQL et les erreurs de réponse. Consultez [Attributs GraphQL][2] pour obtenir la liste complète des attributs collectés.

**Remarque** : Vous pouvez modifier les variables GraphQL dans la [fonction de rappel `beforeSend`][3] si nécessaire (par exemple, pour masquer des données sensibles).

## Suivre les connexions WebSocket {% #track-websocket-connections %}

{% callout url="" header="Preview" btn_hidden=true %}
La surveillance WebSocket est en Preview. L'option `betaTrackWebSockets` et les attributs collectés peuvent changer avant la disponibilité générale. Vous n'avez pas besoin de demander l'accès. Pour l'activer, définissez `betaTrackWebSockets` sur `true`.
{% /callout %}

Le SDK Browser peut collecter les connexions [WebSocket][13]. Chaque connexion est signalée comme un événement de ressource RUM avec `resource.type:websocket`. L'événement résume la durée de vie suivie de la connexion : combien de temps il a fallu pour l'ouvrir, combien de temps elle est restée ouverte, comment elle s'est fermée et combien de messages ont été échangés dans chaque direction. Utilisez ces événements dans RUM Explorer pour examiner les connexions ayant échoué, lentes ou fermées de manière inattendue.

Cette fonctionnalité nécessite le SDK Browser v7.16.0 ou une version ultérieure.

### Configurer le suivi WebSocket {% #set-up-websocket-tracking %}

Définissez [`betaTrackWebSockets`][14] sur `true` lors de l'initialisation du SDK. La collecte WebSocket ne s'exécute que lorsque la collecte des ressources est activée (`trackResources: true`).

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: 'datadoghq.com',
    trackResources: true,
    betaTrackWebSockets: true
})
```

Le SDK signale les connexions qui sont toujours ouvertes lorsque l'utilisateur quitte la page ou que la session se termine. L'attribut `resource.websocket.tracking_end_reason` indique pourquoi le suivi s'est arrêté. Consultez les [attributs WebSocket][15].

### Masquer les données sensibles dans les URL WebSocket {% #redact-sensitive-data-in-websocket-urls %}

Le SDK supprime automatiquement la chaîne de requête des URL WebSocket. Le reste de l'URL, y compris le chemin et les éventuels identifiants, est collecté tel quel. S'il contient des données sensibles, comme un identifiant dans le chemin, masquez-les à l'aide de la [fonction de rappel `beforeSend`][3].

Datadog construit la ressource WebSocket à partir des événements envoyés par le SDK, vous ne pouvez donc pas modifier l'événement de ressource lui-même. Modifiez plutôt les événements SDK de type `vital` où `vital.type` est `websocket`.

Vous pouvez modifier les propriétés suivantes de ces événements :

| Attribut                             | Type   | Description                                                        |
| ------------------------------------- | ------ | ------------------------------------------------------------------ |
| `vital.websocket.url`                 | Chaîne | L'URL d'une connexion WebSocket.                                 |
| `vital.websocket.requested_protocols` | Tableau  | Les sous-protocoles demandés lors de l'ouverture d'une connexion WebSocket.    |
| `vital.websocket.selected_protocol`   | Chaîne | Le sous-protocole sélectionné par le serveur pour une connexion WebSocket. |
| `vital.websocket.close_reason`        | Chaîne | La raison pour laquelle une connexion WebSocket a été fermée.                      |

Par exemple, pour masquer un identifiant de salle dans l'URL WebSocket :

```javascript
datadogRum.init({
    ...,
    betaTrackWebSockets: true,
    beforeSend: (event) => {
        if (event.type === 'vital' && event.vital.type === 'websocket') {
            // The URL is not present on every WebSocket event, so check that it exists
            if (event.vital.websocket.url) {
                event.vital.websocket.url = event.vital.websocket.url.replace(/\/rooms\/[^/]+/, '/rooms/REDACTED')
            }
        }
        return true
    }
})
```

Appliquez le masquage à chaque événement `websocket`, pas seulement à un nom d'événement unique. Le SDK envoie plusieurs événements `websocket` par connexion, et plusieurs d'entre eux contiennent l'URL.

**Remarque** : les événements WebSocket ne peuvent pas être écartés avec `beforeSend`. Si `beforeSend` renvoie `false` pour un événement WebSocket, le SDK envoie tout de même l'événement et consigne un avertissement dans la console du navigateur. Pour arrêter la collecte des connexions WebSocket, supprimez `betaTrackWebSockets` de votre configuration.

## Collecter les en-têtes réseau {% #collect-network-headers %}

Pour collecter les en-têtes de requête et de réponse sur les ressources, configurez `trackResourceHeaders`. Consultez [`RumInitConfiguration.trackResourceHeaders`][4] pour les détails de configuration, et [En-têtes réseau des ressources][5] pour les attributs collectés.

## Lier les ressources RUM aux traces APM {% #link-rum-resources-to-apm-traces %}

Pour obtenir une visibilité de bout en bout sur les requêtes à mesure qu'elles se déplacent à travers les couches de votre pile, connectez vos données RUM aux traces backend correspondantes. Cela vous permet de :

* Localiser les problèmes backend ayant entraîné une erreur côté utilisateur.
* Identifier dans quelle mesure les utilisateurs sont affectés par un problème au sein de votre pile.
* Voir les requêtes complètes de bout en bout sur les graphiques en flamme, vous permettant de naviguer entre RUM et APM et vice versa avec un contexte précis.

Consultez [Suivre les traces du frontend au backend][6] pour plus d'informations sur la configuration de cette fonctionnalité.

{% img src="real_user_monitoring/browser/resource_performance_graph.png" alt="Informations de trace APM pour une ressource RUM" /%}

## Ressources interorigines {% #cross-origin-resources %}

Certains timings et attributs de ressources sont collectés à l'aide de l'[API Resource Timing][7]. Cependant, lorsqu'une ressource provient d'une URL différente de celle de la page actuelle (par exemple, une application web hébergée sur `www.example.com` chargeant des ressources depuis `static.example.com`), la politique de sécurité du navigateur restreint l'accès à certaines de ces informations.

### Temps de chargement des ressources {% #resource-timings %}

Pour collecter des données détaillées sur les temps de chargement des ressources, ajoutez l'en-tête de réponse HTTP `Timing-Allow-Origin` à vos ressources provenant d'autres origines. Par exemple, pour permettre à n'importe quelle origine d'accéder aux données sur le temps de chargement de la ressource, utilisez `Timing-Allow-Origin: *`. Pour plus d'informations sur le CORS, consultez [Informations sur les temps de chargement entre origines][8] dans MDN Web Docs.

### Code de statut de la ressource {% #resource-status-code %}

Pour collecter le code de statut de la ressource, ajoutez l'en-tête de réponse HTTP `Access-Control-Allow-Origin` et l'attribut `crossorigin` aux balises HTML concernées pour autoriser l'accès aux ressources provenant d'autres origines. Par exemple, pour permettre à n'importe quelle origine d'accéder au code de statut de la ressource, utilisez `Access-Control-Allow-Origin: *` et ajoutez `crossorigin="anonymous"` à vos balises HTML. Pour plus d'informations, consultez [`Access-Control-Allow-Origin` en-tête][9] et [`crossorigin` attribut][10] dans MDN Web Docs.

**Note** : certains champs peuvent ne pas être disponibles dans tous les navigateurs. Par exemple, `resource.status_code` n'est pas disponible dans Safari. Voir [Compatibilité des navigateurs][11].

Pour les données sur les temps de chargement et les attributs collectés pour les ressources, voir [Données collectées][12].

[1]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#graphql-attributes
[3]: /fr/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[4]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackresourceheaders
[5]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#resource-network-headers
[6]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[7]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Resource_timing#cross-origin_timing_information
[9]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin
[10]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[11]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/responseStatus#browser_compatibility
[12]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#resource-timing-attributes
[13]: https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
[14]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#betatrackwebsockets
[15]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#websocket-attributes
[16]: /fr/real_user_monitoring/guide/browser-sdk-upgrade/#early-requests-always-collected
