---
description: Recueillez des logs à partir de vos applications Android.
further_reading:
- link: https://github.com/DataDog/dd-sdk-android
  tag: Code source
  text: Code source dd-sdk-android
- link: logs/explorer
  tag: Documentation
  text: Apprendre à explorer vos logs
title: Log Collection Android
---
## Présentation {#overview}

Envoyez des logs vers Datadog depuis vos applications Android avec la [bibliothèque de journalisation côté client `dd-sdk-android-logs` de Datadog][1] et tirez parti des fonctionnalités suivantes :

* Envoyez des logs vers Datadog au format JSON nativement.
* Ajoutez `context` et des attributs personnalisés supplémentaires à chaque log envoyé.
* Transférez les exceptions Java ou Kotlin interceptées.
* Enregistrez les adresses IP réelles des clients et les agents utilisateurs.
* Utilisation réseau optimisée avec des envois groupés automatiques.

## Configuration {#setup}

1. Ajoutez la dépendance Gradle en déclarant la bibliothèque comme dépendance dans le fichier `build.gradle` au niveau du module. Assurez-vous de remplacer `x.x.x` dans l'exemple suivant par la dernière version de [dd-sdk-android-logs][2].

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-logs:x.x.x"
    }
    ```

2. Initialisez le SDK Datadog avec le contexte de votre application, le consentement de suivi, ainsi que le [jeton client Datadog][3]. Pour des raisons de sécurité, vous devez utiliser un jeton client ; vous ne pouvez pas utiliser de [clés d'API Datadog][4] pour configurer le SDK Datadog, car elles seraient exposées côté client dans le code octet de l'APK de l'application Android.

   Le `APP_VARIANT_NAME` spécifie la variante de l'application qui génère les données. Ceci est requis dans les identifiants d'initialisation ; utilisez votre valeur `BuildConfig.FLAVOR` ou une chaîne vide si vous n'avez pas de variantes. Le fichier `mapping.txt` ProGuard approprié sera automatiquement téléversé au moment de la compilation, ce qui vous permettra de consulter les traces de pile des erreurs désobfusquées. Pour plus d'informations, consultez [Android Crash Reporting et Error Tracking][5].

   Pour plus d'informations sur la configuration d'un jeton client, consultez la [documentation sur le jeton client][3].

   {{< site-region region="us" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
               clientToken = <CLIENT_TOKEN>,
               env = <ENV_NAME>,
               variant = <APP_VARIANT_NAME>
           ).build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="eu" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.EU1)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.EU1)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="us3" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.US3)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.US3)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="us5" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.US5)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.US5)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="gov" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.US1_FED)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.US1_FED)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

{{< site-region region="gov2" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.US2_FED)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.US2_FED)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="ap1" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.AP1)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.AP1)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="ap2" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.AP2)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.AP2)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="uk1" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
       override fun onCreate() {
           super.onCreate()
           val configuration = Configuration.Builder(
                   clientToken = <CLIENT_TOKEN>,
                   env = <ENV_NAME>,
                   variant = <APP_VARIANT_NAME>
               )
               .useSite(DatadogSite.UK1)
               .build()
           Datadog.initialize(this, configuration, trackingConsent)
       }
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
       @Override
       public void onCreate() {
           super.onCreate();
           Configuration configuration =
                   new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                           .useSite(DatadogSite.UK1)
                           .build();
           Datadog.initialize(this, configuration, trackingConsent);
       }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   Pour respecter le RGPD, le SDK nécessite la valeur du consentement au suivi lors de l'initialisation.
   Voici les différentes valeurs possibles pour le consentement au suivi :
   * `TrackingConsent.PENDING` : le SDK commence à collecter et à regrouper les données, mais ne les envoie pas à la plateforme de données
     des données. Le SDK attend la nouvelle valeur du consentement au suivi pour décider quoi faire des données regroupées.
   * `TrackingConsent.GRANTED` : le SDK commence à collecter les données et les envoie à l'endpoint de collecte de données.
   * `TrackingConsent.NOT_GRANTED` : le SDK ne collecte aucune donnée. Vous ne pourrez pas envoyer manuellement de logs, de traces ou
     des événements RUM.

   Pour mettre à jour le consentement au suivi après l'initialisation du SDK, appelez : `Datadog.setTrackingConsent(<NEW CONSENT>)`.
   Le SDK modifie son comportement en fonction du nouveau consentement. Par exemple, si le consentement au suivi actuel est `TrackingConsent.PENDING` et que vous le faites passer à :
   * `TrackingConsent.GRANTED` : le SDK envoie toutes les données actuellement regroupées en lots ainsi que les données futures directement à l'endpoint de collecte de données.
   * `TrackingConsent.NOT_GRANTED` : le SDK efface toutes les données regroupées en lots et ne collecte aucune donnée future.

   Utilisez la méthode utilitaire `isInitialized` pour vérifier si le SDK est correctement initialisé :

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```

   Lors de l'écriture de votre application, vous pouvez activer les logs de développement en appelant la méthode `setVerbosity` . Tous les messages internes de la bibliothèque ayant une priorité égale ou supérieure au niveau fourni sont ensuite enregistrés dans Logcat d'Android :
   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```

3. Configurez et activez la fonctionnalité Logs :

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logsConfig = LogsConfiguration.Builder().build()
   Logs.enable(logsConfig)
   ```
   {{% /tab %}}

   {{% tab "Java" %}}
   ```java
   LogsConfiguration logsConfig = new LogsConfiguration.Builder().build();
   Logs.enable(logsConfig);
   ```
   {{% /tab %}}
   {{< /tabs >}}

