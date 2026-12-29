## Declare `DatadogWebViewTracking` como una dependencia {% #declare-datadogwebviewtracking-as-a-dependency %}

Agregue la biblioteca `DatadogWebViewTracking` a su aplicación siguiendo la guía [aquí][1].

## Instrumente sus vistas web {% #instrument-your-web-views %}

1. Si desea reenviar eventos RUM provenientes de páginas web, descargue la [versión más reciente][2] del SDK de RUM para Kotlin Multiplatform y configure RUM siguiendo la [guía dedicada][3].
2. Si desea reenviar eventos de registro provenientes de páginas web, descargue la [versión más reciente][4] del SDK de Logs para Kotlin Multiplatform y configure los registros siguiendo la [guía dedicada][5].
3. Agregue la dependencia de Gradle para el conjunto de código fuente común declarando la biblioteca `dd-sdk-kotlin-multiplatform-webview` como una dependencia en el archivo `build.gradle.kts` a nivel de módulo:

   ```kotlin
   kotlin {
     // ...
     sourceSets {
       commonMain.dependencies {
         implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-webview:x.x.x")
       }
     }
   }
   ```

4. Habilite el seguimiento para vistas web con el siguiente fragmento de código:

   ```kotlin
   // call it in Android or iOS source set, not in the common one
   WebViewTracking.enable(webView, allowedHosts)
   ```

5. Deshabilite el seguimiento de vistas web después de que se pueda liberar la instancia de la vista web (solo iOS):

   ```kotlin
   // call it in iOS source set, not in the common one
   WebViewTracking.disable(webView, allowedHosts)
   ```

`allowedHosts` coincide con los hosts proporcionados y sus subdominios. No se permiten expresiones regulares.

[1]: /es/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-kotlin-multiplatform-rum
[3]: /es/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[4]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-kotlin-multiplatform-logs
[5]: /es/logs/log_collection/kotlin_multiplatform/#setup
