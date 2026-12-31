---
aliases:
- /fr/real_user_monitoring/mobile_and_tv_monitoring/flutter/error_tracking
description: Activez le signalement complet des crashs et l'Error Tracking pour les
  applications Flutter afin de surveiller et de résoudre les problèmes sur toutes
  les plateformes.
title: Signalement des crashs et Error Tracking pour Flutter
---
## Présentation {#overview}

Activez le signalement des crashs et l'Error Tracking pour obtenir des rapports détaillés sur les crashs et des tendances des erreurs grâce à Real User Monitoring.

Vos rapports de plantage apparaissent dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK Datadog Flutter pour RUM, suivez les [instructions de configuration dans l'application][2] ou consultez la [documentation de configuration Flutter][3].

Pour activer le signalement des crashs natifs pour iOS et Android, consultez [Suivi des erreurs et des crashs][11].

Si votre application subit un crash fatal, le SDK Datadog Flutter téléverse un rapport de crash vers Datadog à son redémarrage. Pour les erreurs non fatales, le SDK Datadog Flutter les téléverse avec les autres données RUM.

## Téléverser les fichiers de symboles vers Datadog {#upload-symbol-files-to-datadog}

Les rapports de crash natifs iOS sont collectés dans un format brut et contiennent principalement des adresses mémoire. Pour convertir ces adresses en informations symboliques lisibles, Datadog exige que vous téléversiez les fichiers .dSYM, qui sont générés lors du processus de build de votre application.

Pour tous les rapports de crash générés avec l'option `--split-debug-info` activée et/ou avec l'option `--obfuscate` activée, vous devez téléverser leur fichier de mapping Android Proguard et les fichiers de symboles Dart générés par le processus de build Flutter.


L'outil en ligne de commande [@datadog/datadog-ci][4] permet de téléverser tous les fichiers nécessaires (dSYMs, mapping Android Proguard et fichiers de symboles Dart) en une seule commande.

Tout d'abord, installez l'outil `datadog-ci` en suivant les instructions ci-dessus et créez un fichier `datadog-ci.json` à la racine de votre projet, contenant votre clé d'API et (optionnellement) votre site Datadog :

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

Comme ce fichier contient votre clé d'API, il ne doit pas être ajouté au dépôt de gestion de versions.

Vous pouvez également définir les variables d'environnement `DATADOG_API_KEY` et `DATADOG_SITE`.

Ensuite, vous pouvez utiliser la commande suivante pour téléverser tous les fichiers nécessaires à la symbolisation et à la désobfuscation de vos rapports de crash :

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms
```

Pour une liste complète des options, consultez la `datadog-ci` [documentation sur les symboles Flutter][6].

## Configuration avancée - flavors et numéros de build {#advanced-configuration-flavors-and-build-numbers}

Datadog utilise la combinaison de `service-name`, `version` et `flavor` pour localiser les symboles corrects pour la désobfuscation, donc les paramètres envoyés à la commande `datadog-ci` et les paramètres définis dans [DdSdkConfiguration][7]

Si vous utilisez des [flavors][8] d'application dans Flutter, vous devrez définir le nom de la flavor dans [DdSdkConfiguration.flavor][9] car nous ne pouvons pas détecter la flavor automatiquement. Vous pouvez ensuite le transmettre au paramètre `--flavor` de la commande `datadog-ci` :

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms --flavor my_flavor
```

Le SDK Datadog détecte automatiquement le numéro de version de votre application spécifié dans votre `pubspec.yaml`, sans inclure le numéro de build. Si vous utilisez des numéros de build dans la version de votre application et que vous devez téléverser des symboles pour chaque build, vous devez ajouter la version à [DdSdkConfiguration.version][10]. Vous pouvez ensuite le transmettre au paramètre `--version` de la commande `datadog-ci` :

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms --version 1.2.3+22
```

Notez que Datadog utilise des tags pour les versions qui n'autorisent pas `+`. Tous les outils remplacent automatiquement `+` par `-` afin que les tags de version puissent être recherchés dans Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /fr/real_user_monitoring/setup/install/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[6]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[7]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[8]: https://docs.flutter.dev/deployment/flavors
[9]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/flavor.html
[10]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/version.html
[11]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter