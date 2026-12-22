### Intégration Amplitude {% #amplitude-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK d'Amplitude et créez un inspecteur qui rapporte les évaluations d'indicateur de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

Pour plus d'informations sur l'initialisation du SDK d'Amplitude, consultez la [documentation du SDK iOS][1] d'Amplitude.

```swift
  class DatadogExposureTrackingProvider : ExposureTrackingProvider {
    func track(exposure: Exposure) {
      // Send the feature flag when Amplitude reports the exposure
      if let variant = exposure.variant {
        RUMMonitor.shared().addFeatureFlagEvaluation(name: exposure.flagKey, value: variant)
      }
    }
  }

  // In initialization:
  let config = ExperimentConfigBuilder()
    .exposureTrackingProvider(DatadogExposureTrackingProvider())
    .build()
```

### Intégration ConfigCat {% #configcat-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Lors de l'initialisation du SDK Swift iOS de ConfigCat, abonnez-vous à l'événement `flagEvaluated` et signalez les évaluations d'indicateur de fonctionnalité à Datadog :

```swift
  let client = ConfigCatClient.get(sdkKey: "#YOUR-SDK-KEY#") { options in
    options.hooks.addOnFlagEvaluated { details in
        RUMMonitor.shared().addFeatureFlagEvaluation(name: details.key, value: details.value)
    }
  }
```

Pour plus d'informations sur l'initialisation du SDK Swift (iOS) de ConfigCat, consultez la [documentation du SDK Swift iOS][2] de ConfigCat.

### Gestion personnalisée des indicateurs de fonctionnalité {% #custom-feature-flag-management %}

Avant d'initialiser une intégration d'indicateur de fonctionnalité personnalisée, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Chaque fois qu'un indicateur de fonctionnalité est évalué, ajoutez la fonction suivante pour transmettre les informations sur les indicateurs de fonctionnalité à RUM :

   ```swift
   RUMMonitor.shared().addFeatureFlagEvaluation(name: key, value: value)
   ```

### Intégration DevCycle {% #devcycle-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

DevCycle ne prend pas en charge cette intégration. Créez un ticket auprès de [DevCycle][3] pour demander cette fonctionnalité.

### Intégration Eppo {% #eppo-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK d'Eppo et créez un logger d'affectation qui signale en outre les évaluations d'indicateur de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

Pour plus d'informations sur l'initialisation du SDK d'Eppo, consultez [la documentation du SDK iOS d'Eppo][4].

```swift
func IAssignmentLogger(assignment: Assignment) {
  RUMMonitor.shared().addFeatureFlagEvaluation(name: assignment.featureFlag, value: assignment.variation)
}

let eppoClient = EppoClient(apiKey: "mock-api-key", assignmentLogger: IAssignmentLogger)
```

### Intégration Flagsmith {% #flagsmith-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Flagsmith ne prend pas en charge cette intégration. Créez un ticket auprès de Flagsmith pour demander cette fonctionnalité.

### Intégration GrowthBook {% #growthbook-integration %}

GrowthBook ne prend pas en charge cette intégration. Contactez GrowthBook pour demander cette fonctionnalité.

### Intégration Kameleoon {% #kameleoon-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Kameleoon ne prend pas en charge cette intégration. Contactez product@kameleoon.com pour demander cette fonctionnalité.

### Intégration LaunchDarkly {% #launchdarkly-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

LaunchDarkly ne prend pas en charge cette intégration. Créez un ticket auprès de LaunchDarkly pour demander cette fonctionnalité.

### Intégration Split {% #split-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK de Split et créez un inspecteur qui signale les évaluations des indicateurs de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

Pour plus d'informations sur l'initialisation du SDK de Split, consultez la [documentation du SDK iOS][5] de Split.

```swift
  let config = SplitClientConfig()
  // Send the feature flag when Split reports the impression
  config.impressionListener = { impression in
      if let feature = impression.feature,
          let treatment = impression.treatment {
          RUMMonitor.shared().addFeatureFlagEvaluation(name: feature, value: treatment)
      }
  }
```

### Intégration Statsig {% #statsig-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Statsig ne prend pas en charge cette intégration. Contactez support@statsig.com pour demander cette fonctionnalité.

[1]: https://www.docs.developers.amplitude.com/experiment/sdks/ios-sdk/
[2]: https://configcat.com/docs/sdk-reference/ios
[3]: https://devcycle.com/contact/request-support
[4]: https://docs.geteppo.com/sdks/client-sdks/ios
[5]: https://help.split.io/hc/en-us/articles/360020401491-iOS-SDK
