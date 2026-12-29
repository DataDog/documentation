### Amplitude 통합 {% #amplitude-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

다음 코드 스니펫을 사용하여 Amplitude SDK를 초기화하고 Datadog에 기능 플래그 평가를 보고하는 익스포저 리스너를 생성합니다.

Amplitude SDK 초기화에 대한 자세한 내용은 Amplitude의 [JavaScript SDK 문서][1]를 참조하세요.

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

### ConfigCat 통합 {% #configcat-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

ConfigCat JavaScript SDK 초기화 시 `flagEvaluated` 이벤트를 구독하고 기능 플래그 평가를 Datadog에 보고하세요.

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

ConfigCat JavaScript SDK 초기화에 대한 자세한 내용은 ConfigCat [JavaScript SDK 문서][2]를 참조하세요.

### 사용자 지정 기능 플래그 관리 {% #custom-feature-flag-management %}

사용자 지정 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

기능 플래그가 평가될 때마다 다음 함수를 추가하여 기능 플래그 정보를 RUM으로 전송하세요.

```javascript
datadogRum.addFeatureFlagEvaluation(key, value);
```

### DevCycle 통합 {% #devcycle-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

DevCycle SDK를 초기화하고 `variableEvaluated` 이벤트를 구독한 다음, 모든 변수 평가 `variableEvaluated:*` 또는 특정 변수 평가 `variableEvaluated:my-variable-key`를 구독하도록 선택하세요.

DevCycle SDK 초기화에 대한 자세한 내용은 [DevCycle JavaScript SDK 문서][3]를 참조하고 DevCycle 이벤트 시스템에 대한 자세한 내용은 [DevCycle SDK 이벤트 문서][4]를 참조하세요.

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

### Eppo 통합 {% #eppo-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

아래 표시된 코드 스니펫을 사용하여 Eppo SDK를 초기화하고 기능 플래그 평가를 Datadog에 추가로 보고하는 할당 로거를 생성하세요.

Eppo SDK 초기화에 대한 자세한 내용은 [Eppo JavaScript SDK 문서][5]를 참조하세요.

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

### Flagsmith 통합 {% #flagsmith-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

아래에 표시된 코드 스니펫을 사용하여 Datadog에 기능 플래그 평가를 보고하는 `datadogRum` 옵션으로 Flagsmith SDK를 초기화하세요.

   필요시 클라이언트를 구성하여 Flagsmith 특성이 `datadogRum.setUser()`를 통해 Datadog으로 전송되도록 할 수 있습니다. Flagsmith의 SDK 초기화에 대한 자세한 내용은 [Flagsmith의 JavaScript SDK 문서][6]를 참조하세요.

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

### GrowthBook 통합 {% #growthbook-integration %}

GrowthBook SDK 초기화 시 `onFeatureUsage` 콜백을 사용하여 Datadog에 기능 플래그 평가를 보고하세요.

GrowthBook SDK 초기화에 대한 자세한 내용은 [GrowthBook JavaScript SDK 문서][7]를 참조하세요.

```javascript
const gb = new GrowthBook({
  ...,
  onFeatureUsage: (featureKey, result) => {
    datadogRum.addFeatureFlagEvaluation(featureKey, result.value);
  },
});

gb.init();
```

### Kameleoon 통합 {% #kameleoon-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Kameleoon SDK를 생성 및 초기화한 후, `onEvent` 핸들러로 `Evaluation` 이벤트를 구독하세요.

SDK에 대한 자세한 내용은 [Kameleoon JavaScript SDK 문서][8]를 참조하세요.

```javascript
client.onEvent(EventType.Evaluation, ({ featureKey, variation }) => {
  datadogRum.addFeatureFlagEvaluation(featureKey, variation.key);
});
```

### LaunchDarkly 통합 {% #launchdarkly-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

LaunchDarkly SDK를 초기화하고 아래 코드 스니펫을 사용하여 Datadog에 기능 플래그 평가를 보고하는 인스펙터를 만듭니다.

 LaunchDarkly SDK 초기화에 대한 자세한 내용은 [LaunchDarkly JavaScript SDK 문서][9]를 참조하세요.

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

### Split 통합 {% #split-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Split SDK를 초기화하고 다음 코드 스니펫을 사용하여 Datadog에 기능 플래그 평가를 보고하는 노출 리스너를 생성하세요.

Split SDK 초기화에 대한 자세한 내용은 Split [JavaScript SDK 문서][10]를 참조하세요.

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

### Statsig 통합 {% #statsig-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

`statsig.initialize`를 사용하여 Statsig SDK를 초기화하세요.

1. Browser RUM SDK 버전을 4.25.0 이상으로 업데이트합니다.
2. Statsig SDK(`>= v4.34.0`)를 초기화하고 아래와 같이 `gateEvaluationCallback` 옵션을 구현합니다.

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
