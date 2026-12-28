---
aliases:
- /fr/real_user_monitoring/application_monitoring/android/error_tracking
- /fr/real_user_monitoring/mobile_and_tv_monitoring/android/error_tracking
code_lang: android
code_lang_weight: 10
description: Configurez l'Error Tracking pour vos applications Android afin de surveiller
  les plantages, les exceptions et les erreurs d'application.
further_reading:
- link: /error_tracking/frontend
  tag: Documentation
  text: Error Tracking côté frontend
- link: https://github.com/DataDog/dd-sdk-android
  tag: Code source
  text: Code source de dd-sdk-android
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: Débuter avec Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentation
  text: Visualiser les données d'Error Tracking dans l'Explorer
title: Rapports de plantage et Error Tracking pour Android
type: multi-code-lang
---
## Présentation {#overview}

L'[Error Tracking][1] Android vous offre une visibilité complète sur la santé de votre application mobile en capturant automatiquement les plantages, les exceptions et les erreurs. Grâce à cette fonctionnalité, vous pouvez :

- Surveillez la stabilité de l'application en temps réel grâce à des alertes de plantage instantanées et au suivi du taux d'erreur par version, appareil et segment d'utilisateur.
- Déboguez les problèmes plus rapidement grâce aux traces de pile désobfusquées et au téléversement automatique des fichiers de mappage ProGuard pour faciliter l'identification des problèmes.
- Améliorez la qualité de l'application en identifiant les fonctionnalités sujettes aux plantages, en suivant les tendances des erreurs et en hiérarchisant les correctifs pour une meilleure satisfaction des utilisateurs.
- Accédez aux dashboards et aux attributs agrégés des plantages Android.
- Affichez les rapports de plantage Android désobfusqués avec une analyse des tendances.

Le SDK Android Datadog prend en charge Android 6.0 et versions ultérieures (niveau d'API 23) et Android TV.

Vos rapports de plantage apparaissent dans [{{< ui >}}Error Tracking{{< /ui >}}][2].

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK Android, suivez les [instructions de configuration dans l'application][3] ou consultez la [documentation de configuration d'Android][4].

### Étape 1 – Déclarer le SDK Android comme dépendance {#step-1-declare-the-android-sdk-as-a-dependency}

Déclarez [dd-sdk-android-rum][5] et le [plugin Gradle][6] comme dépendances dans le fichier **du module d'application** `build.gradle` :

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

### Étape 2 - Spécifiez les détails de l'application dans l'interface utilisateur {#step-2-specify-application-details-in-the-ui}

1. Accédez à [{{< ui >}}Errors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Browser and Mobile{{< /ui >}} > {{< ui >}}\+ New Application{{< /ui >}}][7].
2. Sélectionnez `android` comme type d'application et saisissez un nom d'application pour générer un ID d'application Datadog et un jeton client uniques.
3. Cliquez sur {{< ui >}}Create Application{{< /ui >}}.



### Étape 3 – Initialiser le SDK Datadog avec le contexte de l'application {#step-3-initialize-the-datadog-sdk-with-application-context}

#### Mettez à jour l'extrait d'initialisation {#update-the-initialization-snippet}

Dans l'extrait d'initialisation, définissez un nom d'environnement, un nom de service et un numéro de version. Dans les exemples ci-dessous, `APP_VARIANT_NAME` spécifie la variante de l'application qui génère des données. Pour plus d'informations, consultez [Utilisation des tags][10].

Lors de l'initialisation, vous pouvez également définir le taux d'échantillonnage (sessions RUM) et définir le consentement au suivi pour la conformité au RGPD, comme décrit ci-dessous. Consultez [les autres options de configuration][11] pour initialiser la bibliothèque.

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

Les identifiants d'initialisation nécessitent le nom de variante de votre application et utilisent la valeur de `BuildConfig.FLAVOR`. Grâce à la variante, le SDK peut faire correspondre les erreurs signalées depuis votre application aux fichiers de mappage téléversés par le plugin Gradle. Si vous n'avez pas de variantes, les identifiants utilisent une chaîne vide.

Le plugin Gradle téléverse automatiquement le fichier ProGuard `mapping.txt` approprié au moment de la compilation afin que vous puissiez consulter les traces de pile des erreurs désobfusquées. Pour plus d'informations, consultez la section [Téléverser votre fichier de mappage](#upload-your-mapping-file).

#### Activez la fonctionnalité pour commencer à envoyer des données {#enable-the-feature-to-start-sending-data}

Pour permettre au SDK Android de commencer à envoyer des données :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold) // Not applicable to Error Tracking
    .useViewTrackingStrategy(strategy)
    .build()
Rum.enable(rumConfig)
```
{{% /tab %}}

{{% tab "Java" %}}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold) // Not applicable to Error Tracking
    .useViewTrackingStrategy(strategy)
    .build();
Rum.enable(rumConfig);
```

{{% /tab %}}
{{< /tabs >}}

Consultez [`ViewTrackingStrategy`][12] pour activer le suivi automatique de toutes vos vues (activités, fragments et plus encore).

#### Instrumentez vos webviews (facultatif) {#instrument-your-webviews-optional}

Si votre application Android utilise des WebViews pour afficher du contenu web, vous pouvez les instrumenter pour suivre les erreurs JavaScript et les plantages qui surviennent dans le contenu web.

Pour instrumenter vos vues Web :

1. Ajoutez la dépendance Gradle en déclarant dd-sdk-android-webview comme dépendance dans votre fichier build.gradle :

   ```groovy
   dependencies {
    implementation "com.datadoghq:dd-sdk-android-webview:<latest_version>"
   }
   ```
2. Activez le suivi des WebViews pour une instance WebView donnée en fournissant une liste d'hôtes à suivre :

   ```kotlin
   WebViewTracking.enable(webView, hosts)
   ```

Pour plus d'informations, consultez [Suivi des vues Web][8].

### Étape 4 – Ajouter le signalement des plantages NDK {#step-4-add-ndk-crash-reporting}

Si votre application Android utilise du code natif (C/C++) via le NDK (Native Development Kit) Android, vous pouvez suivre les plantages qui surviennent dans ce code natif. Le code natif est souvent utilisé pour les opérations où les performances sont essentielles, pour le traitement d'images ou pour réutiliser des bibliothèques C/C++ existantes.

Sans signalement des plantages NDK, les plantages dans votre code natif n'apparaissent pas dans Error Tracking, ce qui rend difficile le débogage des problèmes dans cette partie de votre application.

Pour activer le signalement des plantages NDK, utilisez le plugin Datadog NDK :

1. Ajoutez la dépendance Gradle en déclarant la bibliothèque comme dépendance dans votre fichier `build.gradle` :

   ```kotlin
    dependencies {
        implementation("com.datadoghq:dd-sdk-android-ndk:x.x.x")
        //(...)
    }
   ```
2. Activez la collecte des plantages NDK après l'initialisation du SDK :

    ```kotlin
    NdkCrashReports.enable()
    ```

### Étape 5 – Ajouter le signalement des ANR {#step-5-add-anr-reporting}

Une « Application Not Responding » ([ANR][18]) est un type d'erreur spécifique à Android qui se déclenche lorsque l'application ne répond pas pendant trop longtemps. Vous pouvez ajouter le signalement des ANR à votre configuration RUM pour surveiller ces problèmes de réactivité de l'application.

Pour activer le signalement des ANR, ajoutez ce qui suit à votre configuration RUM :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .useViewTrackingStrategy(strategy)
    .build()
Rum.enable(rumConfig)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .useViewTrackingStrategy(strategy)
    .build();
