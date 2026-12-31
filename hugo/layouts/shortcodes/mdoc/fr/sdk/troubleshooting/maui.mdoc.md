<!--
This partial contains troubleshooting content for the .NET MAUI SDK.
It can be included in the .NET MAUI SDK troubleshooting page or in the unified client_sdks view.
-->

## Vue d'ensemble {% #overview %}

Si vous rencontrez des problèmes lors de l'utilisation du SDK .NET MAUI de Datadog, consultez les [tickets ouverts sur GitHub][1] pour connaître les problèmes connus et leurs solutions. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][2] pour obtenir de l'aide.

## Activer la journalisation détaillée du SDK {% #enable-verbose-sdk-logging %}

Vous pouvez activer la journalisation détaillée du SDK pour faciliter le diagnostic des problèmes. Définissez `Verbosity` dans la configuration du SDK — tous les messages internes au niveau fourni ou supérieur sont écrits dans Logcat (Android) et dans la console du débogueur Xcode (iOS) :

```csharp
using Datadog.Maui;
using Datadog.Maui.Configuration;

DdSdk.Initialize(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    Verbosity = SdkVerbosity.DEBUG,
});
```

Niveaux pris en charge : `DEBUG`, `INFO`, `WARN`, `ERROR`. La même propriété peut être définie via JSON ([Configuration basée sur un fichier][3]) :

```json
{ "Verbosity": "DEBUG" }
```

Activez la journalisation détaillée uniquement lors du diagnostic — le volume de journaux supplémentaire peut affecter les performances de l'application sur les appareils utilisés pour le débogage.

## Aucun événement RUM n'apparaît dans Datadog {% #no-rum-events-appear-in-datadog %}

Effectuez les vérifications ci-dessous dans l'ordre.

### 1. Vérifier que le SDK est initialisé {% #1-confirm-the-sdk-is-initialized %}

`DdSdk.Initialize` (Modèle 2) et `.UseDatadog(...)` (Modèle 1) doivent être exécutés avant tout autre appel à la Datadog API. Si vous effectuez l'initialisation à partir d'un emplacement non par défaut (par exemple, un chemin de démarrage contrôlé par un indicateur de fonctionnalité), assurez-vous que ce code s'exécute à chaque démarrage à froid.

Avec la journalisation détaillée activée, le SDK affiche un message de démarrage confirmant le site, l'environnement et l'ensemble de fonctionnalités actifs.

### 2. Vérifier que le consentement au suivi est `Granted` {% #2-confirm-tracking-consent-is-granted %}

Si `TrackingConsent` est `Pending` ou `NotGranted`, le SDK n'envoie aucune donnée. Mettez à jour le consentement au moment de l'exécution après que l'utilisateur a accepté votre boîte de dialogue de confidentialité :

```csharp
DdSdk.SetTrackingConsent(TrackingConsent.Granted);
```

Consultez [Définir le consentement au suivi (conformité RGPD)][4] pour connaître la machine à états complète.

### 3. Vérifier que le site Datadog est le bon {% #3-confirm-the-right-datadog-site %}

Le site par défaut est `Us1`. Si votre organisation se trouve sur un site différent (`Us3`, `Us5`, `Eu1`, `Ap1`, `Ap2`, `Us1Fed`), configurez `Site` en conséquence sur `DdSdkConfiguration`. Le sélecteur de site en haut de ces pages de documentation met à jour les exemples de code en conséquence.

### 4. Vérifier l'ID de l'application et le jeton client {% #4-confirm-the-application-id-and-client-token %}

Un ID d'application erroné entraîne la suppression silencieuse des événements côté serveur. Vérifiez les valeurs par rapport à l'application que vous avez créée dans [**Digital Experience** > **Add an Application**][5].

## Les événements apparaissent, mais les traces de pile ne sont pas symbolisées {% #events-appear-but-stack-traces-are-not-symbolicated %}

Pour les plantages iOS natifs, le bundle `.dSYM` doit être téléversé vers Datadog. Consultez [Obtenir des traces de pile symbolisées][6] pour connaître le pipeline complet.

Pour les traces de pile C# gérées, les noms de fichiers et les numéros de ligne sont résolus côté serveur à partir des fichiers PDB portables téléversés avec `datadog-ci`. Sans eux, les entrées de pile n'affichent que les noms des méthodes. Consultez [Fonctionnement de la symbolisation C#][7] pour plus de détails.

## Les erreurs C# et les plantages natifs apparaissent deux fois {% #c-errors-and-native-crashes-appear-twice %}

Lorsque `NativeCrashReportEnabled = true`, une exception C# non gérée qui fait planter l'application est signalée à la fois comme une erreur C# gérée (via `AppDomain.UnhandledException`) et comme un plantage natif (via le rapporteur de plantage de la plateforme). Ce comportement est intentionnel — les deux événements partagent une session et une vue afin que vous puissiez les corréler. Pour n'en conserver qu'un, filtrez avec [`ErrorEventMapper`][8].

## Les actions automatiques sont regroupées sous la mauvaise vue {% #automatic-actions-are-bucketed-under-the-wrong-view %}

`TapGestureRecognizer.Tapped` et `SwipeGestureRecognizer.Swiped` ne se déclenchent qu'à la fin, donc un appui ou un balayage qui déclenche une navigation est enregistré sur la vue de destination plutôt que sur la vue source. Il s'agit d'une limitation connue qui n'affecte que les `View`s dotés de reconnaisseurs de gestes explicites ; les appuis `Button` et `ImageButton` ne sont pas affectés. Consultez [Limitation connue : navigation déclenchée par des gestes][9].

## Les attributs de vue sont attachés à la mauvaise vue {% #view-attributes-attach-to-the-wrong-view %}

`DdRum.AddViewAttribute` s'exécute sur la vue active dans le SDK au moment de l'appel. Si vous l'appelez depuis un constructeur de page ou `OnAppearing`, le SDK n'a pas encore appelé `StartView` pour la nouvelle page, et l'attribut est appliqué à la vue précédente.

Appelez `AddViewAttribute` depuis `OnNavigatedTo` à la place — à ce stade, le SDK a démarré la vue de destination. Consultez [Ajouter des attributs de vue][10].

## Les symboles ne sont pas téléversés une fois que `dotnet publish` est terminé {% #symbols-arent-uploaded-after-dotnet-publish-finishes %}

La cible MSBuild est ignorée silencieusement lorsque `datadog-ci` est manquant ou que `DATADOG_API_KEY` n'est pas défini. Le journaliseur de terminal masque ces messages par défaut — ajoutez `-v n -tl:off` à `dotnet publish` pour les voir :

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

Consultez [Dépannage du téléversement de symboles][11] pour obtenir la liste complète des vérifications de diagnostic.

[1]: https://github.com/DataDog/dd-sdk-maui/issues
[2]: /fr/help/
[3]: /fr/real_user_monitoring/setup/install/?platform=maui
[4]: /fr/real_user_monitoring/setup/install/?platform=maui
[5]: https://app.datadoghq.com/rum/application/create
[6]: /fr/error_tracking/frontend/mobile/maui/#get-symbolicated-stack-traces
[7]: /fr/error_tracking/frontend/mobile/maui/#how-c-symbolication-works
[8]: /fr/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=maui
[9]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui#known-limitation-gesture-driven-navigation
[10]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=maui#add-view-attributes
[11]: /fr/error_tracking/frontend/mobile/maui/#troubleshooting
