---
description: Recopile datos de registros de sus proyectos de Flutter.
further_reading:
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: Código fuente
  text: Código fuente de dd-sdk-flutter
- link: logs/explorer/
  tag: Documentación
  text: Aprenda a explorar sus registros
title: Flutter Log Collection
---
Envíe registros a Datadog desde sus aplicaciones de Flutter con el [plugin de Flutter de Datadog][1] y aproveche las siguientes funciones:

* Registre en Datadog en formato JSON de forma nativa.
* Utilice atributos predeterminados y agregue atributos personalizados a cada registro enviado.
* Registre las direcciones IP reales del cliente y los User-Agents.
* Aproveche el uso optimizado de la red con envíos automáticos por lotes.

## Configuración {#setup}

Para inicializar el SDK de Datadog Flutter para registros, consulte [Configuración][2].

Una vez que haya inicializado el SDK de Datadog Flutter con un parámetro `LoggingConfiguration`, puede crear un `DatadogLogger` y enviar registros a Datadog.

```dart
final logConfiguration = DatadogLoggerConfiguration(
  remoteLogThreshold: LogLevel.debug,
  networkInfoEnabled: true,
);
final logger = DatadogSdk.instance.logs?.createLogger(logConfiguration);

logger?.debug("A debug message.");
logger?.info("Some relevant information?");
logger?.warn("An important warning…");
logger?.error("An error was met!");
```

También puede crear loggers adicionales con diferentes servicios y nombres mediante el método `createLogger`:

```dart
final myLogger = DatadogSdk.instance.logs?.createLogger(
  DatadogLoggerConfiguration(
    service: 'com.example.custom_service',
    name: 'Additional logger'
  )
);

myLogger?.info('Info from my additional logger.');
```

Para obtener más información sobre las opciones de registro disponibles, consulte la [documentación de la clase DatadogLoggerConfiguration][3].

## Administrar etiquetas {#manage-tags}

Las etiquetas establecidas en los loggers son locales a cada logger.

### Agregar etiquetas {#add-tags}

Utilice el método `DatadogLogger.addTag` para agregar etiquetas a todos los registros enviados por un logger específico:

```dart
// This adds a "build_configuration:debug" tag
logger.addTag("build_configuration", "debug")
```

### Eliminar etiquetas {#remove-tags}

Utilice el método `DatadogLogger.removeTag` para eliminar etiquetas de todos los registros enviados por un logger específico:

```dart
// This removes any tag that starts with "build_configuration"
logger.removeTag("build_configuration")
```

Para obtener más información, consulte [Introducción a las etiquetas][4].

## Administrar atributos {#manage-attributes}

Los atributos establecidos en los loggers son locales a cada logger.

### Atributos predeterminados {#default-attributes}

De forma predeterminada, los siguientes atributos se agregan a todos los registros enviados por un logger:

* `http.useragent` y sus propiedades extraídas `device` y `OS`
* `network.client.ip` y sus propiedades geográficas extraídas (`country`, `city`)
* `logger.version`, versión del SDK de Datadog
* `logger.thread_name`, (`main`, `background`)
* `version`, versión de la aplicación del cliente extraída de `Info.plist` o `application.manifest`
* `environment`, el nombre del entorno utilizado para inicializar el SDK

### Agregar atributos {#add-attributes}

Utilice el método `DatadogLogger.addAttribute` para agregar un atributo personalizado a todos los registros enviados por un logger específico:

```dart
logger.addAttribute("user-status", "unregistered")
```

El `value` puede ser de la mayoría de los tipos que admite la [clase `StandardMessageCodec`][5].

### Eliminar atributos {#remove-attributes}

Utilice el método `DatadogLogger.removeAttribute` para eliminar un atributo personalizado de todos los registros enviados por un logger específico:

```dart
// This removes the attribute "user-status" from all logs sent moving forward.
logger.removeAttribute("user-status")
```

## Personalización de la salida de registro {#customizing-log-output}

De forma predeterminada, para las compilaciones de depuración, los `DatadogLogger` imprimen todos los registros en la consola de Flutter con el formato:

```
[{level}] message
```

Esto se puede personalizar configurando un `DatadogLoggerConfiguration.customConsoleLogFunction`. Para filtrar registros por debajo de un cierto nivel, establezca este valor en `simpleConsolePrintForLevel`:

```dart
final config = DatadogLoggerConfiguration(
  // Other configuration options...
  customConsoleLogFunction: simpleConsolePrintForLevel(LogLevel.warn),
);
```

También puede reenviar registros de Datadog a otros paquetes de registro, como [logger][6], proporcionando una función personalizada:

```dart
var Logger logger;
void customDatadogLog(LogLevel level,
  String message,
  String? errorMessage,
  String? errorKind,
  StackTrace? stackTrace,
  Map<String, Object?> attributes,) {
    // Assuming you have a Logger and custom level mapping function:
    logger.log(mapLogLevels(level), message, error: errorKind, stackTrace: stackTrace);
}

final datadogLogger = DatadogSdk.instance.logs?.createLogger(
  DatadogLoggerConfiguration(
    // Other configuration options...
    customConsoleLogFunction: simpleConsolePrintForLevel(LogLevel.warn),
  );
);
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://pub.dev/packages/datadog_flutter_plugin
[2]: /es/real_user_monitoring/setup/install/?platform=flutter
[3]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogLoggerConfiguration-class.html
[4]: /es/getting_started/tagging/
[5]: https://api.flutter.dev/flutter/services/StandardMessageCodec-class.html
[6]: https://pub.dev/packages/logger