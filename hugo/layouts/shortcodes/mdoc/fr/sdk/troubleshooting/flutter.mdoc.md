<!--
This partial contains troubleshooting content for the Flutter SDK.
It can be included in the Flutter SDK troubleshooting page or in the unified client_sdks view.
-->

## Présentation {% #overview %}

Si vous rencontrez un comportement inattendu avec Datadog RUM, utilisez ce guide pour résoudre les problèmes. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide.

## Interface en double (iOS) {% #duplicate-interface-ios %}

Si vous voyez cette erreur lors de la compilation iOS après la mise à niveau vers `datadog_flutter_plugin` v2.0 :

```
Semantic Issue (Xcode): Duplicate interface definition for class 'DatadogSdkPlugin'
/Users/exampleuser/Projects/test_app/build/ios/Debug-iphonesimulator/datadog_flutter_plugin/datadog_flutter_plugin.framework/Headers/DatadogSdkPlugin.h:6:0
```

Essayez d'effectuer `flutter clean` && `flutter pub get` et de recompiler. Cela résout généralement le problème.

## Classes dupliquées (Android) {% #duplicate-classes-android %}

Si vous voyez cette erreur lors de la compilation d'Android après la mise à niveau vers `datadog_flutter_plugin` v2.0 :

```
FAILURE: Build failed with an exception.

* What went wrong:
Execution failed for task ':app:checkDebugDuplicateClasses'.
> A failure occurred while executing com.android.build.gradle.internal.tasks.CheckDuplicatesRunnable
```

Assurez-vous d'avoir mis à jour votre version de Kotlin vers au moins 1.8 dans votre fichier `build.gradle`.

## Problèmes liés à CocoaPods {% #cocoapods-issues %}

Si vous avez des difficultés à compiler votre application iOS après avoir ajouté le SDK Datadog en raison d'erreurs renvoyées par CocoaPods, vérifiez l'erreur que vous obtenez. L'erreur la plus courante est un problème lors de l'obtention de la bibliothèque native la plus récente depuis CocoaPods, qui peut être résolu en exécutant la commande suivante dans votre répertoire `ios` :

```bash
pod install --repo-update
```

Une autre erreur courante est un problème de chargement de la bibliothèque FFI sur les Mac Apple Silicon. Si vous voyez une erreur similaire à la suivante :

```bash
LoadError - dlsym(0x7fbbeb6837d0, Init_ffi_c): symbol not found - /Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi_c.bundle
/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rubygems/core_ext/kernel_require.rb:54:in `require'
/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rubygems/core_ext/kernel_require.rb:54:in `require'
/Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi.rb:6:in `rescue in <top (required)>'
/Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi.rb:3:in `<top (required)>'
```

Suivez les instructions de la [documentation Flutter][2] pour travailler avec Flutter sur Apple Silicon.

## Symbole indéfini (iOS) {% #undefined-symbol-ios %}

Si vous utilisez la commande `build ios-framework` de Flutter, vous pourriez voir des erreurs similaires aux suivantes :

```
Undefined symbol: _OBJC_CLASS_$_PLCrashReport
Undefined symbol: _OBJC_CLASS_$_PLCrashReportBinaryImageInfo
Undefined symbol: _OBJC_CLASS_$_PLCrashReportStackFrameInfo
...
```

Cela se produit parce que la commande `build ios-framework` n'inclut pas correctement PLCrashReporter, dont dépend le SDK Datadog Flutter. Pour résoudre ce problème, Datadog recommande d'inclure manuellement la dépendance PLCrashReporter. Le framework et les instructions pour l'inclure sont disponibles sur sa [page GitHub][8].

## Définir sdkVerbosity {% #set-sdkverbosity %}

Si vous parvenez à exécuter votre application, mais que vous ne voyez pas les données attendues sur le site Datadog, essayez d'ajouter ce qui suit à votre code avant d'appeler `DatadogSdk.initialize` :

```dart
DatadogSdk.instance.sdkVerbosity = CoreLoggerLevel.debug;
```

Cela amène le SDK à générer des informations supplémentaires sur ce qu'il fait et les erreurs qu'il rencontre, ce qui peut vous aider, vous et le support Datadog, à cerner votre problème.

## Aucune erreur visible {% #not-seeing-errors %}

Si vous ne voyez aucune erreur dans RUM, il est probable qu'aucune vue n'ait été démarrée. Assurez-vous d'avoir démarré une vue avec `DatadogSdk.instance.rum?.startView` ou, si vous utilisez `DatadogNavigationObserver`, assurez-vous que votre Route actuelle a un nom.

## Problèmes avec le suivi automatique des ressources et le traçage distribué {% #issues-with-automatic-resource-tracking-and-distributed-tracing %}

Le package [Datadog tracking HTTP client][3] fonctionne avec la plupart des packages réseau Flutter courants qui reposent sur `dart:io`, notamment [`http`][4] et [`Dio`][5].

Si vous voyez des ressources dans RUM Sessions, le client HTTP de suivi fonctionne, mais d'autres étapes peuvent être nécessaires pour utiliser le traçage distribué.

Par défaut, le SDK Flutter Datadog RUM échantillonne les traces distribuées sur seulement 20 % des requêtes de ressources. Pendant que vous déterminez s'il y a un problème avec votre configuration, vous devez définir cette valeur sur 100 % des traces en modifiant votre initialisation avec les lignes suivantes :

```dart
final configuration = DdSdkConfiguration(
   //
   rumConfiguration: DatadogRumConfiguration(
    applicationId: '<RUM_APPLICATION_ID>',
    tracingSamplingRate: 100.0
   ),
);
```

Si vous rencontrez toujours des problèmes, vérifiez que votre propriété `firstPartyHosts` est correctement définie. Il doit s'agir uniquement d'hôtes, sans schémas ni chemins, et ils ne prennent pas en charge les expressions régulières ou les caractères génériques. Par exemple :

    ✅ Good - 'example.com', 'api.example.com', 'us1.api.sample.com'
    ❌ Bad - 'https://example.com', '*.example.com', 'us1.sample.com/api/*', 'api.sample.com/api'

## Avertissement « Deobfuscation failed » {% #deobfuscation-failed-warning %}

Un avertissement s'affiche lorsque la désobfuscation échoue pour une trace de pile. Si la trace de pile n'est pas obfusquée au départ, vous pouvez ignorer cet avertissement. Sinon, utilisez la [page RUM Debug Symbols][6] pour afficher tous vos fichiers de symboles, dSYMs et fichiers de mappage téléversés. Consultez [Examiner les traces de pile obfusquées avec RUM Debug Symbols][7].

[1]: /fr/help
[2]: https://github.com/flutter/flutter/wiki/Developing-with-Flutter-on-Apple-Silicon
[3]: https://pub.dev/packages/datadog_tracking_http_client
[4]: https://pub.dev/packages/http
[5]: https://pub.dev/packages/dio
[6]: https://app.datadoghq.com/source-code/setup/rum
[7]: /fr/real_user_monitoring/guide/debug-symbols
[8]: https://github.com/microsoft/plcrashreporter
