---
description: Node.js アプリケーション向けに Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドフィーチャーフラグ
- link: /tracing/trace_collection/dd_libraries/nodejs/
  tag: ドキュメント
  text: Node.js トレーシング
- link: /tracing/
  tag: ドキュメント
  text: アプリケーションパフォーマンスモニタリング (APM) について学ぶ
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: ガイド
  text: サーバーサイドフラグ評価メトリクスをセットアップする
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: ガイド
  text: フィーチャーフラグ用の APM トレースエンリッチメントをセットアップする
- link: /feature_flags/concepts/flag_graphs/
  tag: コンセプト
  text: フィーチャーフラググラフ
- link: /feature_flags/concepts/configuration_sources/
  tag: コンセプト
  text: サーバー SDK 構成ソース
title: Node.js フィーチャーフラグ
---
## 概要 {#overview}

Datadog Node.js SDK は、デフォルトで Datadog から直接フラグ構成を受け取り、ローカルでフラグを評価します。Datadog Agent は不要です。このプロバイダーは [OpenFeature][2] を実装しています。

## はじめに {#getting-started}

Node.js 22 以降と `dd-trace` 6.24.0 以降を使用します。`my-flag`という名前のブール値フラグを作成します。**Server** 配信チャネルを有効にし、対象環境でフラグを有効にします。

SDK をインストールします: 

```bash
npm install dd-trace@^6.24.0 @openfeature/server-sdk@~1.23.0
```

起動前にアプリケーションの API キーとフラグ環境を設定します: 

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。選択したサイトについては、以下を使用してください {{< region-param key="dd_site" code="true" >}}.

プロバイダーを登録し、フラグを評価します: 

```javascript
import tracer from 'dd-trace';
import { OpenFeature } from '@openfeature/server-sdk';

tracer.init();
await OpenFeature.setProviderAndWait(tracer.openfeature);
const enabled = await OpenFeature.getClient().getBooleanValue(
  'my-flag', false, { targetingKey: 'user-123' }
);
console.log(enabled);
```

この例を `app.mjs` などの ES モジュールとして実行します。CommonJS では、初期化コードを非同期関数内に記述します。

`tracer.openfeature` にアクセスすると、構成のポーリングが開始されます。新規セットアップの場合、Feature Flags の有効化やソース設定は不要です。既存の Agent セットアップについては、[既存の Remote Configuration セットアップを移行する][8]を参照してください。

## 初期化オプション {#initialization-options}

`setProviderAndWait` は初期構成を待機します。初期化に失敗した場合は、エラーを処理するか、アプリケーションの起動を失敗させます。構成が届くまで、評価では呼び出し元が指定したデフォルト値が返されます。

### 初期化前にデフォルト値を受け入れる {#accepting-default-values-before-initialization}

起動時の応答性が、最初の数件のリクエストに実際の値を返すことより重要な場合は、初期化を待たずに `setProvider` を呼び出せます。`setProvider` は同期処理のため、選択した構成ソースがバックグラウンドで読み込まれるまで、クライアントはデフォルト値を返します。

```javascript
OpenFeature.setProvider(tracer.openfeature);
const client = OpenFeature.getClient();

app.get('/my-endpoint', async (req, res) => {

  const flagKey = 'my-flag';
  const defaultValue = false;
  const evaluationContext = {
    targetingKey: req.session?.userID ?? 'unknown', // targetingKey is required context
    companyID: req.session?.companyID
  };

  // Note: evaluations are synchronous, but return a Promise type
  //       to follow the OpenFeature provider specifications
  const value = await client.getBooleanValue(flagKey, defaultValue, evaluationContext);

  if (value) {
    res.send('feature enabled!');
  } else {
    res.send('feature disabled!');
  }

});
```

### プロバイダーの初期化を待機する {#waiting-for-provider-initialization}

実際の構成データに基づいて評価しながらサーバーですぐにリクエストの受け付けを開始したい場合は、待機をリクエスト時まで遅らせることができます。初期化の Promise を保存し、各リクエストハンドラーでフラグを評価する前に、その完了を await します。初期化が完了する前に到着したリクエストは、完了するまで待機します。

```javascript
// Attach the catch once, at creation. This logs a failed initialization a
// single time and keeps the shared promise from rejecting on every request;
// evaluations return default values until the provider receives its first
// configuration.
const initializationPromise = OpenFeature.setProviderAndWait(tracer.openfeature)
  .catch((err) => {
    console.error('Datadog feature flag provider failed to initialize', err);
  });
const client = OpenFeature.getClient();

app.get('/my-endpoint', async (req, res) => {

  const flagKey = 'my-flag';
  const defaultValue = false;
  const evaluationContext = {
    targetingKey: req.session?.userID ?? 'unknown', // targetingKey is required context
    companyID: req.session?.companyID
  };

  // Wait for initialization if necessary. The promise is already handled
  // above, so awaiting it here never throws, even if initialization failed.
  await initializationPromise;

  // Note: evaluations are synchronous, but return a Promise type
  //       to follow the OpenFeature provider specifications
  const value = await client.getBooleanValue(flagKey, defaultValue, evaluationContext);

  if (value) {
    res.send('feature enabled!');
  } else {
    res.send('feature disabled!');
  }

});
```

