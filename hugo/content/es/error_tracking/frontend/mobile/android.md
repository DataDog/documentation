---
aliases:
- /es/real_user_monitoring/application_monitoring/android/error_tracking
- /es/real_user_monitoring/mobile_and_tv_monitoring/android/error_tracking
code_lang: android
code_lang_weight: 10
description: Configure el Error Tracking para sus aplicaciones Android para monitorear
  fallos, excepciones y errores de la aplicación.
further_reading:
- link: /error_tracking/frontend
  tag: Documentación
  text: Error Tracking de frontend
- link: https://github.com/DataDog/dd-sdk-android
  tag: Código fuente
  text: Código fuente de dd-sdk-android
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Comience con Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentación
  text: Visualice los datos de Error Tracking en el Explorador
title: Informes de fallos y Error Tracking de Android
type: multi-code-lang
---
## Descripción general {#overview}

El [Error Tracking][1] de Android le brinda una visibilidad integral de la salud de su aplicación móvil al capturar automáticamente fallos, excepciones y errores. Con esta función, puede:

- Monitoree la estabilidad de la aplicación en tiempo real con alertas instantáneas de fallos y seguimiento de la tasa de errores en versiones, dispositivos y segmentos de usuarios.
- Depure problemas más rápido con trazas de pila desofuscadas y cargas automáticas de archivos de mapeo de ProGuard para facilitar la identificación de problemas.
- Mejore la calidad de la aplicación identificando funciones propensas a fallos, rastreando tendencias de errores y priorizando correcciones para una mejor satisfacción del usuario.
- Acceda a paneles y atributos agregados de fallos de Android.
- Vea informes de fallos de Android desofuscados con análisis de tendencias.

El SDK de Datadog para Android es compatible con Android 5.0+ (nivel de API 21) y Android TV.

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][2].

## Configuración {#setup}

Si aún no ha configurado el SDK de Android, siga las [instrucciones de configuración en la aplicación][3] o consulte la [documentación de configuración de Android][4].

### Paso 1 - Declare el SDK de Android como una dependencia {#step-1-declare-the-android-sdk-as-a-dependency}

Declare [dd-sdk-android-rum][5] y el [plugin de Gradle][6] como dependencias en el archivo **del módulo de aplicación** `build.gradle`:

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

### Paso 2 - Especifique los detalles de la aplicación en la interfaz de usuario {#step-2-specify-application-details-in-the-ui}

1. Navegue a [{{< ui >}}Errors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Browser and Mobile{{< /ui >}} > {{< ui >}}\+ New Application{{< /ui >}}][7].
2. Seleccione `android` como el tipo de aplicación e ingrese un nombre de aplicación para generar un ID de aplicación de Datadog y un token de cliente únicos.
3. Haga clic en {{< ui >}}Create Application{{< /ui >}}.



### Paso 3 - Inicialice el SDK de Datadog con el contexto de la aplicación {#step-3-initialize-the-datadog-sdk-with-application-context}

#### Actualice el fragmento de inicialización {#update-the-initialization-snippet}

En el fragmento de inicialización, establezca un nombre de entorno, un nombre de servicio y un número de versión. En los ejemplos siguientes, `APP_VARIANT_NAME` especifica la variante de la aplicación que genera los datos. Para obtener más información, consulte [Uso de etiquetas][10].

Durante la inicialización, también puede establecer la tasa de muestreo (sesiones RUM) y establecer el consentimiento de seguimiento para el cumplimiento del RGPD, como se describe a continuación. Consulte [otras opciones de configuración][11] para inicializar la biblioteca.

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

Las credenciales de inicialización requieren el nombre de variante de su aplicación y utilizan el valor de `BuildConfig.FLAVOR`. Con la variante, el SDK puede hacer coincidir los errores informados desde su aplicación con los archivos de mapeo cargados por el plugin de Gradle. Si no tiene variantes, las credenciales utilizan una cadena vacía.

