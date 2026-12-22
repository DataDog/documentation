### Amplitude インテグレーション {% #amplitude-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM(リアルユーザーモニタリング) モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Amplitude の SDK(ソフトウェア開発キット) を初期化し、以下のコードスニペットを使用してフィーチャーフラグの評価を Datadog に報告するエクスポージャーリスナーを作成します: 

Amplitude の SDK の初期化について詳しくは、Amplitude の [JavaScript SDK ドキュメント][1] を参照します。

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

### ConfigCat インテグレーション {% #configcat-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

ConfigCat Javascript SDK を初期化する際は、`flagEvaluated` イベントをサブスクライブし、フィーチャーフラグの評価を Datadog に報告します。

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

ConfigCat Javascript SDK の初期化について詳しくは、ConfigCat の [JavaScript SDK ドキュメント][2] を参照します。

### カスタムフィーチャーフラグ管理 {% #custom-feature-flag-management %}

カスタムフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

フィーチャーフラグが評価されるたびに、以下の関数を追加してフィーチャーフラグ情報を RUM に送信します: 

```javascript
datadogRum.addFeatureFlagEvaluation(key, value);
```

### DevCycle インテグレーション {% #devcycle-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

DevCycle の SDK を初期化して `variableEvaluated` イベントをサブスクライブし、すべての変数評価 `variableEvaluated:*` と特定の変数評価 `variableEvaluated:my-variable-key` のどちらをサブスクライブするか選択します。

DevCycle の SDK の初期化について詳しくは [DevCycle の JavaScript SDK ドキュメント][3] を、DevCycle のイベントシステムについて詳しくは [DevCycle の SDK イベントドキュメント][4] を参照します。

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

### Eppo インテグレーション {% #eppo-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Eppo の SDK を初期化し、以下のコードスニペットを使用してフィーチャーフラグの評価を Datadog にも報告するアサインメントロガーを作成します。

Eppo の SDK の初期化について詳しくは、[Eppo の JavaScript SDK ドキュメント][5] を参照します。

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

### Flagsmith インテグレーション {% #flagsmith-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

以下のコードスニペットを使用し、フィーチャーフラグの評価を Datadog に報告する `datadogRum` オプションを指定して Flagsmith の SDK を初期化します。

   必要に応じて、`datadogRum.setUser()` を通じて Flagsmith の特性を Datadog に送信するようにクライアントを設定できます。Flagsmith の SDK の初期化について詳しくは、[Flagsmith の JavaScript SDK ドキュメント][6] を参照します。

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

### GrowthBook インテグレーション {% #growthbook-integration %}

GrowthBook SDK を初期化する際は、`onFeatureUsage` コールバックを使用してフィーチャーフラグの評価を Datadog に報告します。

GrowthBook の SDK の初期化について詳しくは、[GrowthBook の JavaScript SDK ドキュメント][7] を参照します。

```javascript
const gb = new GrowthBook({
  ...,
  onFeatureUsage: (featureKey, result) => {
    datadogRum.addFeatureFlagEvaluation(featureKey, result.value);
  },
});

gb.init();
```

### Kameleoon インテグレーション {% #kameleoon-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Kameleoon SDK を作成して初期化した後、`Evaluation` イベントを `onEvent` ハンドラーでサブスクライブします。

SDK について詳しくは、[Kameleoon JavaScript SDK ドキュメント][8] を参照します。

```javascript
client.onEvent(EventType.Evaluation, ({ featureKey, variation }) => {
  datadogRum.addFeatureFlagEvaluation(featureKey, variation.key);
});
```

### LaunchDarkly インテグレーション {% #launchdarkly-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

LaunchDarkly の SDK を初期化し、以下のコードスニペットを使用してフィーチャーフラグの評価を Datadog に報告するインスペクターを作成します。

 LaunchDarkly の SDK の初期化について詳しくは、[LaunchDarkly の JavaScript SDK ドキュメント][9] を参照します。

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

### Split インテグレーション {% #split-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

Split の SDK を初期化し、以下のコードスニペットを使用してフィーチャーフラグの評価を Datadog に報告するインプレッションリスナーを作成します: 

Split の SDK の初期化について詳しくは、Split の [JavaScript SDK ドキュメント][10] を参照します。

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

### Statsig インテグレーション {% #statsig-integration %}

このフィーチャーフラグインテグレーションを初期化する前に、[RUM モニタリングを設定した](#set-up-rum-monitoring)ことを確認してください。

`statsig.initialize` を使用して Statsig の SDK を初期化します。

1. Browser RUM SDK のバージョンを 4.25.0 以降に更新します。
2. Statsig の SDK (`>= v4.34.0`) を初期化し、以下に示すように `gateEvaluationCallback` オプションを実装します: 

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
