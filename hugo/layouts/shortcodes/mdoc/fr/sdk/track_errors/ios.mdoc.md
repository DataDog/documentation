[iOS Crash Reporting and Error Tracking][1] affiche tous les problèmes de votre application ainsi que les dernières erreurs disponibles. Vous pouvez consulter les détails et les attributs des erreurs, y compris le JSON, dans le [RUM Explorer][3].

## Signaler automatiquement les erreurs {% #automatically-report-errors %}

Pour signaler les crashs fatals, ajoutez le module Crash Reporting et activez-le après avoir initialisé le SDK :

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore
import DatadogCrashReporting

Datadog.initialize(...)

CrashReporting.enable()
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;
@import DatadogCrashReporting;

[DDDatadog initializeWithConfiguration:configuration trackingConsent:trackingConsent];

[DDCrashReporter enable];
```

{% /tab %}
{% /tabs %}

Pour signaler également les **App Hangs** (l'application ne répond plus pendant trop longtemps), activez le module Crash Reporting et définissez un `appHangThreshold`, en secondes :

{% tabs %}
{% tab label="Swift" %}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        appHangThreshold: 0.25
    )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.appHangThreshold = 0.25;
[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

Pour signaler également les **Watchdog Terminations** (le système d'exploitation tue l'application car elle ne répond plus ou utilise des ressources excessives), activez le module Crash Reporting et définissez `trackWatchdogTerminations` :

{% tabs %}
{% tab label="Swift" %}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        trackWatchdogTerminations: true
    )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.trackWatchdogTerminations = YES;
[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

**Remarque** : les blocages d'application et les terminaisons par le Watchdog ne sont surveillés que dans l'application principale, pas dans les extensions d'application ou les widgets.

### Signalement des crashs et des blocages d'application sur macOS {% #crash-and-app-hang-reporting-on-macos %}

Sur macOS, Crash Reporting et App Hangs fonctionnent comme sur iOS, avec les différences suivantes :

- Les terminaisons par le Watchdog ne sont pas disponibles et l'option `trackWatchdogTerminations` n'existe pas.
- Les exceptions Objective-C (`NSException`) qu'AppKit intercepte sur le thread principal ne sont pas signalées, car AppKit les enregistre et maintient l'application en cours d'exécution. Si vous définissez la préférence utilisateur `NSApplicationCrashOnExceptions` sur `YES`, l'application plante à la place, et le crash est signalé comme un signal `SIGTRAP` sans le nom ni la raison de l'exception.

### Signaler des erreurs à partir des logs {% #report-errors-from-logs %}

Les logs « Error » et « critical » envoyés avec `Logger` sont automatiquement signalés comme des erreurs RUM et liés à la vue RUM actuelle. Cela nécessite que la fonctionnalité Logs soit activée, et ne s'applique qu'aux logs réellement envoyés ; les logs abandonnés par `remoteSampleRate` ou `remoteLogThreshold` ne sont donc pas signalés :

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogLogs

let logger = Logger.create()

logger.error("message")
logger.critical("message")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogLogs;

DDLogger *logger = [DDLogger createWith:[DDLoggerConfiguration new]];
[logger error:@"message"];
[logger critical:@"message"];
```

{% /tab %}
{% /tabs %}

## Signaler manuellement des erreurs {% #manually-report-errors %}

Pour suivre des erreurs spécifiques, notifiez `RUMMonitor.shared()` lorsqu'une erreur se produit en utilisant l'une des méthodes suivantes :

- `.addError(message:)`
- `.addError(error:)`

{% tabs %}
{% tab label="Swift" %}

```swift
let rum = RUMMonitor.shared()
rum.addError(message: "error message.")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[[DDRUMMonitor shared] addErrorWithMessage:@"error message." stack:nil source:DDRUMErrorSourceCustom attributes:@{}];
```

{% /tab %}
{% /tabs %}

Pour plus de détails et les options disponibles, consultez [`RUMMonitorProtocol` sur GitHub][2].

Pour les attributs collectés, consultez [Données collectées](/real_user_monitoring/setup/data_collected/?platform=ios#error-attributes).

## Téléverser des symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Les rapports de plantage sont collectés dans un format brut et contiennent principalement des adresses mémoire. Pour convertir ces adresses en informations symboliques lisibles (un processus appelé symbolication), téléversez les fichiers `.dSYM` générés lors de la compilation ou de la distribution de votre application. Datadog fait correspondre les traces de pile avec les fichiers de symboles en utilisant leur champ `uuid`.

Xcode exporte des fichiers `.dSYM` vers `$DWARF_DSYM_FOLDER_PATH` à la fin de la compilation de votre application. Assurez-vous que le paramètre de compilation `DEBUG_INFORMATION_FORMAT` est défini sur {% ui %}DWARF with dSYM File{% /ui %}. Si le Bitcode est activé, téléchargez les fichiers `.dSYM` depuis [App Store Connect][4] une fois le traitement de votre compilation terminé.

Téléversez vos fichiers `.dSYM` avec l'un des outils suivants. Téléverser à nouveau un fichier `.dSYM` pour la même version de l'application ne remplace pas le fichier existant.

{% tabs %}
{% tab label="Datadog CI" %}

Utilisez l'outil de ligne de commande [`@datadog/datadog-ci`][5] :

```sh
export DATADOG_API_KEY="<API KEY>"

# if you have a zip file containing dSYM files
npx @datadog/datadog-ci dsyms upload appDsyms.zip

# if you have a folder containing dSYM files
npx @datadog/datadog-ci dsyms upload /path/to/appDsyms/
```

Pour téléverser vers un site Datadog autre qu'US1, définissez la variable d'environnement `DATADOG_SITE` (par exemple, `datadoghq.eu`).

{% /tab %}
{% tab label="Fastlane" %}

1. Ajoutez [`fastlane-plugin-datadog`][6] à votre projet :

   ```sh
   fastlane add_plugin datadog
   ```

2. Configurez Fastlane pour téléverser vos symboles :

   ```ruby
   # download_dsyms action feeds dsym_paths automatically
   lane :upload_dsym_with_download_dsyms do
     download_dsyms
     upload_symbols_to_datadog(api_key: "datadog-api-key")
   end
   ```

{% /tab %}
{% tab label="GitHub Actions" %}

Utilisez [Datadog Upload dSYMs GitHub Action][7] dans vos tâches GitHub Actions :

```yaml
- name: Upload dSYMs to Datadog
  uses: DataDog/upload-dsyms-github-action@v1
  with:
    api_key: ${{ secrets.DATADOG_API_KEY }}
    site: datadoghq.com
    dsym_paths: |
      path/to/dsyms/folder
      path/to/zip/dsyms.zip
```

{% /tab %}
{% /tabs %}

Les fichiers `.dSYM` sont limités à 2 GB chacun, une fois décompressés, dans des archives ZIP téléversées de 800 MB maximum, et les symboles ne sont pas disponibles pour les plantages sur simulateur. Pour ces limitations et d'autres options, consultez [iOS Crash Reporting and Error Tracking][1].

[1]: /fr/error_tracking/frontend/mobile/ios/
[2]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
[3]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: https://appstoreconnect.apple.com/
[5]: https://www.npmjs.com/package/@datadog/datadog-ci
[6]: https://github.com/DataDog/datadog-fastlane-plugin
[7]: https://github.com/marketplace/actions/datadog-upload-dsyms