Rum.enable(rumConfig);
```
{{% /tab %}}
{{< /tabs >}}

Les ANR sont uniquement signalées via le SDK (pas via les Logs).

**Remarque** : si vous voyez `com.datadog.android.rum.internal.anr.ANRException` dans vos rapports de plantage, le SDK Datadog n'est pas à l'origine de l'ANR. `ANRException` est le mécanisme du SDK permettant de détecter et de faire remonter les ANR dans Error Tracking. La cause première est toujours du code applicatif bloquant le thread principal.

#### Signalement des ANR fatales {#reporting-fatal-anrs}
Les ANR fatales entraînent des plantages. L'application les signale lorsqu'elle ne répond plus, ce qui conduit le système d'exploitation Android à afficher une boîte de dialogue à l'utilisateur, qui choisit de forcer la fermeture de l'application via cette fenêtre.

{{< img src="real_user_monitoring/error_tracking/rum-anr-fatal.png" alt="Un rapport de plantage fatal dans Error Tracking." >}}

- Sur la page {{< ui >}}Error Tracking{{< /ui >}}, les ANR fatales sont regroupées en fonction de leur similarité, ce qui peut entraîner la création de plusieurs **problèmes individuels**.
- Par défaut, Datadog intercepte les ANR fatales via l'[API ApplicationExitInfo][19] (disponible depuis *[Android 30+][20]*), qui peut être lue au prochain lancement de l'application.
- Sur *[Android 29][21] et versions antérieures*, le signalement des ANR fatales n'est pas possible.

#### Signalement des ANR non fatales {#reporting-non-fatal-anrs}
Les ANR non fatales peuvent avoir entraîné ou non la fermeture (le plantage) de l'application.

{{< img src="real_user_monitoring/error_tracking/rum-anr-non-fatal.png" alt="Un rapport de plantage non fatal dans Error Tracking." >}}

- Sur la page {{< ui >}}Error Tracking{{< /ui >}}, les ANR non fatales sont regroupées sous un **seul** problème en raison de leur niveau de bruit.
- Par défaut, le signalement des ANR non fatales sur *Android 30+* est **désactivé** car cela créerait trop de bruit par rapport aux ANR fatales. En revanche, sur *Android 29* et les versions antérieures, le signalement des ANR non fatales est **activé** par défaut, car les ANR fatales ne peuvent pas être signalées sur ces versions.

Pour toute version d'Android, vous pouvez remplacer le paramètre par défaut pour le signalement des ANR non fatales en définissant `trackNonFatalAnrs` sur `true` ou `false` lors de l'initialisation du SDK.


###  Étape 6 – Obtenir les traces de pile désobfusquées {#step-6-get-deobfuscated-stack-traces}

Lorsque votre application Android est compilée pour la production, le code est généralement obfusqué à l'aide de ProGuard ou R8 afin de réduire la taille de l'application et de protéger la propriété intellectuelle. Cette obfuscation rend les traces de pile dans les rapports de plantage illisibles, affichant des noms de classe et de méthode sans signification comme `a.b.c()` au lieu de `com.example.MyClass.myMethod()`.

Pour rendre ces traces de pile lisibles pour le débogage, vous devez téléverser vos fichiers de mappage vers Datadog. Ces fichiers contiennent le mappage entre le code obfusqué et le code original, ce qui permet à Datadog de désobfusquer automatiquement les traces de pile dans vos rapports d'erreur.

#### Fonctionnement {#how-it-works}

Datadog utilise un ID de build unique généré pour chaque build afin de faire correspondre automatiquement les traces de pile avec les fichiers de mappage corrects. Cela garantit :

- Les traces de pile sont toujours désobfusquées avec le fichier de mappage correct, quel que soit le moment où il a été téléversé.
- Vous pouvez téléverser des fichiers de mappage lors des builds de préproduction ou de production.
- Le processus fonctionne de manière transparente entre les différentes variantes de build et les différents environnements.

Le processus de correspondance dépend de votre version du [plugin Android Gradle][22] :

- **Versions 1.13.0 et supérieures** : utilise le champ `build_id` (nécessite le SDK Android Datadog 2.8.0 ou version ultérieure)
- **Versions antérieures** : utilise une combinaison des champs `service`, `version` et `variant`

#### Téléverser votre fichier de mappage {#upload-your-mapping-file}

Le plugin Gradle Android automatise le processus de téléversement du fichier de mappage. Après configuration, il téléverse automatiquement le fichier de mappage ProGuard/R8 approprié pour chaque variante de build lorsque vous compilez votre application.

**Remarque** : téléverser à nouveau un fichier de mappage ne remplace pas le fichier existant si la version n'a pas changé. Pour plus d'informations sur les limitations de taille de fichier et autres contraintes, consultez la section [Limitations](#limitations).

#### Exécuter les tâches de téléversement {#run-the-upload-tasks}

Après avoir configuré le plugin, exécutez les tâches Gradle pour téléverser votre fichier de mappage ProGuard/R8 et les fichiers de symboles NDK vers Datadog :

```bash
./gradlew uploadMappingRelease
./gradlew uploadNdkSymbolFilesRelease
```

Pour toute erreur donnée, vous pouvez accéder au chemin du fichier, au numéro de ligne et à un extrait de code pour chaque élément de la trace de pile associée.

{{< tabs >}}
{{% tab "US" %}}

1. Ajoutez l'[Android Gradle Plugin][22] à votre projet Gradle à l'aide de l'extrait de code suivant.

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [Créez une clé d'API Datadog dédiée][23] et exportez-la en tant que variable d'environnement nommée `DD_API_KEY` ou `DATADOG_API_KEY`. Vous pouvez également la transmettre en tant que propriété de tâche ou, si vous disposez d'un fichier `datadog-ci.json` à la racine de votre projet, elle peut être récupérée depuis une propriété `apiKey` de ce fichier.
3. Si vous le souhaitez, configurez le plugin dans votre script `build.gradle` pour téléverser les fichiers vers la région UE :
   
   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. Exécutez la tâche de téléversement après la construction de votre APK obfusqué :
    
   ```bash
   ./gradlew uploadMappingRelease
   ```

5. Si vous exécutez du code natif, exécutez la tâche de téléversement des symboles NDK :
   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

**Remarque** : si votre projet utilise des déclinaisons supplémentaires, le plugin fournit une tâche de téléversement pour chaque variante pour laquelle l'obfuscation est activée. Dans ce cas, initialisez le SDK Android avec un nom de variante approprié (l'API nécessaire est disponible dans les versions `1.8.0` et ultérieures).

[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "EU" %}}
1. Ajoutez l'[Android Gradle Plugin][22] à votre projet Gradle à l'aide de l'extrait de code suivant.

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [Créez une clé d'API Datadog dédiée][23] et exportez-la en tant que variable d'environnement nommée `DD_API_KEY` ou `DATADOG_API_KEY`. Vous pouvez également la transmettre en tant que propriété de tâche ou, si vous disposez d'un fichier `datadog-ci.json` à la racine de votre projet, elle peut être récupérée depuis une propriété `apiKey` de ce fichier.
3. Configurez le plugin pour utiliser la région UE en ajoutant l'extrait suivant dans le script `build.gradle` de votre application :

   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. Exécutez la tâche de téléversement après la construction de votre APK obfusqué :
   
   ```bash
   ./gradlew uploadMappingRelease
   ```
   
5. Si vous exécutez du code natif, exécutez la tâche de téléversement des symboles NDK :
   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

**Remarque** : si votre projet utilise des déclinaisons supplémentaires, le plugin fournit une tâche de téléversement pour chaque variante pour laquelle l'obfuscation est activée. Dans ce cas, initialisez le SDK Android avec un nom de variante approprié (l'API nécessaire est disponible dans les versions `1.8.0` et ultérieures).

[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

#### Lister les fichiers de mappage téléversés {#list-uploaded-mapping-files}

Consultez la page [RUM Debug Symbols][24] pour voir tous les symboles téléversés.

## Fonctionnalités avancées d'Error Tracking {#advanced-error-tracking-features}

{{% collapse-content title="Activer le consentement au suivi (conformité au RGPD)" level="h3" expanded=false id="set-tracking-consent" %}}

Pour être conforme au RGPD, le SDK nécessite la valeur de consentement de suivi lors de l'initialisation.

Le consentement de suivi peut prendre l'une des valeurs suivantes :

- `TrackingConsent.PENDING` : (Par défaut) Le SDK commence à collecter et à regrouper les données, mais ne les envoie pas à
 des données. Le SDK attend la nouvelle valeur de consentement de suivi pour décider quoi faire des données regroupées.
- `TrackingConsent.GRANTED` : le SDK commence à collecter les données et les envoie à l'endpoint de collecte de données.
- `TrackingConsent.NOT_GRANTED` : le SDK ne collecte aucune donnée. Vous ne pouvez pas envoyer manuellement de logs, de traces ou d'événements.

Pour **mettre à jour le consentement de suivi** après l'initialisation du SDK, appelez `Datadog.setTrackingConsent(<NEW CONSENT>)`. Le SDK modifie son comportement en fonction du nouveau consentement. Par exemple, si le consentement de suivi actuel est `TrackingConsent.PENDING` et que vous le remplacez par :

- `TrackingConsent.GRANTED` : le SDK envoie toutes les données actuellement regroupées et les données futures directement à l'endpoint de collecte de données.
- `TrackingConsent.NOT_GRANTED` : le SDK efface toutes les données regroupées et ne collecte aucune donnée future.

{{% /collapse-content %}}

{{% collapse-content title="Taux de session d'échantillonnage" level="h3" expanded=false id="sample-session-rates" %}}

Pour contrôler les données que votre application envoie à Datadog, vous pouvez spécifier un taux d'échantillonnage pour les sessions lors de [l'initialisation de RUM][11]. Le taux d'échantillonnage est un pourcentage compris entre 0 et 100. Par défaut, `sessionSamplingRate` est défini sur 100 (conserver toutes les sessions).

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
        // Here 75% of the RUM sessions are sent to Datadog
        .setSessionSampleRate(75.0f)
        .build()
Rum.enable(rumConfig)
```

