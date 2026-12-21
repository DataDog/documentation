### Amplitude インテグレーション {% #amplitude-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM(リアルユーザーモニタリング) を設定した](#set-up-rum-monitoring)ことを確認してください。

Amplitude はこのインテグレーションをサポートしていません。この機能をリクエストするには、Amplitude にチケットを作成します。

### ConfigCat インテグレーション {% #configcat-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

ConfigCat Dart SDK(ソフトウェア開発キット) を初期化する際、`flagEvaluated` イベントをサブスクライブし、フィーチャーフラグの評価を Datadog に報告します: 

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

ConfigCat Dart (Flutter) SDK の初期化に関する詳細については、ConfigCat の [Dart SDK ドキュメント][1]を参照してください。

### カスタムフィーチャーフラグ管理 {% #custom-feature-flag-management %}

カスタムフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

フィーチャーフラグが評価されるたびに、以下の関数を追加してフィーチャーフラグ情報を RUM に送信します: 

   ```dart
   DatadogSdk.instance.rum?.addFeatureFlagEvaluation(key, value);
   ```

### DevCycle インテグレーション {% #devcycle-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

DevCycle はこのインテグレーションをサポートしていません。この機能をリクエストするには、[DevCycle][2] にチケットを作成します。

### Eppo インテグレーション {% #eppo-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Eppo はこのインテグレーションをサポートしていません。この機能をリクエストするには、[Eppo にお問い合わせください][3]。

### Flagsmith インテグレーション {% #flagsmith-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Flagsmith はこのインテグレーションをサポートしていません。この機能をリクエストするには、Flagsmith にチケットを作成します。

### GrowthBook インテグレーション {% #growthbook-integration %}

GrowthBook SDK を初期化する際、`setFeatureUsageCallback` を呼び出して、フィーチャーフラグの評価を Datadog に報告します。

GrowthBook の SDK の初期化に関する詳細については、[GrowthBook の Flutter SDK ドキュメント][4]を参照してください。

```dart
final gbBuilder = GBSDKBuilderApp(...);
gbBuilder.setFeatureUsageCallback((featureKey, result) {
  DatadogSdk.instance.rum?.addFeatureFlagEvaluation(featureKey, result.value);
});
final gb = await gbBuilder.initialize();
```

### Kameleoon インテグレーション {% #kameleoon-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Kameleoon はこのインテグレーションをサポートしていません。product@kameleoon.com に連絡して、この機能をリクエストしてください。

### LaunchDarkly インテグレーション {% #launchdarkly-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

LaunchDarkly はこのインテグレーションをサポートしていません。この機能をリクエストするには、LaunchDarkly にチケットを作成します。

### Split インテグレーション {% #split-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

以下のコードスニペットを使用して、Split の SDK を初期化し、フィーチャーフラグの評価を Datadog に報告するインスペクターを作成します。

Split の SDK の初期化に関する詳細については、Split の [Flutter プラグインドキュメント][5]を参照してください。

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

### Statsig インテグレーション {% #statsig-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Statsig はこのインテグレーションをサポートしていません。support@statsig.com に連絡して、この機能をリクエストしてください。

[1]: https://configcat.com/docs/sdk-reference/dart
[2]: https://devcycle.com/contact/request-support
[3]: mailto:support@geteppo.com
[4]: https://docs.growthbook.io/lib/flutter#quick-usage
[5]: https://help.split.io/hc/en-us/articles/8096158017165-Flutter-plugin
