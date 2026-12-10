---
code_lang: android
code_lang_weight: 0
description: Recopile trazas de sus aplicaciones de Android.
further_reading:
- link: https://github.com/DataDog/dd-sdk-android
  tag: Código fuente
  text: Código fuente de dd-sdk-android
- link: tracing/visualization/
  tag: Documentación
  text: Explore sus servicios, recursos y trazas
  title: Rastreo de aplicaciones de Android
title: Rastreo de aplicaciones Android con OpenTracing (heredado)
type: multi-code-lang
---
<div class="alert alert-info">El soporte de OpenTracing se basa en una especificación obsoleta. Si desea instrumentar su código con una especificación abierta, utilice OpenTelemetry en su lugar. Pruebe a <a href="/tracing/trace_collection/otel_instrumentation/java/">procesar datos de la instrumentación de OpenTelemetry en los SDK de Datadog</a>.</div>

Datadog se integra con la [API de OpenTracing][1].
## Configuración {#setup}

Advertencia: el soporte de Open Tracing para el SDK de Android fue descontinuado en la versión 3.
Lea más en la guía de migración del SDK v3.
Consulte el enfoque recomendado con Open Telemetry.
Si no es posible agregar Open Telemetry a su proyecto, puede usar la API interna de rastreo de Datadog en modo de compatibilidad.

<div class="alert alert-danger">El soporte de Open Tracing para el SDK de Android fue <strong>descontinuado</strong> en la versión 3.
<ul>
  <li>Lea más en la <a href="/real_user_monitoring/guide/mobile-sdk-upgrade/?tab=android">guía de migración</a> del SDK v3.</li>
  <li>Consulte el enfoque recomendado con <a href="/tracing/trace_collection/custom_instrumentation/client-side/android/otel">Open Telemetry</a>.</li>
  <li>Si no es posible agregar Open Telemetry a su proyecto, puede usar la <a href="/tracing/trace_collection/custom_instrumentation/client-side/android/dd-api">API interna de rastreo de Datadog</a>.</li>
</ul>


</div>

1. Agregue la dependencia de Gradle declarando la biblioteca como una dependencia en su archivo `build.gradle`:
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-trace:2.x.x"
   }
   ```
2. Inicialice el SDK de Datadog con el contexto de su aplicación, el consentimiento de seguimiento y el [token de cliente de Datadog][4]. Por razones de seguridad, debe usar un token de cliente: no puede usar [claves de API de Datadog][5] para configurar el SDK de Datadog, ya que quedarían expuestas en el lado del cliente en el código de bytes del APK de la aplicación de Android. Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][4]:
   {{< site-region region="us" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
      override fun onCreate() {
          super.onCreate()
          val configuration = Configuration.Builder(
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
               .useSite(DatadogSite.UK1)
               .build();

          Datadog.initialize(this, configuration, trackingConsent);
      }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   Para cumplir con el reglamento GDPR, el SDK requiere el valor de consentimiento de seguimiento en la inicialización.
   El consentimiento de seguimiento puede ser uno de los siguientes valores:
   * `TrackingConsent.PENDING`: el SDK comienza a recopilar y agrupar los datos en lotes, pero no los envía al sistema de datos
   punto de conexión de recopilación de datos. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos agrupados en lotes.
   * `TrackingConsent.GRANTED`: el SDK comienza a recopilar los datos y los envía al punto de conexión de recopilación de datos.
   * `TrackingConsent.NOT_GRANTED`: El SDK no recopila ningún dato. No podrá enviar manualmente ningún registro, traza o
   eventos RUM.

   Para actualizar el consentimiento de seguimiento después de que se inicialice el SDK, llame a: `Datadog.setTrackingConsent(<NEW CONSENT>)`.
   El SDK cambia su comportamiento según el nuevo consentimiento. Por ejemplo, si el consentimiento de seguimiento actual es `TrackingConsent.PENDING` y lo actualiza a:
   * `TrackingConsent.GRANTED`: El SDK envía todos los datos actualmente agrupados en lotes y los datos futuros directamente al punto de conexión de recopilación de datos.
   * `TrackingConsent.NOT_GRANTED`: El SDK borra todos los datos agrupados en lotes y no recopila ningún dato futuro.

   **Nota**: Entre las credenciales necesarias para la inicialización, también debe incluir el nombre de la variante de su aplicación y usar su valor de `BuildConfig.FLAVOR` (o una cadena vacía si no tiene variantes). Esto es importante porque permite que el archivo `mapping.txt` de ProGuard correcto se cargue automáticamente durante la compilación para poder ver las trazas de pila desofuscadas de los errores de RUM. Para más información, consulte la [guía para cargar archivos de mapeo de código fuente de Android][12].

   Utilice el método de utilidad `isInitialized` para verificar si el SDK está inicializado correctamente:

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```
   Al escribir su aplicación, puede habilitar los registros de desarrollo llamando al método `setVerbosity`. Todos los mensajes internos de la biblioteca con una prioridad igual o superior al nivel proporcionado se registran entonces en el Logcat de Android:
   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```
3. Configure y habilite la función traza:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val traceConfig = TraceConfiguration.Builder().build()
   Trace.enable(traceConfig)
   ```
   {{% /tab %}}

   {{% tab "Java" %}}
   ```java
   TraceConfiguration traceConfig = TraceConfiguration.Builder().build();
   Trace.enable(traceConfig);
   ```
   {{% /tab %}}
   {{< /tabs >}}
4. Configure y registre el Android Tracer. Solo necesita hacerlo una vez, generalmente en el método `onCreate()` de su aplicación:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   import io.opentracing.util.GlobalTracer

   val tracer = AndroidTracer.Builder().build()
   GlobalTracer.registerIfAbsent(tracer)
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   import io.opentracing.util.GlobalTracer;

   AndroidTracer tracer = new AndroidTracer.Builder().build();
   GlobalTracer.registerIfAbsent(tracer);
   ```
   {{% /tab %}}
   {{< /tabs >}}
5. (Opcional) - Establezca el umbral de vaciado parcial para optimizar la carga de trabajo del SDK según la cantidad de tramos que genere su aplicación. La biblioteca espera hasta que la cantidad de tramos finalizados supere el umbral antes de escribirlos en el disco. Establecer este valor en `1` escribe cada tramo tan pronto como finaliza.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = AndroidTracer.Builder()
           .setPartialFlushThreshold(10)
           .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   AndroidTracer tracer = new AndroidTracer.Builder()
           .setPartialFlushThreshold(10)
           .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

6. Inicie un tramo personalizado utilizando el siguiente método:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalTracer.get()
   val span = tracer.buildSpan("<SPAN_NAME>").start()
   // Do something ...
   // ...
   // Then when the span should be closed
   span.finish()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   GlobalTracer tracer = GlobalTracer.get();
   Span span = tracer.buildSpan("<SPAN_NAME>").start();
   // Do something ...
   // ...
   // Then when the span should be closed
   span.finish();
   ```
   {{% /tab %}}
   {{< /tabs >}}
