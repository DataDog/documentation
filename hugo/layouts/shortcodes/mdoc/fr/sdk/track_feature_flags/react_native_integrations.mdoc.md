### Intégration Amplitude {% #amplitude-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

L'intégration Amplitude n'est pas disponible pour le SDK React Native.

### Intégration ConfigCat {% #configcat-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Lors de l'initialisation du SDK React de ConfigCat, abonnez-vous à l'événement `flagEvaluated` et signalez les évaluations d'indicateur de fonctionnalité à Datadog :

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

Pour plus d'informations sur l'initialisation du SDK React de ConfigCat, consultez la [documentation du SDK React][1] de ConfigCat.

### Gestion personnalisée des indicateurs de fonctionnalité {% #custom-feature-flag-management %}

Avant d'initialiser une intégration d'indicateur de fonctionnalité personnalisée, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Chaque fois qu'un indicateur de fonctionnalité est évalué, ajoutez la fonction suivante pour transmettre les informations sur les indicateurs de fonctionnalité à RUM :

   ```javascript
   DdRum.addFeatureFlagEvaluation(key, value);
   ```

### Intégration DevCycle {% #devcycle-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

DevCycle ne prend pas en charge cette intégration. Créez un ticket auprès de [DevCycle][2] pour demander cette fonctionnalité.

### Intégration Eppo {% #eppo-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK d'Eppo et créez un logger d'affectation qui signale en outre les évaluations d'indicateur de fonctionnalité à Datadog en utilisant l'extrait de code ci-dessous.

Pour plus d'informations sur l'initialisation du SDK d'Eppo, consultez [la documentation du SDK React Native d'Eppo][3].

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

### Intégration Flagsmith {% #flagsmith-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Flagsmith ne prend pas en charge cette intégration. Créez un ticket auprès de Flagsmith pour demander cette fonctionnalité.

### Intégration GrowthBook {% #growthbook-integration %}

Lors de l'initialisation du SDK GrowthBook, signalez les évaluations des indicateurs de fonctionnalité à Datadog en utilisant le callback `onFeatureUsage`.

Pour plus d'informations sur l'initialisation du SDK de GrowthBook, consultez la [documentation du SDK React Native de GrowthBook][4].

```javascript
const gb = new GrowthBook({
  ...,
  onFeatureUsage: (featureKey, result) => {
    DdRum.addFeatureFlagEvaluation(featureKey, result.value);
  },
});

gb.init();
```

### Intégration Kameleoon {% #kameleoon-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Après avoir créé et initialisé le SDK Kameleoon, abonnez-vous à l'événement `Evaluation` en utilisant le handler `onEvent`.

Apprenez-en davantage sur l'initialisation du SDK dans la [documentation du SDK React Native de Kameleoon][5].

```javascript
const { onEvent } = useInitialize();

onEvent(EventType.Evaluation, ({ featureKey, variation }) => {
  DdRum.addFeatureFlagEvaluation(featureKey, variation.key);
});
```

### Intégration LaunchDarkly {% #launchdarkly-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

LaunchDarkly ne prend pas en charge cette intégration. Créez un ticket auprès de LaunchDarkly pour demander cette fonctionnalité.

### Intégration Split {% #split-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Initialisez le SDK de Split et créez un impression listener qui signale les évaluations des indicateurs de fonctionnalité à Datadog en utilisant l'extrait de code suivant :

Pour plus d'informations sur l'initialisation du SDK de Split, consultez la [documentation du SDK React Native][6] de Split.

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

### Intégration Statsig {% #statsig-integration %}

Avant d'initialiser cette intégration d'indicateur de fonctionnalité, assurez-vous d'avoir [configuré la surveillance RUM](#set-up-rum-monitoring).

Statsig ne prend pas en charge cette intégration. Contactez support@statsig.com pour demander cette fonctionnalité.

[1]: https://configcat.com/docs/sdk-reference/react
[2]: https://devcycle.com/contact/request-support
[3]: https://docs.geteppo.com/sdks/client-sdks/react-native
[4]: https://docs.growthbook.io/lib/react-native#step-1-configure-your-app
[5]: https://developers.kameleoon.com/feature-management-and-experimentation/web-sdks/react-js-sdk
[6]: https://help.split.io/hc/en-us/articles/4406066357901-React-Native-SDK#2-instantiate-the-sdk-and-create-a-new-split-client