4. Configurez le logger Android :

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logger = Logger.Builder()
       .setNetworkInfoEnabled(true)
       .setLogcatLogsEnabled(true)
       .setRemoteSampleRate(100f)
       .setBundleWithTraceEnabled(true)
       .setName("<LOGGER_NAME>")
       .build()
   ```
   {{% /tab %}}

   {{% tab "Java" %}}
   ```java
   Logger logger = new Logger.Builder()
       .setNetworkInfoEnabled(true)
       .setLogcatLogsEnabled(true)
       .setRemoteSampleRate(100f)
       .setBundleWithTraceEnabled(true)
       .setName("<LOGGER_NAME>")
       .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

5. Envoyez une entrée de log personnalisée directement à Datadog avec l'une des fonctions suivantes :

    ```kotlin
    logger.d("A debug message.")
    logger.i("Some relevant information ?")
    logger.w("An important warning…")
    logger.e("An error was met!")
    logger.wtf("What a Terrible Failure!")
    ```

6. Les exceptions interceptées peuvent être envoyées avec un message :
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   try {
       doSomething()
   } catch (e: IOException) {
       logger.e("Error while doing something", e)
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   try {
       doSomething();
   } catch (IOException e) {
       logger.e("Error while doing something", e);
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}

    **Note**: All logging methods can have a throwable attached to them.

7. (Facultatif) Fournissez une map avec votre message de log pour ajouter des attributs au log émis. Chaque entrée de la map est ajoutée en tant qu'attribut.

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   logger.i("onPageStarted", attributes = mapOf("http.url" to url))
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   Map<String, Object> attributes = new HashMap<>();
   attributes.put("http.url", url);
   logger.i("onPageStarted", null, attributes);
   ```
   {{% /tab %}}
   {{< /tabs >}}

8. Si vous devez modifier certains attributs de vos événements de log avant leur regroupement en lots, vous pouvez le faire en fournissant une implémentation de `EventMapper<LogEvent>` lors de l'initialisation de la fonctionnalité Logs :

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logsConfig = LogsConfiguration.Builder()
               // ...
               .setEventMapper(logEventMapper)
               .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   LogsConfiguration logsConfig = new LogsConfiguration.Builder()
               // ...
               .setEventMapper(logEventMapper)
               .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

   **Remarque** : si vous renvoyez null ou une instance différente depuis l'implémentation de `EventMapper<LogEvent>`, l'événement sera abandonné.

## Journalisation avancée {#advanced-logging}

### Initialisation du logger {#logger-initialization}

Les méthodes suivantes dans `Logger.Builder` peuvent être utilisées lors de l'initialisation du logger pour envoyer des logs à Datadog :

| Méthode                           | Description                                                                                                                                                                                                                                                             |
|----------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `setNetworkInfoEnabled(true)`    | Ajoutez l'attribut `network.client.connectivity` à tous les logs. Les données enregistrées par défaut sont `connectivity` (`Wifi`, `3G`, `4G`...) et `carrier_name` (`AT&T - US`). `carrier_name` est uniquement disponible pour l'API Android niveau 28+.                                     |
| `setService(<SERVICE_NAME>)` | Définissez `<SERVICE_NAME>` comme valeur de l'[attribut standard][6] `service` associé à tous les logs envoyés à Datadog.                                                                                                                                                           |
| `setLogcatLogsEnabled(true)`     | Définissez sur `true` pour utiliser Logcat comme logger.                                                                                                                                                                                                                                  |
| `setBundleWithTraceEnabled(true)`| Définissez sur `true` (par défaut) pour regrouper les logs avec la trace active dans votre application. Ce paramètre vous permet d'afficher tous les logs envoyés pendant une trace spécifique en utilisant le dashboard Datadog.                                                        |
| `setBundleWithRumEnabled(true)`| Définissez sur `true` (par défaut) pour regrouper les logs avec le contexte RUM actuel dans votre application. Ce paramètre vous permet d'afficher tous les logs envoyés lorsqu'une View spécifique est active à l'aide de Datadog RUM Explorer.                                                        |
| `setName(<LOGGER_NAME>)`   | Définissez `<LOGGER_NAME>` comme valeur pour l'attribut `logger.name` joint à tous les logs envoyés à Datadog.                                                                                                                                                                  |
| `setRemoteSampleRate(<SAMPLE_RATE>)`   | Définissez le taux d'échantillonnage pour ce logger. Tous les logs produits par l'instance du logger sont échantillonnés de manière aléatoire selon le taux d'échantillonnage fourni (par défaut 100f = tous les logs). **Remarque** : Les logs Logcat ne sont pas échantillonnés.            |
| `setRemoteLogThreshold(<LOG_PRIORITY>)` | Définissez la priorité minimale des logs envoyés à Datadog. Les logs avec une priorité inférieure ne sont pas envoyés. La valeur par défaut est -1 (tout autoriser). |
| `build()`                        | Construisez une nouvelle instance de logger avec toutes les options définies.                                                                                                                                                                                                                       |

### Configuration globale {#global-configuration}

Vous trouverez ci-dessous les fonctions permettant d'ajouter/supprimer des tags et des attributs à tous les logs envoyés par un logger donné.

#### Tags globaux {#global-tags}

##### Ajouter des tags {#add-tags}

Utilisez la fonction `addTag("<TAG_KEY>", "<TAG_VALUE>")` pour ajouter des tags à tous les logs envoyés par un logger spécifique :

```kotlin
// This adds a tag "build_type:debug" or "build_type:release" accordingly
logger.addTag("build_type", BuildConfig.BUILD_TYPE)

// This adds a tag "device:android"
logger.addTag("device", "android")
```

Le `<TAG_VALUE>` doit être un `String`.

##### Supprimer des tags {#remove-tags}

Utilisez la fonction `removeTagsWithKey("<TAG_KEY>")` pour supprimer des tags de tous les logs envoyés par un logger spécifique :

```kotlin
// This removes any tag starting with "build_type"
logger.removeTagsWithKey("build_type")
```

Pour plus d'informations, consultez [Débuter avec les tags][7].

#### Attributs globaux {#global-attributes}

##### Ajouter des attributs {#add-attributes}

Par défaut, les attributs suivants sont ajoutés à tous les logs envoyés par un logger :

* `http.useragent` et ses propriétés `device` et `OS` extraites
* `network.client.ip` et ses propriétés géographiques extraites (`country`, `city`)

Utilisez la fonction `addAttribute("<ATTRIBUTE_KEY>", "<ATTRIBUTE_VALUE>")` pour ajouter un attribut personnalisé à tous les logs envoyés par un logger spécifique :

```kotlin
// This adds an attribute "version_code" with an Integer value for this logger instance
logger.addAttribute("version_code", BuildConfig.VERSION_CODE)

// This adds an attribute "version_name" with a String value for this logger instance
logger.addAttribute("version_name", BuildConfig.VERSION_NAME)
```

Des attributs peuvent être ajoutés globalement à toutes les instances de Logs (par exemple : nom du service, environnement) en utilisant :

```kotlin
// This adds an attribute "version_code" with an integer value in all Logs instances.
Logs.addAttribute("version_code", BuildConfig.VERSION_CODE)

// This adds an attribute "version_name" with a String value in all Logs instances.
Logs.addAttribute("version_name", BuildConfig.VERSION_NAME)
```

Le `<ATTRIBUTE_VALUE>` peut être n'importe quelle primitive, `String` ou `Date`.

##### Supprimer des attributs {#remove-attributes}

Utilisez la fonction `removeAttribute("<ATTRIBUTE_KEY>", "<ATTRIBUTE_VALUE>")` pour supprimer un attribut personnalisé de tous les logs envoyés par un logger spécifique :

```kotlin
// This removes the attribute "version_code" from all further log send.
logger.removeAttribute("version_code")

// This removes the attribute "version_name" from all further log send.
logger.removeAttribute("version_name")
```

Pour supprimer un attribut global de toutes les instances de Logs :

```kotlin
// This removes the attribute "version_code" from all Logs instances.
Logs.removeAttribute("version_code")

// This removes the attribute "version_name" from all Logs instances.
Logs.removeAttribute("version_name")
```

## Collecte par lots {#batch-collection}

Tous les logs sont d'abord stockés sur l'appareil local par lots. Chaque lot suit la spécification d'ingestion. Ils sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée pour garantir que le SDK Datadog n'impacte pas l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Ce qui signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue.

Les données stockées sur le disque sont automatiquement supprimées lorsqu'elles deviennent trop anciennes, afin d'éviter que le SDK n'utilise trop d'espace disque.

Avant que les données ne soient envoyées à Datadog, elles sont stockées en texte clair dans le répertoire de cache de votre application. Ce dossier de cache est protégé par le [bac à sable d'application Android][8], ce qui signifie que sur la plupart des appareils, ces données ne peuvent pas être lues par d'autres applications. Cependant, si l'appareil mobile est rooté, ou si quelqu'un altère le noyau Linux, les données stockées pourraient devenir lisibles.

## Extensions {#extensions}

### Timber {#timber}

Si votre base de code existante utilise Timber, vous pouvez transférer automatiquement tous ces logs vers Datadog en utilisant la [bibliothèque dédiée][9].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-logs
[2]: https://github.com/DataDog/dd-sdk-android/blob/develop/CHANGELOG.md
[3]: /fr/account_management/api-app-keys/#client-tokens
[4]: /fr/account_management/api-app-keys/#api-keys
[5]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#upload-debug-symbols-to-get-deobfuscated-stack-traces
[6]: /fr/logs/processing/attributes_naming_convention/
[7]: /fr/getting_started/tagging/
[8]: https://source.android.com/security/app-sandbox
[9]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-timber