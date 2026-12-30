<!--
This partial contains advanced configuration instructions for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si vous n'avez pas encore configuré le SDK, suivez les [instructions de configuration dans l'application][1] ou consultez la [documentation de configuration de .NET MAUI RUM][2].

## Suivre les opérations {% #track-operations %}

Utilisez l'API d'opération pour suivre les flux en plusieurs étapes tels qu'un paiement, un téléversement de fichier ou une séquence d'intégration. Les opérations couvrent plusieurs vues.

```csharp
// Start the operation
DdRum.StartOperation(
    "checkout",
    operationKey: "op-1",
    new Dictionary<string, object> { { "step", "payment" } });

// On success
DdRum.SucceedOperation("checkout", operationKey: "op-1");

// On failure
DdRum.FailOperation(
    "checkout",
    OperationFailure.Error,
    operationKey: "op-1",
    new Dictionary<string, object> { { "error_code", 500 } });
```

Pour plus d'informations, consultez [Suivre les opérations critiques][3].

## Configuration du proxy {% #proxy-configuration %}

Pour acheminer tout le trafic du SDK via un proxy, transmettez un `ProxyConfiguration` lors de l'initialisation du SDK :

```csharp
DdSdk.Initialize(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    ProxyConfiguration = new ProxyConfiguration
    {
        Type = ProxyType.Http,
        Address = "proxy.example.com",
        Port = 8080,
        Username = "user",       // optional, HTTP/HTTPS only
        Password = "password"    // optional, HTTP/HTTPS only
    }
});
```

Types de proxy pris en charge : `Http`, `Https`, `Socks`. L'authentification est prise en charge uniquement pour les proxys HTTP et HTTPS.

La même configuration peut être chargée à partir d'un fichier JSON :

```json
{
  "ClientToken": "<CLIENT_TOKEN>",
  "Environment": "<ENV_NAME>",
  "ProxyConfiguration": {
    "Type": "Http",
    "Address": "proxy.example.com",
    "Port": 8080,
    "Username": "user",
    "Password": "password"
  }
}
```

## Endpoints personnalisés {% #custom-endpoints %}

Pour effectuer des tests avec un serveur fictif local, un déploiement Datadog sur site ou un proxy d'entreprise, les fonctionnalités Logs et Traces acceptent un endpoint personnalisé lors de l'activation :

```csharp
DdLogs.Enable(new DdLogsConfiguration
{
    CustomEndpoint = "https://logs-proxy.example.com/v1/input"
});

DdTrace.Enable(new DdTraceConfiguration
{
    CustomEndpoint = "https://traces-proxy.example.com/v1/input"
});
```

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter un contexte personnalisé, des informations utilisateur et plus encore à vos événements RUM, consultez [Enrichir les données RUM][4].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /fr/real_user_monitoring/setup/install/?platform=maui
[3]: /fr/real_user_monitoring/track_critical_operations/
[4]: /fr/real_user_monitoring/enrich_rum_data/
