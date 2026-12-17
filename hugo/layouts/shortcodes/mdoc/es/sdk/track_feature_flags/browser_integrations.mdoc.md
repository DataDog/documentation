### Integración con Amplitude {% #amplitude-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Amplitude y cree un oyente de exposición que informe las evaluaciones de marcador a Datadog utilizando el siguiente fragmento de código:

Para obtener más información sobre cómo inicializar el SDK de Amplitude, consulte la [documentación del SDK de JavaScript][1] de Amplitude.

```javascript
  const experiment = Experiment.initialize("CLIENT_DEPLOYMENT_KEY", {
    exposureTrackingProvider: {
      track(exposure: Exposure)  {
        // Send the feature flag when Amplitude reports the exposure
        datadogRum.addFeatureFlagEvaluation(exposure.flag_key, exposure.variant);
      }
    }
  })
```

### Integración con ConfigCat {% #configcat-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Al inicializar el SDK de Javascript de ConfigCat, suscríbase al evento `flagEvaluated` e informe las evaluaciones de marcador a Datadog:

```javascript
const configCatClient = configcat.getClient(
  '#YOUR-SDK-KEY#',
  configcat.PollingMode.AutoPoll,
  {
    setupHooks: (hooks) =>
      hooks.on('flagEvaluated', (details) => {
        datadogRum.addFeatureFlagEvaluation(details.key, details.value);
      })
  }
);
```

Para obtener más información sobre cómo inicializar el SDK de JavaScript de ConfigCat, consulte la [documentación del SDK de JavaScript][2] de ConfigCat.

### Gestión personalizada de marcadores {% #custom-feature-flag-management %}

Antes de inicializar una integración personalizada de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Cada vez que se evalúe un marcador, agregue la siguiente función para enviar la información del marcador a RUM:

```javascript
datadogRum.addFeatureFlagEvaluation(key, value);
```

### Integración con DevCycle {% #devcycle-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de DevCycle y suscríbase al evento `variableEvaluated`, eligiendo suscribirse a todas las evaluaciones de variables `variableEvaluated:*` o a evaluaciones de variables particulares `variableEvaluated:my-variable-key`.

Para obtener más información sobre cómo inicializar el SDK de DevCycle, consulte la [documentación del SDK de JavaScript de DevCycle][3] y para obtener más información sobre el sistema de eventos de DevCycle, consulte la [documentación de eventos del SDK de DevCycle][4].

```javascript
const user = { user_id: "<USER_ID>" };
const dvcOptions = { ... };
const dvcClient = initialize("<DVC_CLIENT_SDK_KEY>", user, dvcOptions);
...
dvcClient.subscribe(
    "variableEvaluated:*",
    (key, variable) => {
        // track all variable evaluations
        datadogRum.addFeatureFlagEvaluation(key, variable.value);
    }
)
...
dvcClient.subscribe(
    "variableEvaluated:my-variable-key",
    (key, variable) => {
        // track a particular variable evaluation
        datadogRum.addFeatureFlagEvaluation(key, variable.value);
    }
)
```

### Integración con Eppo {% #eppo-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Eppo y cree un registrador de asignaciones que, además, reporte las evaluaciones de marcador a Datadog utilizando el fragmento de código que se muestra a continuación.

Para obtener más información sobre cómo inicializar el SDK de Eppo, consulte la [documentación del SDK de JavaScript de Eppo][5].

```typescript
const assignmentLogger: IAssignmentLogger = {
  logAssignment(assignment) {
    datadogRum.addFeatureFlagEvaluation(assignment.featureFlag, assignment.variation);
  },
};

await eppoInit({
  apiKey: "<API_KEY>",
  assignmentLogger,
});
```

### Integración con Flagsmith {% #flagsmith-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Flagsmith con la opción `datadogRum`, la cual informa las evaluaciones de los marcadores a Datadog utilizando el fragmento de código que se muestra a continuación.

   Opcionalmente, puede configurar el cliente para que los traits de Flagsmith se envíen a Datadog a través de `datadogRum.setUser()`. Para obtener más información sobre cómo inicializar el SDK de Flagsmith, consulte la [documentación del SDK de JavaScript de Flagsmith][6].

   ```javascript
    // Initialize the Flagsmith SDK
    flagsmith.init({
        datadogRum: {
            client: datadogRum,
            trackTraits: true,
        },
        ...
    })
   ```

