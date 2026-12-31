### Intégration Amplitude {% #amplitude-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK d'Amplitude et créez un inspecteur qui rapporte les évaluations d'indicateur de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

Pour plus d'informations sur l'initialisation du SDK d'Amplitude, consultez la [documentation du SDK Android][1] d'Amplitude.

```kotlin
internal class DatadogExposureTrackingProvider : ExposureTrackingProvider {
  override fun track(exposure: Exposure) {
      // Send the feature flag when Amplitude reports the exposure
      GlobalRumMonitor.get().addFeatureFlagEvaluation(
          exposure.flagKey,
          exposure.variant.orEmpty()
      )
  }
}

// In initialization:
val config = ExperimentConfig.Builder()
    .exposureTrackingProvider(DatadogExposureTrackingProvider())
    .build()
```

### Intégration ConfigCat {% #configcat-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Lors de l'initialisation du SDK Android de ConfigCat, abonnez-vous à l'événement `flagEvaluated` et signalez les évaluations d'indicateur de fonctionnalité à Datadog :

```java
ConfigCatClient client = ConfigCatClient.get("#YOUR-SDK-KEY#", options -> {
  options.hooks().addOnFlagEvaluated(details -> {
      GlobalRumMonitor.get().addFeatureFlagEvaluation(details.key, details.value);
  });
});
```

Pour plus d'informations sur l'initialisation du SDK Android de ConfigCat, consultez la [documentation du SDK Android][2] de ConfigCat.

### Gestion personnalisée des indicateurs de fonctionnalité {% #custom-feature-flag-management %}

Avant d'initialiser une intégration d'indicateur de fonctionnalité personnalisée, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Chaque fois qu'un indicateur de fonctionnalité est évalué, ajoutez la fonction suivante pour transmettre les informations sur les indicateurs de fonctionnalité à RUM :

   ```kotlin
   GlobalRumMonitor.get().addFeatureFlagEvaluation(key, value);
   ```

### Intégration DevCycle {% #devcycle-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

DevCycle ne prend pas en charge cette intégration. Créez un ticket auprès de [DevCycle][3] pour demander cette fonctionnalité.

### Intégration Eppo {% #eppo-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK d'Eppo et créez un logger d'affectation qui signale en outre les évaluations d'indicateur de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

Pour plus d'informations sur l'initialisation du SDK d'Eppo, consultez [la documentation du SDK Android d'Eppo][4].

```java
AssignmentLogger logger = new AssignmentLogger() {
    @Override
    public void logAssignment(Assignment assignment) {
      GlobalRumMonitor.get().addFeatureFlagEvaluation(assignment.getFeatureFlag(), assignment.getVariation());
    }
};

EppoClient eppoClient = new EppoClient.Builder()
    .apiKey("YOUR_API_KEY")
    .assignmentLogger(logger)
    .application(application)
    .buildAndInit();
```

### Intégration Flagsmith {% #flagsmith-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Flagsmith ne prend pas en charge cette intégration. Créez un ticket auprès de Flagsmith pour demander cette fonctionnalité.

### Intégration GrowthBook {% #growthbook-integration %}

Lors de l'initialisation du SDK GrowthBook, signalez les évaluations des indicateurs de fonctionnalité à Datadog en appelant `setFeatureUsageCallback`.

Pour plus d'informations sur l'initialisation du SDK de GrowthBook, consultez la [documentation du SDK Android de GrowthBook][5].

```kotlin
val gbBuilder = GBSDKBuilder(...)

gbBuilder.setFeatureUsageCallback { featureKey, result ->
  GlobalRumMonitor.get().addFeatureFlagEvaluation(featureKey, result.value);
}

val gb = gbBuilder.initialize()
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

Pour plus d'informations sur l'initialisation du SDK de Split, consultez la [documentation du SDK Android][6] de Split.

```kotlin
internal class DatadogSplitImpressionListener : ImpressionListener {
  override fun log(impression: Impression) {
      // Send the feature flag when Split reports the impression
      GlobalRumMonitor.get().addFeatureFlagEvaluation(
          impression.split(),
          impression.treatment()
      )
  }
  override fun close() {
  }
}

// In initialization:
val apikey = BuildConfig.SPLIT_API_KEY
val config = SplitClientConfig.builder()
    .impressionListener(DatadogSplitImpressionListener())
    .build()
```

### Intégration Statsig {% #statsig-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Statsig ne prend pas en charge cette intégration. Contactez support@statsig.com pour demander cette fonctionnalité.

[1]: https://www.docs.developers.amplitude.com/experiment/sdks/android-sdk/
[2]: https://configcat.com/docs/sdk-reference/android
[3]: https://devcycle.com/contact/request-support
[4]: https://docs.geteppo.com/sdks/client-sdks/android
[5]: https://docs.growthbook.io/lib/kotlin#quick-usage
[6]: https://help.split.io/hc/en-us/articles/360020343291-Android-SDK
