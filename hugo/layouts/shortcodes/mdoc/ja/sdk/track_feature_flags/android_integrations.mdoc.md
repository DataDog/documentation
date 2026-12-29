### Amplitude インテグレーション {% #amplitude-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM (リアルユーザーモニタリング) を設定した](#set-up-rum-monitoring)ことを確認してください。

Amplitude の SDK (ソフトウェア開発キット) を初期化し、以下のコードスニペットを使用してフィーチャーフラグの評価を Datadog に報告するインスペクターを作成します。

Amplitude の SDK の初期化に関する詳細については、Amplitude の [Android SDK ドキュメント][1]を参照してください。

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

### ConfigCat インテグレーション {% #configcat-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

ConfigCat Android SDK を初期化する際は、`flagEvaluated` イベントをサブスクライブし、フィーチャーフラグの評価を Datadog に報告します。

```java
ConfigCatClient client = ConfigCatClient.get("#YOUR-SDK-KEY#", options -> {
  options.hooks().addOnFlagEvaluated(details -> {
      GlobalRumMonitor.get().addFeatureFlagEvaluation(details.key, details.value);
  });
});
```

ConfigCat Android SDK の初期化に関する詳細については、ConfigCat の [Android SDK ドキュメント][2]を参照してください。

### カスタムフィーチャーフラグ管理 {% #custom-feature-flag-management %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

フィーチャーフラグが評価されるたびに、以下の関数を追加してフィーチャーフラグ情報を RUM に送信します。

   ```kotlin
   GlobalRumMonitor.get().addFeatureFlagEvaluation(key, value);
   ```

### DevCycle インテグレーション {% #devcycle-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

DevCycle はこのインテグレーションをサポートしていません。この機能をリクエストするには、[DevCycle][3] でチケットを作成します。

### Eppo インテグレーション {% #eppo-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Eppo の SDK を初期化し、以下のコードスニペットを使用してフィーチャーフラグの評価を Datadog にも報告するアサインメントロガーを作成します。

Eppo の SDK の初期化に関する詳細については、[Eppo の Android SDK ドキュメント][4]を参照してください。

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

### Flagsmith インテグレーション {% #flagsmith-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Flagsmith はこのインテグレーションをサポートしていません。この機能をリクエストするには、Flagsmith でチケットを作成します。

### GrowthBook インテグレーション {% #growthbook-integration %}

GrowthBook SDK を初期化する際は、`setFeatureUsageCallback` を呼び出してフィーチャーフラグの評価を Datadog に報告します。

GrowthBook の SDK の初期化に関する詳細については、[GrowthBook の Android SDK ドキュメント][5]を参照してください。

```kotlin
val gbBuilder = GBSDKBuilder(...)

gbBuilder.setFeatureUsageCallback { featureKey, result ->
  GlobalRumMonitor.get().addFeatureFlagEvaluation(featureKey, result.value);
}

val gb = gbBuilder.initialize()
```

### Kameleoon インテグレーション {% #kameleoon-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Kameleoon はこのインテグレーションをサポートしていません。この機能をリクエストするには、product@kameleoon.com までお問い合わせください。

### LaunchDarkly インテグレーション {% #launchdarkly-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

LaunchDarkly はこのインテグレーションをサポートしていません。この機能をリクエストするには、LaunchDarkly でチケットを作成します。

### Split インテグレーション {% #split-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

以下のコードスニペットを使用して、Split の SDK を初期化し、フィーチャーフラグの評価を Datadog に報告するインスペクターを作成します。

Split の SDK の初期化に関する詳細については、Split の [Android SDK ドキュメント][6]を参照してください。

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

### Statsig インテグレーション {% #statsig-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Statsig はこのインテグレーションをサポートしていません。この機能をリクエストするには、support@statsig.com までお問い合わせください。

[1]: https://www.docs.developers.amplitude.com/experiment/sdks/android-sdk/
[2]: https://configcat.com/docs/sdk-reference/android
[3]: https://devcycle.com/contact/request-support
[4]: https://docs.geteppo.com/sdks/client-sdks/android
[5]: https://docs.growthbook.io/lib/kotlin#quick-usage
[6]: https://help.split.io/hc/en-us/articles/360020343291-Android-SDK
