<!--
This partial contains setup instructions for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos applications Android avec le SDK Android Datadog.

Le SDK Android prend en charge [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][3] et [Product Analytics][4]. Il fonctionne avec Android 6.0+ (niveau d'API 23) et prend en charge l'écosystème Android ainsi que les systèmes d'exploitation basés sur Android, notamment Android TV, Android Automotive OS et Amazon Fire OS.

## Configuration {% #setup %}

**Choisissez votre méthode de configuration :**

- **[Agentic Onboarding (en avant-première)][5]** : Utilisez des agents de codage IA (Cursor, Claude Code) pour instrumenter automatiquement votre application à l'aide d'un seul prompt. L'agent détecte la structure de votre projet et configure le SDK RUM pour vous.
- **Configuration manuelle** (ci-dessous) : Suivez les instructions étape par étape pour ajouter et configurer manuellement le SDK.

### Configuration manuelle {% #manual-setup %}

{% stepper level="h4" %}

{% step title="Ajouter les dépendances" %}
Déclarez [dd-sdk-android-rum][6] et le [plugin Gradle][7] comme dépendances dans le fichier **de votre module d'application** `build.gradle`.

```groovy
buildscript {
    dependencies {
        classpath("com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x")
    }
}
plugins {
    id("com.datadoghq.dd-sdk-android-gradle-plugin")
    //(...)
}
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-rum:x.x.x"
    //(...)
}

```
{% /step %}

{% step title="Initialiser le SDK" %}

Dans l'extrait d'initialisation, définissez un nom d'environnement, un nom de service et un numéro de version. Dans les exemples ci-dessous, `APP_VARIANT_NAME` spécifie la variante de l'application qui génère des données. Pour plus d'informations, consultez [Utilisation des tags][8].

Ajoutez l'ID de Remote Configuration de votre application RUM avec `setRemoteConfigurationId()` pour mettre à jour les paramètres du SDK depuis Datadog sans déployer une nouvelle version de votre application. Pour plus d'informations, consultez [RUM Remote Configuration][9]. Consultez les [autres options de configuration][10] pour initialiser la bibliothèque.

{% site-region region="us" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
            clientToken = "<CLIENT_TOKEN>",
            env = "<ENV_NAME>",
            variant = "<APP_VARIANT_NAME>"
        )
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.EU1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.EU1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us3" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US3)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US3)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US5)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US5)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US1_FED)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US1_FED)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US2_FED)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US2_FED)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.AP1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.AP1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.AP2)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.AP2)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="uk1" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.UK1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.UK1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

Les identifiants d'initialisation nécessitent le nom de la variante de votre application et utilisent la valeur de `BuildConfig.FLAVOR`. Grâce à la variante, le SDK peut faire correspondre les erreurs signalées par votre application aux fichiers de mappage envoyés par le plugin Gradle. Si vous n'avez pas de variantes, les identifiants utilisent une chaîne vide.

Le plugin Gradle envoie automatiquement le fichier ProGuard `mapping.txt` approprié au moment de la compilation afin que vous puissiez consulter les traces de pile d'erreurs désobfusquées. Pour plus d'informations, consultez [Importer les symboles de débogage][11].

Vous pouvez ajuster le taux d'échantillonnage des sessions avec `setSessionSampleRate`, mais Datadog recommande d'utiliser des [filtres de rétention][13] pour contrôler le volume conservé. Pour plus de détails, consultez [Gérer les sessions][14].

{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}

Pour être conforme au RGPD, le SDK nécessite la valeur du consentement au suivi lors de l'initialisation.

Le consentement au suivi peut prendre l'une des valeurs suivantes :

- `TrackingConsent.PENDING` : (par défaut) le SDK commence à collecter les données et à les regrouper en lots, mais ne les envoie pas au
 des données. Le SDK attend la nouvelle valeur du consentement au suivi pour décider quoi faire des données regroupées en lots.
- `TrackingConsent.GRANTED` : le SDK commence à collecter les données et les envoie à l'endpoint de collecte de données.
- `TrackingConsent.NOT_GRANTED` : le SDK ne collecte aucune donnée. Vous n'êtes pas en mesure d'envoyer manuellement des logs, des traces ou des événements.

Pour **mettre à jour le consentement de suivi** après l'initialisation du SDK, appelez `Datadog.setTrackingConsent(<NEW CONSENT>)`. Le SDK modifie son comportement en fonction du nouveau consentement. Par exemple, si le consentement au suivi actuel est `TrackingConsent.PENDING` et que vous le remplacez par :

- `TrackingConsent.GRANTED` : le SDK envoie directement à l'endpoint de collecte de données toutes les données actuellement regroupées en lots ainsi que les données futures.
- `TrackingConsent.NOT_GRANTED` : le SDK efface toutes les données regroupées en lots et ne collecte aucune donnée future.
{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

Pour commencer à envoyer des données RUM, consultez [Activer le module Datadog RUM][12].
{% /step %}

{% /stepper %}

## Envoi de données lorsque l'appareil est hors ligne {% #sending-data-when-device-is-offline %}

Le SDK Android conserve les données disponibles lorsque l'appareil de votre utilisateur est hors ligne. Dans les zones où la couverture réseau est faible, ou lorsque la batterie de l'appareil est trop déchargée, tous les événements sont d'abord stockés par lots sur l'appareil.

Chaque lot suit la spécification d'ingestion. Les lots sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée pour que le SDK Datadog ne nuise pas à l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue. Pour éviter que le SDK n'utilise trop d'espace disque, les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes.

[1]: /fr/real_user_monitoring/
[2]: /fr/error_tracking/frontend/mobile/android
[3]: /fr/session_replay/mobile/
[4]: /fr/product_analytics/
[5]: /fr/agentic_onboarding/?tab=realusermonitoring
[6]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-rum
[7]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[8]: /fr/getting_started/tagging/using_tags/#rum--session-replay
[9]: /fr/real_user_monitoring/remote_configuration/
[10]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[11]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#upload-debug-symbols-to-get-deobfuscated-stack-traces
[12]: /fr/real_user_monitoring/setup/enable_rum/?platform=android
[13]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[14]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
