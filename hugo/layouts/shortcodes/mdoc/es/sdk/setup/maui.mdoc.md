<!--
This partial contains setup instructions for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus aplicaciones .NET MAUI con el SDK de Datadog para .NET MAUI.

El SDK de .NET MAUI admite [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][5] y [Product Analytics][6], y funciona con .NET 9.0 y .NET 10.0 en iOS 15.0+ y Android con nivel de API 23+.

## Configuración {% #setup %}

{% stepper %}

{% step title="Añadir las dependencias" %}
Añada un `PackageReference` a [`Datadog.Maui`][3] en el archivo `.csproj` de su proyecto MAUI:

```xml
<PackageReference Include="Datadog.Maui" Version="<latest_version>" />
```
{% /step %}

{% step title="Inicializar el SDK" %}

El SDK expone dos patrones de inicialización. Elija el patrón que coincida con el estilo de alojamiento de su aplicación. Consulte el paso **Configurar el consentimiento de seguimiento (cumplimiento del RGPD)** para cumplir con el RGPD respecto de sus usuarios de la UE, y [otras opciones de configuración][4] para inicializar la biblioteca.

#### Patrón 1: Extensiones de generador (recomendado) {% #pattern-1-builder-extensions-recommended %}

Encadene las extensiones `UseDatadog*` en su `MauiAppBuilder` en `MauiProgram.CreateMauiApp`:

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
            TrackingConsent = TrackingConsent.Granted,
            Service = "<SERVICE_NAME>",{% region-param key="maui_site_config" /%}
            NativeCrashReportEnabled = true,
            FirstPartyHosts = new List<FirstPartyHost>
            {
                new() { Match = "api.example.com", HeaderTypes = new List<TracingHeaderType> { TracingHeaderType.Datadog, TracingHeaderType.TraceContext } }
            },
        })
        .UseDatadogLogs()
        .UseDatadogTrace()
        .UseDatadogRum(new DdRumConfiguration
        {
            ApplicationId = "<APPLICATION_ID>",
            SessionSampleRate = 100.0,
        });

    return builder.Build();
}
```

#### Patrón 2: Llamadas independientes {% #pattern-2-standalone-calls %}

Para aplicaciones que ya tienen una canalización de servidor personalizada o que desean habilitar funciones de forma diferida, llame directamente a las API estáticas. Llame a `DdRum.Enable` desde un constructor de página (o en cualquier momento después de que se establezca `Application.Current`) para que sus rastreadores automáticos de páginas y acciones puedan suscribirse a los eventos `Application` de MAUI.

```csharp
using Datadog.Maui;
using Datadog.Maui.Configuration;

public static MauiApp CreateMauiApp()
{
    var builder = MauiApp.CreateBuilder();
    builder.UseMauiApp<App>();

    DdSdk.Initialize(new DdSdkConfiguration
    {
        ClientToken = "<CLIENT_TOKEN>",
        Environment = "<ENV_NAME>",
        TrackingConsent = TrackingConsent.Granted,
        // ...
    });

    return builder.Build();
}

public partial class MainPage : ContentPage
{
    public MainPage()
    {
        InitializeComponent();

        DdLogs.Enable();
        DdTrace.Enable();
        DdRum.Enable(new DdRumConfiguration { ApplicationId = "<APPLICATION_ID>" });
    }
}
```

#### Configuración basada en archivos {% #file-based-configuration %}

También puede cargar la configuración del SDK desde un archivo JSON en tiempo de ejecución:

```json
{
  "ClientToken": "<CLIENT_TOKEN>",
  "Environment": "<ENV_NAME>",
  "Site": "Us1",
  "Service": "<SERVICE_NAME>",
  "TrackingConsent": "Granted",
  "FirstPartyHosts": [
    { "Match": "api.example.com", "HeaderTypes": ["Datadog", "TraceContext"] }
  ]
}
```

```csharp
string json = File.ReadAllText("appsettings.json");
var config = FileBasedConfiguration.ParseJsonConfig(json);
DdSdk.Initialize(config);
```

Puede ajustar la tasa de muestreo de sesiones, pero Datadog recomienda utilizar [filtros de retención][7] para controlar el volumen retenido.
{% /step %}

{% step title="Configurar el consentimiento de seguimiento (cumplimiento del RGPD)" %}

Para cumplir con el RGPD, el SDK requiere el valor del consentimiento de seguimiento al inicializarse. El consentimiento de seguimiento puede ser uno de los siguientes valores:

- `TrackingConsent.Pending`: El SDK comienza a recopilar y agrupar los datos en lotes, pero no los envía al punto de conexión de recopilación. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos agrupados en lotes.
- `TrackingConsent.Granted`: El SDK comienza a recopilar los datos y los envía al punto de conexión de recopilación de datos.
- `TrackingConsent.NotGranted`: El SDK no recopila ningún dato. No puede enviar manualmente ningún registro, traza o evento de RUM.

Para actualizar el consentimiento de seguimiento después de que se inicialice el SDK, llame a `DdSdk.SetTrackingConsent(<NEW_CONSENT>)`. El SDK cambia su comportamiento según el nuevo consentimiento. Por ejemplo, si el consentimiento de seguimiento actual es `TrackingConsent.Pending` y lo actualiza a:

- `TrackingConsent.Granted`: El SDK envía todos los datos actualmente agrupados en lotes y los datos futuros directamente al punto de conexión de recopilación de datos.
- `TrackingConsent.NotGranted`: El SDK borra todos los datos agrupados en lotes y no recopila ningún dato futuro.

```csharp
// For example, after the user accepts a consent dialog:
DdSdk.SetTrackingConsent(TrackingConsent.Granted);
```
{% /step %}

{% step title="Habilitar RUM para comenzar a enviar datos" %}

Consulte [Habilitar el módulo de Datadog RUM](/real_user_monitoring/setup/enable_rum/?platform=maui) para obtener instrucciones sobre cómo habilitar RUM para comenzar a enviar datos.
{% /step %}

{% /stepper %}

## Enviar datos cuando el dispositivo está desconectado {% #sending-data-when-device-is-offline %}

RUM ayuda a garantizar la disponibilidad de los datos cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo está demasiado baja, todos los eventos de RUM se almacenan primero en lotes en el dispositivo local.

Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para ayudar a garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos. Para ayudar a garantizar que el SDK no utilice demasiado espacio en disco, los datos en el disco se descartan automáticamente si se vuelven demasiado antiguos.

[1]: /es/real_user_monitoring/
[2]: /es/error_tracking/frontend/mobile/maui/
[3]: https://www.nuget.org/packages/Datadog.Maui
[4]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui
[5]: /es/session_replay/
[6]: /es/product_analytics/
[7]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
