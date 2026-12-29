## Informes de error automatizados {% #automated-error-reporting %}

Los errores de Dart no capturados se informan automáticamente después de habilitar RUM, si inicializa el SDK con `DatadogSdk.runApp` o configura los controladores de errores de Flutter como se muestra en [Inicialice el SDK][2]. Para informar también sobre bloqueos que se originan en código nativo de iOS o Android, establezca `nativeCrashReportEnabled` en `true` en su `DatadogConfiguration`:

```dart
final configuration = DatadogConfiguration(
    // ...
    nativeCrashReportEnabled: true,
);
```

## Seguimiento de errores personalizados {% #track-custom-errors %}

Para realizar un seguimiento de errores específicos, notifique a RUM cuando ocurra un error con el mensaje, la fuente, la excepción y atributos adicionales:

```dart
DatadogSdk.instance.rum?.addError("This is an error message.");
```

Para informar un error con una fuente y una traza de pila, use `addErrorInfo`:

```dart
DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
);
```

Para conocer los atributos recopilados para los errores, consulte [Datos recopilados][3].

## Cargue símbolos de depuración para obtener trazas de pila desofuscadas {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Los informes de bloqueo nativos de iOS se recopilan en un formato sin procesar y en su mayoría contienen direcciones de memoria. Los informes de fallos y los errores de aplicaciones Flutter para iOS y Android compiladas con las opciones `--split-debug-info` o `--obfuscate` también están en formato sin procesar u ofuscados, y los errores de aplicaciones Flutter Web hacen referencia a archivos y números de línea de JavaScript. Para asignarlos a símbolos legibles, cargue los siguientes archivos generados por su compilación:

- Archivos dSYM para iOS
- El archivo de asignación de Proguard para Android
- Archivos de símbolos de Dart (cuando compila con `--split-debug-info`)
- El mapa del código fuente de JavaScript para Flutter Web

Datadog hace coincidir las trazas de pila con los archivos de símbolos utilizando sus campos `service`, `version`, `variant` y `architecture`.

1. Instale la herramienta de línea de comandos [`@datadog/datadog-ci`][4].
2. Cree un archivo `datadog-ci.json` en la raíz de su proyecto con su clave de API y, opcionalmente, su sitio de Datadog. Debido a que este archivo contiene su clave de API, no lo incluya en el control de versiones. Alternativamente, establezca las variables de entorno `DATADOG_API_KEY` y `DATADOG_SITE`.

   ```json
   {
     "apiKey": "<YOUR_DATADOG_API_KEY>",
     "datadogSite": "datadoghq.com"
   }
   ```

3. Suba todos los archivos necesarios para la simbolización y la desofuscación en un solo comando:

   ```sh
   datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms
   ```

Volver a subir un archivo no sobrescribe el existente si la versión no ha cambiado. Los archivos de asignación están limitados a 800 MB cada uno. Los archivos dSYM están limitados a 2 GB cada uno, sin comprimir, en cargas de archivos zip de hasta 800 MB.

Para todas las opciones, incluyendo variantes de compilación y números de compilación, consulte la `datadog-ci` [documentación de símbolos de Flutter][5] y [Informes de fallos y Error Tracking de Flutter][1]. Para ver los símbolos subidos, consulte la página de [Símbolos de depuración de RUM][6].

[1]: /es/error_tracking/frontend/mobile/flutter/
[2]: /es/real_user_monitoring/setup/install/?platform=flutter
[3]: /es/real_user_monitoring/setup/data_collected/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[6]: https://app.datadoghq.com/source-code/setup/rum
