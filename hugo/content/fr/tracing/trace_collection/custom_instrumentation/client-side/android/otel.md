---
aliases:
- /fr/tracing/trace_collection/custom_instrumentation/android/otel
code_lang: otel
code_lang_weight: 1
description: Instrumentez votre application Android et Android TV avec l'API OpenTelemetry
  pour envoyer des traces à Datadog.
further_reading:
- link: tracing/glossary/
  tag: Documentation
  text: Explorer vos services, ressources et traces
- link: /opentelemetry/guide/otel_api_tracing_interoperability
  tag: Documentation
  text: Interopérabilité des traces instrumentées par l'API OpenTelemetry et par Datadog
title: Instrumentation personnalisée Android et Android TV utilisant l'API OpenTelemetry
type: multi-code-lang
---
{{% otel-custom-instrumentation-lang %}}

## Exigences et limitations {#requirements-and-limitations}

- Vous devez télécharger les dépendances [dd-sdk-android-trace][1] et [dd-sdk-android-trace-otel][2] à partir de
la version 2.11.0+

## Configuration {#setup}

1. Ajoutez les dépendances [Android Trace][1] et [Android Trace OpenTelemetry][2] au **module de votre application**, dans le fichier `build.gradle` :


```groovy
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-trace:x.x.x"
    implementation "com.datadoghq:dd-sdk-android-trace-otel:x.x.x"
    //(...)
}
```

**Remarque** : si vous ciblez un niveau d'API Android inférieur à 24, activez le desugaring en ajoutant les lignes suivantes à votre fichier `build.gradle` :

```groovy
android {
    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        // ...
    }

    dependencies {
        coreLibraryDesugaring "com.android.tools:desugar_jdk_libs:[latest_version]"
        // ...
    }
}
```

