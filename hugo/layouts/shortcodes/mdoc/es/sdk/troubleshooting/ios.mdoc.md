<!--
This partial contains troubleshooting content for the iOS SDK.
It can be included in the iOS SDK troubleshooting page or in the unified client_sdks view.
-->

## Descripción general {% #overview %}

Si experimenta un comportamiento inesperado con Datadog RUM, utilice esta guía para resolver los problemas. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][1] para obtener más ayuda.

## Compruebe si el SDK de Datadog está inicializado correctamente {% #check-if-datadog-sdk-is-properly-initialized %}

Después de configurar el SDK de Datadog y ejecutar la aplicación por primera vez, revise la consola del depurador en Xcode. El SDK implementa varias comprobaciones de consistencia y genera advertencias relevantes si algo está mal configurado.

## Depuración {% #debugging %}
Al escribir su aplicación, puede habilitar los registros de desarrollo estableciendo el valor `verbosityLevel`. Los mensajes relevantes del SDK con una prioridad igual o superior al nivel proporcionado se envían a la consola del depurador en Xcode:

```swift
Datadog.verbosityLevel = .debug
```

Debería ver una salida similar a la siguiente, que indica que un lote de datos de RUM se cargó correctamente:

```
[DATADOG SDK] 🐶 → 17:23:09.849 [DEBUG] ⏳ (rum) Uploading batch...
[DATADOG SDK] 🐶 → 17:23:10.972 [DEBUG]    → (rum) accepted, won't be retransmitted: success
```

**Recomendación:** Use `Datadog.verbosityLevel` en la configuración `DEBUG` y elimine ese ajuste en `RELEASE`.

## Solución de problemas de aplicaciones macOS {% #troubleshoot-macos-apps %}

### Errores de compilación con opciones exclusivas de iOS {% #build-errors-with-ios-only-options %}

Algunas opciones, como `uiKitViewsPredicate`, `trackBackgroundEvents` y `trackWatchdogTerminations`, no existen en macOS. Si el código que se compila tanto para iOS como para macOS las utiliza, la compilación para macOS fallará. Establezca estas opciones como propiedades en un bloque `#if !os(macOS)` en lugar de pasarlas al inicializador `RUM.Configuration`, ya que Swift no permite `#if` dentro de una lista de argumentos. Use `appKitViewsPredicate` y `macOSActionsPredicate` para macOS. Para obtener la lista completa, consulte [soporte para macOS][2].

### No se cargan datos desde una aplicación en entorno aislado (sandbox) {% #no-data-is-uploaded-from-a-sandboxed-app %}

Las aplicaciones que utilizan App Sandbox necesitan el derecho `com.apple.security.network.client`, que Xcode etiqueta como **Outgoing Connections (Client)**, para enviar datos a Datadog. Sin él, las cargas fallan.

## Advertencia "Deobfuscation failed" {% #deobfuscation-failed-warning %}

Aparece una advertencia cuando la desofuscación falla para una traza de pila. Si la traza de pila no está ofuscada desde el principio, puede ignorar esta advertencia. De lo contrario, utilice la [página RUM Debug Symbols][4] para ver todos los dSYMs que cargó. Consulte [Investigue trazas de pila ofuscadas con RUM Debug Symbols][5].

[1]: /es/help
[2]: /es/real_user_monitoring/setup/install/?platform=ios#macos-support
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: /es/real_user_monitoring/guide/debug-symbols