{{% /collapse-content %}}

{{% collapse-content title="Initialiser l'intercepteur pour suivre les événements réseau" level="h3" expanded=false id="interceptor" %}}

L'intercepteur réseau suit automatiquement les requêtes et réponses HTTP, capturant les erreurs réseau, les délais d'attente et les problèmes de performance qui peuvent vous aider à corréler les problèmes réseau avec les plantages de l'application et les problèmes d'expérience utilisateur. Pour initialiser un intercepteur pour le suivi des événements réseau :

1. Pour le traçage distribué, [ajoutez et activez la fonctionnalité Trace][13].
2. Ajoutez la dépendance Gradle à la bibliothèque `dd-sdk-android-okhttp` dans le fichier `build.gradle` au niveau du module :

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    }
    ```

3. Pour suivre vos requêtes OkHttp en tant que ressources, ajoutez l'[intercepteur][14] fourni :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val tracedHostsWithHeaderType = mapOf(
    "example.com" to setOf(
        TracingHeaderType.DATADOG,
        TracingHeaderType.TRACECONTEXT),
    "example.eu" to setOf(
        TracingHeaderType.DATADOG,
        TracingHeaderType.TRACECONTEXT))
val okHttpClient = OkHttpClient.Builder()
    .addInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build()
```
{{% /tab %}}

