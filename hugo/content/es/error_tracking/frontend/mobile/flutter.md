---
code_lang: flutter
code_lang_weight: 40
description: Aprenda a realizar el seguimiento de errores de Flutter con Error Tracking.
further_reading:
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: Código fuente
  text: Código fuente de dd-sdk-flutter
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Obtenga información sobre Error Tracking
title: Informes de fallos y Error Tracking de Flutter
type: multi-code-lang
---
## Descripción general {#overview}

Habilite los informes de fallos y el Error Tracking para obtener informes de fallos y tendencias de errores integrales con Real User Monitoring.

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuración {#setup}

Si aún no ha configurado el SDK de Datadog Flutter, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de Flutter][3].

### Añada el seguimiento de errores de Dart {#add-dart-error-tracking}

Si está utilizando `DatadogSdk.runApp`, el SDK de Datadog Flutter rastrea y reporta automáticamente las excepciones de Dart no detectadas.

Si **no** está utilizando `DatadogSdk.runApp`, debe configurar el seguimiento de errores de Dart manualmente con el siguiente código antes de inicializar Datadog:

```dart
final originalOnError = FlutterError.onError;
FlutterError.onError = (details) {
  DatadogSdk.instance.rum?.handleFlutterError(details);
  originalOnError?.call(details);
};
final platformOriginalOnError = PlatformDispatcher.instance.onError;
PlatformDispatcher.instance.onError = (e, st) {
  DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
  );
  return platformOriginalOnError?.call(e, st) ?? false;
};
```

### Añada informes de fallos nativos {#add-native-crash-reporting}

Actualice su fragmento de inicialización para habilitar los informes de fallos nativos para iOS y Android configurando `nativeCrashReportEnabled` en `true`.

Por ejemplo:

```dart
final configuration = DatadogConfiguration(
  clientToken: '<DD_CLIENT_TOKEN>'
  env: '<DD_ENV>'
  site: DatadogSite.us1,
  nativeCrashReportEnabled: true, // Set this flag
  loggingConfiguration: DatadogLoggingConfiguration(),
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<DD_APP_ID>',
  ),
);
```

Si su aplicación sufre un fallo fatal, el SDK de Datadog Flutter carga un informe de fallo en Datadog *después* de que su aplicación se reinicie. Para errores no fatales, el SDK de Datadog Flutter carga estos errores con otros datos de RUM.

## Obtenga trazas de pila desofuscadas {#get-deobfuscated-stack-traces}

Los archivos de mapeo se utilizan para desofuscar las trazas de pila, lo que ayuda en la depuración de errores. Utilizando un ID de compilación único que se genera, Datadog hace coincidir automáticamente las trazas de pila correctas con los archivos de mapeo correspondientes. Independientemente de cuándo se cargó el archivo de mapeo (ya sea durante las compilaciones de preproducción o producción), la información correcta está disponible para procesos de control de calidad eficientes al revisar los fallos y errores reportados en Datadog.

Para las aplicaciones de Flutter, la coincidencia de las trazas de pila y los mapas del código fuente depende de sus campos `service`, `version`, `variant` y `architecture`.

### Cargue archivos de símbolos en Datadog {#upload-symbol-files-to-datadog}

Los informes de fallos nativos de iOS se recopilan en un formato sin procesar y en su mayoría contienen direcciones de memoria. Para asignar estas direcciones a información de símbolos legible, Datadog requiere que cargue archivos .dSYM, los cuales se generan en el proceso de compilación de su aplicación.

Los informes de fallos y errores enviados desde aplicaciones Flutter para iOS y Android que se compilan con la opción `--split-debug-info` establecida y/o con la opción `--obfuscate` establecida también se encuentran en un formato sin procesar u ofuscado. Para estas aplicaciones, necesita cargar su archivo de mapeo de Proguard de Android y los archivos de símbolos de Dart generados por el proceso de compilación de Flutter.

Los errores enviados desde aplicaciones Flutter Web contienen números de archivo y línea de JavaScript sin asignar, los cuales deben asignarse a números de archivo y línea de Dart. Para estas aplicaciones, necesita cargar el mapa del código fuente de JavaScript generado durante el proceso de compilación de Flutter.

