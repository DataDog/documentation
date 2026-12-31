## Informes automatizados de errores {% #automated-error-reporting %}

Habilite los informes de fallos cuando inicialice el SDK en su conjunto de fuentes común:

```kotlin
val configuration = Configuration.Builder(
        clientToken = appClientToken,
        env = appEnvironment,
        variant = appVariantName
    )
    .trackCrashes(true)
    .build()

Datadog.initialize(context, configuration, trackingConsent)
```

Esto notifica las excepciones no detectadas y los ANR que provocan fallos tanto en Android como en iOS.

- En **Android**, también puede habilitar [informes de fallos de NDK][1] y anular la generación predeterminada de informes sobre ANR no fatales con `trackNonFatalAnrs` (disponible solo en el conjunto de fuentes de Android).
- En **iOS**, también puede habilitar [informes sobre aplicaciones que dejan de responder][2] con `setAppHangThreshold` (disponible solo en el conjunto de fuentes de iOS).

## Informar errores manualmente {% #manually-report-errors %}

Para realizar un seguimiento de errores específicos, notifique al monitor cuando ocurra un error con el mensaje, la fuente, la excepción y atributos adicionales:

```kotlin
GlobalRumMonitor.get().addError(message, source, throwable, attributes)
```

Una sobrecarga de `addError` que acepta `NSError` también está disponible desde el conjunto de fuentes de iOS.

Para los atributos recopilados, consulte [Datos recopilados][3].

## Cargue símbolos de depuración para obtener seguimientos de pila desofuscados {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Cargue sus archivos de mapeo de Android y archivos `.dSYM` de iOS para que Datadog pueda desofuscar y simbolizar sus seguimientos de pila. Datadog utiliza un ID de compilación generado para cada compilación para hacer coincidir los seguimientos de pila con los archivos correctos.

### Cargar archivos de mapeo (Android) {% #upload-mapping-files-android %}

1. Agregue el [complemento de Gradle para Android de Datadog][4] a su módulo de aplicación de Android:

   ```kotlin
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [Cree una clave de API de Datadog dedicada][5] y expórtela como una variable de entorno llamada `DD_API_KEY` o `DATADOG_API_KEY`.
3. Si su organización no está en el sitio US1, configure su sitio en la configuración del complemento (por ejemplo, `datadog { site = "EU1" }`).
4. Ejecute la tarea de carga después de que se compilen sus APK ofuscados:

   ```bash
   ./gradlew uploadMappingRelease
   ```

### Cargar archivos dSYM (iOS) {% #upload-dsym-files-ios %}

Utilice la herramienta de línea de comandos [@datadog/datadog-ci][6] para cargar sus archivos `.dSYM`, ya sea como un archivo zip o como una carpeta:

```bash
export DATADOG_API_KEY="<API KEY>"
npx @datadog/datadog-ci dsyms upload appDsyms.zip
```

Si su organización no se encuentra en el sitio US1, configure también la variable de entorno `DATADOG_SITE`.

Los archivos de mapeo están limitados a 800 MB cada uno. Los archivos dSYM están limitados a 2 GB cada uno, sin comprimir, en cargas de archivos zip de hasta 800 MB. Para obtener más opciones, consulte la documentación de Error Tracking para [Android][7] e [iOS][8].

[1]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#automated-error-reporting
[2]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#automatically-report-errors
[3]: /es/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[4]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://www.npmjs.com/package/@datadog/datadog-ci
[7]: /es/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
[8]: /es/error_tracking/frontend/mobile/ios/#step-6---get-deobfuscated-stack-traces
