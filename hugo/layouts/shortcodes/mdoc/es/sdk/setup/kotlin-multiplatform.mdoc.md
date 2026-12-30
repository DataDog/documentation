<!--
This partial contains setup instructions for the Kotlin Multiplatform SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus aplicaciones con el SDK de Kotlin Multiplatform de Datadog.

El SDK de Kotlin Multiplatform admite [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][3] y [Product Analytics][4], y funciona con Android 5.0+ (nivel de API 21) e iOS v12+.

## Configuración {% #setup %}

{% stepper level="h4" %}

{% step title="Agregue las dependencias" %}
Declare [`dd-sdk-kotlin-multiplatform-rum`][5] como una dependencia del conjunto de código fuente común en el archivo `build.gradle.kts` de su módulo de Kotlin Multiplatform.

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

Luego, agregue las dependencias nativas para iOS.

{% alert level="info" %}
Se requiere Kotlin 2.0.20 o superior si el seguimiento de fallas está habilitado en iOS. De lo contrario, debido a la compatibilidad con `PLCrashReporter`, la aplicación podría dejar de responder si el seguimiento de fallas está habilitado.
{% /alert %}

Agregue las siguientes dependencias del SDK de iOS de Datadog, que son necesarias para el paso de vinculación:

* `DatadogCore`
* `DatadogRUM`
* `DatadogCrashReporting`

**Nota**: Las versiones de estas dependencias deben estar alineadas con la versión utilizada por el propio SDK de Kotlin Multiplatform de Datadog. Puede encontrar la correspondencia completa entre las versiones del SDK de iOS y cada versión del SDK de Kotlin Multiplatform en la [guía de compatibilidad de versiones][7]. Si está utilizando la versión 1.3.0 o inferior del SDK de Kotlin Multiplatform, agregue la dependencia `DatadogObjc` en lugar de `DatadogCore` y `DatadogRUM`.

##### Agregue dependencias nativas de iOS usando el plugin de CocoaPods {% #add-native-ios-dependencies-using-the-cocoapods-plugin %}

Si está utilizando la biblioteca de Kotlin Multiplatform como una dependencia de CocoaPods para su aplicación de iOS, puede agregar dependencias de la siguiente manera:

```kotlin
cocoapods {
   // ...

   framework {
     baseName = "sharedLib"
   }

   pod("DatadogCore") {
     linkOnly = true
     version = x.x.x
   }

   pod("DatadogRUM") {
     linkOnly = true
     version = x.x.x
   }

   pod("DatadogCrashReporting") {
     linkOnly = true
     version = x.x.x
   }
}
```

##### Agregue dependencias nativas de iOS usando Xcode {% #add-native-ios-dependencies-using-xcode %}

Si está integrando la biblioteca de Kotlin Multiplatform como un framework con una tarea `embedAndSignAppleFrameworkForXcode` de Gradle como parte de su compilación de Xcode, puede agregar las dependencias necesarias directamente en Xcode de la siguiente manera:

1. Haga clic en su proyecto en Xcode y vaya a la pestaña {% ui %}Package Dependencies{% /ui %}.
2. Agregue la dependencia del paquete del SDK de iOS añadiendo `https://github.com/DataDog/dd-sdk-ios.git` como URL del paquete.
3. Seleccione la versión que coincida con la versión de su SDK de Kotlin Multiplatform en la [guía de compatibilidad de versiones][7].
4. Haga clic en el objetivo de la aplicación necesario y abra la pestaña {% ui %}General{% /ui %}.
5. Desplácese hacia abajo hasta la sección {% ui %}Frameworks, Libraries, and Embedded Content{% /ui %} y agregue las dependencias mencionadas anteriormente.
{% /step %}

{% step title="Inicialice el SDK" %}

En el fragmento de inicialización, establezca un nombre de entorno. Para Android, establezca un nombre de variante si existe. Para obtener más información, consulte [Uso de etiquetas][6]. Consulte [otras opciones de configuración][8] para inicializar la biblioteca.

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
    ){% region-param key="kotlin_multiplatform_site_config" /%}
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```

Puede ajustar la tasa de muestreo de las sesiones con `setSessionSampleRate`, pero Datadog recomienda usar [filtros de retención][10] para controlar el volumen retenido. Para obtener más detalles, consulte [Administrar sesiones][11].

{% /step %}

{% step title="Configure el consentimiento de seguimiento (cumplimiento del RGPD)" %}

Para cumplir con el RGPD, el SDK requiere el valor de consentimiento de seguimiento en la inicialización.
El consentimiento de seguimiento puede ser uno de los siguientes valores:

- `TrackingConsent.PENDING`: (Predeterminado) El SDK comienza a recopilar y agrupar los datos en lotes, pero no los envía al
 punto de conexión de recopilación de datos. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos agrupados en lotes.
- `TrackingConsent.GRANTED`: El SDK comienza a recopilar los datos y los envía al punto de conexión de recopilación de datos.
- `TrackingConsent.NOT_GRANTED`: El SDK no recopila ningún dato. No puede enviar manualmente ningún registro, traza o
 eventos RUM.

Para actualizar el consentimiento de seguimiento después de que se inicialice el SDK, llame a `Datadog.setTrackingConsent(<NEW CONSENT>)`. El SDK cambia su comportamiento según el nuevo consentimiento. Por ejemplo, si el consentimiento de seguimiento actual es `TrackingConsent.PENDING` y lo actualiza a:

- `TrackingConsent.GRANTED`: El SDK envía todos los datos actualmente agrupados en lotes y los datos futuros directamente al punto de conexión de recopilación de datos.
- `TrackingConsent.NOT_GRANTED`: El SDK borra todos los datos agrupados en lotes y no recopila ningún dato futuro.
{% /step %}

{% step title="Habilite RUM para comenzar a enviar datos" %}

Para comenzar a enviar datos de RUM, consulte [Habilitar el módulo de Datadog RUM][9].
{% /step %}

{% /stepper %}

## Enviar datos cuando el dispositivo está desconectado {% #sending-data-when-device-is-offline %}

RUM mantiene los datos disponibles cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo tiene muy poca carga, todos los eventos de RUM se almacenan primero en lotes en el dispositivo local. 

Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.
 
Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos. Para evitar que el SDK utilice demasiado espacio en disco, los datos en el disco se descartan automáticamente si son demasiado antiguos.

[1]: /es/real_user_monitoring/
[2]: /es/error_tracking/frontend/mobile/kotlin-multiplatform/
[3]: /es/session_replay/mobile/
[4]: /es/product_analytics/
[5]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/features/rum
[6]: /es/getting_started/tagging/using_tags/
[7]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/blob/develop/NATIVE_SDK_VERSIONS.md
[8]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
[9]: /es/real_user_monitoring/setup/enable_rum/?platform=kotlin_multiplatform
[10]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[11]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
