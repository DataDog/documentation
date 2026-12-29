### Amplitude 통합 {% #amplitude-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Amplitude는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 Amplitude에 티켓을 생성하세요.

### ConfigCat 통합 {% #configcat-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

ConfigCat Dart SDK 초기화 시 `flagEvaluated` 이벤트를 구독하고 기능 플래그 평가를 Datadog에 보고하세요.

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

ConfigCat Dart(Flutter) SDK 초기화에 대한 자세한 내용은 ConfigCat [Dart SDK 문서][1]를 참조하세요.

### 사용자 지정 기능 플래그 관리 {% #custom-feature-flag-management %}

사용자 지정 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

기능 플래그가 평가될 때마다 다음 함수를 추가하여 기능 플래그 정보를 RUM으로 전송하세요.

   ```dart
   DatadogSdk.instance.rum?.addFeatureFlagEvaluation(key, value);
   ```

### DevCycle 통합 {% #devcycle-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

DevCycle은 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 [DevCycle][2]에 티켓을 생성하세요.

### Eppo 통합 {% #eppo-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Eppo는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 [Eppo에 문의][3]하세요.

### Flagsmith 통합 {% #flagsmith-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Flagsmith는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 Flagsmith에 티켓을 생성하세요.

### GrowthBook 통합 {% #growthbook-integration %}

GrowthBook SDK 초기화 시 `setFeatureUsageCallback`을 호출하여 Datadog에 기능 플래그 평가를 보고하세요.

GrowthBook SDK 초기화에 대한 자세한 내용은 [GrowthBook Flutter SDK 문서][4]를 참조하세요.

```dart
final gbBuilder = GBSDKBuilderApp(...);
gbBuilder.setFeatureUsageCallback((featureKey, result) {
  DatadogSdk.instance.rum?.addFeatureFlagEvaluation(featureKey, result.value);
});
final gb = await gbBuilder.initialize();
```

### Kameleoon 통합 {% #kameleoon-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Kameleoon은 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 product@kameleoon.com으로 문의하세요.

### LaunchDarkly 통합 {% #launchdarkly-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

LaunchDarkly는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 LaunchDarkly에 티켓을 제출하세요.

### Split 통합 {% #split-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Split SDK를 초기화하고 아래 코드 스니펫을 사용하여 Datadog에 기능 플래그 평가를 보고하는 인스펙터를 생성하세요.

Split SDK 초기화에 대한 자세한 내용은 Split의 [Flutter 플러그인 문서][5]를 참조하세요.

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

### Statsig 통합 {% #statsig-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Statsig는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 support@statsig.com에 문의하세요.

[1]: https://configcat.com/docs/sdk-reference/dart
[2]: https://devcycle.com/contact/request-support
[3]: mailto:support@geteppo.com
[4]: https://docs.growthbook.io/lib/flutter#quick-usage
[5]: https://help.split.io/hc/en-us/articles/8096158017165-Flutter-plugin