El plugin de Gradle carga automáticamente el archivo ProGuard `mapping.txt` apropiado en el momento de la compilación para que pueda ver las trazas de pila de errores desofuscadas. Para obtener más información, consulte la sección [Cargar su archivo de mapeo](#upload-your-mapping-file).

#### Habilite la función para comenzar a enviar datos {#enable-the-feature-to-start-sending-data}

Para permitir que el SDK de Android comience a enviar datos:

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

Consulte [`ViewTrackingStrategy`][12] para habilitar el seguimiento automático de todas sus vistas (actividades, fragmentos y más).

#### Instrumente sus webviews (opcional) {#instrument-your-webviews-optional}

Si su aplicación de Android utiliza WebViews para mostrar contenido web, puede instrumentarlas para realizar un seguimiento de los errores de JavaScript y los fallos que ocurren dentro del contenido web.

Para instrumentar sus vistas web:

1. Agregue la dependencia de Gradle declarando dd-sdk-android-webview como dependencia en su archivo build.gradle:

   ```groovy
   dependencies {
    implementation "com.datadoghq:dd-sdk-android-webview:<latest_version>"
   }
   ```
2. Habilite el seguimiento de vistas web para una instancia determinada de WebView proporcionando una lista de hosts a los que se les dará seguimiento:

   ```kotlin
   WebViewTracking.enable(webView, hosts)
   ```

Para obtener más información, consulte [Seguimiento de vistas web][8].

### Paso 4: Agregue informes de fallos del NDK {#step-4-add-ndk-crash-reporting}

Si su aplicación de Android utiliza código nativo (C/C++) a través del Android NDK (Native Development Kit), puede rastrear los fallos que ocurren en este código nativo. El código nativo se utiliza a menudo para operaciones críticas de rendimiento, procesamiento de imágenes o cuando se reutilizan bibliotecas de C/C++ existentes.

Sin los informes de fallos del NDK, los fallos en su código nativo no aparecen en Error Tracking, lo que dificulta la depuración de problemas en esta parte de su aplicación.

Para habilitar los informes de fallos del NDK, utilice el complemento NDK de Datadog:

1. Agregue la dependencia de Gradle declarando la biblioteca como una dependencia en su archivo `build.gradle`:

   ```kotlin
    dependencies {
        implementation("com.datadoghq:dd-sdk-android-ndk:x.x.x")
        //(...)
    }
   ```
2. Habilite la recopilación de fallos del NDK después de inicializar el SDK:

    ```kotlin
    NdkCrashReports.enable()
    ```

### Paso 5: Agregue informes de ANR {#step-5-add-anr-reporting}

Un "Application Not Responding" ([ANR][18]) es un tipo de error específico de Android que se activa cuando la aplicación no responde durante demasiado tiempo. Puede agregar informes de ANR a su configuración de RUM para monitorear estos problemas de capacidad de respuesta de la aplicación.

Para habilitar los informes de ANR, agregue lo siguiente a su configuración de RUM:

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

Los ANR solo se informan a través del SDK (no a través de Logs).

**Nota**: Si ve `com.datadog.android.rum.internal.anr.ANRException` en sus informes de fallos, el SDK de Datadog no causó el ANR. `ANRException` es el mecanismo del SDK para detectar y mostrar los ANR en Error Tracking. La causa raíz es siempre el código de la aplicación que bloquea el hilo principal.

#### Informar sobre ANR fatales {#reporting-fatal-anrs}
Los ANR fatales provocan cierres inesperados de la aplicación. La aplicación los informa cuando no responde, lo que hace que el sistema operativo Android muestre un cuadro de diálogo emergente al usuario, quien elige forzar el cierre de la aplicación desde allí.

{{< img src="real_user_monitoring/error_tracking/rum-anr-fatal.png" alt="Un informe de fallo fatal en Error Tracking." >}}

- En la página {{< ui >}}Error Tracking{{< /ui >}}, los ANR fatales se agrupan según su similitud, lo que puede resultar en la creación de varios **problemas individuales**.
- De forma predeterminada, Datadog captura los ANR fatales a través de la [API ApplicationExitInfo][19] (disponible desde *[Android 30+][20]*), cuya información puede leerse la próxima vez que se inicie la aplicación.
- En *[Android 29][21] y versiones anteriores*, no es posible informar sobre ANR fatales.

#### Informar sobre ANR no fatales {#reporting-non-fatal-anrs}
Los ANR no fatales pueden haber provocado o no el cierre inesperado de la aplicación.

{{< img src="real_user_monitoring/error_tracking/rum-anr-non-fatal.png" alt="Un informe de fallo no fatal en Error Tracking." >}}

- En la página {{< ui >}}Error Tracking{{< /ui >}}, los ANR no fatales se agrupan en un **único** problema debido al ruido que generan.
- De forma predeterminada, los informes de ANR no fatales en *Android 30+* están **deshabilitados** porque generarían demasiado ruido en comparación con los ANR fatales. Sin embargo, en *Android 29* y versiones anteriores, los informes de ANR no fatales están **habilitados** de forma predeterminada, ya que los ANR fatales no se pueden informar en esas versiones.

Para cualquier versión de Android, puede anular la configuración predeterminada para informar sobre ANR no fatales configurando `trackNonFatalAnrs` en `true` o `false` al inicializar el SDK.


###  Paso 6: Obtenga trazas de pila desofuscadas {#step-6-get-deobfuscated-stack-traces}

Cuando su aplicación de Android se compila para producción, el código generalmente se ofusca usando ProGuard o R8 para reducir el tamaño de la aplicación y proteger la propiedad intelectual. Esta ofuscación hace que las trazas de pila en los informes de fallos sean ilegibles, mostrando nombres de clases y métodos sin sentido como `a.b.c()` en lugar de `com.example.MyClass.myMethod()`.

Para que estas trazas de pila sean legibles para la depuración, debe cargar sus archivos de mapeo en Datadog. Estos archivos contienen el mapeo entre el código ofuscado y el original, lo que permite a Datadog desofuscar automáticamente las trazas de pila en sus informes de errores.

#### Cómo funciona {#how-it-works}

Datadog utiliza un ID de compilación único generado para cada compilación para hacer coincidir automáticamente las trazas de pila con los archivos de mapeo correctos. Esto garantiza que:

- Las trazas de pila siempre se desofuscan con el archivo de mapeo correcto, independientemente de cuándo se haya cargado.
- Puede cargar archivos de mapeo durante las compilaciones de preproducción o producción.
- El proceso funciona sin problemas en diferentes variantes de compilación y entornos.

El proceso de coincidencia depende de la versión del [complemento Gradle para Android][22]:

- **Versiones 1.13.0 y superiores**: Utiliza el campo `build_id` (requiere el SDK de Datadog para Android 2.8.0 o posterior)
- **Versiones anteriores**: Utiliza una combinación de los campos `service`, `version` y `variant`

#### Cargue su archivo de mapeo {#upload-your-mapping-file}

El complemento Gradle para Android automatiza el proceso de carga del archivo de mapeo. Después de la configuración, carga automáticamente el archivo de mapeo de ProGuard/R8 apropiado para cada variante de compilación cuando compila su aplicación.

**Nota**: Volver a cargar un archivo de mapeo no sobrescribe el existente si la versión no ha cambiado. Para obtener información sobre las limitaciones de tamaño de archivo y otras restricciones, consulte la sección [Limitaciones](#limitations).

#### Ejecute las tareas de carga {#run-the-upload-tasks}

Después de configurar el complemento, ejecute las tareas de Gradle para cargar su archivo de mapeo de Proguard/R8 y los archivos de símbolos NDK a Datadog:

```bash
./gradlew uploadMappingRelease
./gradlew uploadNdkSymbolFilesRelease
```

Para cualquier error determinado, puede acceder a la ruta del archivo, el número de línea y un fragmento de código para cada frame de la traza de pila relacionada.

{{< tabs >}}
{{% tab "US" %}}

1. Agregue el [Android Gradle Plugin][22] a su proyecto de Gradle utilizando el siguiente fragmento de código.

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [Cree una clave de API de Datadog dedicada][23] y expórtela como una variable de entorno llamada `DD_API_KEY` o `DATADOG_API_KEY`. Alternativamente, pásela como una propiedad de tarea, o si tiene un archivo `datadog-ci.json` en la raíz de su proyecto, puede tomarse de una propiedad `apiKey` allí.
3. Opcionalmente, configure el complemento para cargar archivos a la región de la UE configurando el complemento en su script `build.gradle`:
   
   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. Ejecute la tarea de carga después de que se compile su APK ofuscado:
    
   ```bash
   ./gradlew uploadMappingRelease
   ```

5. Si ejecuta código nativo, ejecute la tarea de carga de símbolos del NDK:
   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

**Nota**: Si su proyecto utiliza flavors adicionales, el complemento proporciona una tarea de carga para cada variante con ofuscación habilitada. En este caso, inicialice el SDK de Android con un nombre de variante adecuado (la API necesaria está disponible en las versiones `1.8.0` y posteriores).

[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "EU" %}}
1. Agregue el [Android Gradle Plugin][22] a su proyecto de Gradle usando el siguiente fragmento de código.

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [Cree una clave de API de Datadog dedicada][23] y expórtela como una variable de entorno llamada `DD_API_KEY` o `DATADOG_API_KEY`. Alternativamente, pásela como una propiedad de tarea, o si tiene un archivo `datadog-ci.json` en la raíz de su proyecto, puede tomarse de una propiedad `apiKey` allí.
3. Configure el complemento para usar la región de la UE agregando el siguiente fragmento en el archivo de script `build.gradle` de su aplicación:

   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. Ejecute la tarea de carga después de que se compile su APK ofuscado:
   
   ```bash
   ./gradlew uploadMappingRelease
   ```
   
5. Si ejecuta código nativo, ejecute la tarea de carga de símbolos del NDK:
   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

**Nota**: Si su proyecto utiliza flavors adicionales, el complemento proporciona una tarea de carga para cada variante con ofuscación habilitada. En este caso, inicialice el SDK de Android con un nombre de variante adecuado (la API necesaria está disponible en las versiones `1.8.0` y posteriores).

[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

#### Listar archivos de mapeo cargados {#list-uploaded-mapping-files}

Consulte la página [Símbolos de depuración de RUM][24] para ver todos los símbolos cargados.

## Funciones avanzadas de Error Tracking {#advanced-error-tracking-features}

{{% collapse-content title="Configurar el consentimiento de seguimiento (cumplimiento del RGPD)" level="h3" expanded=false id="set-tracking-consent" %}}

Para cumplir con el GDPR, el SDK requiere el valor del consentimiento de seguimiento al inicializarse.

El consentimiento de seguimiento puede ser uno de los siguientes valores:

- `TrackingConsent.PENDING`: (Predeterminado) El SDK comienza a recopilar y procesar los datos por lotes, pero no los envía al
 punto de conexión de recopilación de datos. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos agrupados en lotes.
- `TrackingConsent.GRANTED`: El SDK comienza a recopilar los datos y los envía al punto de conexión de recopilación de datos.
- `TrackingConsent.NOT_GRANTED`: El SDK no recopila ningún dato. No puede enviar manualmente registros, trazas ni eventos.

Para **actualizar el consentimiento de seguimiento** después de que se inicialice el SDK, llame a `Datadog.setTrackingConsent(<NEW CONSENT>)`. El SDK cambia su comportamiento según el nuevo consentimiento. Por ejemplo, si el consentimiento de seguimiento actual es `TrackingConsent.PENDING` y lo actualiza a:

- `TrackingConsent.GRANTED`: El SDK envía todos los datos actualmente agrupados en lotes y los datos futuros directamente al punto de conexión de recopilación de datos.
- `TrackingConsent.NOT_GRANTED`: El SDK borra todos los datos agrupados en lotes y no recopila ningún dato futuro.

{{% /collapse-content %}}

{{% collapse-content title="Tasas de muestreo de sesiones" level="h3" expanded=false id="sample-session-rates" %}}

Para controlar los datos que su aplicación envía a Datadog, puede especificar una tasa de muestreo para las sesiones al [inicializar RUM][11]. La tasa de muestreo es un porcentaje entre 0 y 100. De forma predeterminada, `sessionSamplingRate` está configurado en 100 (mantener todas las sesiones).

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
        // Here 75% of the RUM sessions are sent to Datadog
        .setSessionSampleRate(75.0f)
        .build()
Rum.enable(rumConfig)
```

{{% /collapse-content %}}

{{% collapse-content title="Inicialice el interceptor para realizar el seguimiento de eventos de red" level="h3" expanded=false id="interceptor" %}}

El interceptor de red realiza automáticamente el seguimiento de las solicitudes y respuestas HTTP, capturando errores de red, tiempos de espera y problemas de rendimiento que pueden ayudarle a correlacionar problemas de red con bloqueos de la aplicación y problemas de experiencia del usuario. Para inicializar un interceptor para el seguimiento de eventos de red:

1. Para el rastreo distribuido, [agregue y habilite la función Trace][13].
2. Agregue la dependencia de Gradle a la biblioteca `dd-sdk-android-okhttp` en el archivo `build.gradle` a nivel de módulo:

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    }
    ```

3. Para rastrear sus solicitudes de OkHttp como recursos, agregue el [interceptor][14] proporcionado:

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

4. Para crear automáticamente recursos y spans de RUM para sus solicitudes de OkHttp, utilice el `DatadogInterceptor` como interceptor.
   - Esto registra cada solicitud procesada por el `OkHttpClient` como un recurso, con toda la información relevante (URL, método, código de estado y error) completada automáticamente. Solo se rastrean las solicitudes de red que se iniciaron cuando había una vista activa. Para rastrear solicitudes cuando su aplicación está en segundo plano, [cree una vista manualmente][15].
      
5. Para monitorear las redirecciones o reintentos de red, puede utilizar el `DatadogInterceptor` como [interceptor de red][16]:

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

**Notas**:
- Para usar spans pero no recursos de RUM, puede usar el `TracingInterceptor` en lugar de `DatadogInterceptor` como se describe anteriormente.
- Si utiliza varios interceptores, agregue `DatadogInterceptor` primero.

También puede agregar un `EventListener` para el `OkHttpClient` con el fin de [rastrear automáticamente los tiempos de los recursos][17] de proveedores externos y solicitudes de red.

{{% /collapse-content %}}

{{% collapse-content title="Rastrear eventos en segundo plano" level="h3" expanded=false id="track-background-events" %}}

Puede rastrear eventos como cierres inesperados y solicitudes de red cuando su aplicación está en segundo plano (por ejemplo, cuando no hay una vista activa disponible). 

Agregue el siguiente fragmento durante la configuración:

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
<div class="alert alert-info"><p>El rastreo de eventos en segundo plano puede generar sesiones adicionales, lo que puede afectar la facturación. Para preguntas, <a href="https://docs.datadoghq.com/help/">comuníquese con el soporte de Datadog.</a></p>
</div>

{{% /collapse-content %}}

{{% collapse-content title="Enviar datos cuando el dispositivo está desconectado" level="h3" expanded=false id="sending-data-device-offline" %}}

El SDK de Android garantiza la disponibilidad de los datos cuando el dispositivo de su usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo tiene muy poca carga, todos los eventos se almacenan primero en lotes en el dispositivo local. 

Cada lote sigue la especificación de ingesta. Los lotes se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.
 
Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos. Para garantizar que el SDK no utilice demasiado espacio en disco, los datos en el disco se descartan automáticamente si se vuelven demasiado antiguos.

{{% /collapse-content %}}

{{% collapse-content title="Opciones de configuración del plugin" level="h3" expanded=false id="plugin-config-options" %}}

Hay varias propiedades del plugin que se pueden configurar mediante la extensión del plugin. Si utiliza varias variantes, puede establecer el valor de una propiedad para una variante de producto específica dentro de la variante.

Por ejemplo, para una variante `fooBarRelease`, puede utilizar la siguiente configuración:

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

La configuración de la tarea para esta variante se combina a partir de las tres configuraciones de variantes de producto proporcionadas en el siguiente orden:

1. `bar`
2. `foo`
3. `fooBar`

Esto resuelve el valor final para la propiedad `versionName` como `fooBar`.

| Nombre de la propiedad              | Descripción                                                                                                                                                                                               |
|----------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `versionName`              | El nombre de la versión de la aplicación (de forma predeterminada, la versión declarada en el bloque `android` de su script `build.gradle`).                                                                                                               |
| `serviceName`              | El nombre del servicio de la aplicación (de forma predeterminada, el nombre del paquete de su aplicación tal como se declara en el bloque `android` de su script `build.gradle`).                                                                                                                          |
| `site`                     | El sitio de Datadog al que cargar sus datos (US1, US3, US5, EU1, US1_FED, US2_FED, AP1, AP2 o UK1).                                                                                                                                       |
| `remoteRepositoryUrl`      | La URL del repositorio remoto donde se implementó el código fuente. Si esto no se proporciona, este valor se resuelve a partir de su configuración de Git durante el tiempo de ejecución de la tarea.                     |
| `checkProjectDependencies` | Esta propiedad controla si el plugin debe verificar si el SDK de Datadog para Android está incluido en las dependencias. Si no, `none` se ignora, `warn` registra una advertencia y `fail` hace que la compilación falle con un error (predeterminado). |

{{% /collapse-content %}}

{{% collapse-content title="Integre con una canalización de CI/CD" level="h3" expanded=false id="plugin-config-options" %}}

De forma predeterminada, la tarea de carga de mapeo es independiente de otras tareas en el grafo de compilación. Ejecute la tarea manualmente cuando necesite cargar el mapeo.

Si desea ejecutar esta tarea en una canalización de CI/CD, y la tarea es necesaria como parte del grafo de compilación, puede configurar la tarea de carga para que se ejecute después de que se genere el archivo de mapeo.

Por ejemplo:

```kotlin
tasks["minify${variant}WithR8"].finalizedBy { tasks["uploadMapping${variant}"] }
```
{{% /collapse-content %}}

## Limitaciones {#limitations}

### Tamaño de archivo {#file-sizing}
[Los archivos de mapeo](#upload-your-mapping-file) tienen un límite de tamaño de **800 MB** cada uno. Si su proyecto tiene un archivo de mapeo más grande que este, utilice una de las siguientes opciones para reducir el tamaño del archivo:

- Establezca la opción `mappingFileTrimIndents` en `true`. Esto reduce el tamaño de su archivo en un 5 %, en promedio.
- Establezca un mapa de `mappingFilePackagesAliases`: esto reemplaza los nombres de los paquetes con alias más cortos. **Nota**: el seguimiento de pila de Datadog utiliza el mismo alias en lugar del nombre original del paquete, por lo que es mejor usar esta opción para dependencias de terceros.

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

Si su archivo de mapeo sigue siendo demasiado grande, comprímalo antes de cargarlo estableciendo la propiedad de Gradle `dd-compress-mapping-file` (requiere el plugin de Datadog Android Gradle 1.30.0 o posterior). El límite de 800 MB se aplica entonces al archivo comprimido, y el archivo debe ser menor de **2 GB** después de la descompresión.

Establezca la propiedad en `gradle.properties`:

```properties
dd-compress-mapping-file=true
```

Alternativamente, establézcala en la línea de comandos al ejecutar la tarea de carga:

```bash
./gradlew uploadMappingRelease -Pdd-compress-mapping-file
```

### Recopilación {#collection}
Al observar los comportamientos de RUM Crash Reporting para Android, considere lo siguiente:

- El fallo solo se puede detectar después de que el SDK se haya inicializado. Dado esto, la recomendación es inicializar el SDK tan pronto como sea posible en el método `onCreate` de su aplicación.
- Los fallos de RUM deben estar adjuntos a una vista de RUM. Si se produce un fallo antes de que una vista sea visible (normalmente una Activity o un Fragment en un estado `onResume`), o después de que el usuario final envíe la aplicación a segundo plano al salir de ella, el fallo se silencia y no se informa para su recopilación. Para mitigar esto, utilice `trackBackgroundEvents()` [método][25] en su constructor `RumConfiguration`.
- Solo se conservan los fallos que ocurren en sesiones muestreadas. Si [la tasa de muestreo de sesiones no es del 100 %][24], algunos fallos no se notifican. 

## Pruebe su implementación {#test-your-implementation}

Para verificar su configuración de Crash Reporting y Error Tracking para Android, debe provocar un fallo en su aplicación y confirmar que el error aparece en Datadog.

Para probar su implementación:

1. Ejecute su aplicación en un emulador de Android o en un dispositivo real.
2. Ejecute algo de código que contenga un error o un fallo. Por ejemplo:

   ```kotlin
   fun onEvent() {
       throw RuntimeException("Crash the app")
   }
   ```

3. Después de que ocurra el fallo, reinicie su aplicación y espere a que el SDK de Android cargue el informe de fallo en [{{< ui >}}Error Tracking{{< /ui >}}][2].

## Extensiones de Kotlin {#kotlin-extensions}

### `Closeable` extensión {#closeable-extension}

Puede supervisar el uso de la instancia `Closeable` con el método `useMonitored`, que informa de los errores a Datadog y cierra el recurso posteriormente:

```kotlin
val closeable: Closeable = ...
closeable.useMonitored {
    // Your code here
}
```

### Seguimiento de activos locales como recursos {#track-local-assets-as-resources}

Puede realizar el seguimiento del acceso a los activos mediante el método de extensión `getAssetAsRumResource`:

```kotlin
val inputStream = context.getAssetAsRumResource(fileName)
```

Se puede realizar el seguimiento del uso de los recursos locales mediante el método de extensión `getRawResAsRumResource`:

```kotlin
val inputStream = context.getRawResAsRumResource(id)
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/error_tracking/
[2]: https://app.datadoghq.com/rum/error-tracking
[3]: https://app.datadoghq.com/rum/application/create
[4]: /es/real_user_monitoring/setup/install/?platform=android
[5]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-rum
[6]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[7]: https://app.datadoghq.com/error-tracking/settings/setup/client
[8]: /es/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android
[9]: /es/real_user_monitoring/setup/data_collected/?platform=android
[10]: /es/getting_started/tagging/using_tags/
[11]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[12]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[13]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/android/
[14]: https://square.github.io/okhttp/features/interceptors/
[15]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
[16]: https://square.github.io/okhttp/features/interceptors/#network-interceptors
[17]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#automatically-track-network-requests
[18]: https://developer.android.com/topic/performance/vitals/anr
[19]: https://developer.android.com/reference/android/app/ApplicationExitInfo
[20]: https://developer.android.com/tools/releases/platforms#11
[21]: https://developer.android.com/tools/releases/platforms#10
[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
[24]: https://app.datadoghq.com/source-code/setup/rum
[25]: /es/real_user_monitoring/setup/install/?platform=android