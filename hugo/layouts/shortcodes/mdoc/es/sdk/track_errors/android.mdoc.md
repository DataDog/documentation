## Notificación automática de errores {% #automated-error-reporting %}

Después de habilitar RUM, el SDK de Android informa automáticamente de las excepciones no detectadas y los bloqueos.

Para informar también de **ANR** (errores de aplicación sin respuesta), agregue `trackNonFatalAnrs(true)` a su configuración de RUM:

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .build()
Rum.enable(rumConfig)
```

Los ANR fatales se informan de forma predeterminada en Android 30+. Los ANR no fatales están deshabilitados de forma predeterminada en Android 30+ (para reducir el ruido), pero habilitados de forma predeterminada en Android 29 y versiones anteriores.

Para informar también de fallas del código nativo a través del NDK de Android, agregue la biblioteca NDK de Datadog y habilítela después de inicializar el SDK:

```kotlin
NdkCrashReports.enable()
```

## Informar errores manualmente {% #manually-report-errors %}

Para realizar un seguimiento de errores específicos, notifique al monitor cuando ocurra un error con el mensaje, la fuente, la excepción y atributos adicionales:

```kotlin
GlobalRumMonitor.get().addError(message, source, throwable, attributes)
```

### Supervisar el uso de `Closeable` {% #monitor-closeable-usage %}

Puede supervisar el uso de la instancia `Closeable` con el método de extensión `useMonitored`, que informa de los errores a Datadog y cierra el recurso posteriormente:

```kotlin
val closeable: Closeable = ...
closeable.useMonitored {
    // Your code here
}
```

Para ver los atributos recopilados, consulte [Datos recopilados][1].

## Cargar símbolos de depuración para obtener seguimientos de pila desofuscados {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Cuando su aplicación de Android se compila para producción, el código suele estar ofuscado con ProGuard o R8, lo que hace que los seguimientos de pila sean ilegibles. Cargue sus archivos de asignación (y archivos de símbolos NDK, si utiliza código nativo) para que Datadog pueda desofuscar sus seguimientos de pila. Datadog utiliza un ID de compilación generado para cada compilación para hacer coincidir los seguimientos de pila con el archivo de asignación correcto.

1. Agregue el [complemento de Gradle de Datadog para Android][2] a su proyecto de Gradle:

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [Cree una clave de API de Datadog dedicada][3] y expórtela como una variable de entorno llamada `DD_API_KEY` o `DATADOG_API_KEY`. Alternativamente, pásela como una propiedad de tarea o establezca una propiedad `apiKey` en un archivo `datadog-ci.json` en la raíz de su proyecto.
3. Si su organización no está en el sitio US1, configure el complemento con su sitio en el script `build.gradle` de su aplicación. Por ejemplo:

   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. Ejecute la tarea de carga después de que se compile su APK ofuscado:

   ```bash
   ./gradlew uploadMappingRelease
   ```

5. Si su aplicación ejecuta código nativo, cargue también los archivos de símbolos NDK:

   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

Si su proyecto utiliza flavors adicionales, el complemento proporciona una tarea de carga para cada variante con la ofuscación habilitada. En este caso, inicialice el SDK de Android con el nombre de la variante correspondiente.

Para obtener información sobre la coincidencia de ID de compilación, los límites de tamaño de archivo y cómo enumerar los archivos de asignación cargados, consulte [Informes de fallos de Android y Error Tracking][4].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=android#error-attributes
[2]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: /es/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
