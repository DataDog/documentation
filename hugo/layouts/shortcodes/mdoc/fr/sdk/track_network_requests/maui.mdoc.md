## Collecte automatisée des ressources {% #automated-resource-collection %}

Par défaut, le SDK suit les requêtes HTTP en tant que ressources via un `DiagnosticListener`. Cela couvre chaque requête `HttpClient`, y compris celles émises par des bibliothèques tierces.

Pour désactiver le suivi automatique des ressources ou pour filtrer ou modifier les ressources suivies automatiquement, configurez `DdRumConfiguration` :

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic resource tracking
    AutomaticResourceTracking = false,

    // Or filter or modify auto-tracked resources
    ResourceEventMapper = (resource) =>
    {
        if (resource.Url.Contains("analytics")) return null;  // drop
        return resource;
    },
});
```

## Collecte manuelle des ressources {% #manual-resource-collection %}

Pour suivre une ressource personnalisée telle qu'une API de fournisseur tiers, démarrez et arrêtez le suivi autour du chargement. Fournissez une clé de ressource stable, la méthode HTTP et l'URL lors du démarrage, ainsi que le code d'état, le type et la taille lors de l'arrêt.

```csharp
DdRum.StartResource("api-call-1", RumResourceMethod.Get, "https://api.example.com/users");
// ... fetch the resource ...
DdRum.StopResource("api-call-1", 200, RumResourceKind.Xhr, 2048);
```

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=maui
