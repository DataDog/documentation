### Amplitude 통합 {% #amplitude-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Amplitude SDK를 초기화하고 아래 코드 스니펫을 사용하여 Datadog에 기능 플래그 평가를 보고하는 인스펙터를 만듭니다.

Amplitude SDK 초기화에 대한 자세한 내용은 Amplitude의 [Android SDK 문서][1]를 참조하세요.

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

### ConfigCat 통합 {% #configcat-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

ConfigCat Android SDK 초기화 시 `flagEvaluated` 이벤트를 구독하고 기능 플래그 평가를 Datadog에 보고하세요.

```java
ConfigCatClient client = ConfigCatClient.get("#YOUR-SDK-KEY#", options -> {
  options.hooks().addOnFlagEvaluated(details -> {
      GlobalRumMonitor.get().addFeatureFlagEvaluation(details.key, details.value);
  });
});
```

ConfigCat Android SDK 초기화에 대한 자세한 내용은 ConfigCat [Android SDK 문서][2]를 참조하세요.

### 사용자 지정 기능 플래그 관리 {% #custom-feature-flag-management %}

사용자 지정 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

기능 플래그가 평가될 때마다 다음 함수를 추가하여 기능 플래그 정보를 RUM으로 전송하세요.

   ```kotlin
   GlobalRumMonitor.get().addFeatureFlagEvaluation(key, value);
   ```

### DevCycle 통합 {% #devcycle-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

DevCycle은 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 [DevCycle][3]에 티켓을 생성하세요.

### Eppo 통합 {% #eppo-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

아래 표시된 코드 스니펫을 사용하여 Eppo SDK를 초기화하고 기능 플래그 평가를 Datadog에 추가로 보고하는 할당 로거를 생성하세요.

Eppo SDK 초기화에 대한 자세한 내용은 [Eppo Android SDK 문서][4]를 참조하세요.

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

### Flagsmith 통합 {% #flagsmith-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Flagsmith는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 Flagsmith에 티켓을 생성하세요.

### GrowthBook 통합 {% #growthbook-integration %}

GrowthBook SDK 초기화 시 `setFeatureUsageCallback`을 호출하여 Datadog에 기능 플래그 평가를 보고하세요.

GrowthBook SDK 초기화에 대한 자세한 내용은 [GrowthBook Android SDK 문서][5]를 참조하세요.

```kotlin
val gbBuilder = GBSDKBuilder(...)

gbBuilder.setFeatureUsageCallback { featureKey, result ->
  GlobalRumMonitor.get().addFeatureFlagEvaluation(featureKey, result.value);
}

val gb = gbBuilder.initialize()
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

Split SDK 초기화에 대한 자세한 내용은 Split [Android SDK 문서][6]를 참조하세요.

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

### Statsig 통합 {% #statsig-integration %}

이 기능 플래그 통합을 초기화하기 전에 [RUM 모니터링 설정](#set-up-rum-monitoring)을 완료했는지 확인하세요.

Statsig는 이 통합을 지원하지 않습니다. 이 기능을 요청하려면 support@statsig.com에 문의하세요.

[1]: https://www.docs.developers.amplitude.com/experiment/sdks/android-sdk/
[2]: https://configcat.com/docs/sdk-reference/android
[3]: https://devcycle.com/contact/request-support
[4]: https://docs.geteppo.com/sdks/client-sdks/android
[5]: https://docs.growthbook.io/lib/kotlin#quick-usage
[6]: https://help.split.io/hc/en-us/articles/360020343291-Android-SDK
