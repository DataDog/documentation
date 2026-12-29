<!--
This partial contains troubleshooting content for the iOS SDK.
It can be included in the iOS SDK troubleshooting page or in the unified client_sdks view.
-->

## Présentation {% #overview %}

Si vous rencontrez un comportement inattendu avec Datadog RUM, utilisez ce guide pour résoudre les problèmes. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide.

## Vérifier si le SDK Datadog est correctement initialisé {% #check-if-datadog-sdk-is-properly-initialized %}

Après avoir configuré le SDK Datadog et lancé l'application pour la première fois, vérifiez votre console de débogage dans Xcode. Le SDK implémente plusieurs vérifications de cohérence et affiche des avertissements pertinents si la configuration est incorrecte.

## Débogage {% #debugging %}
Lorsque vous développez votre application, vous pouvez activer les logs de développement en définissant la valeur `verbosityLevel`. Les messages pertinents du SDK ayant une priorité égale ou supérieure au niveau fourni sont affichés dans la console de débogage dans Xcode :

```swift
Datadog.verbosityLevel = .debug
```

Vous devriez alors voir une sortie similaire à la suivante, indiquant qu'un lot de données RUM a été correctement envoyé :

```
[DATADOG SDK] 🐶 → 17:23:09.849 [DEBUG] ⏳ (rum) Uploading batch...
[DATADOG SDK] 🐶 → 17:23:10.972 [DEBUG]    → (rum) accepted, won't be retransmitted: success
```

**Recommandation :** Utilisez `Datadog.verbosityLevel` dans la configuration `DEBUG`, et supprimez ce paramètre dans `RELEASE`.

## Dépannage des applications macOS {% #troubleshoot-macos-apps %}

### Erreurs de compilation avec des options réservées à iOS {% #build-errors-with-ios-only-options %}

Certaines options, telles que `uiKitViewsPredicate`, `trackBackgroundEvents` et `trackWatchdogTerminations`, n'existent pas sur macOS. Si le code destiné à être compilé pour iOS et macOS utilise ces options, la compilation pour macOS échoue. Définissez ces options en tant que propriétés dans un bloc `#if !os(macOS)` au lieu de les transmettre à l'initialiseur `RUM.Configuration`, car Swift n'autorise pas `#if` dans une liste d'arguments. Utilisez `appKitViewsPredicate` et `macOSActionsPredicate` pour macOS. Pour la liste complète, consultez [la prise en charge de macOS][2].

### Aucune donnée n'est envoyée depuis une application en bac à sable {% #no-data-is-uploaded-from-a-sandboxed-app %}

Les applications utilisant l'App Sandbox nécessitent le droit `com.apple.security.network.client`, que Xcode désigne par **Outgoing Connections (Client)**, pour envoyer des données à Datadog. Sans cela, les envois échouent.

## Avertissement « Deobfuscation failed » {% #deobfuscation-failed-warning %}

Un avertissement s'affiche lorsque la désobfuscation échoue pour une trace de pile. Si la trace de pile n'est pas obfusquée au départ, vous pouvez ignorer cet avertissement. Sinon, utilisez la [page RUM Debug Symbols][4] pour afficher tous les fichiers dSYM que vous avez envoyés. Consultez [Examiner les traces de pile obfusquées avec RUM Debug Symbols][5].

[1]: /fr/help
[2]: /fr/real_user_monitoring/setup/install/?platform=ios#macos-support
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: /fr/real_user_monitoring/guide/debug-symbols
