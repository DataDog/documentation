<!--
This partial contains integrated libraries content for the Android SDK.
It can be included in the Android SDK integrated libraries page or in the unified client_sdks view.
-->

Cette page répertorie les bibliothèques intégrées que vous pouvez utiliser pour les applications Android et Android TV.

## Coil {% #coil %}

Si vous utilisez Coil pour charger des images dans votre application, consultez la [bibliothèque Coil dédiée][1] de Datadog.

## Fresco {% #fresco %}

Si vous utilisez Fresco pour charger des images dans votre application, consultez la [bibliothèque Fresco dédiée][2] de Datadog.

## Glide {% #glide %}

Si vous utilisez Glide pour charger des images dans votre application, consultez la [bibliothèque Glide dédiée][3] de Datadog.

## Jetpack Compose {% #jetpack-compose %}

Jetpack Compose est une boîte à outils permettant de créer une interface utilisateur native sous Android. Si votre application utilise Jetpack Compose, vous pouvez l'instrumenter manuellement ou automatiquement avec le Datadog Gradle Plugin en utilisant la [bibliothèque Jetpack Compose dédiée][7]. Cela permet d'activer le Real User Monitoring (RUM), comme pour les Views Android classiques.

{% alert level="info" %}
La version minimale de Kotlin prise en charge est 1.9.23.
{% /alert %}

Après la configuration initiale, choisissez entre l'instrumentation automatique et l'instrumentation manuelle.

### Configuration {% #setup %}

#### Étape 1 – Déclarez dd-sdk-android-compose comme dépendance {% #step-1-declare-dd-sdk-android-compose-as-a-dependency %}

Ajoutez `dd-sdk-android-compose` en tant que dépendance à chaque module que vous souhaitez instrumenter. Cela inclut le module d'application, tous les modules d'interface utilisateur Jetpack Compose ou les modules de fonctionnalités utilisant Jetpack Compose.
La version minimale de `dd-sdk-android-compose` pour l'instrumentation Jetpack Compose est 2.21.0.

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-compose:x.x.x"
       //(...)
   }
   ```
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   dependencies {
       implementation("com.datadoghq:dd-sdk-android-compose:x.x.x")
       //(...)
   }
   ```
{% /tab %}
{% /tabs %}

#### Étape 2 – Activez l'option de suivi des actions dans `RumConfiguration` {% #step-2-enable-actions-tracking-option-in-rumconfiguration %}