{{% tab "Java" %}}

```java
Map<String, Set<TracingHeaderType>> tracedHostsWithHeaderType = new HashMap<>();
Set<TracingHeaderType> datadogAndW3HeadersTypes = new HashSet<>(Arrays.asList(TracingHeaderType.DATADOG, TracingHeaderType.TRACECONTEXT));
tracedHostsWithHeaderType.put("example.com", datadogAndW3HeadersTypes);
tracedHostsWithHeaderType.put("example.eu", datadogAndW3HeadersTypes);
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build();
```
{{% /tab %}}
{{< /tabs >}}

4. Pour créer automatiquement des ressources et des spans RUM pour vos requêtes OkHttp, utilisez le `DatadogInterceptor` comme intercepteur.
   - Ceci enregistre chaque requête traitée par le `OkHttpClient` en tant que ressource, avec toutes les informations pertinentes (URL, méthode, code de statut et erreur) remplies automatiquement. Seules les requêtes réseau ayant démarré lorsqu'une vue est active sont suivies. Pour suivre les requêtes lorsque votre application est en arrière-plan, [créez une vue manuellement][15].
      
5. Pour surveiller les redirections ou les nouvelles tentatives réseau, vous pouvez utiliser le `DatadogInterceptor` comme [intercepteur réseau][16] :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val okHttpClient = OkHttpClient.Builder()
    .addNetworkInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addNetworkInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build();
