<!--
This partial contains advanced configuration instructions for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si aún no ha configurado el SDK, siga las [instrucciones de configuración en la aplicación][1] o consulte la [documentación de configuración de RUM de .NET MAUI][2].

## Rastrear operaciones {% #track-operations %}

Utilice la API de operaciones para rastrear flujos de varios pasos, como un proceso de pago, una carga de archivos o una secuencia de incorporación. Las operaciones abarcan varias vistas.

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

Para obtener más información, consulte [Rastrear operaciones críticas][3].

## Configuración de proxy {% #proxy-configuration %}

Para enrutar todo el tráfico del SDK a través de un proxy, pase un `ProxyConfiguration` al inicializar el SDK:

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

Tipos de proxy admitidos: `Http`, `Https`, `Socks`. La autenticación solo es compatible con proxies HTTP y HTTPS.

La misma configuración se puede cargar desde un archivo JSON:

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

## Puntos de conexión personalizados {% #custom-endpoints %}

Para realizar pruebas con un servidor simulado local, una implementación local de Datadog o un proxy corporativo, las funciones de Logs y Traces aceptan un punto de conexión personalizado al habilitarse:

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

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar contexto personalizado, información de usuario y más a sus eventos de RUM, consulte [Enriquecer datos de RUM][4].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /es/real_user_monitoring/setup/install/?platform=maui
[3]: /es/real_user_monitoring/track_critical_operations/
[4]: /es/real_user_monitoring/enrich_rum_data/
