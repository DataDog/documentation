---
aliases:
- /es/real_user_monitoring/mobile_and_tv_monitoring/flutter/error_tracking
description: Habilite los informes de fallos y Error Tracking de forma integral en
  aplicaciones Flutter para supervisar y resolver problemas en todas las plataformas.
title: Informes de fallos y Error Tracking de Flutter
---
## Descripción general {#overview}

Habilite los informes de fallos y Error Tracking para obtener informes exhaustivos de fallos y tendencias de errores con RUM.

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuración {#setup}

Si aún no ha configurado el SDK de Datadog Flutter para RUM, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de Flutter][3].

Para habilitar los informes de fallos nativos para iOS y Android, consulte [Seguimiento de errores y fallos][11].

Si su aplicación sufre un fallo fatal, el SDK de Datadog Flutter sube un informe del fallo a Datadog cuando se reinicia la aplicación. En el caso de errores no fatales, el SDK de Datadog Flutter los sube junto con otros datos de RUM.

## Cargar archivos de símbolos en Datadog {#upload-symbol-files-to-datadog}

Los informes de fallos nativos de iOS se recopilan en un formato sin procesar y en su mayoría contienen direcciones de memoria. Para asignar estas direcciones a información de símbolos legible, Datadog requiere que cargue archivos .dSYM, los cuales se generan en el proceso de compilación de su aplicación.

Para todos los informes de fallos que se compilan con la opción `--split-debug-info` establecida y/o con la opción `--obfuscate` establecida, debe cargar su archivo de mapeo de Proguard de Android y los archivos de símbolos de Dart generados por el proceso de compilación de Flutter.


La herramienta de línea de comandos [@datadog/datadog-ci][4] admite la carga de todos los archivos necesarios (dSYMs, mapeo de Proguard de Android y archivos de símbolos de Dart) en un solo comando.

Primero, instale la herramienta `datadog-ci` siguiendo las instrucciones anteriores y cree un archivo `datadog-ci.json` en la raíz de su proyecto, que contenga su clave de API y (opcionalmente) su sitio de Datadog:

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

Debido a que este archivo contiene su clave de API, no debe incluirse en el control de versiones.

Como alternativa, puede configurar las variables de entorno `DATADOG_API_KEY` y `DATADOG_SITE`.

Luego, puede usar el siguiente comando para cargar todos los archivos necesarios para la simbolización y desofuscación de sus informes de fallos:

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms
```

Para obtener una lista completa de opciones, consulte la `datadog-ci` [documentación de símbolos de Flutter][6].

## Configuración avanzada: flavors y números de compilación {#advanced-configuration-flavors-and-build-numbers}

Datadog utiliza la combinación de `service-name`, `version` y `flavor` para localizar los símbolos correctos para la desofuscación, por lo que los parámetros enviados al comando `datadog-ci` y los parámetros establecidos en [DdSdkConfiguration][7]

Si utiliza [flavors][8] en su aplicación Flutter, debe establecer el nombre del flavor en [DdSdkConfiguration.flavor][9], ya que no podemos detectarlo automáticamente. Luego puede pasar esto al parámetro `--flavor` del comando `datadog-ci`:

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms --flavor my_flavor
```

El SDK de Datadog detecta automáticamente el número de versión de su aplicación indicado en `pubspec.yaml`, sin incluir el número de compilación. Si está utilizando números de compilación como parte de la versión en su aplicación y necesita cargar símbolos para cada compilación, debe agregar la versión a [DdSdkConfiguration.version][10]. Luego puede pasar esto al parámetro `--version` del comando `datadog-ci`:

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms --version 1.2.3+22
```

Tenga en cuenta que Datadog utiliza etiquetas para las versiones que no permiten `+`. Todas las herramientas reemplazan automáticamente `+` con `-` para que las etiquetas de versión se puedan buscar en Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /es/real_user_monitoring/setup/install/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[6]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[7]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[8]: https://docs.flutter.dev/deployment/flavors
[9]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/flavor.html
[10]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/version.html
[11]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter