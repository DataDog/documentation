---
description: Recopile registros de sus aplicaciones de Android.
further_reading:
- link: https://github.com/DataDog/dd-sdk-android
  tag: Código fuente
  text: Código fuente de dd-sdk-android
- link: logs/explorer
  tag: Documentación
  text: Aprenda a explorar sus registros
title: Log Collection de Android
---
## Descripción general {#overview}

Envíe registros a Datadog desde sus aplicaciones de Android con la [biblioteca de registro del lado del cliente de `dd-sdk-android-logs` de Datadog][1] y aproveche las siguientes funciones:

* Registre en Datadog en formato JSON de forma nativa.
* Agregue `context` y atributos personalizados adicionales a cada registro enviado.
* Reenvíe excepciones capturadas de Java o Kotlin.
* Registre las direcciones IP reales del cliente y los agentes de usuario.
* Uso de red optimizado con publicaciones automáticas por lotes.

## Configuración {#setup}

1. Agregue la dependencia de Gradle declarando la biblioteca como una dependencia en el archivo `build.gradle` a nivel de módulo. Asegúrese de reemplazar `x.x.x` en el siguiente ejemplo con la última versión de [dd-sdk-android-logs][2].

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-logs:x.x.x"
    }
    ```

2. Inicialice el SDK de Datadog con el contexto de su aplicación, el consentimiento de seguimiento, así como el [token de cliente de Datadog][3]. Por razones de seguridad, debe usar un token de cliente; no puede usar [claves de API de Datadog][4] para configurar el SDK de Datadog, ya que quedarían expuestas en el lado del cliente en el código de bytes del APK de la aplicación de Android.

   El `APP_VARIANT_NAME` especifica la variante de la aplicación que genera los datos. Esto es necesario en las credenciales de inicialización; use su valor de `BuildConfig.FLAVOR` o una cadena vacía si no tiene variantes. El archivo `mapping.txt` de ProGuard apropiado se cargará automáticamente en el momento de la compilación, lo que le permitirá ver los seguimientos de pila de errores desofuscados. Para obtener más información, consulte [Informes de fallos y Error Tracking de Android][5].

   Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][3].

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

   Para cumplir con el reglamento GDPR, el SDK requiere el valor de consentimiento de seguimiento en la inicialización.
   El consentimiento de seguimiento puede ser uno de los siguientes valores:
   * `TrackingConsent.PENDING`: El SDK comienza a recopilar y procesar los datos por lotes, pero no los envía a los datos
     punto de conexión de recopilación de datos. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos procesados por lotes.
   * `TrackingConsent.GRANTED`: El SDK comienza a recopilar los datos y los envía al punto de conexión de recopilación de datos.
   * `TrackingConsent.NOT_GRANTED`: El SDK no recopila ningún dato. No podrá enviar manualmente ningún registro, traza o
     eventos RUM.

   Para actualizar el consentimiento de seguimiento después de que se inicialice el SDK, llame a: `Datadog.setTrackingConsent(<NEW CONSENT>)`.
   El SDK cambia su comportamiento según el nuevo consentimiento. Por ejemplo, si el consentimiento de seguimiento actual es `TrackingConsent.PENDING` y lo actualiza a:
   * `TrackingConsent.GRANTED`: El SDK envía todos los datos procesados por lotes actuales y los datos futuros directamente al punto de conexión de recopilación de datos.
   * `TrackingConsent.NOT_GRANTED`: El SDK borra todos los datos procesados por lotes y no recopila ningún dato futuro.

   Utilice el método de utilidad `isInitialized` para verificar si el SDK está inicializado correctamente:

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```

   Al escribir su aplicación, puede habilitar los registros de desarrollo llamando al método `setVerbosity`. Todos los mensajes internos de la biblioteca con una prioridad igual o superior al nivel proporcionado se registran entonces en Logcat de Android:
   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```

3. Configure y habilite la función Logs:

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

4. Configure el registrador de Android:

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

5. Envíe una entrada de registro personalizada directamente a Datadog con una de las siguientes funciones:

    ```kotlin
    logger.d("A debug message.")
    logger.i("Some relevant information ?")
    logger.w("An important warning…")
    logger.e("An error was met!")
    logger.wtf("What a Terrible Failure!")
    ```

6. Las excepciones capturadas se pueden enviar con un mensaje:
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

7. (Opcional) Proporcione un mapa junto con su mensaje de registro para agregar atributos al registro emitido. Cada entrada del mapa se agrega como un atributo.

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

8. Si necesita modificar algunos atributos en sus eventos de registro antes del procesamiento por lotes, puede hacerlo proporcionando una implementación de `EventMapper<LogEvent>` al inicializar la función Logs:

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

   **Nota**: Si devuelve null o una instancia diferente de la implementación de `EventMapper<LogEvent>`, el evento se descartará.

## Registro avanzado {#advanced-logging}

### Inicialización del registrador {#logger-initialization}

Los siguientes métodos en `Logger.Builder` se pueden utilizar al inicializar el registrador para enviar registros a Datadog:

| Método                           | Descripción                                                                                                                                                                                                                                                             |
|----------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `setNetworkInfoEnabled(true)`    | Agregue el atributo `network.client.connectivity` a todos los registros. Los datos registrados de forma predeterminada son `connectivity` (`Wifi`, `3G`, `4G`...) y `carrier_name` (`AT&T - US`). `carrier_name` solo está disponible para el nivel de API 28+ de Android.                                     |
| `setService(<SERVICE_NAME>)` | Establezca `<SERVICE_NAME>` como valor para el [atributo estándar][6] `service` adjunto a todos los registros enviados a Datadog.                                                                                                                                                           |
| `setLogcatLogsEnabled(true)`     | Establezca en `true` para usar Logcat como registrador.                                                                                                                                                                                                                                  |
| `setBundleWithTraceEnabled(true)`| Establezca en `true` (predeterminado) para agrupar los registros con el seguimiento activo en su aplicación. Este parámetro le permite mostrar todos los registros enviados durante un seguimiento específico mediante el panel de Datadog.                                                        |
| `setBundleWithRumEnabled(true)`| Establezca en `true` (predeterminado) para agrupar los registros con el contexto RUM actual en su aplicación. Este parámetro le permite mostrar todos los registros enviados mientras una View específica está activa mediante Datadog RUM Explorer.                                                        |
| `setName(<LOGGER_NAME>)`   | Establezca `<LOGGER_NAME>` como el valor para el atributo `logger.name` adjunto a todos los registros enviados a Datadog.                                                                                                                                                                  |
| `setRemoteSampleRate(<SAMPLE_RATE>)`   | Establezca la tasa de muestreo para este registrador. Todos los registros producidos por la instancia del registrador se muestrean aleatoriamente de acuerdo con la tasa de muestreo proporcionada (el valor predeterminado es 100f = todos los registros). **Nota**: los registros de Logcat no se muestrean.            |
| `setRemoteLogThreshold(<LOG_PRIORITY>)` | Establezca la prioridad mínima de los registros que se envían a Datadog. Los registros con una prioridad menor no se envían. El valor predeterminado es -1 (permitir todos). |
| `build()`                        | Cree una nueva instancia de registrador con todas las opciones configuradas.                                                                                                                                                                                                                       |

### Configuración global {#global-configuration}

A continuación encontrará funciones para agregar/eliminar etiquetas y atributos a todos los registros enviados por un registrador determinado.

#### Global tags {#global-tags}

##### Agregar etiquetas {#add-tags}

Utilice la función `addTag("<TAG_KEY>", "<TAG_VALUE>")` para agregar etiquetas a todos los registros enviados por un registrador específico:

```kotlin
// This adds a tag "build_type:debug" or "build_type:release" accordingly
logger.addTag("build_type", BuildConfig.BUILD_TYPE)

// This adds a tag "device:android"
logger.addTag("device", "android")
```

El `<TAG_VALUE>` debe ser un `String`.

##### Eliminar etiquetas {#remove-tags}

Utilice la función `removeTagsWithKey("<TAG_KEY>")` para eliminar etiquetas de todos los registros enviados por un registrador específico:

```kotlin
// This removes any tag starting with "build_type"
logger.removeTagsWithKey("build_type")
```

Para obtener más información, consulte [Introducción a las etiquetas][7].

#### Atributos globales {#global-attributes}

##### Agregar atributos {#add-attributes}

De forma predeterminada, los siguientes atributos se agregan a todos los registros enviados por un registrador:

* `http.useragent` y sus propiedades `device` y `OS` extraídas
* `network.client.ip` y sus propiedades geográficas extraídas (`country`, `city`)

Utilice la función `addAttribute("<ATTRIBUTE_KEY>", "<ATTRIBUTE_VALUE>")` para agregar un atributo personalizado a todos los registros enviados por un registrador específico:

```kotlin
// This adds an attribute "version_code" with an Integer value for this logger instance
logger.addAttribute("version_code", BuildConfig.VERSION_CODE)

// This adds an attribute "version_name" with a String value for this logger instance
logger.addAttribute("version_name", BuildConfig.VERSION_NAME)
```

Los atributos se pueden agregar globalmente en todas las instancias de Logs (por ejemplo, el nombre del servicio y el entorno) utilizando:

```kotlin
// This adds an attribute "version_code" with an integer value in all Logs instances.
Logs.addAttribute("version_code", BuildConfig.VERSION_CODE)