```
{{% /tab %}}
{{< /tabs >}}

**Remarques** :
- Pour utiliser des spans mais pas de ressources RUM, vous pouvez utiliser le `TracingInterceptor` au lieu du `DatadogInterceptor` comme décrit ci-dessus.
- Si vous utilisez plusieurs intercepteurs, ajoutez le `DatadogInterceptor` en premier.

Vous pouvez également ajouter un `EventListener` pour le `OkHttpClient` afin de [suivre automatiquement le temps de chargement des ressources][17] pour les fournisseurs tiers et les requêtes réseau.

{{% /collapse-content %}}

{{% collapse-content title="Suivre les événements en arrière-plan" level="h3" expanded=false id="track-background-events" %}}

Vous pouvez suivre des événements tels que les plantages et les requêtes réseau lorsque votre application est en arrière-plan (par exemple, lorsqu'aucune vue active n'est disponible). 

Ajoutez l'extrait suivant lors de la configuration :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
.trackBackgroundEvents(true)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
.trackBackgroundEvents(true)
```
{{% /tab %}}
{{< /tabs >}}
<div class="alert alert-info"><p>Le suivi des événements en arrière-plan peut entraîner des sessions supplémentaires, ce qui peut avoir une incidence sur la facturation. Pour toute question, <a href="https://docs.datadoghq.com/help/">contactez l'assistance Datadog.</a></p>
</div>

{{% /collapse-content %}}

{{% collapse-content title="Envoyer des données lorsque l'appareil est hors ligne" level="h3" expanded=false id="sending-data-device-offline" %}}

Le SDK Android garantit la disponibilité des données lorsque l'appareil de votre utilisateur est hors ligne. Dans les zones à faible couverture réseau, ou lorsque la batterie de l'appareil est trop faible, tous les événements sont d'abord stockés sur l'appareil local par lots. 

Chaque lot suit la spécification d'ingestion. Les lots sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée pour garantir que le SDK Datadog n'impacte pas l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.
 
Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue. Pour éviter que le SDK n'utilise trop d'espace disque, les données stockées sur le disque sont automatiquement supprimées lorsqu'elles deviennent trop anciennes.

{{% /collapse-content %}}

{{% collapse-content title="Options de configuration du plugin" level="h3" expanded=false id="plugin-config-options" %}}

Vous pouvez configurer plusieurs propriétés du plugin au moyen de son extension. Si vous utilisez plusieurs variantes, vous pouvez définir la valeur d'une propriété pour une déclinaison spécifique de la variante.

Par exemple, pour une variante `fooBarRelease`, vous pouvez utiliser la configuration suivante :

```kotlin
datadog {
    foo {
        versionName = "foo"
    }
    bar {
        versionName = "bar"
    }
    fooBar {
        versionName = "fooBar"
    }
}
```

La configuration de la tâche pour cette variante résulte de la fusion des trois configurations de déclinaison fournies dans l'ordre suivant :

1. `bar`
2. `foo`
3. `fooBar`

La propriété `versionName` prend ainsi la valeur finale `fooBar`.

| Nom de la propriété              | Description                                                                                                                                                                                               |
|----------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `versionName`              | Le nom de version de l'application (par défaut, la version déclarée dans le bloc `android` de votre script `build.gradle`).                                                                                                               |
| `serviceName`              | Le nom de service de l'application (par défaut, le nom de paquet de votre application tel que déclaré dans le bloc `android` de votre script `build.gradle`).                                                                                                                          |
| `site`                     | Le site Datadog vers lequel téléverser vos données (US1, US3, US5, EU1, US1_FED, US2_FED, AP1, AP2 ou UK1).                                                                                                                                       |
| `remoteRepositoryUrl`      | L'URL du dépôt distant où le code source a été déployé. Si cette valeur n'est pas fournie, elle est résolue à partir de votre configuration Git lors de l'exécution de la tâche.                     |
| `checkProjectDependencies` | Cette propriété contrôle si le plugin doit vérifier si le SDK Android Datadog est inclus dans les dépendances. Si ce n'est pas le cas, `none` est ignoré, `warn` consigne un avertissement et `fail` fait échouer la compilation avec une erreur (par défaut). |

{{% /collapse-content %}}

{{% collapse-content title="Intégrer à un pipeline CI/CD" level="h3" expanded=false id="plugin-config-options" %}}

Par défaut, la tâche de téléversement du fichier de mapping est indépendante des autres tâches du graphe de compilation. Exécutez la tâche manuellement lorsque vous devez téléverser le fichier de mapping.

Si vous souhaitez exécuter cette tâche dans un pipeline CI/CD et qu'elle doit faire partie du graphe de compilation, vous pouvez configurer la tâche de téléversement pour qu'elle s'exécute après la génération du fichier de mapping.

Par exemple :

```kotlin
tasks["minify${variant}WithR8"].finalizedBy { tasks["uploadMapping${variant}"] }
```
{{% /collapse-content %}}

## Limitations {#limitations}

