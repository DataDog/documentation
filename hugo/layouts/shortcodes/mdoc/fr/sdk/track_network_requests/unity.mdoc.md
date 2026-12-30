## Collecte automatisée de ressources {% #automated-resource-collection %}

Utilisez `DatadogTrackedWebRequest` en remplacement de `UnityWebRequest` sans autre modification pour suivre automatiquement les appels HTTP en tant que ressources :

```csharp
var request = DatadogTrackedWebRequest.Get("https://api.example.com/users");
yield return request.SendWebRequest();
```

`DatadogTrackedWebRequest` active également le [tracing distribué Datadog][1]. Pour activer le tracing distribué, définissez {% ui %}First Party Hosts{% /ui %} dans la section Datadog des {% ui %}Project Settings{% /ui %} de votre projet sur un domaine qui prend en charge le tracing distribué. Vous pouvez également modifier le taux d'échantillonnage pour le tracing distribué avec le paramètre {% ui %}Trace Sample Rate{% /ui %}.

{% ui %}First Party Hosts{% /ui %} n'autorise pas les caractères génériques, mais prend en compte tous les sous-domaines d'un domaine donné. Par exemple, `api.example.com` correspond à `staging.api.example.com` et `prod.api.example.com`, mais pas à `news.example.com`.

## Collecte manuelle de ressources {% #manual-resource-collection %}

Pour suivre une ressource personnalisée telle qu'une API de fournisseur tiers, démarrez son suivi avant le chargement et arrêtez-le après :

```csharp
DatadogSdk.Instance.Rum.StartResource(
    "resource-key",
    RumHttpMethod.Get,
    url
);

// Later, when the response arrives
DatadogSdk.Instance.Rum.StopResource(
    "resource-key",
    200,
    RumResourceType.Image
);
```

Si la requête échoue, utilisez `StopResourceWithError` ou `StopResourceWithErrorInfo` à la place. La chaîne `resourceKey` doit être unique parmi les ressources actives simultanément afin que le SDK puisse faire correspondre le début d'une ressource avec son achèvement.

Pour les attributs collectés, consultez [Données collectées][2].

[1]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=unity
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=unity
