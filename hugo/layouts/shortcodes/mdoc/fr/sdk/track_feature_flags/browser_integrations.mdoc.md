### Intégration Amplitude {% #amplitude-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK d'Amplitude et créez un écouteur d'exposition qui rapporte les évaluations d'indicateur de fonctionnalité à Datadog en utilisant l'extrait de code suivant :

Pour plus d'informations sur l'initialisation du SDK d'Amplitude, consultez la [documentation du SDK JavaScript][1] d'Amplitude.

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

### Intégration ConfigCat {% #configcat-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Lors de l'initialisation du SDK JavaScript de ConfigCat, abonnez-vous à l'événement `flagEvaluated` et signalez les évaluations d'indicateur de fonctionnalité à Datadog :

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

Pour plus d'informations sur l'initialisation du SDK Javascript de ConfigCat, consultez la [documentation du SDK JavaScript][2] de ConfigCat.

### Gestion personnalisée des indicateurs de fonctionnalité {% #custom-feature-flag-management %}

Avant d'initialiser une intégration d'indicateur de fonctionnalité personnalisée, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Chaque fois qu'un indicateur de fonctionnalité est évalué, ajoutez la fonction suivante pour transmettre les informations sur les indicateurs de fonctionnalité à RUM :

```javascript
datadogRum.addFeatureFlagEvaluation(key, value);
```

### Intégration DevCycle {% #devcycle-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK de DevCycle et abonnez-vous à l'événement `variableEvaluated`, en choisissant de vous abonner à toutes les évaluations de variables `variableEvaluated:*` ou à des évaluations de variables particulières `variableEvaluated:my-variable-key`.

Pour plus d'informations sur l'initialisation du SDK de DevCycle, consultez la [documentation du SDK JavaScript de DevCycle][3] et pour plus d'informations sur le système d'événements de DevCycle, consultez la [documentation des événements du SDK de DevCycle][4].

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

### Intégration Eppo {% #eppo-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK d'Eppo et créez un logger d'affectation qui signale en outre les évaluations d'indicateur de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

Pour plus d'informations sur l'initialisation du SDK d'Eppo, consultez [la documentation du SDK JavaScript d'Eppo][5].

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

### Intégration Flagsmith {% #flagsmith-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK de Flagsmith avec l'option `datadogRum`, qui signale les évaluations d'indicateur de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

   Vous pouvez éventuellement configurer le client afin que les caractéristiques Flagsmith soient envoyées à Datadog via `datadogRum.setUser()`. Pour plus d'informations sur l'initialisation du SDK de Flagsmith, consultez [la documentation du SDK JavaScript de Flagsmith][6].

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

### Intégration GrowthBook {% #growthbook-integration %}

Lors de l'initialisation du SDK GrowthBook, signalez les évaluations des indicateurs de fonctionnalité à Datadog en utilisant le callback `onFeatureUsage`.

Pour plus d'informations sur l'initialisation du SDK de GrowthBook, consultez [la documentation du SDK JavaScript de GrowthBook][7].

```javascript
const gb = new GrowthBook({
  ...,
  onFeatureUsage: (featureKey, result) => {
    datadogRum.addFeatureFlagEvaluation(featureKey, result.value);
  },
});

gb.init();
```

### Intégration Kameleoon {% #kameleoon-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Après avoir créé et initialisé le SDK Kameleoon, abonnez-vous à l'événement `Evaluation` en utilisant le handler `onEvent`.

Pour plus d'informations sur le SDK, consultez la [documentation du SDK JavaScript de Kameleoon][8].

```javascript
client.onEvent(EventType.Evaluation, ({ featureKey, variation }) => {
  datadogRum.addFeatureFlagEvaluation(featureKey, variation.key);
});
```

### Intégration LaunchDarkly {% #launchdarkly-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK de LaunchDarkly et créez un inspecteur qui signale les évaluations des indicateurs de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

 Pour plus d'informations sur l'initialisation du SDK de LaunchDarkly, consultez la [documentation du SDK JavaScript de LaunchDarkly][9].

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

### Intégration Split {% #split-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK de Split et créez un impression listener qui signale les évaluations des indicateurs de fonctionnalité à Datadog en utilisant l'extrait de code suivant :

Pour plus d'informations sur l'initialisation du SDK de Split, consultez la [documentation du SDK JavaScript de Split][10].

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

### Intégration Statsig {% #statsig-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK de Statsig avec `statsig.initialize`.

1. Mettez à jour votre version du SDK Browser RUM vers la version 4.25.0 ou supérieure.
2. Initialisez le SDK de Statsig (`>= v4.34.0`) et implémentez l'option `gateEvaluationCallback` comme indiqué ci-dessous :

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
