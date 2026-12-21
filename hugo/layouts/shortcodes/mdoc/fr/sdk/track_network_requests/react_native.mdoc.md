## Collecte automatisée des ressources {% #automated-resource-collection %}

Pour suivre automatiquement les requêtes réseau en tant que ressources RUM, définissez `trackResources` sur `true` dans votre configuration RUM :

```javascript
rumConfiguration: {
    applicationId: '<DATADOG_APPLICATION_ID>',
    trackResources: true,
    firstPartyHosts: [
        { match: 'example.com', propagatorTypes: [PropagatorType.DATADOG, PropagatorType.TRACECONTEXT] }
    ]
}
```

Cela suit automatiquement les requêtes [XMLHttpRequest][1] et Fetch en tant que ressources. Utilisez `firstPartyHosts` pour activer le traçage distribué pour les requêtes effectuées vers ces hôtes.

## Collecte manuelle des ressources {% #manual-resource-collection %}

Pour suivre une ressource personnalisée, démarrez-la avant son chargement et arrêtez-la après :

```javascript
DdRum.startResource('<RESOURCE_KEY>', 'GET', url, {}, Date.now());
// ... perform the request ...
DdRum.stopResource('<RESOURCE_KEY>', 200, 'xhr', undefined, {}, Date.now());
```

## Temps de chargement des ressources {% #resource-timings %}

Le suivi des ressources fournit les mesures de durée suivantes :

-   `First Byte` : Le temps écoulé entre la requête planifiée et le premier octet de la réponse. Cela inclut le temps de préparation de la requête au niveau natif, la latence réseau et le temps mis par le serveur pour préparer la réponse.
-   `Download` : Le temps nécessaire pour recevoir une réponse.

Pour les attributs collectés pour les ressources, consultez [Données collectées][2].

[1]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=react_native
