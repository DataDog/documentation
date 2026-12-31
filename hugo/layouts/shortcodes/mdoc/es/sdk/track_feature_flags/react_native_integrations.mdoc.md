### Integración de Amplitude {% #amplitude-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

La integración de Amplitude no está disponible para el SDK de React Native.

### Integración con ConfigCat {% #configcat-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Al inicializar el SDK de ConfigCat para React, suscríbase al evento `flagEvaluated` e informe las evaluaciones de marcadores a Datadog:

```typescript
const configCatOptions = {
  setupHooks: (hooks) =>
    hooks.on('flagEvaluated', (details) => {
      DdRum.addFeatureFlagEvaluation(details.key, details.value);
    }),
};

<ConfigCatProvider
  sdkKey="YOUR_SDK_KEY"
  pollingMode={PollingMode.AutoPoll}
  options={configCatOptions}
>
  ...
</ConfigCatProvider>
```

Para obtener más información sobre cómo inicializar el SDK de ConfigCat para React, consulte la [documentación del SDK de React][1] de ConfigCat.

### Gestión personalizada de marcadores {% #custom-feature-flag-management %}

Antes de inicializar una integración personalizada de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Cada vez que se evalúe un marcador, agregue la siguiente función para enviar la información del marcador a RUM:

   ```javascript
   DdRum.addFeatureFlagEvaluation(key, value);
   ```

### Integración con DevCycle {% #devcycle-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

DevCycle no admite esta integración. Cree un ticket con [DevCycle][2] para solicitar esta funcionalidad.

### Integración con Eppo {% #eppo-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Eppo y cree un registrador de asignaciones que, además, reporte las evaluaciones de marcador a Datadog utilizando el fragmento de código que se muestra a continuación.

Para obtener más información sobre cómo inicializar el SDK de Eppo, consulte la [documentación del SDK de React Native de Eppo][3].

```typescript
const assignmentLogger: IAssignmentLogger = {
  logAssignment(assignment) {
    DdRum.addFeatureFlagEvaluation(assignment.featureFlag, assignment.variation);
  },
};

await eppoInit({
  apiKey: "<API_KEY>",
  assignmentLogger,
});
```

### Integración con Flagsmith {% #flagsmith-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Flagsmith no admite esta integración. Cree un ticket con Flagsmith para solicitar esta función.

### Integración con GrowthBook {% #growthbook-integration %}

Al inicializar el SDK de GrowthBook, informe las evaluaciones de los marcadores a Datadog mediante el callback `onFeatureUsage`.

Para obtener más información sobre cómo inicializar el SDK de GrowthBook, consulte la [documentación del SDK de React Native de GrowthBook][4].

```javascript
const gb = new GrowthBook({
  ...,
  onFeatureUsage: (featureKey, result) => {
    DdRum.addFeatureFlagEvaluation(featureKey, result.value);
  },
});

gb.init();
```

### Integración con Kameleoon {% #kameleoon-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Después de crear e inicializar el SDK de Kameleoon, suscríbase al evento `Evaluation` usando el controlador `onEvent`.

Obtenga más información sobre la inicialización del SDK en la [documentación del SDK de React Native de Kameleoon][5].

```javascript
const { onEvent } = useInitialize();

onEvent(EventType.Evaluation, ({ featureKey, variation }) => {
  DdRum.addFeatureFlagEvaluation(featureKey, variation.key);
});
```

### Integración con LaunchDarkly {% #launchdarkly-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

LaunchDarkly no admite esta integración. Cree un ticket con LaunchDarkly para solicitar esta función.

### Integración con Split {% #split-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Split y cree un oyente de impresiones que informe las evaluaciones de marcadores a Datadog usando el siguiente fragmento de código:

Para obtener más información sobre cómo inicializar el SDK de Split, consulte la [documentación del SDK de React Native][6] de Split.

```javascript
const factory = SplitFactory({
    core: {
      authorizationKey: "<APP_KEY>",
      key: "<USER_ID>",
    },
    impressionListener: {
      logImpression(impressionData) {
          DdRum
              .addFeatureFlagEvaluation(
                  impressionData.impression.feature,
                  impressionData.impression.treatment
              );
    },
  },
});

const client = factory.client();
```

### Integración con Statsig {% #statsig-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Statsig no admite esta integración. Comuníquese con support@statsig.com para solicitar esta función.

[1]: https://configcat.com/docs/sdk-reference/react
[2]: https://devcycle.com/contact/request-support
[3]: https://docs.geteppo.com/sdks/client-sdks/react-native
[4]: https://docs.growthbook.io/lib/react-native#step-1-configure-your-app
[5]: https://developers.kameleoon.com/feature-management-and-experimentation/web-sdks/react-js-sdk
[6]: https://help.split.io/hc/en-us/articles/4406066357901-React-Native-SDK#2-instantiate-the-sdk-and-create-a-new-split-client