La herramienta de línea de comandos [@datadog/datadog-ci][4] admite la carga de todos los archivos necesarios (dSYMs, mapeo de Proguard de Android y archivos de símbolos de Dart) en un solo comando.

Primero, instale la herramienta `datadog-ci` siguiendo las instrucciones anteriores y cree un archivo `datadog-ci.json` en la raíz de su proyecto, que contenga su clave de API y (opcionalmente) su sitio de Datadog:

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

Debido a que este archivo contiene su clave de API, no debe incluirse en el control de versiones.

Alternativamente, puede configurar las variables de entorno `DATADOG_API_KEY` y `DATADOG_SITE`.

Luego, puede usar el siguiente comando para cargar todos los archivos necesarios para la simbolización y desofuscación de sus informes de fallos:

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms
```

**Nota**: Volver a cargar un mapa del código fuente no sobrescribe el existente si la versión no ha cambiado.

Para obtener una lista completa de opciones, consulte la `datadog-ci` [documentación de símbolos de Flutter][5].

### Listar archivos de símbolos cargados {#list-uploaded-symbol-files}

Consulte la página [RUM Debug Symbols][10] para ver todos los símbolos cargados.

## Limitaciones {#limitations}

Los archivos de mapeo tienen un límite de tamaño de **800 MB** cada uno, mientras que los archivos dSYM tienen un límite de **2 GB** cada uno, sin comprimir, en cargas de archivos zip de hasta **800 MB**.

## Pruebe su implementación {#test-your-implementation}

Para verificar su configuración de informes de fallos y Error Tracking de Flutter, provoque un error en su aplicación y confirme que el error aparece en Datadog.

1. Ejecute su aplicación en un simulador, emulador o un dispositivo real. Si ejecuta la aplicación en iOS, asegúrese de que el depurador no esté conectado. De lo contrario, Xcode captura el fallo antes que el SDK de Datadog.
2. Ejecute código que contenga un error o un fallo. Por ejemplo:

   ```dart
   void throwError() {
    throw Exception("My Exception")
   }
   ```

3. Para informes de error ofuscados que no resultan en un fallo, puede verificar la simbolización y desofuscación en [{{< ui >}}Error Tracking{{< /ui >}}][8].
4. Para fallos, después de que ocurra el fallo, reinicie su aplicación y espere a que el SDK de Flutter cargue el informe de fallo en [{{< ui >}}Error Tracking{{< /ui >}}][8].

### Variantes y números de compilación {#flavors-and-build-numbers}

Datadog utiliza la combinación de `service-name`, `version` y `flavor` para localizar los símbolos correctos para la desofuscación. Para que sus informes de fallo tengan información completa, los parámetros enviados al comando `datadog-ci` y los parámetros establecidos en [DatadogConfiguration][6] deben coincidir exactamente.

Si está utilizando [variantes][7] de aplicación en Flutter, necesita establecer el nombre de la variante en [DatadogConfiguration.flavor][8] porque Datadog no puede detectar la variante automáticamente. Luego puede pasar esto al parámetro `--flavor` del comando `datadog-ci`:

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms --flavor my_flavor
```

El SDK de Datadog detecta automáticamente el número de versión de su aplicación especificado en su `pubspec.yaml` hasta, pero sin incluir, el número de compilación. Si está utilizando números de compilación como parte de la versión de su aplicación y necesita cargar símbolos para cada compilación, debe establecer la versión en [DatadogConfiguration.version][9]. Luego puede pasar esto al parámetro `--version` del comando `datadog-ci`:

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms --version 1.2.3+22
```

**Nota**: Datadog utiliza etiquetas para versiones que no permiten `+`. Todas las herramientas reemplazan automáticamente `+` con `-` para que las etiquetas de versión se puedan buscar en Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: https://docs.datadoghq.com/es/real_user_monitoring/setup/install/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[6]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[7]: https://docs.flutter.dev/deployment/flavors
[8]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/flavor.html
[9]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/version.html
[10]: https://app.datadoghq.com/source-code/setup/rum