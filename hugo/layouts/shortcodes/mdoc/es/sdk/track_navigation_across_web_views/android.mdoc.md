## Instrumente sus vistas web {% #instrument-your-web-views %}

1. Si desea reenviar eventos de RUM provenientes de páginas web, descargue la [versión más reciente][1] del SDK de RUM para Android y configure RUM siguiendo la [guía específica][2].
2. Si desea reenviar eventos de Logs provenientes de páginas web, descargue la [versión más reciente][3] del SDK de Logs para Android y configure Logs siguiendo la [guía específica][4].
3. Agregue la dependencia de Gradle declarando la biblioteca `dd-sdk-android-webview` como dependencia en el archivo `build.gradle` del módulo:

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-webview:x.x.x"
   }
   ```

4. Habilite el seguimiento para vistas web con el siguiente fragmento de código:

   ```kotlin
   WebViewTracking.enable(webView, allowedHosts)
   ```

`allowedHosts` acepta nombres de servidor simples (por ejemplo, `"example.com"`, que también coincide con sus subdominios) y patrones comodín con un solo `*` (por ejemplo, `"*.example.com"` o `"preview-*.example.com"`). Las entradas no válidas se descartan con una advertencia.

**Nota**: Para que la instrumentación funcione en el componente WebView, JavaScript debe estar habilitado en el WebView. Para habilitarlo, utilice el siguiente fragmento de código:

```kotlin
webView.settings.javaScriptEnabled = true
```

[1]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-android-rum
[2]: /es/real_user_monitoring/setup/install/?platform=android
[3]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-android-logs
[4]: /es/logs/log_collection/android/?tab=kotlin#setup
