<!--
This partial contains troubleshooting content for the Flutter SDK.
It can be included in the Flutter SDK troubleshooting page or in the unified client_sdks view.
-->

## Descripción general {% #overview %}

Si experimenta un comportamiento inesperado con Datadog RUM, utilice esta guía para resolver los problemas. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][1] para obtener más ayuda.

## Interfaz duplicada (iOS) {% #duplicate-interface-ios %}

Si ve este error al compilar iOS después de actualizar a `datadog_flutter_plugin` v2.0:

```
Semantic Issue (Xcode): Duplicate interface definition for class 'DatadogSdkPlugin'
/Users/exampleuser/Projects/test_app/build/ios/Debug-iphonesimulator/datadog_flutter_plugin/datadog_flutter_plugin.framework/Headers/DatadogSdkPlugin.h:6:0
```

Intente realizar `flutter clean` && `flutter pub get` y volver a compilar. Esto suele resolver el problema.

## Clases duplicadas (Android) {% #duplicate-classes-android %}

Si ve este error al compilar Android después de la actualización a `datadog_flutter_plugin` v2.0:

```
FAILURE: Build failed with an exception.

* What went wrong:
Execution failed for task ':app:checkDebugDuplicateClasses'.
> A failure occurred while executing com.android.build.gradle.internal.tasks.CheckDuplicatesRunnable
```

Asegúrese de haber actualizado su versión de Kotlin a al menos 1.8 en su archivo `build.gradle`.

## Problemas de CocoaPods {% #cocoapods-issues %}

Si tiene problemas para compilar su aplicación iOS después de agregar el SDK de Datadog debido a errores generados por CocoaPods, verifique qué error está obteniendo. El error más común es un problema al obtener la biblioteca nativa más actualizada de CocoaPods, lo cual se puede solucionar ejecutando lo siguiente en su directorio `ios`:

```bash
pod install --repo-update
```

Otro error común es un problema al cargar la biblioteca FFI en Macs con Apple Silicon. Si ve un error similar al siguiente:

```bash
LoadError - dlsym(0x7fbbeb6837d0, Init_ffi_c): symbol not found - /Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi_c.bundle
/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rubygems/core_ext/kernel_require.rb:54:in `require'
/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rubygems/core_ext/kernel_require.rb:54:in `require'
/Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi.rb:6:in `rescue in <top (required)>'
/Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi.rb:3:in `<top (required)>'
```

Siga las instrucciones en la [documentación de Flutter][2] para trabajar con Flutter en Apple Silicon.

## Símbolo no definido (iOS) {% #undefined-symbol-ios %}

Si utiliza el comando `build ios-framework` de Flutter, es posible que vea errores similares a los siguientes:

```
Undefined symbol: _OBJC_CLASS_$_PLCrashReport
Undefined symbol: _OBJC_CLASS_$_PLCrashReportBinaryImageInfo
Undefined symbol: _OBJC_CLASS_$_PLCrashReportStackFrameInfo
...
```

Esto ocurre porque el comando `build ios-framework` no incluye correctamente PLCrashReporter, del cual depende el SDK de Datadog para Flutter. Para resolver este problema, Datadog recomienda incluir manualmente la dependencia PLCrashReporter. El framework y las instrucciones para incluirlo están disponibles en su [página de GitHub][8].

## Establecer sdkVerbosity {% #set-sdkverbosity %}

Si puede ejecutar su aplicación, pero no ve los datos que espera en el sitio de Datadog, intente agregar lo siguiente a su código antes de llamar a `DatadogSdk.initialize`:

```dart
DatadogSdk.instance.sdkVerbosity = CoreLoggerLevel.debug;
```

Esto hace que el SDK genere información adicional sobre lo que está haciendo y los errores que está encontrando, lo cual puede ayudarle a usted y al equipo de soporte de Datadog a identificar el problema.

## No se muestran errores {% #not-seeing-errors %}

Si no ve ningún error en RUM, es probable que no se haya iniciado ninguna vista. Asegúrese de haber iniciado una vista con `DatadogSdk.instance.rum?.startView` o, si está utilizando `DatadogNavigationObserver`, asegúrese de que su Route actual tenga un nombre.

## Problemas con el seguimiento automático de recursos y el rastreo distribuido {% #issues-with-automatic-resource-tracking-and-distributed-tracing %}

El paquete [cliente HTTP de seguimiento de Datadog][3] funciona con la mayoría de los paquetes de red comunes de Flutter que dependen de `dart:io`, incluidos [`http`][4] y [`Dio`][5].

Si ve recursos en sus sesiones de RUM, entonces el cliente HTTP de seguimiento está funcionando, pero es posible que se requieran otros pasos para usar el rastreo distribuido.

De forma predeterminada, el SDK de Datadog RUM para Flutter muestrea trazas distribuidas solo en el 20 % de las solicitudes de recursos. Mientras determina si hay un problema con su configuración, debe establecer este valor al 100 % de las trazas modificando su inicialización con las siguientes líneas:

```dart
final configuration = DdSdkConfiguration(
   //
   rumConfiguration: DatadogRumConfiguration(
    applicationId: '<RUM_APPLICATION_ID>',
    tracingSamplingRate: 100.0
   ),
);
```

Si sigue teniendo problemas, verifique que su propiedad `firstPartyHosts` esté configurada correctamente. Estos deben ser solo hosts, sin esquemas ni rutas, y no admiten expresiones regulares ni comodines. Por ejemplo:

    ✅ Good - 'example.com', 'api.example.com', 'us1.api.sample.com'
    ❌ Bad - 'https://example.com', '*.example.com', 'us1.sample.com/api/*', 'api.sample.com/api'

## Advertencia "Deobfuscation failed" {% #deobfuscation-failed-warning %}

Aparece una advertencia cuando la desofuscación falla para una traza de pila. Si la traza de pila no está ofuscada desde el principio, puede ignorar esta advertencia. De lo contrario, utilice la [página de RUM Debug Symbols][6] para ver todos sus archivos de símbolos cargados, dSYMs y archivos de mapeo. Consulte [Investigue trazas de pila ofuscadas con RUM Debug Symbols][7].

[1]: /es/help
[2]: https://github.com/flutter/flutter/wiki/Developing-with-Flutter-on-Apple-Silicon
[3]: https://pub.dev/packages/datadog_tracking_http_client
[4]: https://pub.dev/packages/http
[5]: https://pub.dev/packages/dio
[6]: https://app.datadoghq.com/source-code/setup/rum
[7]: /es/real_user_monitoring/guide/debug-symbols
[8]: https://github.com/microsoft/plcrashreporter
