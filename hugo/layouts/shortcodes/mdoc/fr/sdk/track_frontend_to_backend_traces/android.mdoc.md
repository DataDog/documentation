### Configuration {% #setup %}

**Remarque** : la configuration de RUM et des traces utilise des données APM payantes dans RUM, ce qui peut avoir un impact sur votre facturation APM.

1. Configurez la [surveillance RUM Android][1].
2. Configurez la [collecte de traces Android][2].
3. Ajoutez la dépendance Gradle à la bibliothèque `dd-sdk-android-okhttp` dans le fichier `build.gradle` au niveau du module :

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    }
    ```

4. Configurez l'intercepteur `OkHttpClient` avec la liste des origines internes de première partie appelées par votre application Android.
    ```kotlin
    val tracedHosts = listOf("example.com", "example.eu")

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
        .addNetworkInterceptor(TracingInterceptor.Builder(tracedHosts).build())
        .eventListenerFactory(DatadogEventListener.Factory())
        .build()
    ```

    By default, all subdomains of listed hosts are traced. For instance, if you add `example.com`, you also enable the tracing for `api.example.com` and `foo.example.com`.

5. _(Facultatif)_ Configurez le paramètre `traceSampleRate` pour conserver un pourcentage défini des traces backend. Si ce paramètre n'est pas défini, 100 % des traces provenant des requêtes de l'application sont envoyées à Datadog. Pour conserver 20 % des traces backend :

    ```kotlin
    val tracedHosts = listOf("example.com")

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(
          DatadogInterceptor.Builder(tracedHosts)
              .setTraceSampleRate(20f)
              .build()
        )
        .build()
    ```

**Note** :
* `traceSampleRate` **n'a pas** d'impact sur l'échantillonnage des sessions RUM. Seules les traces backend sont écartées par échantillonnage.
* Si vous définissez des types d'en-têtes de traçage personnalisés dans la configuration Datadog et que vous utilisez un traceur enregistré avec `GlobalTracer`, utilisez les mêmes types d'en-têtes de traçage pour le SDK utilisé.

### Vérification de la configuration {% #verifying-setup %}

1. Exécutez votre application depuis Android Studio.
2. Accédez à un écran de votre application.
3. Ouvrez le [Network Inspector][3] d'Android Studio.
4. Contrôlez les en-têtes de requête d'une ressource RUM et vérifiez que les [en-têtes requis sont définis par le SDK](#how-rum-resources-are-linked-to-traces).

### Prise en charge d'OpenTelemetry {% #opentelemetry-support %}

1. Configurez RUM pour le connecter à APM comme décrit ci-dessus.

2. Configurez l'intercepteur `OkHttpClient` avec la liste des origines internes de première partie et le type d'en-tête de traçage à utiliser comme suit :
    ```kotlin
    val tracedHosts = mapOf("example.com" to setOf(TracingHeaderType.TRACECONTEXT),
                          "example.eu" to setOf(TracingHeaderType.DATADOG))

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
        .addNetworkInterceptor(TracingInterceptor.Builder(tracedHosts).build())
        .eventListenerFactory(DatadogEventListener.Factory())
        .build()
    ```

    `TracingHeaderType` is an enum representing the following tracing header types:
      - `.DATADOG`: Datadog's propagator (`x-datadog-*`)
      - `.TRACECONTEXT`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `.B3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `.B3MULTI`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

[1]: /fr/real_user_monitoring/setup/install/?platform=android
[2]: /fr/tracing/trace_collection/dd_libraries/android/?tab=kotlin
[3]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
