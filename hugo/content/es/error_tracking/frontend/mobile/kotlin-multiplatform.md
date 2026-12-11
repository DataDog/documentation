---
aliases:
- /es/real_user_monitoring/application_monitoring/kotlin_multiplatform/error_tracking
- /es/real_user_monitoring/mobile_and_tv_monitoring/kotlin-multiplatform/error_tracking
- /es/error_tracking/frontend/mobile/kotlin_multiplatform/
code_lang: kotlin-multiplatform
code_lang_weight: 50
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Comience con Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentación
  text: Visualice los datos de Error Tracking en el Explorador
title: Informes de fallos y Error Tracking para Kotlin Multiplatform
type: multi-code-lang
---
## Descripción general {#overview}

Error Tracking procesa los errores recopilados del SDK de Kotlin Multiplatform. 

Habilite los informes de fallos y Error Tracking de Kotlin Multiplatform para obtener informes completos sobre los fallos y las tendencias de errores. Con esta función, puede acceder a:

- Paneles y atributos de fallos agregados de Kotlin Multiplatform
- Informes de fallos de Kotlin Multiplatform (iOS y Android) desofuscados
- Análisis de tendencias con Error Tracking de Kotlin Multiplatform

Sus informes de fallos aparecen en [**Error Tracking**][1].

## Configuración {#setup}

Si aún no ha configurado el SDK de Kotlin Multiplatform, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de Kotlin Multiplatform][3]. Luego, siga los pasos en esta página para habilitar los informes de fallos y el Error Tracking de Kotlin Multiplatform.

**Nota**: Para cualquier error determinado, puede acceder a la ruta del archivo, el número de línea y un fragmento de código para cada entrada de la traza de pila relacionada.


### Paso 1 - Declare el SDK de Kotlin Multiplatform como una dependencia {#step-1-declare-the-kotlin-multiplatform-sdk-as-a-dependency}

Declare [`dd-sdk-kotlin-multiplatform-rum`][4] como una dependencia del conjunto de código fuente común en el archivo `build.gradle.kts` de su módulo de Kotlin Multiplatform.

```kotlin
kotlin {
  // declare targets
  // ...

  sourceSets {
    // ...
    commonMain.dependencies {
      implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-rum:<latest_version>")
    }
  }
}
```

### Paso 2 - Agregue dependencias nativas {#step-2-add-native-dependencies}

