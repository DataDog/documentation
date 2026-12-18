### Integración de Amplitude {% #amplitude-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Amplitude y cree un inspector que informe las evaluaciones de marcador a Datadog utilizando el fragmento de código a continuación.

Para obtener más información sobre cómo inicializar el SDK de Amplitude, consulte la [documentación del SDK de Android][1] de Amplitude.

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

### Integración con ConfigCat {% #configcat-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Al inicializar el SDK de ConfigCat para Android, suscríbase al evento `flagEvaluated` e informe las evaluaciones de marcadores a Datadog:

```java
ConfigCatClient client = ConfigCatClient.get("#YOUR-SDK-KEY#", options -> {
  options.hooks().addOnFlagEvaluated(details -> {
      GlobalRumMonitor.get().addFeatureFlagEvaluation(details.key, details.value);
  });
});
```

Para obtener más información sobre cómo inicializar el SDK de ConfigCat para Android, consulte la [documentación del SDK de Android][2] de ConfigCat.

### Gestión personalizada de marcadores {% #custom-feature-flag-management %}

Antes de inicializar una integración personalizada de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Cada vez que se evalúe un marcador, agregue la siguiente función para enviar la información del marcador a RUM:

   ```kotlin
   GlobalRumMonitor.get().addFeatureFlagEvaluation(key, value);
   ```

### Integración con DevCycle {% #devcycle-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

DevCycle no admite esta integración. Cree un ticket con [DevCycle][3] para solicitar esta funcionalidad.

### Integración con Eppo {% #eppo-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Eppo y cree un registrador de asignaciones que, además, reporte las evaluaciones de marcador a Datadog utilizando el fragmento de código que se muestra a continuación.

Para obtener más información sobre cómo inicializar el SDK de Eppo, consulte la [documentación del SDK de Android de Eppo][4].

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

### Integración con Flagsmith {% #flagsmith-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Flagsmith no admite esta integración. Cree un ticket con Flagsmith para solicitar esta función.

### Integración con GrowthBook {% #growthbook-integration %}

Al inicializar el SDK de GrowthBook, informe las evaluaciones de los marcadores a Datadog llamando a `setFeatureUsageCallback`.

Para obtener más información sobre cómo inicializar el SDK de GrowthBook, consulte la [documentación del SDK de Android de GrowthBook][5].

```kotlin
val gbBuilder = GBSDKBuilder(...)

gbBuilder.setFeatureUsageCallback { featureKey, result ->
  GlobalRumMonitor.get().addFeatureFlagEvaluation(featureKey, result.value);
}

val gb = gbBuilder.initialize()
```

### Integración con Kameleoon {% #kameleoon-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Kameleoon no admite esta integración. Comuníquese con product@kameleoon.com para solicitar esta función.

### Integración con LaunchDarkly {% #launchdarkly-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

LaunchDarkly no admite esta integración. Cree un ticket con LaunchDarkly para solicitar esta función.

### Integración con Split {% #split-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Split y cree un inspector que informe las evaluaciones de marcadores a Datadog usando el fragmento de código a continuación.

Para obtener más información sobre cómo inicializar el SDK de Split, consulte la [documentación del SDK de Android de Split][6].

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

### Integración con Statsig {% #statsig-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Statsig no admite esta integración. Comuníquese con support@statsig.com para solicitar esta función.

[1]: https://www.docs.developers.amplitude.com/experiment/sdks/android-sdk/
[2]: https://configcat.com/docs/sdk-reference/android
[3]: https://devcycle.com/contact/request-support
[4]: https://docs.geteppo.com/sdks/client-sdks/android
[5]: https://docs.growthbook.io/lib/kotlin#quick-usage
[6]: https://help.split.io/hc/en-us/articles/360020343291-Android-SDK
