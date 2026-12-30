### Integración con Amplitude {% #amplitude-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Amplitude y cree un inspector que informe las evaluaciones de marcador a Datadog utilizando el fragmento de código a continuación.

Para obtener más información sobre cómo inicializar el SDK de Amplitude, consulte la [documentación del SDK de iOS][1] de Amplitude.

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

### Integración con ConfigCat {% #configcat-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Al inicializar el SDK de Swift para iOS de ConfigCat, suscríbase al evento `flagEvaluated` e informe las evaluaciones de marcadores a Datadog:

```swift
  let client = ConfigCatClient.get(sdkKey: "#YOUR-SDK-KEY#") { options in
    options.hooks.addOnFlagEvaluated { details in
        RUMMonitor.shared().addFeatureFlagEvaluation(name: details.key, value: details.value)
    }
  }
```

Para obtener más información sobre cómo inicializar el SDK de Swift (iOS) de ConfigCat, consulte la [documentación del SDK de Swift para iOS][2] de ConfigCat.

### Gestión personalizada de marcadores {% #custom-feature-flag-management %}

Antes de inicializar una integración personalizada de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Cada vez que se evalúe un marcador, agregue la siguiente función para enviar la información del marcador a RUM:

   ```swift
   RUMMonitor.shared().addFeatureFlagEvaluation(name: key, value: value)
   ```

### Integración con DevCycle {% #devcycle-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

DevCycle no admite esta integración. Cree un ticket con [DevCycle][3] para solicitar esta funcionalidad.

### Integración con Eppo {% #eppo-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Eppo y cree un registrador de asignaciones que, además, reporte las evaluaciones de marcador a Datadog utilizando el fragmento de código que se muestra a continuación.

Para obtener más información sobre cómo inicializar el SDK de Eppo, consulte la [documentación del SDK de iOS de Eppo][4].

```swift
func IAssignmentLogger(assignment: Assignment) {
  RUMMonitor.shared().addFeatureFlagEvaluation(name: assignment.featureFlag, value: assignment.variation)
}

let eppoClient = EppoClient(apiKey: "mock-api-key", assignmentLogger: IAssignmentLogger)
```

### Integración con Flagsmith {% #flagsmith-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Flagsmith no admite esta integración. Cree un ticket con Flagsmith para solicitar esta función.

### Integración con GrowthBook {% #growthbook-integration %}

GrowthBook no admite esta integración. Comuníquese con GrowthBook para solicitar esta función.

### Integración con Kameleoon {% #kameleoon-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Kameleoon no admite esta integración. Comuníquese con product@kameleoon.com para solicitar esta función.

### Integración con LaunchDarkly {% #launchdarkly-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

LaunchDarkly no admite esta integración. Cree un ticket con LaunchDarkly para solicitar esta función.

### Integración con Split {% #split-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Split y cree un inspector que informe las evaluaciones de marcadores a Datadog usando el fragmento de código a continuación.

Para obtener más información sobre cómo inicializar el SDK de Split, consulte la [documentación del SDK de iOS de Split][5].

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

### Integración con Statsig {% #statsig-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Statsig no admite esta integración. Comuníquese con support@statsig.com para solicitar esta función.

[1]: https://www.docs.developers.amplitude.com/experiment/sdks/ios-sdk/
[2]: https://configcat.com/docs/sdk-reference/ios
[3]: https://devcycle.com/contact/request-support
[4]: https://docs.geteppo.com/sdks/client-sdks/ios
[5]: https://help.split.io/hc/en-us/articles/360020401491-iOS-SDK