2. Initialisez le SDK Datadog avec le contexte de votre application, le consentement de suivi et le [jeton client Datadog][4]. Pour des raisons de sécurité, vous devez utiliser un jeton client, et non des [clés d'API Datadog][5], pour configurer le SDK Datadog.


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

   Pour être conforme au RGPD, le SDK nécessite la valeur du consentement au suivi lors de l'initialisation.
   Voici les différentes valeurs possibles pour le consentement au suivi [voir Consentement au suivi][6] :
   * `TrackingConsent.PENDING` : le SDK commence à collecter et à regrouper les données, mais ne les transmet pas
     des données. Le SDK attend la nouvelle valeur du consentement au suivi pour décider quoi faire des données regroupées.
   * `TrackingConsent.GRANTED` : le SDK commence à collecter les données et les envoie à l'endpoint de collecte de données.
   * `TrackingConsent.NOT_GRANTED` : le SDK ne collecte aucune donnée. Vous ne pourrez pas envoyer manuellement de logs, de traces ou
     des événements RUM.

   Pour mettre à jour le consentement au suivi après l'initialisation du SDK, appelez `Datadog.setTrackingConsent(<NEW CONSENT>)`.
   Le SDK modifie son comportement en fonction du nouveau consentement. Par exemple, si le consentement au suivi actuel est `TrackingConsent.PENDING` et que vous lui attribuez l'une des valeurs suivantes :
   * `TrackingConsent.GRANTED` : le SDK envoie directement à l'endpoint de collecte de données toutes les données déjà regroupées ainsi que les données futures.
   * `TrackingConsent.NOT_GRANTED` : le SDK efface toutes les données regroupées et ne collecte aucune donnée future.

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

3. Configurez et activez la fonctionnalité Trace :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val traceConfig = TraceConfiguration.Builder().build()
Trace.enable(traceConfig)
```
{{% /tab %}}

{{% tab "Java" %}}

```java
final TraceConfiguration traceConfig = TraceConfiguration.Builder().build();
Trace.enable(traceConfig);
```
{{% /tab %}}
{{< /tabs >}}

4. Le SDK Datadog implémente le [standard OpenTelemetry][18]. Créez `OtelTracerProvider` et enregistrez `OpenTelemetrySdk` dans `GlobalOpenTelemetry` dans votre méthode `onCreate()` :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
GlobalOpenTelemetry.set(object : OpenTelemetry {
    private val tracerProvider = OtelTracerProvider.Builder()
        .setService([BuildConfig.APPLICATION_ID])
        .build()

    override fun getTracerProvider(): TracerProvider {
        return tracerProvider
    }

    override fun getPropagators(): ContextPropagators {
        return ContextPropagators.noop()
    }
})
// and later on if you want to access the tracer
val tracer = GlobalOpenTelemetry.get().getTracer(instrumentationName = "<instrumentation_name>")
```
{{% /tab %}}
{{% tab "Java" %}}

```java
GlobalOpenTelemetry.set(new OpenTelemetry() {
    private final TracerProvider tracerProvider = new OtelTracerProvider.Builder()
            .setService(BuildConfig.APPLICATION_ID)
            .build();

    @Override
    public TracerProvider getTracerProvider() {
        return tracerProvider;
    }

    @Override
    public ContextPropagators getPropagators() {
        return ContextPropagators.noop();
    }
});
// and later on if you want to access the tracer
final Tracer tracer = GlobalOpenTelemetry.get().getTracer("<instrumentation_name>");
```
{{% /tab %}}
{{< /tabs >}}

**Remarque** : assurez-vous que l'API `GlobalOpenTelemetry.set` n'est appelée qu'une seule fois par processus. Sinon, vous pouvez créer un `TracerProvider` et l'utiliser comme singleton dans votre projet.

**Remarque** : la méthode `setService` est utilisée pour définir le nom du service pour le fournisseur de traceur. Le nom du service est utilisé pour identifier l'application dans l'interface utilisateur de Datadog. Vous pouvez soit utiliser le `GlobalOpenTelemetry` pour conserver une instance unique du `TracerProvider`, soit créer votre propre instance et l'utiliser dans le code de votre application selon vos besoins.

5. Instrumentez votre code avec l'API OpenTelemetry :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val span = tracer.spanBuilder(spanName = "<span_name>").startSpan()
// do something you want to measure ...
// ... then, when the operation is finished:
span.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
final Span span = tracer.spanBuilder("<span_name>").startSpan();
// do something you want to measure ...
// ... then, when the operation is finished:
span.end();
```
{{% /tab %}}
{{< /tabs >}}

6. (Facultatif) Définissez une relation enfant-parent entre vos spans :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val childSpan = tracer.spanBuilder(spanName = "response decoding")
    .setParent(Context.current().with(parentSpan)) // make it child of parent span
    .startSpan()

// ... do your logic here ...
childSpan.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
final Span childSpan = tracer.spanBuilder("<span_name>")
    .setParent(Context.current().with(parentSpan)) // make it child of parent span
    .startSpan();

// ... do your logic here ...
childSpan.end();
```
{{% /tab %}}
{{< /tabs >}}

7. (Facultatif) Fournissez des attributs supplémentaires avec votre span :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
tracer.spanBuilder(spanName = "<span_name>").setAttribute(key = "<key_name>", value = <key_value>).startSpan()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
tracer.spanBuilder("<span_name>").setAttribute("<key_name>", <key_value>).startSpan();
```
{{% /tab %}}
{{< /tabs >}}

8. (Facultatif) Attachez une erreur à un span :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
span.setStatus(StatusCode.ERROR, description = "<error_description>")

// or if you want to set an exception

span.recordException(exception)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
span.setStatus(StatusCode.ERROR, "<error_description>");

// or if you want to set an exception

span.recordException(exception)
```
{{% /tab %}}
{{< /tabs >}}

9. (Facultatif) Ajoutez des liens de span à votre span :

{{< tabs >}}
{{% tab "Kotlin" %}}

```swift
val linkedSpan = tracer.spanBuilder(spanName = "linked span").startSpan()
linkedSpan.end()

val spanWithLinks = tracer.spanBuilder(spanName = "span with links")
    .addLink(spanContext = linkedSpan.spanContext)
    .startSpan()
spanWithLinks.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```Java
final Span linkedSpan = tracer.spanBuilder("linked span").startSpan();
linkedSpan.end();

final Span spanWithLinks = tracer.spanBuilder("span with links")
        .addLink(linkedSpan.getSpanContext())
        .startSpan();
spanWithLinks.end();
```
{{% /tab %}}
{{< /tabs >}}

10. (Facultatif) Ajoutez un span parent local au span généré autour de la requête OkHttp dans RUM :

Tout d'abord, vous devez ajouter le module d'extension OpenTelemetry OkHttp aux dépendances de votre projet :

```groovy
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    implementation "com.datadoghq:dd-sdk-android-okhttp-otel:x.x.x"
    //(...)
}
```

Après avoir créé un `OkHttp` `Request`, vous pouvez attacher un span parent à la requête :

{{< tabs >}}
{{% tab "Kotlin" %}}

```swift
val parentSpan = tracer.spanBuilder(spanName = "parent span").startSpan()
parentSpan.end()
val request = Request.Builder()
    .url("<URL>")
    .addParentSpan(parentSpan)
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```Java
final Span parentSpan = tracer.spanBuilder("parent span").startSpan();
parentSpan.end();
final Request request = new Request.Builder()
    .url("<URL>")
    .addParentSpan(parentSpan)
    .build();
```
{{% /tab %}}
{{< /tabs >}}

11. (Facultatif) RxJava

Pour fournir une trace continue dans un flux RxJava, vous devez suivre les étapes ci-dessous :
1. Ajoutez la dépendance [OpenTelemetry for RxJava][19] à votre projet et consultez le fichier **Readme**
   pour obtenir des instructions. Par exemple, pour une trace continue, vous ajouteriez :
   ```kotlin
   TracingAssembly.enable()
   ```
2. Ensuite, dans votre projet, ouvrez un périmètre lors de l'abonnement à l'Observable et fermez-le lorsqu'il se termine. Tout span
   créé à l'intérieur des opérateurs de flux est affiché dans ce périmètre (span parent) :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