// This adds an attribute "version_name" with a String value in all Logs instances.
Logs.addAttribute("version_name", BuildConfig.VERSION_NAME)
```

El `<ATTRIBUTE_VALUE>` puede ser cualquier primitivo, `String` o `Date`.

##### Eliminar atributos {#remove-attributes}

Utilice la función `removeAttribute("<ATTRIBUTE_KEY>", "<ATTRIBUTE_VALUE>")` para eliminar un atributo personalizado de todos los registros enviados por un registrador específico:

```kotlin
// This removes the attribute "version_code" from all further log send.
logger.removeAttribute("version_code")

// This removes the attribute "version_name" from all further log send.
logger.removeAttribute("version_name")
```

Para eliminar un atributo global de todas las instancias de Logs:

```kotlin
// This removes the attribute "version_code" from all Logs instances.
Logs.removeAttribute("version_code")

// This removes the attribute "version_name" from all Logs instances.
Logs.removeAttribute("version_name")
```

## Recopilación por lotes {#batch-collection}

Todos los registros se almacenan primero en el dispositivo local en lotes. Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

Los datos en el disco se descartan automáticamente cuando son demasiado antiguos para evitar que el SDK use demasiado espacio en disco.

Antes de que los datos se carguen en Datadog, se almacenan en texto plano en el directorio de caché de su aplicación. Esta carpeta de caché está protegida por [Android's Application Sandbox][8], lo que significa que, en la mayoría de los dispositivos, otras aplicaciones no pueden leer estos datos. Sin embargo, si el dispositivo móvil está rooteado o alguien altera el kernel de Linux, los datos almacenados podrían volverse legibles.

## Extensiones {#extensions}

### Timber {#timber}

Si su base de código existente utiliza Timber, puede reenviar todos esos registros a Datadog automáticamente utilizando la [biblioteca dedicada][9].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-logs
[2]: https://github.com/DataDog/dd-sdk-android/blob/develop/CHANGELOG.md
[3]: /es/account_management/api-app-keys/#client-tokens
[4]: /es/account_management/api-app-keys/#api-keys
[5]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#upload-debug-symbols-to-get-deobfuscated-stack-traces
[6]: /es/logs/processing/attributes_naming_convention/
[7]: /es/getting_started/tagging/
[8]: https://source.android.com/security/app-sandbox
[9]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-timber