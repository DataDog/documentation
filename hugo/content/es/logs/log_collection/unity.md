---
description: Recopile datos de registros de sus proyectos de Unity.
further_reading:
- link: https://github.com/DataDog/dd-sdk-unity
  tag: Código fuente
  text: Código fuente de dd-sdk-unity
- link: logs/explorer/
  tag: Documentación
  text: Aprenda a explorar sus registros
title: Unity Log Collection
---
Envíe registros a Datadog desde sus aplicaciones de Unity con [Datadog's Unity Package][1] y aproveche las siguientes funciones:

* Envíe registros a Datadog en formato JSON de forma nativa.
* Use atributos predeterminados y agregue atributos personalizados a cada registro enviado.
* Registre las direcciones IP reales del cliente y los User-Agents.
* Aproveche el uso optimizado de la red con envíos automáticos por lotes.

## Configuración {#setup}

Para inicializar el SDK de Datadog Unity para registros, consulte [Configuración][2].

Una vez que haya configurado el SDK de Datadog Unity, puede usar `DefaultLogger` del SDK para enviar registros a Datadog.

```cs
var logger = DatadogSdk.Instance.DefaultLogger;

logger.Debug("A debug message.");
logger.Info("Some relevant information?");
logger.Warn("An important warning…");
logger.Error("An error was met!");
```

Si configura la opción "Forward Unity Logs", los registros enviados a Unity mediante los métodos `Debug.Log*` de Unity se envían automáticamente a `DatadogSdk.Instance.DefaultLogger`.

También puede crear loggers adicionales con diferentes servicios y nombres mediante el método `CreateLogger`:

```dart
var loggingOptions = new DatadogLoggingOptions()
{
    Service = "com.example.custom_service",
    Name = "Additional logger",
};
var logger = DatadogSdk.Instance.CreateLogger(loggingOptions);

logger.Info('Info from my additional logger.');
```

## Administrar etiquetas {#manage-tags}

Las etiquetas establecidas en los loggers son locales para cada logger.

### Agregar etiquetas {#add-tags}

Use el método `DdLogger.AddTag` para agregar etiquetas a todos los registros enviados por un logger específico:

```cs
// This adds a "build_configuration:debug" tag
logger.AddTag("build_configuration", "debug")
```

### Eliminar etiquetas {#remove-tags}

Use el método `DdLogger.RemoveTag` para eliminar etiquetas de todos los registros enviados por un logger específico:

```cs
// This removes any tag that starts with "build_configuration"
logger.RemoveTag("build_configuration")
```

Para obtener más información, consulte [Introducción a las etiquetas][3].

## Administrar atributos {#manage-attributes}

Los atributos establecidos en los loggers son locales para cada logger.

### Atributos predeterminados {#default-attributes}

De forma predeterminada, los siguientes atributos se agregan a todos los registros enviados por un logger:

* `http.useragent` y sus propiedades `device` y `OS` extraídas
* `network.client.ip` y sus propiedades geográficas extraídas (`country`, `city`)
* `logger.version`, versión del SDK de Datadog
* `logger.thread_name`, (`main`, `background`)
* `version`, versión de la aplicación del cliente extraída de `Info.plist` o `application.manifest`
* `environment`, el nombre del entorno utilizado para inicializar el SDK

### Agregar atributos {#add-attributes}

Use el método `DatadogLogger.AddAttribute` para agregar un atributo personalizado a todos los registros enviados por un logger específico:

```cs
logger.AddAttribute("user-status", "unregistered")
```

El `value` puede ser de la mayoría de los tipos que se pueden serializar mediante [`JsonCovert.SerializeObject`][4].

### Eliminar atributos {#remove-attributes}

Use el método `DdLogger.RemoveAttribute` para eliminar un atributo personalizado de todos los registros enviados por un logger específico:

```cs
// This removes the attribute "user-status" from all logs sent moving forward.
logger.RemoveAttribute("user-status")
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/DataDog/unity-package
[2]: /es/real_user_monitoring/setup/install/?platform=unity
[3]: /es/getting_started/tagging/
[4]: https://www.newtonsoft.com/json/help/html/m_newtonsoft_json_jsonconvert_serializeobject.htm
[6]: https://pub.dev/packages/logger