7. Para usar contextos en llamadas síncronas:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val span = tracer.buildSpan("<SPAN_NAME1>").start()
   try {
       val scope = tracer.activateSpan(span)
       scope.use {
           // Do something ...
           // ...
           // Start a new Scope
           val childSpan = tracer.buildSpan("<SPAN_NAME2>").start()
           try {
               tracer.activateSpan(childSpan).use {
                   // Do something ...
               }
           } catch (e: Error) {
               childSpan.error(e)
           } finally {
               childSpan.finish()
           }
       }
   } catch (e: Throwable) {
       AndroidTracer.logThrowable(span, e)
   } finally {
       span.finish()
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   Span = tracer.buildSpan("<SPAN_NAME1>").start();
   try {
       Scope scope = tracer.activateSpan(span);
       try {
           // Do something ...
           // ...
           // Start a new Scope
           Span childSpan = tracer.buildSpan("<SPAN_NAME2>").start();
           try {
               Scope innerScope = tracer.activateSpan(childSpan);
               try {
                   // Do something ...
               } finally {
                   innerScope.close();
               }
           } catch (Throwable e) {
               AndroidTracer.logThrowable(childSpan, e);
           } finally {
               childSpan.finish();
           }
       } finally {
           scope.close();
       }
   } catch (Throwable e) {
       AndroidTracer.logThrowable(span, e);
   } finally {
       span.finish();
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}

8. Para usar contextos en llamadas asíncronas:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val span = tracer.buildSpan("<SPAN_NAME1>").start()
   try{
       val scope = tracer.activateSpan(span)
       scope.use {
           // Do something ...
           doAsyncWork {
               // Step 2: reactivate the Span in the worker thread
               val scopeContinuation = tracer.scopeManager().activate(span)
               scopeContinuation.use {
                   // Do something ...
               }
           }
       }
   } catch (e: Throwable) {
       AndroidTracer.logThrowable(span, e)
   } finally {
       span.finish()
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   Span span = tracer.buildSpan("<SPAN_NAME1>").start();
   try {
       Scope scope = tracer.activateSpan(span);
       try {
           // Do something ...
           new Thread(() -> {
               // Step 2: reactivate the Span in the worker thread
               Scope scopeContinuation = tracer.scopeManager().activate(span);
               try {
                   // Do something
               } finally {
                   scope.close();
               }
           }).start();
       } finally {
           scope.close();
       }
   } catch (Throwable e){
       AndroidTracer.logThrowable(span, e);
   } finally {
       span.finish();
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
9. (Opcional) Para distribuir manualmente las trazas entre sus entornos, por ejemplo, de frontend a backend:
   1. Inyecte el contexto del trazador en la solicitud del cliente.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalTracer.get()
   val span = tracer.buildSpan("<SPAN_NAME>").start()
   val tracedRequestBuilder = Request.Builder()
   tracer.inject(span.context(), Format.Builtin.TEXT_MAP_INJECT,
              TextMapInject { key, value ->
                  tracedRequestBuilder.addHeader(key, value)
              }
   )
   val request = tracedRequestBuilder.build()
   // Dispatch the request and finish the span after.
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   Tracer tracer = GlobalTracer.get();
   Span span = tracer.buildSpan("<SPAN_NAME>").start();
   Request.Builder tracedRequestBuilder = new Request.Builder();
   tracer.inject(
              span.context(),
              Format.Builtin.TEXT_MAP_INJECT,
              TextMapInject() {
                 @Override
                 public void put(String key, String value) {
                     tracedRequestBuilder.addHeader(key, value);
                 }
             }
   );
                               
   Request request = tracedRequestBuilder.build();
   // Dispatch the request and finish the span after
   ```
   {{% /tab %}}
   {{< /tabs >}}
   1. Extraiga el contexto del trazador del cliente de los encabezados en el código del servidor.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalTracer.get()
   val extractedContext = tracer.extract(
           Format.Builtin.TEXT_MAP_EXTRACT,
           TextMapExtract {
               request.headers().toMultimap()
               .map { it.key to it.value.joinToString(";") }
                       .toMap()
                       .entrySet()
                       .iterator()
               }
           )
   val serverSpan = tracer.buildSpan("<SERVER_SPAN_NAME>").asChildOf(extractedContext).start()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   Tracer tracer = GlobalTracer.get();
   SpanContext extractedContext = tracer.extract(
           Format.Builtin.TEXT_MAP_EXTRACT,
           new TextMapExtract() {
               @Override
               public Iterator<Map.Entry<String, String>> iterator() {
                   return request.headers().toMultimap()
                     .entrySet()
                     .stream()
                     .collect(
                             Collectors.toMap(
                                     Map.Entry::getKey,
                                     entry -> String.join(";", entry.getValue())
                             )
                     )
                     .entrySet()
                     .iterator();
               }
           });
   Span serverSpan = tracer.buildSpan("<SERVER_SPAN_NAME>").asChildOf(extractedContext).start();
   ```
   {{% /tab %}}
   {{< /tabs >}}

   **Nota**: Para bases de código que utilizan el cliente OkHttp, Datadog proporciona la [implementación a continuación](#okhttp).

10. (Opcional) Para proporcionar etiquetas adicionales junto con su tramo:
    ```kotlin
    span.setTag("http.url", url)
    ```
11. (Opcional) Para marcar un tramo como erróneo, regístrelo mediante etiquetas de OpenTracing:
    ```kotlin
    span.log(mapOf(Fields.ERROR_OBJECT to throwable))
    ```
    ```kotlin
    span.log(mapOf(Fields.MESSAGE to errorMessage))
    ```
    You can also use one of the following helper method in AndroidTracer:

    ```kotlin
    AndroidTracer.logThrowable(span, throwable)
    ```
    ```kotlin
    AndroidTracer.logErrorMessage(span, message)
    ```
12. Si necesita modificar algunos atributos en sus eventos de tramo antes del procesamiento por lotes, puede hacerlo proporcionando una implementación de `SpanEventMapper` al habilitar la función de traza:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val traceConfig = TraceConfiguration.Builder()
           // ...
           .setEventMapper(spanEventMapper)
           .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   TraceConfiguration config = new TraceConfiguration.Builder()
           // ...
           .setEventMapper(spanEventMapper)
           .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

## Extensiones de Kotlin {#kotlin-extensions}

### Ejecución de una lambda dentro de un tramo {#running-a-lambda-within-a-span}

Para hacer un seguimiento del rendimiento de una lambda determinada, puede usar el método `withinSpan()`. De forma predeterminada, se creará un contexto para el tramo, pero puede deshabilitar este comportamiento configurando el parámetro `activate` en false.

```kotlin
import com.datadog.android.trace.withinSpan
import io.opentracing.Span

withinSpan("<SPAN_NAME>", parentSpan, activate) {
   // Your code here
}
```

### Métodos de extensión de tramo {#span-extension-methods}

Puede marcar un tramo como erróneo mediante uno de los siguientes métodos `error()`.

```kotlin
import com.datadog.android.trace.setError
import io.opentracing.Tracer

val span = tracer.buildSpan("<SPAN_NAME>").start()
try {
    // …
} catch (e: IOException) {
    span.setError(e)
}
span.finish()
```

```kotlin
import com.datadog.android.trace.setError
import io.opentracing.Tracer

val span = tracer.buildSpan("<SPAN_NAME>").start()
if (invalidState) {
    span.setError("Something unexpected happened")
}
span.finish()
```

### Rastreo de la transacción de SQLite {#tracing-sqlite-transaction}

Si está utilizando `SQLiteDatabase` para persistir datos localmente, puede rastrear la transacción de la base de datos utilizando el siguiente método:

```kotlin
import com.datadog.android.trace.transactionTraced
import android.database.sqlite.SQLiteDatabase

sqliteDatabase.transactionTraced("<SPAN_NAME>", isExclusive) { database ->
   // Your queries here
   database.insert("<TABLE_NAME>", null, contentValues)

   // Decorate the Span
   setTag("<TAG_KEY>", "<TAG_VALUE>")
}
```
Se comporta como el método `SQLiteDatabase.transaction` proporcionado en el paquete `core-ktx` de AndroidX y solo requiere un nombre de operación de tramo.

## Integrations {#integrations}

Además del rastreo manual, el SDK de Datadog proporciona las siguientes integraciones.

### OkHttp {#okhttp}

Si desea rastrear sus solicitudes de OkHttp, puede agregar el [Interceptor][6] proporcionado (que se puede encontrar en la biblioteca `dd-sdk-android-okhttp`) de la siguiente manera:

1. Agregue la dependencia de Gradle a la biblioteca `dd-sdk-android-okhttp` en el archivo `build.gradle` a nivel de módulo:
   ```groovy
   dependencies {
     implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
   }
   ```
2. Agregue `DatadogInterceptor` a su `OkHttpClient`:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracedHosts = listOf("example.com", "example.eu")
   val okHttpClient = OkHttpClient.Builder()
           .addInterceptor(
               DatadogInterceptor.Builder(tracedHosts)
                   .setTraceSampleRate(20f)
                   .build()
           )
           .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   List<String> tracedHosts = Arrays.asList("example.com", "example.eu");
   OkHttpClient okHttpClient = new OkHttpClient.Builder()
           .addInterceptor(
               new DatadogInterceptor.Builder(tracedHosts)
                       .setTraceSampleRate(20f)
                       .build()
           )
           .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

Esto crea un tramo alrededor de cada solicitud procesada por OkHttpClient (que coincida con los servidores proporcionados), con toda la información relevante completada automáticamente (URL, método, código de estado, error), y propaga la información de traza a su backend para obtener una traza unificada dentro de Datadog.

Las trazas de red se muestrean con una tasa de muestreo ajustable. De forma predeterminada, se aplica un muestreo del 20%.

El interceptor rastrea las solicitudes a nivel de aplicación. También puede agregar un `TracingInterceptor` a nivel de red para obtener más detalles; por ejemplo, al seguir redirecciones.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val tracedHosts = listOf("example.com", "example.eu")
val okHttpClient =  OkHttpClient.Builder()
        .addInterceptor(
            DatadogInterceptor.Builder(tracedHosts)
                .setTraceSampleRate(20f)
                .build()
        )
        .addNetworkInterceptor(
            TracingInterceptor.Builder(tracedHosts)
                .setTraceSampleRate(100f)
                .build()
        )
        .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
List<String> tracedHosts = Arrays.asList("example.com", "example.eu");
OkHttpClient okHttpClient = new OkHttpClient.Builder()
        .addInterceptor(
            new DatadogInterceptor.Builder(tracedHosts)
                    .setTraceSampleRate(20f)
                    .build()
        )
        .addNetworkInterceptor(
            new TracingInterceptor.Builder(tracedHosts)
                    .setTraceSampleRate(20f)
                    .build()
        )
        .build();
```
{{% /tab %}}
{{< /tabs >}}

En este caso, la decisión de muestreo de traza tomada por el interceptor ascendente para una solicitud en particular será respetada por el interceptor descendente.

Debido a la forma en que se ejecuta la solicitud de OkHttp (usando un grupo de subprocesos), el tramo de la solicitud no se vinculará automáticamente con el tramo que activó la solicitud. Puede proporcionar manualmente un tramo principal en el `OkHttp Request.Builder` de la siguiente manera usando el método de extensión `Request.Builder.parentSpan`:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val request = Request.Builder()
        .url(requestUrl)
        .parentSpan(parentSpan)
        .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
Request.Builder requestBuilder = new Request.Builder()
        .url(requestUrl);
Request request = OkHttpRequestExtKt
        .parentSpan(requestBuilder, parentSpan)
        .build();
```
{{% /tab %}}
{{< /tabs >}}

**Nota**:
* Si utiliza varios interceptores, este debe llamarse primero.
* Si define tipos de encabezado de rastreo personalizados en la configuración de Datadog y utiliza un SDK registrado con `GlobalTracer`, asegúrese de que los mismos tipos de encabezado de rastreo estén configurados para el SDK en uso.

### RxJava {#rxjava}

Para proporcionar una traza continua dentro de un flujo de RxJava, debe seguir los pasos a continuación:
1. Agregue la dependencia [OpenTracing para RxJava][8] a su proyecto y siga el archivo **Readme**
   para obtener instrucciones. Por ejemplo, para una traza continua, debe agregar:
   ```kotlin
   TracingRxJava3Utils.enableTracing(GlobalTracer.get())
   ```
2. Luego, en su proyecto, abra un contexto cuando se suscriba el Observable y ciérrelo cuando se complete. Cualquier tramo
   creado dentro de los operadores del flujo se mostrará dentro de este contexto (tramo padre):
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   var spanScope: Scope? = null
   Single.fromSupplier { }
           .subscribeOn(Schedulers.io())
           .map {
               val span = GlobalTracer.get().buildSpan("<YOUR_OP_NAME>").start()
               // ...
               span.finish()
           }
           .doOnSubscribe {
               val span = GlobalTracer.get()
                       .buildSpan("<YOUR_OP_NAME>")
                       .start()
               spanScope = GlobalTracer.get().scopeManager().activate(span)
           }
           .doFinally {
               GlobalTracer.get().scopeManager().activeSpan()?.let {
                   it.finish()
               }
               spanScope?.close()
           }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   ThreadLocal<Scope> scopeStorage = new ThreadLocal<>();
   ...
   Single.fromSupplier({})
           .subscribeOn(Schedulers.io())
           .map(data -> {
               final Span span = GlobalTracer.get().buildSpan("<YOUR_OP_NAME>").start();
               // ...
               span.finish();
               // ...
            })
           .doOnSubscribe(disposable -> {
               final Span span = GlobalTracer.get().buildSpan("<YOUR_OP_NAME>").start();
               Scope spanScope = GlobalTracer.get().scopeManager().activate(span);
               scopeStorage.set(spanScope);
           })
           .doFinally(() -> {
               final Span activeSpan = GlobalTracer.get().scopeManager().activeSpan();
               if (activeSpan != null) {
                   activeSpan.finish();
               }
               Scope spanScope = scopeStorage.get();
               if (spanScope != null) {
                   spanScope.close();
                   scopeStorage.remove();
               }
           })
       };
   ```
   {{% /tab %}}
   {{< /tabs >}}

### RxJava + Retrofit {#rxjava-retrofit}
Para una traza continua dentro de un flujo de RxJava que utiliza Retrofit para las solicitudes de red:
1. Configure el [Datadog Interceptor](#okhttp).
2. Utilice los adaptadores de [Retrofit RxJava][9] para usar Observables síncronos para las solicitudes de red:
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
3. Abra un contexto alrededor de su flujo de Rx de la siguiente manera:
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
           val span = GlobalTracer.get().buildSpan("<YOUR_OP_NAME>").start()
           spanScope = GlobalTracer.get().scopeManager().activate(span)
       }
       .doFinally {
           GlobalTracer.get().scopeManager().activeSpan()?.let {
               it.finish()
           }
           spanScope?.close()
       }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   ThreadLocal<Scope> scopeStorage = new ThreadLocal<>();
   ...
   remoteDataSource.getData(query)
       .subscribeOn(Schedulers.io())
       .map(data -> { /*...*/ })
       .doOnSuccess(data -> {
           localDataSource.persistData(data);
       })
       .doOnSubscribe(disposable -> {
           final Span span = GlobalTracer.get().buildSpan("<YOUR_OP_NAME>").start();
           Scope spanScope = GlobalTracer.get().scopeManager().activate(span);
           scopeStorage.set(spanScope);
       })
       .doFinally(() -> {
           final Span activeSpan = GlobalTracer.get().scopeManager().activeSpan();
           if (activeSpan != null) {
               activeSpan.finish();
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

## Recopilación por lotes {#batch-collection}

Todos los tramos se almacenan primero en el dispositivo local en lotes. Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

Los datos en el disco se descartarán automáticamente si se vuelven demasiado antiguos para garantizar que el SDK no utilice demasiado espacio en disco.

## Inicialización {#initialization}
Los siguientes métodos en `AndroidTracer.Builder` se pueden utilizar al inicializar el `Tracer`:


| Método                           | Descripción                                                                                                                                                                                                                         |
|----------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `setService(<SERVICE_NAME>)	`    | Establezca el valor para `service`. |
| `setPartialFlushThreshold(<INT>)` |  Cuando se alcanza este umbral (tiene una cantidad `<INT>` específica de tramos cerrados en espera), se activa el mecanismo de vaciado y todos los tramos cerrados pendientes se procesan y envían a la ingesta.|
| `addTag(<KEY>, <VALUE>)`     | Establezca un par de etiquetas `<KEY>:<VALUE>` para añadir a los tramos creados por el Tracer. |
| `setBundleWithRumEnabled(true)`    | Establezca en `true` para permitir que los tramos se enriquezcan con la información de la RUM View actual. Esto le permite ver todos los tramos producidos durante el ciclo de vida de una Vista específica en el Explorador de RUM. |
| `setSampleRate(<FLOAT>)`   | Establezca un valor `0-100` para definir el porcentaje de trazas a recopilar. |
| `setTracingHeaderTypes(Set<TracingHeaderType>)`   | Establece los estilos de encabezado de traza que puede inyectar el Tracer. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/visualization/#trace
[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace
[3]: /es/tracing/visualization/#spans
[4]: /es/account_management/api-app-keys/#client-tokens
[5]: /es/account_management/api-app-keys/#api-keys
[6]: https://square.github.io/okhttp/interceptors/
[7]: /es/real_user_monitoring/setup/install/?platform=android
[8]: https://github.com/opentracing-contrib/java-rxjava
[9]: https://github.com/square/retrofit/tree/master/retrofit-adapters/rxjava3
[10]: /es/tracing/trace_collection/custom_instrumentation/client-side/android/otel
[11]: https://opentracing.io
[12]: /es/error_tracking/frontend/mobile/android/?tab=us#upload-your-mapping-file