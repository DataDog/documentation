### Integración con Amplitude {% #amplitude-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Amplitude no admite esta integración. Cree un ticket con Amplitude para solicitar esta funcionalidad.

### Integración con ConfigCat {% #configcat-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Al inicializar el SDK de ConfigCat para Dart, suscríbase al evento `flagEvaluated` e informe las evaluaciones de marcadores a Datadog:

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

Para obtener más información sobre cómo inicializar el SDK de ConfigCat para Dart (Flutter), consulte la [documentación del SDK de Dart][1] de ConfigCat.

### Gestión personalizada de marcadores {% #custom-feature-flag-management %}

Antes de inicializar una integración personalizada de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Cada vez que se evalúe un marcador, agregue la siguiente función para enviar la información del marcador a RUM:

   ```dart
   DatadogSdk.instance.rum?.addFeatureFlagEvaluation(key, value);
   ```

### Integración con DevCycle {% #devcycle-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

DevCycle no admite esta integración. Cree un ticket con [DevCycle][2] para solicitar esta funcionalidad.

### Integración con Eppo {% #eppo-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Eppo no admite esta integración. [Comuníquese con Eppo][3] para solicitar esta función.

### Integración con Flagsmith {% #flagsmith-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Flagsmith no admite esta integración. Cree un ticket con Flagsmith para solicitar esta función.

### Integración con GrowthBook {% #growthbook-integration %}

Al inicializar el SDK de GrowthBook, informe las evaluaciones de los marcadores a Datadog llamando a `setFeatureUsageCallback`.

Para obtener más información sobre cómo inicializar el SDK de GrowthBook, consulte la [documentación del SDK de Flutter de GrowthBook][4].

```dart
final gbBuilder = GBSDKBuilderApp(...);
gbBuilder.setFeatureUsageCallback((featureKey, result) {
  DatadogSdk.instance.rum?.addFeatureFlagEvaluation(featureKey, result.value);
});
final gb = await gbBuilder.initialize();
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

Para obtener más información sobre cómo inicializar el SDK de Split, consulte la [documentación del plugin de Flutter de Split][5].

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

### Integración con Statsig {% #statsig-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Statsig no admite esta integración. Comuníquese con support@statsig.com para solicitar esta función.

[1]: https://configcat.com/docs/sdk-reference/dart
[2]: https://devcycle.com/contact/request-support
[3]: mailto:support@geteppo.com
[4]: https://docs.growthbook.io/lib/flutter#quick-usage
[5]: https://help.split.io/hc/en-us/articles/8096158017165-Flutter-plugin
