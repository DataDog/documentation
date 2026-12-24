### Amplitude インテグレーション {% #amplitude-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM (リアルユーザーモニタリング) を設定した](#set-up-rum-monitoring)ことを確認してください。

Amplitude の SDK (ソフトウェア開発キット) を初期化し、以下のコードスニペットを使用してフィーチャーフラグの評価を Datadog に報告するインスペクターを作成します。

Amplitude の SDK の初期化に関する詳細については、Amplitude の [iOS SDK ドキュメント][1]を参照してください。

```swift
  class DatadogExposureTrackingProvider : ExposureTrackingProvider {
    func track(exposure: Exposure) {
      // Send the feature flag when Amplitude reports the exposure
      if let variant = exposure.variant {
        RUMMonitor.shared().addFeatureFlagEvaluation(name: exposure.flagKey, value: variant)
      }
    }
  }

  // In initialization:
  let config = ExperimentConfigBuilder()
    .exposureTrackingProvider(DatadogExposureTrackingProvider())
    .build()
```

### ConfigCat インテグレーション {% #configcat-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

ConfigCat Swift iOS SDK を初期化する際、`flagEvaluated` イベントをサブスクライブし、フィーチャーフラグの評価を Datadog に報告します: 

```swift
  let client = ConfigCatClient.get(sdkKey: "#YOUR-SDK-KEY#") { options in
    options.hooks.addOnFlagEvaluated { details in
        RUMMonitor.shared().addFeatureFlagEvaluation(name: details.key, value: details.value)
    }
  }
```

ConfigCat Swift (iOS) SDK の初期化に関する詳細については、ConfigCat の [Swift iOS SDK ドキュメント][2]を参照してください。

### カスタムフィーチャーフラグ管理 {% #custom-feature-flag-management %}

カスタムフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

フィーチャーフラグが評価されるたびに、以下の関数を追加してフィーチャーフラグ情報を RUM に送信します: 

   ```swift
   RUMMonitor.shared().addFeatureFlagEvaluation(name: key, value: value)
   ```

### DevCycle インテグレーション {% #devcycle-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

DevCycle はこのインテグレーションをサポートしていません。この機能をリクエストするには、[DevCycle][3] でチケットを作成します。

### Eppo インテグレーション {% #eppo-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Eppo の SDK を初期化し、以下のコードスニペットを使用して、フィーチャーフラグの評価を Datadog にも報告するアサインメントロガーを作成します。

Eppo の SDK の初期化に関する詳細については、[Eppo の iOS SDK ドキュメント][4]を参照してください。

```swift
func IAssignmentLogger(assignment: Assignment) {
  RUMMonitor.shared().addFeatureFlagEvaluation(name: assignment.featureFlag, value: assignment.variation)
}

let eppoClient = EppoClient(apiKey: "mock-api-key", assignmentLogger: IAssignmentLogger)
```

### Flagsmith インテグレーション {% #flagsmith-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Flagsmith はこのインテグレーションをサポートしていません。この機能をリクエストするには、Flagsmith でチケットを作成します。

### GrowthBook インテグレーション {% #growthbook-integration %}

GrowthBook はこのインテグレーションをサポートしていません。この機能をリクエストするには、GrowthBook にお問い合わせください。

### Kameleoon インテグレーション {% #kameleoon-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Kameleoon はこのインテグレーションをサポートしていません。この機能をリクエストするには、product@kameleoon.com までご連絡ください。

### LaunchDarkly インテグレーション {% #launchdarkly-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

LaunchDarkly はこのインテグレーションをサポートしていません。この機能をリクエストするには、LaunchDarkly でチケットを作成します。

### Split インテグレーション {% #split-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

以下のコードスニペットを使用して、Split の SDK を初期化し、フィーチャーフラグの評価を Datadog に報告するインスペクターを作成します。

Split の SDK の初期化に関する詳細については、Split の [iOS SDK ドキュメント][5]を参照してください。

```swift
  let config = SplitClientConfig()
  // Send the feature flag when Split reports the impression
  config.impressionListener = { impression in
      if let feature = impression.feature,
          let treatment = impression.treatment {
          RUMMonitor.shared().addFeatureFlagEvaluation(name: feature, value: treatment)
      }
  }
```

### Statsig インテグレーション {% #statsig-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Statsig はこのインテグレーションをサポートしていません。この機能をリクエストするには、support@statsig.com までご連絡ください。

[1]: https://www.docs.developers.amplitude.com/experiment/sdks/ios-sdk/
[2]: https://configcat.com/docs/sdk-reference/ios
[3]: https://devcycle.com/contact/request-support
[4]: https://docs.geteppo.com/sdks/client-sdks/ios
[5]: https://help.split.io/hc/en-us/articles/360020401491-iOS-SDK
