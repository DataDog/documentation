<!--
This partial contains setup instructions for the Unity SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos applications Unity avec le SDK Unity Datadog.

Le SDK Unity prend en charge [Real User Monitoring (RUM)][1], [Error Tracking][2] et [Product Analytics][11].

{% alert level="info" %}
Datadog prend en charge le monitoring Unity pour iOS, Android et WebGL pour Unity LTS 2022+.
{% /alert %}

Datadog ne prend pas en charge les déploiements sur ordinateur (Windows, Mac ou Linux) ou sur console depuis Unity. Si vous avez un jeu ou une application et souhaitez utiliser Datadog RUM pour surveiller ses performances, créez un ticket auprès du [support Datadog][3].


## Configuration {% #setup %}
{% stepper level="h4" %}

{% step title="Installer le SDK" %}
1. Installez le [External Dependency Manager for Unity (EDM4U)][4]. Vous pouvez le faire avec [Open UPM][5].

2. Ajoutez le package Unity du SDK Datadog à partir de son URL Git sur [https://github.com/DataDog/unity-package][6]. L'URL du package est `https://github.com/DataDog/unity-package.git`.

3. (Android uniquement) Configurez votre projet pour utiliser des [modèles Gradle][7] et activez à la fois {% ui %}Custom Main Template{% /ui %} et {% ui %}Custom Gradle Properties Template{% /ui %}.

4. (Android uniquement) Si vous compilez et recevez des erreurs `Duplicate class` (courantes dans Unity 2022.x), ajoutez le code suivant au bloc `dependencies` de votre `mainTemplate.gradle` :

```groovy
constraints {
     implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.0") {
         because("kotlin-stdlib-jdk8 is now a part of kotlin-stdlib")
     }
}
```

#### WebGL {% #webgl %}

1. Créez un modèle WebGL personnalisé en suivant les instructions fournies par [Unity][8] ou en utilisant la version légèrement modifiée disponible dans le [dépôt GitHub][9] de Datadog.

2. Si vous utilisez votre propre modèle WebGL ou si vous avez ajouté un nouveau modèle WebGL, modifiez-le pour inclure le SDK Browser de Datadog distribué via un CDN.

```html
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/us1/v6/datadog-logs.js"></script>
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/us1/v6/datadog-rum-slim.js"></script>
```
{% /step %}

{% step title="Configurer les paramètres Datadog dans Unity" %}

Après avoir installé le SDK Datadog pour Unity, vous devez configurer les paramètres de Datadog dans l'interface utilisateur d'Unity. Accédez à vos {% ui %}Project Settings{% /ui %} et cliquez sur la section {% ui %}Datadog{% /ui %} sur le côté gauche.

Les paramètres suivants sont disponibles :

| Paramètre | Requis ? | Description |
| --------- | --------- | ----------- |
| {% ui %}Enable Datadog{% /ui %} | Non | Indique si Datadog doit être activé. La désactivation de Datadog n'entraîne aucun échec des API Datadog, ne lève aucune exception et aucun appel ne renvoie `null`. Cela empêche uniquement le SDK d'envoyer des informations. |
| {% ui %}Output Symbol Files{% /ui %} | Non | Cette option active la sortie des fichiers de symboles pour les fonctionnalités de symbolisation et de mappage fichier/ligne de Datadog dans Datadog Error Tracking. |
| {% ui %}Perform Native Stack Mapping{% /ui %} | Non | Convertit les traces de pile C# en traces de pile natives dans les builds hors développement. Cela permet le mappage des fichiers et des lignes vers le code C# si les fichiers de symboles sont téléversés vers Datadog. Ceci n'est pas pris en charge si Output Symbols est désactivé.
| {% ui %}Client Token{% /ui %} | Oui | Votre jeton client créé pour votre application sur le site Web de Datadog. |
| {% ui %}Env{% /ui %} | Non | Le nom de l'environnement de votre application. La valeur par défaut est `"prod"`. |
| {% ui %}Service Name{% /ui %} | Non | Le nom de service de votre application. Si ce paramètre n'est pas défini, il est automatiquement défini sur le nom du package ou le nom du bundle de votre application (par exemple : com.example.android). |
| {% ui %}Datadog Site{% /ui %} | Oui | Le site vers lequel vous envoyez vos données. |
| {% ui %}Batch Size{% /ui %} | Oui | Définit la taille souhaitée des lots de données envoyés à Datadog. Cette valeur influe sur la taille et le nombre de requêtes effectuées par le SDK (de petits lots signifient plus de requêtes, mais chaque requête devient plus petite en taille). |
| {% ui %}Upload Frequency{% /ui %} | Oui | Définit la fréquence souhaitée d'envoi des données à Datadog. |
| {% ui %}Batch Processing Level{% /ui %} | Oui | Définit le nombre maximal de lots traités séquentiellement sans délai au cours d'un cycle de lecture/téléversement. |
| {% ui %}Enable Crash Reporting{% /ui %} | Non | Active le signalement des plantages dans le SDK RUM. |
| {% ui %}Forward Unity Logs{% /ui %} | Non | Indique s'il faut transférer les logs générés par les appels `Debug.Log` d'Unity vers le journaliseur par défaut de Datadog. |
| {% ui %}Remote Log Threshold{% /ui %} | Oui | Le niveau à partir duquel le journaliseur par défaut transfère les logs vers Datadog. Les logs inférieurs à ce niveau ne sont pas envoyés. |
| {% ui %}Enable RUM{% /ui %} | Non | Indique s'il faut activer l'envoi de données depuis les API Real User Monitoring de Datadog |
| {% ui %}Enable Automatic Scene Tracking{% /ui %} | Non | Indique si Datadog doit suivre automatiquement les nouvelles vues en interceptant le chargement `SceneManager` d'Unity. |
| {% ui %}RUM Application ID{% /ui %} | Oui (si RUM est activé) | L'ID d'application RUM créé pour votre application sur le site Web de Datadog. |
| {% ui %}Session Sample Rate{% /ui %} | Oui | Le pourcentage de sessions à envoyer à Datadog. Entre 0 et 100. |
| {% ui %}Trace Sample Rate{% /ui %} | Oui | Le pourcentage de traces distribuées à envoyer à Datadog. Entre 0 et 100. |
| {% ui %}Trace Context Injection{% /ui %} | Oui | Indique s'il faut injecter le contexte de trace dans {% ui %}All{% /ui %} les requêtes de ressources ou {% ui %}Only Sampled{% /ui %} celles qui sont échantillonnées. |
| {% ui %}Track Non-Fatal ANRs{% /ui %} | Non | (Android uniquement) Indique s'il faut suivre les erreurs ANR (Application Not Responding) non fatales. L'option {% ui %}SDK Default{% /ui %} désactive la détection des ANR sur Android 30+, car elle générerait trop de bruit par rapport aux ANR fatales. Sur Android 29 et versions antérieures, cependant, le signalement des ANR non fatales est activé par défaut, car les ANR fatales ne peuvent pas être signalées sur ces versions. |
| {% ui %}Track Non-Fatal App Hangs{% /ui %} | No | (iOS uniquement) Indique s'il faut suivre les blocages d'application non fatals. Les blocages d'application sont détectés lorsque l'application ne répond pas pendant une certaine durée. Le seuil Threshold indiqué correspond à la durée, en secondes, pendant laquelle l'application doit rester sans réponse avant d'être considérée comme bloquée de manière non fatale. |
| {% ui %}First Party Hosts{% /ui %} | No | Pour activer le traçage distribué, vous devez préciser quels hôtes sont considérés comme « internes » et reçoivent des informations de trace injectées. |

Vous pouvez ajuster le {% ui %}Session Sample Rate{% /ui %}, mais Datadog recommande d'utiliser des [filtres de rétention][12] pour contrôler le volume conservé.
{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}

Pour être conforme aux politiques de protection des données et de confidentialité, le SDK Unity Datadog nécessite la définition d'une valeur de consentement au suivi.

Le paramètre `trackingConsent` peut prendre l'une des valeurs suivantes :

  * `TrackingConsent.Pending` : le SDK Unity commence à collecter et à regrouper les données, mais ne les envoie pas à Datadog. Le SDK Unity attend la nouvelle valeur de consentement au suivi pour décider quoi faire des données regroupées.
  * `TrackingConsent.Granted` : le SDK Unity commence à collecter les données et les envoie à Datadog.
  * `TrackingConsent.NotGranted` : le SDK Unity ne collecte aucune donnée. Aucun log n'est envoyé à Datadog.

Avant que Datadog n'envoie des données, confirmez que l'utilisateur a donné son consentement `Tracking Consent`. Ceci est défini sur `TrackingConsent.Pending` lors de l'initialisation,
et doit être défini sur `TrackingConsent.Granted` avant que Datadog n'envoie des informations.

```csharp
DatadogSdk.Instance.SetTrackingConsent(TrackingConsent.Granted);
```

{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

Sélectionnez {% ui %}Enable RUM{% /ui %} dans la section Datadog des {% ui %}Project Settings{% /ui %} de votre projet et définissez votre {% ui %}RUM Application ID{% /ui %}. Consultez [Activer le module Datadog RUM][13] pour connaître les étapes suivantes.

{% /step %}

{% /stepper %}

## Journalisation {% #logging %}

Vous pouvez intercepter et envoyer des logs depuis le logger de débogage par défaut d'Unity en activant l'option et le seuil dans les paramètres de vos projets.

Datadog mappe les niveaux Unity vers les niveaux de log Datadog suivants :

| Unity LogType  | Niveau de log Datadog |
| -------------- | ----------------- |
| Log |  Info |
| Error |  Error |
| Assert |  Critical |
| Warning |  Warn |
| Exception |  Critical |

Vous pouvez accéder à ce logger par défaut pour ajouter des attributs ou des tags via la propriété `DatadogSdk.DefaultLogger`.

Vous pouvez également créer des loggers supplémentaires pour un contrôle plus précis des seuils, des noms de service, des noms de logger, ou pour fournir des attributs supplémentaires.

```csharp
var logger = DatadogSdk.Instance.CreateLogger(new DatadogLoggingOptions()
{
    NetworkInfoEnabled = true,
    DatadogReportingThreshold = DdLogLevel.Debug,
});
logger.Info("Hello from Unity!");

logger.Debug("Hello with attributes", new()
{
    { "my_attribute", 122 },
    { "second_attribute", "with_value" },
    { "bool_attribute", true },
    {
        "nested_attribute", new Dictionary<string, object>()
        {
            { "internal_attribute", 1.234 },
        }
    },
});
```

## Envoyer des données lorsque l'appareil est hors ligne {% #sending-data-when-device-is-offline %}

RUM aide à garantir la disponibilité des données lorsque l'appareil de votre utilisateur est hors ligne. Dans les zones où la couverture réseau est faible, ou lorsque la batterie de l'appareil est trop faible, tous les événements RUM sont d'abord stockés localement sur l'appareil par lots.

Chaque lot suit la spécification d'ingestion. Ils sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée, afin de contribuer à garantir que le SDK Datadog n'affecte pas l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue. Pour aider à garantir que le SDK n'utilise pas trop d'espace disque, les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes.

[1]: /fr/real_user_monitoring/
[2]: /fr/error_tracking/frontend/mobile/unity/
[3]: /fr/help/
[4]: https://github.com/googlesamples/unity-jar-resolver
[5]: https://openupm.com/packages/com.google.external-dependency-manager/
[6]: https://github.com/DataDog/unity-package
[7]: https://docs.unity3d.com/Manual/gradle-templates.html
[8]: https://docs.unity3d.com/2022.3/Documentation/Manual/webgl-templates.html
[9]: https://github.com/DataDog/dd-sdk-unity/tree/develop/samples/Datadog%20Sample/Assets/WebGLTemplates
[11]: /fr/product_analytics/
[12]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /fr/real_user_monitoring/setup/enable_rum/?platform=unity
