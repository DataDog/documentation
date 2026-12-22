---
code_lang: flutter
code_lang_weight: 40
description: Découvrez comment suivre les erreurs Flutter avec Error Tracking.
further_reading:
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: Code source
  text: Code source dd-sdk-flutter
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: En savoir plus sur Error Tracking
title: Signalement des crashs et Error Tracking Flutter
type: multi-code-lang
---
## Présentation {#overview}

Activez le signalement des crashs et Error Tracking pour obtenir des rapports détaillés sur les crashs et des tendances des erreurs avec Real User Monitoring.

Vos rapports de plantage apparaissent dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK Datadog Flutter, suivez les [instructions de configuration dans l'application][2] ou consultez la [documentation de configuration Flutter][3].

### Ajouter le suivi des erreurs Dart {#add-dart-error-tracking}

Si vous utilisez `DatadogSdk.runApp`, alors le SDK Datadog Flutter suit et signale automatiquement les exceptions Dart non interceptées.

Si vous **n'utilisez pas** `DatadogSdk.runApp`, vous devez configurer manuellement le suivi des erreurs Dart avec le code suivant avant d'initialiser Datadog :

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

### Ajouter le signalement des crashs natifs {#add-native-crash-reporting}

Mettez à jour votre extrait d'initialisation pour activer le signalement des crashs natifs pour iOS et Android en définissant `nativeCrashReportEnabled` sur `true`.

Par exemple :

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

Si votre application subit un crash fatal, le SDK Datadog Flutter téléverse un rapport de crash vers Datadog *après* le redémarrage de votre application. Pour les erreurs non fatales, le SDK Datadog Flutter téléverse ces erreurs avec d'autres données RUM.

## Obtenir des traces de pile déobfusquées {#get-deobfuscated-stack-traces}

Les fichiers de mappage sont utilisés pour déobfusquer les traces de pile, ce qui aide au débogage des erreurs. Grâce à un identifiant de build unique généré, Datadog associe automatiquement les bonnes traces de pile aux fichiers de mappage correspondants. Indépendamment du moment où le fichier de mappage a été téléversé (lors des builds de préproduction ou de production), les informations correctes sont disponibles pour des processus d'assurance qualité efficaces lors de l'examen des plantages et des erreurs signalés dans Datadog.

Pour les applications Flutter, la correspondance des traces de pile et des maps source repose sur leurs champs `service`, `version`, `variant` et `architecture`.

### Téléverser les fichiers de symboles vers Datadog {#upload-symbol-files-to-datadog}

Les rapports de plantage natifs iOS sont collectés dans un format brut et contiennent principalement des adresses mémoire. Pour mapper ces adresses en informations de symboles lisibles, Datadog exige que vous téléversiez les fichiers .dSYM, qui sont générés lors du processus de build de votre application.

Les rapports de crash et les erreurs envoyés depuis des applications Flutter iOS et Android compilées avec l'option `--split-debug-info` activée et/ou l'option `--obfuscate` activée sont également dans un format brut ou obfusqué. Pour ces applications, vous devez téléverser leur fichier de correspondance Android ProGuard et les fichiers de symboles Dart générés par le processus de compilation Flutter.

Les erreurs envoyées depuis des applications Flutter Web contiennent des noms de fichiers et des numéros de ligne JavaScript non mis en correspondance, qui doivent être associés à des noms de fichiers et des numéros de ligne Dart. Pour ces applications, vous devez téléverser la map source JavaScript générée par le processus de compilation Flutter.

L'outil en ligne de commande [@datadog/datadog-ci][4] permet de téléverser tous les fichiers nécessaires (dSYM, fichiers de correspondance Android ProGuard et fichiers de symboles Dart) à l'aide d'une seule commande.

Tout d'abord, installez l'outil `datadog-ci` en suivant les instructions ci-dessus et créez un fichier `datadog-ci.json` à la racine de votre projet, contenant votre clé d'API et (optionnellement) votre site Datadog :

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

Comme ce fichier contient votre clé d'API, il ne doit pas être ajouté au contrôle de version.

Vous pouvez également définir les variables d'environnement `DATADOG_API_KEY` et `DATADOG_SITE`.

Ensuite, vous pouvez utiliser la commande suivante pour téléverser tous les fichiers nécessaires à la symbolication et à la déobfuscation de vos rapports de crash :

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms
```

**Remarque** : le re-téléversement d'une map source ne remplace pas celle existante si la version n'a pas changé.

Pour une liste complète des options, consultez la `datadog-ci` [documentation sur les symboles Flutter][5].

### Lister les fichiers de symboles téléversés {#list-uploaded-symbol-files}

Consultez la page [RUM Debug Symbols][10] pour voir tous les symboles téléversés.

## Limitations {#limitations}

Les fichiers de correspondance sont limités à **800 MB** chacun, tandis que les fichiers dSYM non compressés sont limités à **2 GB** chacun et doivent être téléversés dans des archives zip d'une taille maximale de **800 MB**.

## Testez votre implémentation {#test-your-implementation}

Pour vérifier votre configuration de rapport de crash et d'Error Tracking Flutter, provoquez une erreur dans votre application et vérifiez qu'elle apparaît dans Datadog.

1. Exécutez votre application sur un simulateur, un émulateur ou un appareil réel. Si vous exécutez votre application sous iOS, assurez-vous que le débogueur n'est pas connecté. Sinon, Xcode capture le plantage avant que le SDK Datadog ne le fasse.
2. Exécutez du code contenant une erreur ou un plantage. Par exemple :

   ```dart
   void throwError() {
    throw Exception("My Exception")
   }
   ```

3. Pour les rapports d'erreur obfusqués qui n'entraînent pas de plantage, vous pouvez vérifier la symbolication et la déobfuscation dans [{{< ui >}}Error Tracking{{< /ui >}}][8].
4. Pour les plantages, une fois le plantage survenu, redémarrez votre application et attendez que le SDK Flutter téléverse le rapport de plantage dans [{{< ui >}}Error Tracking{{< /ui >}}][8].

### Variantes et numéros de build {#flavors-and-build-numbers}

Datadog utilise la combinaison de `service-name`, `version` et `flavor` pour trouver les symboles nécessaires à la déobfuscation. Pour que vos rapports de plantage contiennent des informations complètes, les paramètres envoyés à la commande `datadog-ci` et les paramètres définis dans [DatadogConfiguration][6] doivent correspondre exactement.

Si vous utilisez des [variantes][7] d'application dans Flutter, vous devez définir le nom de la variante dans [DatadogConfiguration.flavor][8], car Datadog ne peut pas la détecter automatiquement. Vous pouvez ensuite le transmettre au paramètre `--flavor` de la commande `datadog-ci` :

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms --flavor my_flavor
```

Le SDK Datadog détecte automatiquement le numéro de version de votre application indiqué dans votre `pubspec.yaml`, sans inclure le numéro de build. Si vous incluez les numéros de build dans la version de votre application et devez téléverser les symboles de chaque build, vous devez ajouter la version à [DatadogConfiguration.version][9]. Vous pouvez ensuite le transmettre au paramètre `--version` de la commande `datadog-ci` :

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms --version 1.2.3+22
```

**Remarque** : Datadog utilise des tags pour les versions qui n'autorisent pas `+`. Tous les outils remplacent automatiquement `+` par `-` afin que les tags de version puissent être recherchés dans Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: https://docs.datadoghq.com/fr/real_user_monitoring/setup/install/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[6]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[7]: https://docs.flutter.dev/deployment/flavors
[8]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/flavor.html
[9]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/version.html
[10]: https://app.datadoghq.com/source-code/setup/rum