## 評価コンテキストを設定する {#set-the-evaluation-context}

フラグのターゲティング対象となるユーザーやエンティティを識別するために、評価コンテキストを使用します。コンテキストをクライアントメソッドに渡すか、`OpenFeature.setContext` を使用して共有コンテキストを設定します。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキストの属性は、文字列、数値、ブール値などのフラットなプリミティブ値である必要があります。ネストされたオブジェクトや配列はサポートされておらず、エクスポージャーデータが破棄される可能性があるため、渡さないでください。</div>

## フラグを評価する {#evaluate-flags}

[はじめに](#getting-started)で `OpenFeature` クライアントを作成した後、アプリケーション全体でフラグを評価します。フラグの評価にはローカルにキャッシュされたデータが使用されるため、フラグを評価する際にネットワークリクエストは発生しません。

各フラグは _キー_ (一意の文字列) で識別され、期待される型の値を返す _型付きゲッター_で評価できます。フラグが存在しない場合や評価できない場合、SDK は指定されたデフォルト値を返します。

### ブール値フラグ{#boolean-flags}

オン/オフや真/偽の条件を表すフラグには `getBooleanValue()` を使用します。必要に応じて、特定のターゲティングルールに適用するコンテキストを設定します。

```javascript
const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID
};

const isNewCheckoutEnabled = await client.getBooleanValue(
    'new-checkout-flow', // flag key
    false, // default value
    evaluationContext, // context
);

if (isNewCheckoutEnabled) {
    showNewCheckoutFlow();
} else {
    showLegacyCheckout();
}
```

### 文字列フラグ{#string-flags}

複数のバリアントや構成文字列から選択するフラグには `getStringValue()` を使用します。例: 

```javascript
const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID
};

const searchAlgorithm = await client.getStringValue(
  'search-algorithm', // flag key
  'basic', // default value
  evaluationContext,
);

switch (searchAlgorithm) {
  case 'basic':
      return basicSearch(query);
  case 'fuzzy':
      return fuzzySearch(query);
  case 'semantic':
      return semanticSearch(query);
  default:
      return basicSearch(query);
}
```

### 数値フラグ{#number-flags}

数値フラグには `getNumberValue()` を使用します。これは、制限、パーセンテージ、乗数などの数値パラメータに機能が依存する場合に適しています: 

```javascript
const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID,
};

const maxItems = await client.getNumberValue(
    'max-cart-items', // flag key
    20, // default value
    evaluationContext,
);

const priceMultiplier = await client.getNumberValue(
    'pricing-multiplier', // flag key
    1.3, // default value
    evaluationContext,
);
```

### オブジェクトフラグ{#object-flags}

構造化された JSON データには `getObjectValue()` を使用します。このメソッドは、プリミティブ値、配列、辞書を表すことができる `object` を返します。オブジェクトフラグは、複数のプロパティをまとめて提供する必要がある場合に便利です。

```javascript
const defaultConfig = {
  color: '#00A3FF',
  fontSize: 14,
};

const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID,
};

const config = await client.getObjectValue('ui-config', defaultConfig, evaluationContext);
```

### フラグ評価の詳細{#flag-evaluation-details}

フラグ値以外の情報が必要な場合は、`get<Type>Details` 関数を使用します。これらのメソッドは、評価された値と、その評価を説明するメタデータの両方を返します。

* `getBooleanDetails() -> Promise<EvaluationDetails<boolean>>`
* `getStringDetails() -> Promise<EvaluationDetails<string>>`
* `getNumberDetails() -> Promise<EvaluationDetails<number>>`
* `getObjectDetails() -> Promise<EvaluationDetails<JsonValue>>`

例: 

```javascript
const details = await client.getStringDetails('paywall-layout', 'control', evaluationContext);

console.log(details.value);        // Evaluated value (for example: "A", "B", or "control")
console.log(details.variant);      // Variant name, if applicable
console.log(details.reason);       // Description of why this value was chosen (for example: "TARGETING_MATCH")
console.log(details.errorCode);    // The error that occurred during evaluation, if any
console.log(details.errorMessage); // A more detailed message of the error that occurred, if any
console.log(details.flagMetadata); // Additional information about the evaluation
```

## 独自のデータストアにエクスポージャーを記録する{#record-exposures-in-your-own-data-store}

`dd-trace/openfeature/exposure-hook` の `ExposureHook` を使用して、独自のログ、データウェアハウス、または分析パイプラインにエクスポージャーを記録します。各フラグ評価の後、プロバイダーが Datadog 向けに使用するものと同じエクスポージャー判定を渡して、ユーザーのコードを呼び出します。Datadog へのエクスポージャーの送信を停止するには、`DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` を設定します。SDK の最低要件とその他の詳細については、[独自のデータストアにフィーチャーフラグのエクスポージャーを記録する][13]を参照してください。

## 高度な設定{#advanced-configuration}

ソースの選択と運用設定については、[サーバー SDK 構成ソース][6]を正式なリファレンスとして参照します: 

- [エージェントレス配信を構成する][9] (ポーリング、リクエストタイムアウト、エンドポイントの設定を含む)
- 高度なテスト、ローカル開発、またはオペレーターが管理するプロキシには、[カスタムのエージェントレスエンドポイントを使用する][7]
- Remote Configuration を通じて構成を受信するには、[Agent 配信を使用する][10]
- Agent 配信を使用する場合は、[アプリケーションより先に Agent を起動する][12]
- [既存の Remote Configuration セットアップを移行する][8]とともに、非推奨の `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` 設定を削除する

エージェントレス配信では、互換性のあるローカルテレメトリリレーが利用可能な場合、Node.js はそれを使用します。互換性のあるリレーが利用できない場合は、実験エクスポージャーイベントを直接送信します。Agent を使用しないサーバーレス環境では、[`serverless-init`][11] をローカルテレメトリリレーとして使用できます。

`feature_flag.evaluations` メトリクスでは、[サーバーサイドフラグ評価メトリクス][4]ガイドに記載された別個の OTLP セットアップを使用します。これには、サポートされている Agent またはサーバーレステレメトリレシーバーが必要です。利用可能なグラフについて詳しくは、[フィーチャーフラググラフ][5]を参照してください。

## 評価イベントとプライバシー{#evaluation-events-and-privacy}

`dd-trace` の 6.x 系では、6.20.0 以降のバージョンでプロバイダーがデフォルトで集計済みのフラグ評価イベントを送信します。5.x 系では、バージョン 5.131.0 以降を使用します。エージェントレスモードでは、ローカルリレーを使用し、利用できない場合は直接送信にフォールバックします。これらのイベントのみを無効にするには、`DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` を設定します。ターゲティングキーのハッシュ化、コンテキストの収集、Node.js のバンドル要件については、[サーバーサイド評価イベントとプライバシー][14]を参照してください。

## テスト{#testing}

実際の `tracer.openfeature` プロバイダーを使用して専用の Datadog テスト環境でテストするか、OpenFeature の `TypedInMemoryProvider` に置き換えてテストコード内でフラグ値を直接制御できます。このセクションでは、テストを外部環境から隔離し、オフラインで実行できるインメモリ方式について説明します。`TypedInMemoryProvider`には`@openfeature/server-sdk`が同梱されているため、追加の依存関係は不要です。

インメモリプロバイダーを使用する場合は、置き換え対象の動作にあたる `tracer.init()` の呼び出しや `tracer.openfeature` のプロバイダーへの設定を行わないでください。

OpenFeature API(アプリケーションプログラミングインターフェース) は、Node.js プロセスごとに 1 つのシングルトンです。あるテストファイルの状態が次のファイルに引き継がれないように、`afterAll` で `OpenFeature.close()` または `OpenFeature.clearProviders()` を使用してリセットします。

```javascript
// flags.test.js
import { beforeAll, beforeEach, afterAll, expect, test } from 'vitest';
import { OpenFeature, TypedInMemoryProvider } from '@openfeature/server-sdk';

const flags = {
  'new-checkout-flow': {
    variants: { on: true, off: false },
    defaultVariant: 'off',
    disabled: false,
    contextEvaluator: (ctx) => (ctx.companyID === 'beta-co' ? 'on' : 'off'),
  },
};

let provider;

beforeAll(async () => {
  provider = new TypedInMemoryProvider(flags);
  await OpenFeature.setProviderAndWait(provider);
});

beforeEach(() => {
  // Reset flag state between tests to prevent cross-test pollution.
  provider.putConfiguration(flags);
});

afterAll(async () => {
  await OpenFeature.close();
});

test('beta company sees new checkout', async () => {
  const client = OpenFeature.getClient();
  const value = await client.getBooleanValue('new-checkout-flow', false, {
    targetingKey: 'user-1',
    companyID: 'beta-co',
  });
  expect(value).toBe(true);
});

test('non-beta company falls back to default', async () => {
  const client = OpenFeature.getClient();
  const details = await client.getBooleanDetails('new-checkout-flow', false, {
    targetingKey: 'user-2',
    companyID: 'acme',
  });
  expect(details.value).toBe(false);
  expect(details.variant).toBe('off');
});
```

上記のコードスニペットは、ESM(ECMAScript Modules) をファーストクラスでサポートしている Vitest を使用しています。同じパターンは Jest でも機能しますが、Jest ユーザーのプロジェクトが ESM の場合、`--experimental-vm-modules` が必要になることがあります。非ジェネリックの `InMemoryProvider` エクスポートは非推奨のため、`TypedInMemoryProvider` の使用を推奨します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/
[2]: https://openfeature.dev/
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /ja/feature_flags/concepts/flag_graphs/
[6]: /ja/feature_flags/concepts/configuration_sources/
[7]: /ja/feature_flags/concepts/configuration_sources/#use-a-custom-agentless-endpoint
[8]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /ja/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[10]: /ja/feature_flags/concepts/configuration_sources/#use-agent-remote-configuration
[11]: /ja/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[12]: /ja/feature_flags/concepts/configuration_sources/#agent-availability
[13]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/
[14]: /ja/feature_flags/guide/server_evaluation_events/