## Rapports d'erreurs automatisés {% #automated-error-reporting %}

Les erreurs Dart non interceptées sont signalées automatiquement une fois RUM activé, si vous initialisez le SDK avec `DatadogSdk.runApp` ou si vous configurez les gestionnaires d'erreurs Flutter comme indiqué dans [Initialize the SDK][2]. Pour signaler également les plantages provenant de code natif iOS ou Android, définissez `nativeCrashReportEnabled` sur `true` dans votre `DatadogConfiguration` :

```dart
final configuration = DatadogConfiguration(
    // ...
    nativeCrashReportEnabled: true,
);
```

## Suivre les erreurs personnalisées {% #track-custom-errors %}

Pour suivre des erreurs spécifiques, informez RUM lorsqu'une erreur se produit avec le message, la source, l'exception et des attributs supplémentaires :

```dart
DatadogSdk.instance.rum?.addError("This is an error message.");
```

Pour signaler une erreur avec une source et une trace de pile, utilisez `addErrorInfo` :

```dart
DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
);
```

Pour les attributs collectés pour les erreurs, consultez [Data Collected][3].

## Téléverser les symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Les rapports de plantage natifs iOS sont collectés dans un format brut et contiennent principalement des adresses mémoire. Les rapports de plantage et les erreurs provenant d'applications Flutter iOS et Android générées avec les options `--split-debug-info` ou `--obfuscate` sont également bruts ou obfusqués, et les erreurs provenant d'applications Flutter Web font référence aux numéros de fichier et de ligne JavaScript. Pour les faire correspondre à des symboles lisibles, téléversez les fichiers suivants générés par votre build :

- Fichiers dSYM pour iOS
- Le fichier de mapping Proguard pour Android
- Fichiers de symboles Dart (lorsque vous générez avec `--split-debug-info`)
- La map source JavaScript pour Flutter Web

Datadog fait correspondre les traces de pile avec les fichiers de symboles en utilisant leurs champs `service`, `version`, `variant` et `architecture`.

1. Installez l'outil de ligne de commande [`@datadog/datadog-ci`][4].
2. Créez un fichier `datadog-ci.json` à la racine de votre projet avec votre clé d'API et, éventuellement, votre site Datadog. Comme ce fichier contient votre clé d'API, ne l'ajoutez pas au contrôle de version. Vous pouvez aussi définir les variables d'environnement `DATADOG_API_KEY` et `DATADOG_SITE`.

   ```json
   {
     "apiKey": "<YOUR_DATADOG_API_KEY>",
     "datadogSite": "datadoghq.com"
   }
   ```

3. Téléversez tous les fichiers nécessaires à la symbolisation et à la désobfuscation en une seule commande :

   ```sh
   datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms
   ```

Téléverser à nouveau un fichier ne remplace pas le fichier existant si la version n'a pas changé. Les fichiers de mappage sont limités à 800 Mo chacun. Les fichiers dSYM sont limités à 2 Go chacun, une fois décompressés, et doivent être téléversés dans des archives ZIP de 800 Mo maximum.

Pour toutes les options, y compris les variantes de build et les numéros de build, consultez la `datadog-ci` [documentation sur les symboles Flutter][5] et [Rapports de plantage et Error Tracking pour Flutter][1]. Pour afficher les symboles téléversés, consultez la page [RUM Debug Symbols][6].

[1]: /fr/error_tracking/frontend/mobile/flutter/
[2]: /fr/real_user_monitoring/setup/install/?platform=flutter
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[6]: https://app.datadoghq.com/source-code/setup/rum
