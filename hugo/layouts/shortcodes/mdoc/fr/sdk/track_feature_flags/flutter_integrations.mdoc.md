### Intégration Amplitude {% #amplitude-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Amplitude ne prend pas en charge cette intégration. Créez un ticket auprès d'Amplitude pour demander cette fonctionnalité.

### Intégration ConfigCat {% #configcat-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Lors de l'initialisation du SDK Dart de ConfigCat, abonnez-vous à l'événement `flagEvaluated` et signalez les évaluations d'indicateur de fonctionnalité à Datadog :

```dart
  final client = ConfigCatClient.get(
    sdkKey: '#YOUR-SDK-KEY#',
    options: ConfigCatOptions(
        pollingMode: PollingMode.autoPoll(),
        hooks: Hooks(
            onFlagEvaluated: (details) => {
              DatadogSdk.instance.rum?.addFeatureFlagEvaluation(details.key, details.value);
            }
        )
    )
  );
```

Pour plus d'informations sur l'initialisation du SDK Dart (Flutter) de ConfigCat, consultez la [documentation du SDK Dart][1] de ConfigCat.

### Gestion personnalisée des indicateurs de fonctionnalité {% #custom-feature-flag-management %}

Avant d'initialiser une intégration d'indicateur de fonctionnalité personnalisée, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Chaque fois qu'un indicateur de fonctionnalité est évalué, ajoutez la fonction suivante pour transmettre les informations sur les indicateurs de fonctionnalité à RUM :

   ```dart
   DatadogSdk.instance.rum?.addFeatureFlagEvaluation(key, value);
   ```

### Intégration DevCycle {% #devcycle-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

DevCycle ne prend pas en charge cette intégration. Créez un ticket auprès de [DevCycle][2] pour demander cette fonctionnalité.

### Intégration Eppo {% #eppo-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Eppo ne prend pas en charge cette intégration. [Contactez Eppo][3] pour demander cette fonctionnalité.

### Intégration Flagsmith {% #flagsmith-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Flagsmith ne prend pas en charge cette intégration. Créez un ticket auprès de Flagsmith pour demander cette fonctionnalité.

### Intégration GrowthBook {% #growthbook-integration %}

Lors de l'initialisation du SDK GrowthBook, signalez les évaluations des indicateurs de fonctionnalité à Datadog en appelant `setFeatureUsageCallback`.

Pour plus d'informations sur l'initialisation du SDK de GrowthBook, consultez la [documentation du SDK Flutter de GrowthBook][4].

```dart
final gbBuilder = GBSDKBuilderApp(...);
gbBuilder.setFeatureUsageCallback((featureKey, result) {
  DatadogSdk.instance.rum?.addFeatureFlagEvaluation(featureKey, result.value);
});
final gb = await gbBuilder.initialize();
```

### Intégration Kameleoon {% #kameleoon-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Kameleoon ne prend pas en charge cette intégration. Contactez product@kameleoon.com pour demander cette fonctionnalité.

### Intégration LaunchDarkly {% #launchdarkly-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

LaunchDarkly ne prend pas en charge cette intégration. Créez un ticket auprès de LaunchDarkly pour demander cette fonctionnalité.

### Intégration Split {% #split-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK de Split et créez un inspecteur qui signale les évaluations des indicateurs de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

Pour plus d'informations sur l'initialisation du SDK de Split, consultez la [documentation du plugin Flutter][5] de Split.

```dart
  StreamSubscription<Impression> impressionsStream = _split.impressionsStream().listen((impression) {
    // Send the feature flag when Split reports the impression
    final split = impression.split;
    final treatment = impression.treatment;
    if (split != null && treatment != null) {
      DatadogSdk.instance.rum?.addFeatureFlagEvaluation(split, treatment);
    }
  });
```

### Intégration Statsig {% #statsig-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Statsig ne prend pas en charge cette intégration. Contactez support@statsig.com pour demander cette fonctionnalité.

[1]: https://configcat.com/docs/sdk-reference/dart
[2]: https://devcycle.com/contact/request-support
[3]: mailto:support@geteppo.com
[4]: https://docs.growthbook.io/lib/flutter#quick-usage
[5]: https://help.split.io/hc/en-us/articles/8096158017165-Flutter-plugin