Après avoir ajouté la dépendance, activez le suivi des actions Compose dans votre `RumConfiguration`. Cette étape est requise quel que soit le mode d'instrumentation.

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val rumConfig = RumConfiguration.Builder(applicationId)
         //other configurations that you have already set
         .enableComposeActionTracking()
         .build()
   Rum.enable(rumConfig)
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
         //other configurations that you have already set
         .enableComposeActionTracking()
         .build();
   Rum.enable(rumConfig);
   ```
{% /tab %}
{% /tabs %}

### Instrumentation automatique {% #automatic-instrumentation %}

Pour une couverture RUM complète avec une configuration minimale, vous pouvez instrumenter automatiquement votre application Jetpack Compose.

Comme décrit à l'étape 1 de la [section de configuration Android][13], déclarez le [Datadog Gradle Plugin][3] dans votre script de build et appliquez-le à chaque module que vous souhaitez instrumenter.

{% alert level="info" %}
Le Datadog Gradle Plugin analyse les fonctions `@Composable` et ajoute des balises Semantics à leurs modificateurs. Ces tags permettent à Datadog RUM de suivre les interactions des utilisateurs sur les composants Compose avec les informations de cible correctes. Le plugin détecte également l'utilisation de `NavHost` et écoute les événements de navigation Jetpack Compose.
{% /alert %}

#### Étape 1 – Déclarez le Datadog Gradle Plugin dans votre script de build {% #step-1-declare-the-datadog-gradle-plugin-in-your-buildscript %}

La version minimale du Datadog Gradle Plugin pour l'instrumentation Jetpack Compose est 1.17.0.

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   buildscript {
       dependencies {
           classpath "com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x"
       }
   }

   plugins {
       id 'com.datadoghq.dd-sdk-android-gradle-plugin'
       //(...)
   }
   ```
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   buildscript {
       dependencies {
           classpath("com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x")
       }
   }

   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin")
       //(...)
   }
   ```
{% /tab %}
{% /tabs %}

#### Étape 2 – Sélectionnez le mode d'instrumentation {% #step-2-select-the-instrumentation-mode %}

Dans la configuration Gradle de votre module, définissez le mode d'instrumentation Compose souhaité :

{% tabs %}
{% tab label="Groovy" %}
   ```groovy
   datadog {
   	// Other configurations that you may set before.
   	//(...)

   	// Jetpack Compose instrumentation mode option.
   	composeInstrumentation = "AUTO"
   }
   ```

   Modes d'instrumentation disponibles :

   - `"AUTO"` : instrumente toutes les fonctions `@Composable`.
   - `"ANNOTATION"` : instrumente uniquement les fonctions `@Composable` annotées avec `@ComposeInstrumentation`. Vous pouvez définir le périmètre de l'auto-instrumentation en utilisant cette annotation.
   - `"DISABLE"` : désactive complètement l'instrumentation.
{% /tab %}
{% tab label="Kotlin" %}
   ```kotlin
   datadog {
     // Other configurations that you may set before.
     //(...)

     // Jetpack Compose instrumentation mode option.
     composeInstrumentation = InstrumentationMode.AUTO
   }
   ```

   Modes d'instrumentation disponibles :

   - `InstrumentationMode.AUTO` : instrumente toutes les fonctions `@Composable`.
   - `InstrumentationMode.ANNOTATION` : instrumente uniquement les fonctions `@Composable` annotées avec `@ComposeInstrumentation`. Vous pouvez définir le périmètre de l'auto-instrumentation en utilisant cette annotation.
   - `InstrumentationMode.DISABLE` : désactive complètement l'instrumentation.
{% /tab %}
{% /tabs %}

**Remarque** : si vous ne déclarez pas `composeInstrumentation` dans le bloc `datadog`, l'auto-instrumentation est désactivée par défaut.

#### Comment les noms sont attribués avec l'auto-instrumentation {% #how-names-are-assigned-with-auto-instrumentation %}

Lorsque l'auto-instrumentation est activée :

- La **route de navigation Compose** est utilisée comme **nom de vue**.
- Le **nom de la fonction composable directe** qui enveloppe un élément interactif est utilisé comme **cible d'action**.

```kotlin
@Composable
fun AppScaffold(){
    NavHost(navController = rememberNavController(), startDestination = "Home Screen"){
      composable("Home Screen"){
        HomeScreen()
      }
    }
}

@Composable
fun CustomButton(onClick: () -> Unit) {
    Button(onClick = onClick){
       Text("Welcome Button")
    }
}
```

Dans l'exemple ci-dessus :

- Home Screen est utilisé comme **nom de vue** lorsque `HomeScreen()` est chargé.
- CustomButton est utilisé comme **cible d'action** lorsque l'on clique sur le bouton.

{% img src="real_user_monitoring/android/android-auto-instrumentation-naming.png" alt="Nommage par défaut de l'auto-instrumentation" style="width:90%;" /%}

### Instrumentation manuelle {% #manual-instrumentation %}

Si vous avez besoin de plus de personnalisation ou de contrôle sur le suivi des actions et des vues, vous pouvez instrumenter manuellement vos applications.

#### Suivi des actions {% #actions-tracking %}

Pour suivre les interactions des utilisateurs avec des composants Jetpack Compose spécifiques, appliquez le modificateur `datadog`. L'argument `name` définit le nom de la vue affiché dans la liste des événements RUM.

```kotlin
@Composable
fun HomeScreen(){
 Column{
     Image(modifier = Modifier.datadog(name = "Welcome Image").clickable{
       // Action can be tracked if this image is clickable
     },
      // Other arguments
     )

     Text(modifier = Modifier.datadog(name = "Welcome Text").clickable{
       // Action can be tracked if this text is clickable
     },
      // Other arguments
     )
 }
}
```

Dans l'exemple ci-dessus, les noms personnalisés sont utilisés pour les éléments interactifs dans le suivi des actions RUM.

{% img src="real_user_monitoring/android/android-actions-tracking-1.png" alt="Nom du composant dans le suivi des actions" style="width:90%;" /%}

#### Suivi des vues {% #views-tracking %}

Pour activer le suivi des vues RUM basé sur la navigation Jetpack Compose, appelez l'API `NavigationViewTrackingEffect` et transmettez le `NavHostController` de votre application.

```kotlin
@Composable
fun AppScaffold(){
	val navController = rememberNavController()
	NavigationViewTrackingEffect(
	    navController = navController,
	    trackArguments = true,
	    destinationPredicate = AcceptAllNavDestinations()
	)
	NavHost(navController = navController,
	    // other arguments
	) {
	   // (...)
	}
}
```

## RxJava {% #rxjava %}

Si vous utilisez RxJava dans votre application, consultez la [bibliothèque RxJava dédiée][8] de Datadog.

## Picasso {% #picasso %}

Si vous utilisez Picasso, utilisez-le avec le `OkHttpClient` qui a été instrumenté à l'aide du SDK Datadog pour obtenir des informations RUM et APM sur les requêtes réseau effectuées par Picasso.

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val picasso = Picasso.Builder(context)
      .downloader(OkHttp3Downloader(okHttpClient))
      // …
      .build()
   Picasso.setSingletonInstance(picasso)
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   final Picasso picasso = new Picasso.Builder(context)
      .downloader(new OkHttp3Downloader(okHttpClient))
      // …
      .build();
   Picasso.setSingletonInstance(picasso);
   ```
{% /tab %}
{% /tabs %}