{{< tabs >}}
{{% tab "Android" %}}
Todas las excepciones no controladas y los ANR que provocan un fallo se reportan mediante el SDK de Kotlin Multiplatform (consulte las [limitaciones](#limitations)). Además de estos fallos, puede configurar el SDK para reportar fallos de NDK y controlar el reporte de ANR no fatales.

#### Agregue la generación de informes de fallos de NDK {#add-ndk-crash-reporting}

Su aplicación de Android puede ejecutar código nativo (C/C++) para mejorar el rendimiento o reutilizar código. Para habilitar los informes de fallos de NDK, utilice la biblioteca NDK de Datadog. 

1. Agregue la dependencia de Gradle al conjunto de código fuente de Android declarando la biblioteca como una dependencia en su archivo `build.gradle.kts`:

```kotlin
kotlin {
  sourceSets {
    androidMain.dependencies {
      implementation("com.datadoghq:dd-sdk-android-ndk:x.x.x")
    }
  }
}
```

2. Habilite la recopilación de fallos de NDK después de inicializar el SDK.

``` kotlin
// in Android source set
NdkCrashReports.enable()

```

An "Application Not Responding" ([ANR][101]) is an Android-specific type of error that gets triggered when the application is unresponsive for too long.

For any Android version, you can override the default setting for reporting non-fatal ANRs by setting `trackNonFatalAnrs` (available from Android source set only) to `true` or `false` when initializing the SDK. For more information, see [Android Crash Reporting and Error Tracking - Add ANR Reporting][102].


[101]: https://developer.android.com/topic/performance/vitals/anr
[102]: /es/error_tracking/frontend/mobile/android/?tab=kotlin#step-5---add-anr-reporting

{{% /tab %}}

{{% tab "iOS" %}}

Kotlin 2.0.20 or higher is required if crash tracking is enabled on iOS. Otherwise, due to the compatibility with `PLCrashReporter`, the application may hang if crash tracking is enabled. 

All uncaught exceptions resulting in a crash are reported by the Kotlin Multiplatform SDK.

Add the following Datadog iOS SDK dependencies, which are needed for the linking step:

* `DatadogObjc`
* `DatadogCrashReporting`

**Note**: Versions of these dependencies should be aligned with the version used by the Datadog Kotlin Multiplatform SDK itself. You can find the complete mapping of iOS SDK versions for each Kotlin Multiplatform SDK release in the [version compatibility guide][101].


#### Adding native iOS dependencies using the CocoaPods plugin

If you are using Kotlin Multiplatform library as a CocoaPods dependency for your iOS application, you can add dependencies as follows:

```kotlin
cocoapods {
   // ...

   framework {
     baseName = "sharedLib"
   }

   pod("DatadogObjc") {
     linkOnly = true
     version = "x.x.x"
   }

   pod("DatadogCrashReporting") {
     linkOnly = true
     version = "x.x.x"
   }
}
```

#### Adding native iOS dependencies using Xcode 

If you are integrating Kotlin Multiplatform library as a framework with an `embedAndSignAppleFrameworkForXcode` Gradle task as a part of your Xcode build, you can add the necessary dependencies directly in Xcode as follows:

1. Click on your project in Xcode and go to the **Package Dependencies** tab.
2. Add the iOS SDK package dependency by adding `https://github.com/DataDog/dd-sdk-ios.git` as a package URL.
3. Select the version that matches the Kotlin Multiplatform SDK version you're using (see the [version compatibility guide][101]).
4. Click on the necessary application target and open the **General** tab.
5. Scroll down to the **Frameworks, Libraries, and Embedded Content** section and add the dependencies (`DatadogObjc` and `DatadogCrashReporting`).

#### Add app hang reporting 

App hangs are an iOS-specific type of error that happens when the application is unresponsive for too long.

By default, app hang reporting is **disabled**, but you can enable it and set your own threshold to monitor app hangs that last for more than a specified duration by using the `setAppHangThreshold` (available from iOS source set only) initialization method. For more information, see [iOS Crash Reporting and Error Tracking - Add App Hang Reporting][102].

[101]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/blob/develop/NATIVE_SDK_VERSIONS.md
[102]: /es/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
{{% /tab %}}
{{< /tabs >}}

### Paso 3 - Especifique los detalles de la aplicación en la interfaz de usuario {#step-3-specify-application-details-in-the-ui}

1. Navegue a [**Error Tracking** > **Settings** > **Browser and Mobile**][5] y seleccione **Set Up Manually**.
2. Seleccione **Kotlin Multiplatform** como tipo de aplicación e ingrese un **Application Name** para generar un ID de aplicación de Datadog y un token de cliente únicos.
3. Para deshabilitar la recopilación automática de datos de usuario para la IP del cliente o los datos de geolocalización, desmarque las casillas de esas configuraciones. Para obtener más información, consulte [Datos recopilados de Kotlin Multiplatform][6].

Para garantizar la seguridad de sus datos, debe usar un token de cliente. Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][7].


### Paso 4 - Inicialice el SDK de Datadog {#step-4-initialize-the-datadog-sdk}

En el fragmento de inicialización, establezca un nombre de entorno. Para Android, establezca un nombre de variante si existe. Para obtener más información, consulte [Uso de etiquetas][8].

Durante la inicialización, también puede establecer el consentimiento de seguimiento para el cumplimiento del RGPD, como se describe en [Funciones avanzadas de Error Tracking](#advanced-error-tracking-features).

{{< site-region region="us" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="eu" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.EU1)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="us3" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.US3)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="us5" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.US5)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="gov" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.US1_FED)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="gov2" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.US2_FED)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="ap1" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.AP1)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}
{{< site-region region="ap2" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.AP2)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="uk1" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.UK1)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}


## Obtenga trazas de pila desofuscadas {#get-deobfuscated-stack-traces}

Los archivos de mapeo se utilizan para desofuscar las trazas de pila, lo que ayuda a depurar errores. Al utilizar un ID de compilación único que se genera, Datadog hace coincidir automáticamente las trazas de pila correctas con los archivos de mapeo correspondientes. Esto asegura que, independientemente de cuándo se cargó el archivo de mapeo (ya sea durante las compilaciones de preproducción o producción), la información correcta esté disponible para procesos de control de calidad eficientes al revisar los fallos y errores reportados en Datadog.