### Integración con GrowthBook {% #growthbook-integration %}

Al inicializar el SDK de GrowthBook, informe las evaluaciones de los marcadores a Datadog mediante el callback `onFeatureUsage`.

Para obtener más información sobre cómo inicializar el SDK de GrowthBook, consulte la [documentación del SDK de JavaScript de GrowthBook][7].

```javascript
const gb = new GrowthBook({
  ...,
  onFeatureUsage: (featureKey, result) => {
    datadogRum.addFeatureFlagEvaluation(featureKey, result.value);
  },
});

gb.init();
```

### Integración con Kameleoon {% #kameleoon-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Después de crear e inicializar el SDK de Kameleoon, suscríbase al evento `Evaluation` usando el controlador `onEvent`.

Para obtener más información sobre el SDK, consulte la [documentación del SDK de JavaScript de Kameleoon][8].

```javascript
client.onEvent(EventType.Evaluation, ({ featureKey, variation }) => {
  datadogRum.addFeatureFlagEvaluation(featureKey, variation.key);
});
```

### Integración con LaunchDarkly {% #launchdarkly-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de LaunchDarkly y cree un inspector que informe las evaluaciones de marcadores a Datadog usando el fragmento de código que se muestra a continuación.

 Para obtener más información sobre cómo inicializar el SDK de LaunchDarkly, consulte la [documentación del SDK de JavaScript de LaunchDarkly][9].

```javascript
const client = LDClient.initialize("<CLIENT_SIDE_ID>", "<CONTEXT>", {
  inspectors: [
    {
      type: "flag-used",
      name: "dd-inspector",
      method: (key: string, detail: LDClient.LDEvaluationDetail) => {
        datadogRum.addFeatureFlagEvaluation(key, detail.value);
      },
    },
  ],
});
```

### Integración con Split {% #split-integration %}

Antes de inicializar esta integración de marcador, asegúrese de haber [configurado la supervisión de RUM](#set-up-rum-monitoring).

Inicialice el SDK de Split y cree un oyente de impresiones que informe las evaluaciones de marcadores a Datadog usando el siguiente fragmento de código:

Para obtener más información sobre cómo inicializar el SDK de Split, consulte la [documentación del SDK de JavaScript de Split][10].

```javascript
const factory = SplitFactory({
    core: {
      authorizationKey: "<APP_KEY>",
      key: "<USER_ID>",
    },
    impressionListener: {
      logImpression(impressionData) {
          datadogRum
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

Inicialice el SDK de Statsig con `statsig.initialize`.

1. Actualice su versión del SDK de RUM para navegador a la 4.25.0 o superior.
2. Inicialice el SDK de Statsig (`>= v4.34.0`) e implemente la opción `gateEvaluationCallback` como se muestra a continuación:

   ```javascript
    await statsig.initialize('client-<STATSIG CLIENT KEY>',
    {userID: '<USER ID>'},
    {
        gateEvaluationCallback: (key, value) => {
            datadogRum.addFeatureFlagEvaluation(key, value);
        }
    }
    );
   ```

[1]: https://www.docs.developers.amplitude.com/experiment/sdks/javascript-sdk/
[2]: https://configcat.com/docs/sdk-reference/js
[3]: https://docs.devcycle.com/sdk/client-side-sdks/javascript/javascript-install
[4]: https://docs.devcycle.com/sdk/client-side-sdks/javascript/javascript-usage#subscribing-to-sdk-events
[5]: https://docs.geteppo.com/sdks/client-sdks/javascript
[6]: https://docs.flagsmith.com/clients/javascript
[7]: https://docs.growthbook.io/lib/js#step-1-configure-your-app
[8]: https://developers.kameleoon.com/feature-management-and-experimentation/web-sdks/js-sdk
[9]: https://docs.launchdarkly.com/sdk/client-side/javascript#initializing-the-client
[10]: https://help.split.io/hc/en-us/articles/360020448791-JavaScript-SDK#2-instantiate-the-sdk-and-create-a-new-split-client
