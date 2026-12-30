<!--
This partial contains setup instructions for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos applications .NET MAUI avec le SDK .NET MAUI de Datadog.

Le SDK .NET MAUI prend en charge [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][5] et [Product Analytics][6], et fonctionne avec .NET 9.0 et .NET 10.0 sur iOS 15.0+ et Android à partir du niveau d'API 23.

## Configuration {% #setup %}

{% stepper %}

{% step title="Ajouter les dépendances" %}
Ajoutez un `PackageReference` à [`Datadog.Maui`][3] dans le fichier `.csproj` de votre projet MAUI :

```xml
<PackageReference Include="Datadog.Maui" Version="<latest_version>" />
```
{% /step %}

{% step title="Initialiser le SDK" %}

Le SDK propose deux méthodes d'initialisation. Choisissez le modèle qui correspond au style d'hébergement de votre application. Consultez l'étape **Configurer le consentement au suivi (conformité RGPD)** pour ajouter la conformité au RGPD pour vos utilisateurs de l'UE, et [autres options de configuration][4] pour initialiser la bibliothèque.

#### Modèle 1 : extensions du builder (recommandé){% #pattern-1-builder-extensions-recommended %}

Enchaînez les extensions `UseDatadog*` sur votre `MauiAppBuilder` dans `MauiProgram.CreateMauiApp` :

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

#### Modèle 2 : appels autonomes{% #pattern-2-standalone-calls %}

Pour les applications qui disposent déjà d'un pipeline de host personnalisé ou qui souhaitent activer des fonctionnalités de manière différée, appelez directement les API statiques. Appelez `DdRum.Enable` depuis un constructeur de page (ou à tout moment après la définition de `Application.Current`) afin que ses dispositifs de suivi automatique des pages et des actions puissent s'abonner aux événements `Application` de MAUI.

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

#### Configuration basée sur un fichier {% #file-based-configuration %}

Vous pouvez également charger la configuration du SDK à partir d'un fichier JSON au moment de l'exécution :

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

Vous pouvez ajuster le taux d'échantillonnage des sessions, mais Datadog recommande d'utiliser des [filtres de rétention][7] pour contrôler le volume conservé.
{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}

Pour respecter le RGPD, le SDK requiert une valeur de consentement au suivi lors de l'initialisation. Le consentement au suivi peut prendre l'une des valeurs suivantes :

- `TrackingConsent.Pending` : le SDK commence à collecter et à regrouper les données, mais ne les envoie pas à l'endpoint de collecte. Le SDK attend la nouvelle valeur de consentement au suivi pour décider quoi faire des données regroupées.
- `TrackingConsent.Granted` : le SDK commence à collecter les données et les envoie à l'endpoint de collecte de données.
- `TrackingConsent.NotGranted` : le SDK ne collecte aucune donnée. Vous ne pouvez pas envoyer manuellement des logs, des traces ou des événements RUM.

Pour mettre à jour le consentement au suivi après l'initialisation du SDK, appelez `DdSdk.SetTrackingConsent(<NEW_CONSENT>)`. Le SDK modifie son comportement en fonction du nouveau consentement. Par exemple, si le consentement au suivi actuel est `TrackingConsent.Pending` et que vous le remplacez par :

- `TrackingConsent.Granted` : le SDK envoie toutes les données déjà regroupées et les données futures directement à l'endpoint de collecte de données.
- `TrackingConsent.NotGranted` : le SDK efface toutes les données regroupées et ne collecte aucune donnée future.

```csharp
// For example, after the user accepts a consent dialog:
DdSdk.SetTrackingConsent(TrackingConsent.Granted);
```
{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

Consultez [Activer le module Datadog RUM](/real_user_monitoring/setup/enable_rum/?platform=maui) pour obtenir des instructions sur la façon d'activer RUM pour commencer à envoyer des données.
{% /step %}

{% /stepper %}

## Envoi de données lorsque l'appareil est hors ligne {% #sending-data-when-device-is-offline %}

RUM contribue à garantir la disponibilité des données lorsque l'appareil de votre utilisateur est hors ligne. Dans les zones où la couverture réseau est faible, ou lorsque la batterie de l'appareil est trop faible, tous les événements RUM sont d'abord stockés par lots sur l'appareil.

Chaque lot suit la spécification d'ingestion. Ils sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée, afin d'éviter que le SDK Datadog ne nuise à l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue. Pour éviter que le SDK n'utilise trop d'espace disque, les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes.

[1]: /fr/real_user_monitoring/
[2]: /fr/error_tracking/frontend/mobile/maui/
[3]: https://www.nuget.org/packages/Datadog.Maui
[4]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui
[5]: /fr/session_replay/
[6]: /fr/product_analytics/
[7]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