var spanScope: Scope? = null
Single.fromSupplier { }
  .subscribeOn(Schedulers.io())
  .map {
    val span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
      .spanBuilder("<YOUR_OP_NAME>")
      .startSpan()
    // ...
    span.end()
  }
  .doOnSubscribe {
    val span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
      .spanBuilder("<YOUR_OP_NAME>")
      .startSpan()
    spanScope = span.makeCurrent()
  }
  .doFinally {
    Span.current()?.end()
    spanScope?.close()
  }
```
{{% /tab %}}
{{% tab "Java" %}}

```java
ThreadLocal<Scope> scopeStorage = new ThreadLocal<>();
// ...
Single.fromSupplier({})
  .subscribeOn(Schedulers.io())
  .map(data -> {
        final Span span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
            .spanBuilder("<YOUR_OP_NAME>")
            .startSpan();
        // ...
        span.end();
        // ...
  })
  .doOnSubscribe(disposable -> {
        final Span span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
            .spanBuilder("<YOUR_OP_NAME>")
            .startSpan();
        Scope spanScope = span.makeCurrent();
        scopeStorage.set(spanScope);
  })
  .doFinally(() -> {
        final Span activeSpan = Span.current();
        if (activeSpan != null) {
            activeSpan.end();
        }
        Scope spanScope = scopeStorage.get();
        if (spanScope != null) {
            spanScope.close();
            scopeStorage.remove();
        }
  });
```
{{% /tab %}}
{{< /tabs >}}

12. (Facultatif) RxJava + Retrofit
Pour une trace continue à l'intérieur d'un flux RxJava qui utilise Retrofit pour les requêtes réseau :
    * Configurez le [Datadog Interceptor](#okhttp)
    * Utilisez les adaptateurs [Retrofit RxJava][20] pour effectuer les requêtes réseau avec des Observables synchrones :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
Retrofit.Builder()
    .baseUrl("<YOUR_URL>")
    .addCallAdapterFactory(RxJava3CallAdapterFactory.createSynchronous())
    .client(okHttpClient)
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
new Retrofit.Builder()
    .baseUrl("<YOUR_URL>")
    .addCallAdapterFactory(RxJava3CallAdapterFactory.createSynchronous())
    .client(okHttpClient)
    .build();
```
{{% /tab %}}
{{< /tabs >}}

* Ouvrez un périmètre autour de votre flux Rx comme suit :

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
var spanScope: Scope? = null
remoteDataSource.getData(query)
    .subscribeOn(Schedulers.io())
    .map {
        // ...
    }
    .doOnSuccess {
        localDataSource.persistData(it)
    }
    .doOnSubscribe {
        val span = GlobalOpenTelemetry.get().getTracer("...")
          .spanBuilder("<YOUR_OP_NAME>")
          .startSpan()
        spanScope = span.makeCurrent()
    }
    .doFinally {
        Span.current()?.end()
        spanScope?.close()
    }
```
{{% /tab %}}
{{% tab "Java" %}}

```java
ThreadLocal<Scope> scopeStorage = new ThreadLocal<>();
// ...
remoteDataSource.getData(query)
    .subscribeOn(Schedulers.io())
    .map(data -> {
        // ...
    })
    .doOnSuccess(data -> {
        localDataSource.persistData(data);
    })
    .doOnSubscribe(disposable -> {
         final Span span = GlobalOpenTelemetry.get().getTracer("...")
           .spanBuilder("<YOUR_OP_NAME>")
           .startSpan();
         Scope spanScope = span.makeCurrent();
         scopeStorage.set(spanScope);
    })
    .doFinally(() -> {
        final Span activeSpan = Span.current();
        if (activeSpan != null) {
            activeSpan.end();
        }
        Scope spanScope = scopeStorage.get();
        if (spanScope != null) {
            spanScope.close();
            scopeStorage.remove();
        }
    });
```
{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace
[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace-otel
[3]: https://app.datadoghq.com/rum/application/create
[4]: /fr/account_management/api-app-keys/#client-tokens
[5]: /fr/account_management/api-app-keys/#api-keys
[6]: /fr/real_user_monitoring/setup/install/?platform=android
[7]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[8]: https://opentelemetry.io/docs/concepts/signals/traces/#span-links
[9]: https://opentelemetry.io/docs/concepts/signals/traces/#attributes
[10]: https://opentelemetry.io/docs/concepts/signals/traces/#span-events
[11]: https://opentelemetry.io/docs/reference/specification/trace/sdk/#span-processor
[12]: https://opentelemetry.io/docs/reference/specification/trace/sdk/#span-exporter
[13]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#opentelemetry-support
[14]: /fr/account_management/api-app-keys/#client-tokens
[15]: /fr/account_management/api-app-keys/#api-keys
[16]: /fr/real_user_monitoring/setup/install/?platform=android
[17]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[18]: https://opentelemetry.io/docs/concepts/signals/traces/
[19]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/rxjava
[20]: https://github.com/square/retrofit/tree/master/retrofit-adapters/rxjava3