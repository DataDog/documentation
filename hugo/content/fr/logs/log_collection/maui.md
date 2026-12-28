---
description: Collectez les logs de vos applications .NET MAUI.
further_reading:
- link: https://github.com/DataDog/dd-sdk-maui
  tag: Code source
  text: code source dd-sdk-maui
- link: logs/explorer
  tag: Documentation
  text: Apprendre à explorer vos logs
title: Log Collection .NET MAUI
---
## Présentation {#overview}

Envoyez des logs à Datadog depuis vos applications iOS et Android créées avec .NET MAUI en utilisant [la bibliothèque de journalisation côté client `Datadog.Maui` de Datadog][1] et utilisez les fonctionnalités suivantes :

* Envoyez des logs à Datadog au format JSON de manière native.
* Transférez les exceptions C# gérées.
* Enregistrez les adresses IP réelles des clients et les agents utilisateurs.
* Optimisez l'utilisation réseau avec des envois groupés automatiques.
* Enrichissez les logs avec des attributs globaux, des informations utilisateur et des informations de compte.

## Configuration {#setup}

1. Avant d'envoyer des logs, initialisez le SDK Datadog en suivant la [documentation de configuration .NET MAUI][2]. Assurez-vous que `DdSdk.Initialize` (ou l'extension de générateur `.UseDatadog(...)`) s'exécute avant `DdLogs.Enable()`.

2. Activez la fonctionnalité Logs.

   Avec l'extension de générateur :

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

   Ou avec l'API autonome, appelez `DdLogs.Enable()` après `DdSdk.Initialize` :

   ```csharp
   using Datadog.Maui;

   DdLogs.Enable();
   ```

3. Envoyez une entrée de log avec l'une des méthodes suivantes :

   ```csharp
   DdLogs.Debug("A debug message.");
   DdLogs.Info("Some relevant information?");
   DdLogs.Warn("An important warning...");
   DdLogs.Error("An error was met!");
   ```

   Les messages de log sont envoyés au [Log Explorer][3] de Datadog et apparaissent sous le nom de service que vous avez configuré lors de l'initialisation du SDK.

## Enrichir vos logs {#enrich-your-logs}

Les logs héritent du contexte déjà défini sur le SDK principal. Vous n'avez pas besoin d'attacher les mêmes métadonnées à chaque appel : définissez-les une fois et chaque log émis les inclura.

### Attributs globaux {#global-attributes}

Les attributs ajoutés avec `DdSdk.AddAttribute` (ou `DdSdk.AddAttributes`) sont attachés à chaque log, événement RUM et trace émis après l'appel. Utilisez-les pour un contexte transversal tel que les indicateurs de fonctionnalité, les identifiants d'expérience ou les canaux de publication.

```csharp
DdSdk.AddAttribute("plan", "premium");
DdSdk.AddAttribute("experiment", "new-checkout-flow");

// Remove when the context no longer applies
DdSdk.RemoveAttribute("experiment");
```

### Informations utilisateur {#user-information}

Utilisez `DdSdk.SetUserInfo` pour attacher une identité à chaque ligne de log pour l'utilisateur actuel. Cela facilite le tri des logs relatifs à un utilisateur spécifique lors de l'examen d'un ticket de support.

```csharp
DdSdk.SetUserInfo("user-123", "Jane Doe", "jane@example.com",
    new Dictionary<string, object> { { "plan", "premium" } });
```

Consultez [Suivi des sessions utilisateur][4] pour obtenir la référence complète des attributs.

### Informations de compte {#account-information}

Pour les applications B2B, `DdSdk.SetAccountInfo` attache une identité de compte à chaque log. Utilisez-le avec — et non à la place de — les informations utilisateur.

```csharp
DdSdk.SetAccountInfo("acct-456", "Acme Corp",
    new Dictionary<string, object> { { "tier", "enterprise" } });
```

## Endpoint personnalisé {#custom-endpoint}

Pour effectuer des tests avec un serveur simulé local, un déploiement Datadog sur site ou un proxy d'entreprise, transmettez un `CustomEndpoint` lors de l'activation de Logs :

```csharp
DdLogs.Enable(new DdLogsConfiguration
{
    CustomEndpoint = "https://logs-proxy.example.com/v1/input"
});
```

Si vous devez également acheminer le reste du trafic du SDK via un proxy, configurez `ProxyConfiguration` sur le SDK lui-même. Consultez [Configuration avancée > Configuration du proxy][5].

## Collecte par lots {#batch-collection}

Tous les logs sont d'abord stockés sur l'appareil local par lots. Chaque lot suit la spécification d'ingestion. Les lots sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée pour garantir que le SDK Datadog n'impacte pas l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue.

Les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes. Cela garantit que le SDK n'utilise pas trop d'espace disque.

Avant que les données ne soient transférées vers Datadog, elles sont stockées en texte clair dans le répertoire de cache de votre application.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-maui
[2]: /fr/real_user_monitoring/setup/install/?platform=maui
[3]: /fr/logs/explorer
[4]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=maui#set-user-information
[5]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui#proxy-configuration