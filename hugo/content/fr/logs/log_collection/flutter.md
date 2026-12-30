---
description: Collectez les données de logs de vos projets Flutter.
further_reading:
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: Code source
  text: Code source de dd-sdk-flutter
- link: logs/explorer/
  tag: Documentation
  text: Apprendre à explorer vos logs
title: Flutter Log Collection
---
Envoyez des logs à Datadog depuis vos applications Flutter avec le [plugin Flutter de Datadog][1] et tirez parti des fonctionnalités suivantes :

* Envoyez des logs à Datadog au format JSON nativement.
* Utilisez des attributs par défaut et ajoutez des attributs personnalisés à chaque log envoyé.
* Enregistrez les adresses IP réelles des clients et les agents utilisateurs.
* Bénéficiez d'une utilisation réseau optimisée avec des envois groupés automatiques.

## Configuration {#setup}

Pour initialiser le SDK Datadog Flutter pour les logs, consultez [Configuration][2].

Une fois que vous avez initialisé le SDK Datadog Flutter avec un paramètre `LoggingConfiguration`, vous pouvez créer un `DatadogLogger` et envoyer des logs à Datadog.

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

Vous pouvez également créer des loggers supplémentaires avec différents services et noms en utilisant la méthode `createLogger` :

```dart
final myLogger = DatadogSdk.instance.logs?.createLogger(
  DatadogLoggerConfiguration(
    service: 'com.example.custom_service',
    name: 'Additional logger'
  )
);

myLogger?.info('Info from my additional logger.');
```

Pour plus d'informations sur les options de logging disponibles, consultez la [documentation de la classe DatadogLoggerConfiguration][3].

## Gérer les tags {#manage-tags}

Les tags définis sur les loggers sont locaux à chaque logger.

### Ajouter des tags {#add-tags}

Utilisez la méthode `DatadogLogger.addTag` pour ajouter des tags à tous les logs envoyés par un logger spécifique :

```dart
// This adds a "build_configuration:debug" tag
logger.addTag("build_configuration", "debug")
```

### Supprimer des tags {#remove-tags}

Utilisez la méthode `DatadogLogger.removeTag` pour supprimer des tags de tous les logs envoyés par un logger spécifique :

```dart
// This removes any tag that starts with "build_configuration"
logger.removeTag("build_configuration")
```

Pour plus d'informations, consultez [Débuter avec les tags][4].

## Gérer les attributs {#manage-attributes}

Les attributs définis sur les loggers sont locaux à chaque logger.

### Attributs par défaut {#default-attributes}

Par défaut, les attributs suivants sont ajoutés à tous les logs envoyés par un logger :

* `http.useragent` et ses propriétés `device` et `OS` extraites
* `network.client.ip` et ses propriétés géographiques extraites (`country`, `city`)
* `logger.version`, version du SDK Datadog
* `logger.thread_name`, (`main`, `background`)
* `version`, version de l'application du client extraite soit du `Info.plist`, soit du `application.manifest`
* `environment`, le nom de l'environnement utilisé pour initialiser le SDK

### Ajouter des attributs {#add-attributes}

Utilisez la méthode `DatadogLogger.addAttribute` pour ajouter un attribut personnalisé à tous les logs envoyés par un logger spécifique :

```dart
logger.addAttribute("user-status", "unregistered")
```

Le `value` peut être de la plupart des types pris en charge par la [classe `StandardMessageCodec`][5].

### Supprimer des attributs {#remove-attributes}

Utilisez la méthode `DatadogLogger.removeAttribute` pour supprimer un attribut personnalisé de tous les logs envoyés par un logger spécifique :

```dart
// This removes the attribute "user-status" from all logs sent moving forward.
logger.removeAttribute("user-status")
```

## Personnalisation de la sortie des logs {#customizing-log-output}

Par défaut, dans les versions de débogage, les `DatadogLogger` affichent tous les logs dans la console Flutter au format suivant :

```
[{level}] message
```

Cela peut être personnalisé en définissant un `DatadogLoggerConfiguration.customConsoleLogFunction`. Pour filtrer les logs en dessous d'un certain niveau, définissez ceci sur `simpleConsolePrintForLevel` :

```dart
final config = DatadogLoggerConfiguration(
  // Other configuration options...
  customConsoleLogFunction: simpleConsolePrintForLevel(LogLevel.warn),
);
```

Vous pouvez également transférer les logs Datadog vers d'autres packages de journalisation, tels que [logger][6], en fournissant une fonction personnalisée :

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

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://pub.dev/packages/datadog_flutter_plugin
[2]: /fr/real_user_monitoring/setup/install/?platform=flutter
[3]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogLoggerConfiguration-class.html
[4]: /fr/getting_started/tagging/
[5]: https://api.flutter.dev/flutter/services/StandardMessageCodec-class.html
[6]: https://pub.dev/packages/logger