### Taille des fichiers {#file-sizing}
[Les fichiers de mapping](#upload-your-mapping-file) sont limités à une taille de **800 Mo** chacun. Si votre projet possède un fichier de mapping plus volumineux, utilisez l'une des options suivantes pour réduire la taille du fichier :

- Réglez l'option `mappingFileTrimIndents` sur `true`. Cela réduit la taille de votre fichier de 5 % en moyenne.
- Définissez une table de correspondance `mappingFilePackagesAliases` : cela remplace les noms de paquets par des alias plus courts. **Note** : la trace de pile de Datadog utilise le même alias au lieu du nom de paquet d'origine, il est donc préférable d'utiliser cette option pour les dépendances tierces.

```kotlin
datadog {
    mappingFileTrimIndents = true
    mappingFilePackageAliases = mapOf(
        "kotlinx.coroutines" to "kx.cor",
        "com.google.android.material" to "material",
        "com.google.gson" to "gson",
        "com.squareup.picasso" to "picasso"
    )
}
```

Si votre fichier de mapping est toujours trop volumineux, compressez-le avant de le téléverser en définissant la propriété Gradle `dd-compress-mapping-file` (nécessite la version 1.30.0 ou ultérieure du plugin Datadog Android Gradle). La limite de 800 Mo s'applique alors au fichier compressé, et la taille du fichier doit être inférieure à **2 Go** après décompression.

Définissez la propriété dans `gradle.properties` :

```properties
dd-compress-mapping-file=true
```

Vous pouvez également la définir sur la ligne de commande lors de l'exécution de la tâche de téléversement :

```bash
./gradlew uploadMappingRelease -Pdd-compress-mapping-file
```

### Collecte {#collection}
Lors de l'examen du comportement du signalement des crashs RUM sur Android, tenez compte des points suivants :

- Un crash ne peut être détecté qu'une fois le SDK initialisé. Compte tenu de cela, il est recommandé d'initialiser le SDK dès que possible dans la méthode `onCreate` de votre application.
- Les crashs RUM doivent être associés à une vue RUM. Si un crash survient avant qu'une vue ne soit visible (généralement une Activity ou un Fragment dans un état `onResume`), ou après que l'utilisateur final a quitté l'application et l'a mise en arrière-plan, le crash est ignoré et n'est pas transmis pour collecte. Pour atténuer ce problème, utilisez la `trackBackgroundEvents()` [méthode][25] dans votre constructeur `RumConfiguration`.
- Seuls les crashs survenant lors de sessions échantillonnées sont conservés. Si le [taux d'échantillonnage des sessions n'est pas de 100 %][24], certains crashs ne sont pas signalés. 

## Testez votre implémentation {#test-your-implementation}

Pour vérifier votre configuration du signalement des crashs et d'Error Tracking sur Android, vous devez provoquer un crash dans votre application et confirmer que l'erreur apparaît dans Datadog.

Pour tester votre implémentation :

1. Exécutez votre application sur un émulateur Android ou sur un appareil réel.
2. Exécutez du code contenant une erreur ou provoquant un crash. Par exemple :

   ```kotlin
   fun onEvent() {
       throw RuntimeException("Crash the app")
   }
   ```

3. Une fois le crash survenu, redémarrez votre application et attendez que le SDK Android téléverse le rapport de crash dans [{{< ui >}}Error Tracking{{< /ui >}}][2].

## Extensions Kotlin {#kotlin-extensions}

### `Closeable` extension {#closeable-extension}

Vous pouvez surveiller l'utilisation de l'instance `Closeable` avec la méthode `useMonitored`, qui signale les erreurs à Datadog et ferme la ressource par la suite :

```kotlin
val closeable: Closeable = ...
closeable.useMonitored {
    // Your code here
}
```

### Suivre les fichiers locaux en tant que ressources {#track-local-assets-as-resources}

Vous pouvez suivre l'accès aux fichiers en utilisant la méthode d'extension `getAssetAsRumResource` :

```kotlin
val inputStream = context.getAssetAsRumResource(fileName)
```

L'utilisation des ressources locales peut être suivie en utilisant la méthode d'extension `getRawResAsRumResource` :

```kotlin
val inputStream = context.getRawResAsRumResource(id)
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/error_tracking/
[2]: https://app.datadoghq.com/rum/error-tracking
[3]: https://app.datadoghq.com/rum/application/create
[4]: /fr/real_user_monitoring/setup/install/?platform=android
[5]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-rum
[6]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[7]: https://app.datadoghq.com/error-tracking/settings/setup/client
[8]: /fr/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android
[9]: /fr/real_user_monitoring/setup/data_collected/?platform=android
[10]: /fr/getting_started/tagging/using_tags/
[11]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[12]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[13]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/android/
[14]: https://square.github.io/okhttp/features/interceptors/
[15]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
[16]: https://square.github.io/okhttp/features/interceptors/#network-interceptors
[17]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#automatically-track-network-requests
[18]: https://developer.android.com/topic/performance/vitals/anr
[19]: https://developer.android.com/reference/android/app/ApplicationExitInfo
[20]: https://developer.android.com/tools/releases/platforms#11
[21]: https://developer.android.com/tools/releases/platforms#10
[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
[24]: https://app.datadoghq.com/source-code/setup/rum
[25]: /fr/real_user_monitoring/setup/install/?platform=android