Utilice las siguientes guías para ver cómo puede cargar archivos de mapeo (Android) o dSYMs (iOS) en Datadog: [Android][9], [iOS][10].


## Limitaciones {#limitations}

### Tamaño de archivo {#file-sizing}

Los archivos de mapeo tienen un límite de tamaño de **800 MB** cada uno, mientras que los archivos dSYM tienen un límite de **2 GB** cada uno, sin comprimir, en cargas de archivos zip de hasta **800 MB**.

### Recopilación {#collection}

El SDK maneja los informes de fallos con los siguientes comportamientos:

- El fallo solo se puede detectar después de que se inicialice el SDK. Debido a esto, Datadog recomienda que inicialice el SDK lo antes posible en su aplicación.
- Debido a que el SDK de Kotlin Multiplatform utiliza el módulo RUM para recopilar fallos, cada fallo debe estar asociado a una vista de sesión. Si ocurre un fallo antes de que una vista sea visible, o después de que el usuario final envíe la aplicación al segundo plano al salir de ella, el fallo se omite y no se reporta para su recopilación. Para mitigar esto, utilice el `trackBackgroundEvents()` [método][11] en su constructor `RumConfiguration`.
- Solo se conservan los fallos que ocurren en sesiones muestreadas.

## Pruebe su implementación {#test-your-implementation}

Para verificar la configuración de los informes de fallos y Error Tracking de Kotlin Multiplatform, debe provocar un fallo en su aplicación y confirmar que el error aparece en Datadog.

Para probar su implementación:

1. Ejecute su aplicación en un emulador de Kotlin Multiplatform o en un dispositivo real.
2. Ejecute algo de código que contenga un error o un fallo. Por ejemplo:

   ```kotlin
   fun onEvent() {
       throw RuntimeException("Crash the app")
   }
   ```

3. Después de que ocurra el fallo, reinicie su aplicación y espere a que el SDK de Kotlin Multiplatform cargue el informe de fallo en [**Error Tracking**][1].


## Funciones avanzadas de Error Tracking {#advanced-error-tracking-features}
{{% collapse-content title="Enviar datos cuando el dispositivo está desconectado" level="h3" %}}

El SDK de Datadog garantiza la disponibilidad de los datos cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red, o cuando la batería del dispositivo tiene muy poca carga, todos los eventos se almacenan primero en lotes en el dispositivo local. 

Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.
 
Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos. Para garantizar que el SDK no utilice demasiado espacio en disco, los datos en el disco se descartan automáticamente si se vuelven demasiado antiguos.
{{% /collapse-content %}}


{{% collapse-content title="Configurar el consentimiento de seguimiento (cumplimiento del RGPD)" level="h3" %}}

Para cumplir con el reglamento GDPR, el SDK requiere el valor de consentimiento de seguimiento en la inicialización.
El consentimiento de seguimiento puede ser uno de los siguientes valores:

- `TrackingConsent.PENDING`: (predeterminado) El SDK comienza a recopilar los datos y agruparlos en lotes, pero no los envía al punto de conexión de recopilación. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos agrupados en lotes.
- `TrackingConsent.GRANTED`: El SDK comienza a recopilar los datos y los envía al punto de conexión de recopilación de datos.
- `TrackingConsent.NOT_GRANTED`: El SDK no recopila ningún dato. No puede enviar manualmente ningún registro, traza o evento.

Para actualizar el valor del consentimiento de seguimiento después de que se inicialice el SDK, llame a `Datadog.setTrackingConsent(<NEW CONSENT>)`. El SDK cambia su comportamiento según el nuevo consentimiento. Por ejemplo, si el valor actual del consentimiento de seguimiento es `TrackingConsent.PENDING` y lo actualiza a:

- `TrackingConsent.GRANTED`: El SDK envía todos los datos agrupados en lotes hasta ese momento y los datos futuros directamente al punto de conexión de recopilación de datos.
- `TrackingConsent.NOT_GRANTED`: El SDK borra todos los datos agrupados en lotes y no recopila ningún dato futuro.

{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /es/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[4]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/features/rum
[5]: https://app.datadoghq.com/error-tracking/settings/setup/client
[6]: /es/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[7]: /es/account_management/api-app-keys/#client-tokens
[8]: /es/getting_started/tagging/using_tags/
[9]: /es/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
[10]: /es/error_tracking/frontend/mobile/ios/#step-6---get-deobfuscated-stack-traces
[11]: /es/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform