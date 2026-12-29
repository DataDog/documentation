### Amplitude 통합 {% #amplitude-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Amplitude 통합은 React Native SDK에서 사용할 수 없습니다.

### ConfigCat 통합 {% #configcat-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

ConfigCat React SDK 초기화 시 `flagEvaluated` 이벤트를 구독하고 기능 플래그 평가를 Datadog에 보고하세요.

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

ConfigCat React SDK 초기화에 대한 자세한 내용은 ConfigCat [React SDK 문서][1]를 참조하세요.

### 사용자 지정 기능 플래그 관리 {% #custom-feature-flag-management %}

사용자 지정 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

기능 플래그가 평가될 때마다 다음 함수를 추가하여 기능 플래그 정보를 RUM으로 전송하세요.

   ```javascript
   DdRum.addFeatureFlagEvaluation(key, value);
   ```

### DevCycle 통합 {% #devcycle-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

DevCycle은 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 [DevCycle][2]에 티켓을 생성하세요.

### Eppo 통합 {% #eppo-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

아래 표시된 코드 스니펫을 사용하여 Eppo SDK를 초기화하고 기능 플래그 평가를 Datadog에 추가로 보고하는 할당 로거를 생성하세요.

Eppo SDK 초기화에 대한 자세한 내용은 [Eppo의 React Native SDK 문서][3]를 참조하세요.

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

### Flagsmith 통합 {% #flagsmith-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Flagsmith는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 Flagsmith에 티켓을 생성하세요.

### GrowthBook 통합 {% #growthbook-integration %}

GrowthBook SDK 초기화 시 `onFeatureUsage` 콜백을 사용하여 Datadog에 기능 플래그 평가를 보고하세요.

GrowthBook SDK 초기화에 대한 자세한 내용은 [GrowthBook React Native SDK 문서][4]를 참조하세요.

```javascript
const gb = new GrowthBook({
  ...,
  onFeatureUsage: (featureKey, result) => {
    DdRum.addFeatureFlagEvaluation(featureKey, result.value);
  },
});

gb.init();
```

### Kameleoon 통합 {% #kameleoon-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Kameleoon SDK를 생성 및 초기화한 후, `onEvent` 핸들러로 `Evaluation` 이벤트를 구독하세요.

SDK 초기화에 대한 자세한 내용은 [Kameleoon React Native SDK 문서][5]를 참조하세요.

```javascript
const { onEvent } = useInitialize();

onEvent(EventType.Evaluation, ({ featureKey, variation }) => {
  DdRum.addFeatureFlagEvaluation(featureKey, variation.key);
});
```

### LaunchDarkly 통합 {% #launchdarkly-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

LaunchDarkly는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 LaunchDarkly에 티켓을 제출하세요.

### Split 통합 {% #split-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Split SDK를 초기화하고 다음 코드 스니펫을 사용하여 Datadog에 기능 플래그 평가를 보고하는 노출 리스너를 생성하세요.

Split SDK 초기화에 대한 자세한 내용은 Split의 [React Native SDK 문서][6]를 참조하세요.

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

### Statsig 통합 {% #statsig-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Statsig는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 support@statsig.com에 문의하세요.

[1]: https://configcat.com/docs/sdk-reference/react
[2]: https://devcycle.com/contact/request-support
[3]: https://docs.geteppo.com/sdks/client-sdks/react-native
[4]: https://docs.growthbook.io/lib/react-native#step-1-configure-your-app
[5]: https://developers.kameleoon.com/feature-management-and-experimentation/web-sdks/react-js-sdk
[6]: https://help.split.io/hc/en-us/articles/4406066357901-React-Native-SDK#2-instantiate-the-sdk-and-create-a-new-split-client
