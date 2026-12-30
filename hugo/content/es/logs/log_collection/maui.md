---
description: Recopile registros de sus aplicaciones .NET MAUI.
further_reading:
- link: https://github.com/DataDog/dd-sdk-maui
  tag: Código fuente
  text: código fuente de dd-sdk-maui
- link: logs/explorer
  tag: Documentación
  text: Aprenda a explorar sus registros
title: .NET MAUI Log Collection
---
## Descripción general {#overview}

Envíe registros a Datadog desde sus aplicaciones de iOS y Android creadas con .NET MAUI utilizando la [biblioteca de registro del lado del cliente `Datadog.Maui` de Datadog][1] y utilice las siguientes funciones:

* Registre en Datadog en formato JSON de forma nativa.
* Reenvíe las excepciones administradas de C#.
* Registre las direcciones IP reales del cliente y los User-Agents.
* Optimice el uso de la red con envíos automáticos por lotes.
* Enriquezca los registros con atributos globales, información del usuario e información de la cuenta.

## Configuración {#setup}

1. Antes de enviar registros, inicialice el SDK de Datadog siguiendo la [documentación de configuración de .NET MAUI][2]. Asegúrese de que `DdSdk.Initialize` (o la extensión del generador `.UseDatadog(...)`) se ejecute antes que `DdLogs.Enable()`.

2. Habilite la función Logs.

   Con la extensión del generador:

   ```csharp
   using Datadog.Maui;
   using Datadog.Maui.Configuration;
   using Datadog.Maui.Hosting;

   public static MauiApp CreateMauiApp()
   {
       var builder = MauiApp.CreateBuilder();
       builder
           .UseMauiApp<App>()
           .UseDatadog(new DdSdkConfiguration
           {
               ClientToken = "<CLIENT_TOKEN>",
               Environment = "<ENV_NAME>",
               TrackingConsent = TrackingConsent.Granted,{% region-param key="maui_site_config" /%}
           })
           .UseDatadogLogs();

       return builder.Build();
   }
   ```

   O con la API independiente, llame a `DdLogs.Enable()` después de `DdSdk.Initialize`:

   ```csharp
   using Datadog.Maui;

   DdLogs.Enable();
   ```

3. Envíe una entrada de registro con uno de los siguientes métodos:

   ```csharp
   DdLogs.Debug("A debug message.");
   DdLogs.Info("Some relevant information?");
   DdLogs.Warn("An important warning...");
   DdLogs.Error("An error was met!");
   ```

   Los mensajes de registro se envían al [Log Explorer][3] de Datadog y aparecen bajo el nombre de servicio que configuró al inicializar el SDK.

## Enriquezca sus registros {#enrich-your-logs}

Los registros heredan el contexto ya establecido en el SDK principal. No necesita adjuntar los mismos metadatos a cada llamada: configúrelos una vez y cada registro emitido los incluirá.

### Atributos globales {#global-attributes}

Los atributos agregados con `DdSdk.AddAttribute` (o `DdSdk.AddAttributes`) se adjuntan a cada registro, evento RUM y trace emitidos después de la llamada. Úselos para aportar contexto transversal, como marcadores de funciones, identificadores de experimentos o canales de lanzamiento.

```csharp
DdSdk.AddAttribute("plan", "premium");
DdSdk.AddAttribute("experiment", "new-checkout-flow");

// Remove when the context no longer applies
DdSdk.RemoveAttribute("experiment");
```

### Información del usuario {#user-information}

Use `DdSdk.SetUserInfo` para asociar una identidad a cada línea de registro del usuario actual. Esto facilita la clasificación de los registros relacionados con un usuario específico al investigar un ticket de soporte.

```csharp
DdSdk.SetUserInfo("user-123", "Jane Doe", "jane@example.com",
    new Dictionary<string, object> { { "plan", "premium" } });
```

Consulte [Seguimiento de sesiones de usuario][4] para obtener la referencia completa de atributos.

### Información de la cuenta {#account-information}

Para aplicaciones B2B, `DdSdk.SetAccountInfo` adjunta una identidad de cuenta a cada registro. Úselo junto con la información del usuario, no en su lugar.

```csharp
DdSdk.SetAccountInfo("acct-456", "Acme Corp",
    new Dictionary<string, object> { { "tier", "enterprise" } });
```

## Punto de conexión personalizado {#custom-endpoint}

Para realizar pruebas con un servidor simulado local, una implementación local de Datadog o un proxy corporativo, pase un `CustomEndpoint` al habilitar Logs:

```csharp
DdLogs.Enable(new DdLogsConfiguration
{
    CustomEndpoint = "https://logs-proxy.example.com/v1/input"
});
```

Si también necesita enrutar el resto del tráfico del SDK a través de un proxy, configure `ProxyConfiguration` en el propio SDK. Consulte [Configuración avanzada > Configuración de proxy][5].

## Recopilación por lotes {#batch-collection}

Todos los registros se almacenan primero en lotes en el dispositivo local. Cada lote sigue la especificación de ingesta. Los lotes se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

Los datos en el disco se descartan automáticamente si son demasiado antiguos. Esto asegura que el SDK no utilice demasiado espacio en disco.

Antes de que los datos se carguen en Datadog, se almacenan en texto sin formato en el directorio de caché de su aplicación.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-maui
[2]: /es/real_user_monitoring/setup/install/?platform=maui
[3]: /es/logs/explorer
[4]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=maui#set-user-information
[5]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui#proxy-configuration