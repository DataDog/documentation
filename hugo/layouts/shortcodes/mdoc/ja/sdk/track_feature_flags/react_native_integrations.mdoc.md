### Amplitude インテグレーション {% #amplitude-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM(リアルユーザーモニタリング) モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

Amplitude インテグレーションは React Native SDK(ソフトウェア開発キット) では利用できません。

### ConfigCat インテグレーション {% #configcat-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

ConfigCat React SDK を初期化する際は、`flagEvaluated` イベントをサブスクライブし、フィーチャーフラグの評価を Datadog に報告します:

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

ConfigCat React SDK の初期化について詳しくは、ConfigCat の [React SDK ドキュメント][1]を参照します。

### カスタムフィーチャーフラグ管理 {% #custom-feature-flag-management %}

カスタムフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

フィーチャーフラグが評価されるたびに、以下の関数を追加してフィーチャーフラグ情報を RUM に送信します:

   ```javascript
   DdRum.addFeatureFlagEvaluation(key, value);
   ```

### DevCycle インテグレーション {% #devcycle-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

DevCycle はこのインテグレーションをサポートしていません。この機能をリクエストするには、[DevCycle][2] でチケットを作成します。

### Eppo インテグレーション {% #eppo-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

Eppo の SDK を初期化し、以下のコードスニペットを使用して、フィーチャーフラグの評価も Datadog に報告するアサインメントロガーを作成します。

Eppo の SDK の初期化について詳しくは、[Eppo の React Native SDK ドキュメント][3]を参照します。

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

### Flagsmith インテグレーション {% #flagsmith-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

Flagsmith はこのインテグレーションをサポートしていません。この機能をリクエストするには、Flagsmith でチケットを作成します。

### GrowthBook インテグレーション {% #growthbook-integration %}

GrowthBook SDK を初期化する際は、`onFeatureUsage` コールバックを使用して、フィーチャーフラグの評価を Datadog に報告します。

GrowthBook の SDK の初期化について詳しくは、[GrowthBook の React Native SDK ドキュメント][4]を参照します。

```javascript
const gb = new GrowthBook({
  ...,
  onFeatureUsage: (featureKey, result) => {
    DdRum.addFeatureFlagEvaluation(featureKey, result.value);
  },
});

gb.init();
```

### Kameleoon インテグレーション {% #kameleoon-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

Kameleoon SDK を作成して初期化したら、`onEvent` ハンドラーを使用して `Evaluation` イベントをサブスクライブします。

SDK の初期化について詳しくは、[Kameleoon React Native SDK ドキュメント][5]を参照します。

```javascript
const { onEvent } = useInitialize();

onEvent(EventType.Evaluation, ({ featureKey, variation }) => {
  DdRum.addFeatureFlagEvaluation(featureKey, variation.key);
});
```

### LaunchDarkly インテグレーション {% #launchdarkly-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

LaunchDarkly はこのインテグレーションをサポートしていません。この機能をリクエストするには、LaunchDarkly でチケットを作成します。

### Split インテグレーション {% #split-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

Split の SDK を初期化し、以下のコードスニペットを使用して、フィーチャーフラグの評価を Datadog に報告するインプレッションリスナーを作成します:

Split の SDK の初期化について詳しくは、Split の [React Native SDK ドキュメント][6]を参照します。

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

### Statsig インテグレーション {% #statsig-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定済みである](#set-up-rum-monitoring)ことを確認してください。

Statsig はこのインテグレーションをサポートしていません。この機能をリクエストするには、support@statsig.com までお問い合わせください。

[1]: https://configcat.com/docs/sdk-reference/react
[2]: https://devcycle.com/contact/request-support
[3]: https://docs.geteppo.com/sdks/client-sdks/react-native
[4]: https://docs.growthbook.io/lib/react-native#step-1-configure-your-app
[5]: https://developers.kameleoon.com/feature-management-and-experimentation/web-sdks/react-js-sdk
[6]: https://help.split.io/hc/en-us/articles/4406066357901-React-Native-SDK#2-instantiate-the-sdk-and-create-a-new-split-client