## Retrofit {% #retrofit %}

Si vous utilisez Retrofit, utilisez-le avec le `OkHttpClient` qui a été instrumenté avec le SDK Datadog pour obtenir des informations RUM et APM sur les requêtes réseau effectuées avec Retrofit.

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   val retrofitClient = Retrofit.Builder()
      .client(okHttpClient)
      // …
      .build()
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   final Retrofit retrofitClient = new Retrofit.Builder()
      .client(okHttpClient)
      // …
      .build();
   ```
{% /tab %}
{% /tabs %}

## SQLDelight {% #sqldelight %}

Si vous utilisez SQLDelight dans votre application, consultez la [bibliothèque SQLDelight dédiée][4] de Datadog.

## SQLite {% #sqlite %}

En suivant la [documentation générée de l'API][5] de SQLiteOpenHelper, vous n'avez qu'à fournir l'implémentation du
`DatabaseErrorHandler` -> `DatadogDatabaseErrorHandler` dans le constructeur.

Cela permet de détecter chaque fois qu'une base de données est corrompue et d'envoyer un
événement d'erreur RUM correspondant.

{% tabs %}
{% tab label="Kotlin" %}
   ```kotlin
   class <YourOwnSqliteOpenHelper>: SqliteOpenHelper(
                                    <Context>,
                                    <DATABASE_NAME>,
                                    <CursorFactory>,
                                    <DATABASE_VERSION>,
                                    DatadogDatabaseErrorHandler()) {
      // …

   }
   ```
{% /tab %}
{% tab label="Java" %}
   ```java
   public class <YourOwnSqliteOpenHelper> extends SqliteOpenHelper {
      public <YourOwnSqliteOpenHelper>(){
            super(<Context>,
                  <DATABASE_NAME>,
                  <CursorFactory>,
                  <DATABASE_VERSION>,
                  new DatadogDatabaseErrorHandler());
      }
   }
   ```
{% /tab %}
{% /tabs %}

## Apollo (GraphQL) {% #apollo-graphql %}

Si vous utilisez Apollo (GraphQL) dans votre application, consultez la [bibliothèque dédiée avec des extensions pour Apollo][11] et la [configuration réseau avancée pour Android][12] de Datadog.

## Android TV (Leanback) {% #android-tv-leanback %}

Si vous utilisez l'API Leanback pour ajouter des actions dans votre application Android TV, consultez la [bibliothèque dédiée Android TV][6] de Datadog.

## Kotlin Coroutines {% #kotlin-coroutines %}

Si vous utilisez Kotlin Coroutines, consultez la [bibliothèque dédiée avec des extensions pour RUM][9] ainsi que les [extensions pour Trace][10] de Datadog.

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-coil
[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-fresco
[3]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-glide
[4]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-sqldelight
[5]: https://developer.android.com/reference/android/database/sqlite/SQLiteOpenHelper
[6]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-tv
[7]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-compose
[8]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-rx
[9]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-rum-coroutines
[10]: https://github.com/Datadog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-trace-coroutines
[11]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-apollo
[12]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#apollo-graphql
[13]: /fr/real_user_monitoring/setup/install/?platform=android
