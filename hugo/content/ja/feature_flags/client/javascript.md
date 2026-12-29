---
description: ブラウザ JavaScript アプリケーション用に Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドのフィーチャーフラグ
- link: https://openfeature.dev/docs/reference/sdks/client/web/
  tag: OpenFeature
  text: OpenFeature Web SDK
- link: /real_user_monitoring/application_monitoring/browser/
  tag: ドキュメント
  text: Browser Monitoring
- link: /feature_flags/browser_developer_extension/
  tag: ドキュメント
  text: Browser Developer Extension
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: ガイド
  text: フィーチャーフラグ SDK トラフィックのプロキシ
- link: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
  tag: ドキュメント
  text: ブラウザでのルールベースの評価
title: JavaScript Feature Flags
---
## 概要 {#overview}

このページでは、Datadog Feature Flags SDK を使用してブラウザ JavaScript アプリケーションをインストルメントする方法を説明します。Datadog Feature Flags を使用すると、アプリ内で機能を利用できるかどうかをリモートで制御し、安全に実験を行い、新しいエクスペリエンスを確実に提供できます。

JavaScript 用の Datadog Feature Flags SDK は、フィーチャーフラグ管理のオープン標準である [OpenFeature][1] に基づいています。このガイドでは、SDK のインストール、Datadog プロバイダーの設定、アプリケーションでのフラグの評価方法を説明します。

## インストール {#installation}

お好みのパッケージマネージャーを使用して、Datadog OpenFeature プロバイダーと OpenFeature Web SDK をインストールします:

{{< tabs >}}
{{% tab "npm" %}}
{{< code-block lang="bash" >}}
npm install @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "yarn" %}}
{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "pnpm" %}}
{{< code-block lang="bash" >}}
pnpm add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## プロバイダーの選択 {#choose-a-provider}

**ほとんどのアプリケーションでは `DatadogProvider` を使用します。**これは、事前計算された割り当てを取得し、評価コンテキストが変わったときに更新された割り当てを取得して、組み込みのテレメトリを管理します。このページのセットアップと例では、このプロバイダーを使用します。

`DatadogCoreProvider`は、アプリケーションが構成の配信と更新を制御するための、高度な OpenFeature 互換の代替手段です。また、新しい割り当てを取得せずに、コンテキストが変わってもローカルでルールを評価できます。構成の取得や追跡フックのインストールは行いません。[高度な設定: アプリケーション管理の構成](#advanced-application-managed-configuration)を参照します。

セッション中にコンテキストが繰り返し変わる場合は、`DatadogCoreProvider` を使用し、[ルールを一度読み込み、変化するコンテキストで評価する][6] の手順に従います。初回のルール取得とその後の更新は、[Monthly Flag Configuration Requests (MFCR)][5] にカウントされますが、ローカルでのコンテキスト変更はカウントされません。

`DatadogProvider`は、カスタムの Fetch 動作と初期の事前計算済みフォールバックデータをサポートしていますが、これらの用途だけで高度なプロバイダーが必要になるわけではありません。

## プロバイダーを初期化する{#initialize-the-provider}

Datadog の認証情報を使用して `DatadogProvider` インスタンスを作成します。ライブの Browser Feature Flags の構成には、`applicationId`、`clientToken`、`site`、`env` が必要です。クライアントトークンを作成するには、[Client tokens][2] を参照します。

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Browser Feature Flags は、選択された <a href="/getting_started/site">Datadog site</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  // Required
  // applicationId is a unique identifier to distinguish multiple frontend applications.
  // This should match the app ID you provide to your RUM SDK.
  applicationId: '<APPLICATION_ID>',
  // Required
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});
```

## 評価コンテキストを設定する{#set-the-evaluation-context}

評価コンテキストを使用して、フラグ評価の対象となるユーザーや対象物を定義します。評価コンテキストには、どのフラグバリエーションを返すかを決定するために使用されるユーザーまたはセッション情報が含まれます。ターゲティングルールでこれらの属性を参照し、各バリアントを表示する対象を制御します。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキストの属性には、文字列、数値、ブール値など、フラットなプリミティブ値を指定する必要があります。ネストされたオブジェクトや配列は渡さないでください。サポートされておらず、エクスポージャーデータが破棄される可能性があります。</div>

プロバイダーを登録する際に渡す評価コンテキストには、起動時に利用可能なすべてのターゲティング属性を含めます。プロバイダーは、最初のフラグ設定リクエストにこのコンテキストを使用します。初期化後に評価コンテキストが変わった場合は、`OpenFeature.setContext()` を使用して [評価コンテキストを更新](#update-the-evaluation-context)します。

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
  email: 'user@example.com',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);
{{< /code-block >}}

<div class="alert alert-info">この <code>targetingKey</code> は、パーセンテージベースのターゲティングにおけるランダム化の対象として使用されます。フラグが対象の一定割合 (例: 50%) をターゲットにする場合、その <code>targetingKey</code> は、ユーザーがどの「バケット」に分類されるかを決定します。同じ <code>targetingKey</code> を持つユーザーは、特定のフラグに対して常に同じバリアントを受け取ります。</div>

ほとんどのアプリケーションは、別のサービスからのデータ取得や設定の読み込みなど、起動時に複数の非同期タスクを実行します。この例では、フィーチャーフラグの初期化のみを示しています。ベストプラクティスとして、起動時のすべての Promise をまとめて開始し、それぞれの完了を順番に待つのではなく、結果が必要になる直前にまとめて (例えば `Promise.all` を使用して) 完了を待ちます。これにより、起動にかかる合計時間を、全タスクの所要時間の合計ではなく、最も時間のかかるタスクの所要時間に近づけることができます。

## フラグを評価する {#evaluate-flags}

プロバイダーが初期化された後は、アプリケーション内のどこでもフラグを評価できます。フラグ評価は _ローカルかつ即時_に行われます。SDK はローカルにキャッシュされたデータを使用するため、評価時にネットワークリクエストは発生しません。

### クライアントを取得する {#get-a-client}

OpenFeature クライアントを取得してフラグを評価します:

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
{{< /code-block >}}

### ブール値フラグ{#boolean-flags}

オン/オフまたは真/偽の条件を表すフラグには、`getBooleanValue(key, defaultValue)` を使用します:

{{< code-block lang="javascript" >}}
const isNewCheckoutEnabled = client.getBooleanValue('checkout_new', false);

if (isNewCheckoutEnabled) {
  showNewCheckoutFlow();
} else {
  showLegacyCheckout();
}
{{< /code-block >}}

### 文字列フラグ{#string-flags}

複数のバリアントまたは構成文字列から選択するフラグには、`getStringValue(key, defaultValue)` を使用します:

{{< code-block lang="javascript" >}}
const theme = client.getStringValue('ui_theme', 'light');

switch (theme) {
  case 'dark':
    setDarkTheme();
    break;
  case 'light':
  default:
    setLightTheme();
}
{{< /code-block >}}

### 数値フラグ{#number-flags}

制限、パーセンテージ、乗数などの数値フラグには、`getNumberValue(key, defaultValue)` を使用します:

{{< code-block lang="javascript" >}}
const maxItems = client.getNumberValue('cart_items_max', 20);
const priceMultiplier = client.getNumberValue('pricing_multiplier', 1.0);
{{< /code-block >}}

### オブジェクトフラグ{#object-flags}

構造化された構成データには、`getObjectValue(key, defaultValue)` を使用します:

{{< code-block lang="javascript" >}}
const config = client.getObjectValue('promo_banner_config', {
  color: '#00A3FF',
  message: 'Welcome!',
});
{{< /code-block >}}

### フラグ評価の詳細{#flag-evaluation-details}

フラグの値だけでなく詳細情報が必要な場合は、詳細メソッドを使用します。これらのメソッドは、評価された値と評価の内容を説明するメタデータの両方を返します:

{{< code-block lang="javascript" >}}
const details = client.getBooleanDetails('checkout_new', false);

console.log(details.value);       // Evaluated value (true or false)
console.log(details.variant);     // Variant name, if applicable
console.log(details.reason);      // Why this value was chosen
console.log(details.errorCode);   // Error code, if evaluation failed
{{< /code-block >}}

## 完全な例{#complete-example}

JavaScript アプリケーションで Datadog Feature Flags を設定して使用する方法を示す完全な例を次に示します:

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

// Initialize the Datadog provider
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});

// Set the evaluation context
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);

// Get the client and evaluate flags
const client = OpenFeature.getClient();
const showNewFeature = client.getBooleanValue('new_feature', false);

if (showNewFeature) {
  console.log('New feature is enabled!');
}
```

## 評価コンテキストの更新{#update-the-evaluation-context}

初期化後に評価コンテキストを更新する場合 (ユーザーがログインしたときなど) は、`OpenFeature.setContext()` を使用します:

{{< code-block lang="javascript" >}}
await OpenFeature.setContext({
  targetingKey: user.id,
  user_id: user.id,
  email: user.email,
  plan: user.plan,
});
{{< /code-block >}}

## ブラウザプロバイダーオプションの設定{#configure-browser-provider-options}

Web プロバイダーは、次のオプション設定もサポートしています:

| オプション| デフォルト| 使用方法|
| --- | --- | --- |
| `trackExposures` | `true` | エクスポージャーイベントをエクスポージャーインテークに送信します。バージョン 2.3.0 以降で利用可能です。非推奨の `enableExposureLogging` オプションに代わるものです。独自のデータストアにエクスポージャーを記録するには、[独自のデータストアにフィーチャーフラグのエクスポージャーを記録する][7] を参照します。|
| `enableFlagEvaluationTracking` | `true` | 集計されたフラグ評価テレメトリを送信します。|
| `recordExposures` | `true` | このプロバイダーを通じた評価をエクスポージャーとして記録します。エクスポージャーを記録せずに評価するには、`false` に設定します。[後続の評価でエクスポージャーを記録する](#record-the-exposure-at-a-later-evaluation)を参照します。|
| `trackEvaluations` | `true` | このプロバイダーのフラグ評価イベントと RUM フィーチャーフラグ評価を送信します。このプロバイダーで両方をオフにするには、`false` に設定します。[後続の評価でエクスポージャーを記録する](#record-the-exposure-at-a-later-evaluation)を参照します。|
| `enableRumFeatureFlagTracking` | `true` | Browser RUM が利用可能な場合、RUM イベントにフラグ評価を追加します。このオプションを有効にすると、RUM 課金対象のイベント数が増加する可能性があります。|
| `enableEvaluationTelemetryOptOutParameter` | `false` | バージョン `2.2.0` 以降では、ブール値の `dd_evaluation_telemetry_opt_out` コンテキスト属性に従います。[フラグ評価のオプトアウト](#flag-evaluation-opt-out)を参照します。|
| `experimentationOptOutMode` | `ExperimentationOptOutMode.Disabled` | バージョン`2.2.0`以降では、`dd_experimentation_opt_out_at`コンテキストタイムスタンプをどのように扱うかを選択します。[実験のオプトアウト](#experimentation-opt-out)を参照します。|
| `flagEvaluationTrackingInterval` | `10000` ms | フラグ評価テレメトリのフラッシュ間隔。|
| `initialFlagsConfiguration` | unset | 取得に失敗した場合のフォールバックとして、コンテキストに一致する事前計算済みデータを提供します。[初期の事前計算済みフォールバックデータを提供する](#supply-initial-precomputed-fallback-data)を参照します。|
| `flaggingProxy` | unset | `site`の代わりにプロキシ経由でフラグを取得します。|
| `customHeaders` | unset | フラグ取得リクエストにヘッダーを追加します。|
| `overwriteRequestHeaders` | `false` | デフォルトのリクエストヘッダーを`customHeaders`に置き換えます。|
| `flagConfigurationFetch` | `globalThis.fetch` | フラグ設定リクエストに対して、Fetch 互換の実装を提供します。|
| `flagSelection` | unset | タグまたはキーパターンのセットに一致するフラグのみを読み込みます。[フラグのサブセットを読み込む](#load-a-subset-of-flags)を参照してください。|

### 初期の事前計算済みフォールバックデータの提供 {#supply-initial-precomputed-fallback-data}

`initialFlagsConfiguration`を使用して、アプリケーションが起動時に配信する設定など、事前計算済みの割り当てを提供します。ブラウザ SDK (ソフトウェア開発キット) 2.0.0 では、`DatadogProvider` は初期化中に設定の取得を試行します。取得に失敗し、提供された設定が有効な評価コンテキストと一致する場合、プロバイダーはそれを使用し、`STALE`ステータスを報告します。コンテキストが一致しない場合、プロバイダーは代わりに永続キャッシュを確認し、一致するフォールバックがなければ初期化は失敗します。

移植可能な事前計算済み設定文字列を使用するには、文字列を解析し、関連付けられたコンテキストを復元します:

```javascript
import {
  configurationFromString,
  DatadogProvider,
  getPrecomputedContext,
} from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const configuration = configurationFromString('<PRECOMPUTED_CONFIGURATION_WIRE>');
const context = getPrecomputedContext(configuration);
if (context === undefined) {
  throw new Error('Expected a precomputed configuration with an evaluation context');
}

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  initialFlagsConfiguration: configuration,
});

await OpenFeature.setProviderAndWait(provider, context);
```

プロバイダーが使用するものと同じ評価コンテキストに対して生成された、事前計算済みの割り当てを提供します。プロバイダーが追加する RUM (リアルユーザーモニタリング) ユーザー属性を含めます。その後のコンテキスト変更でも割り当ての取得が試行されますが、初期データはルールベースの設定にはなりません。

このオプションは初期化リクエストをスキップ**しません**。提供された設定から完全に初期化するには、[アプリケーション管理設定](#advanced-application-managed-configuration)を使用します。

### フラグ設定リクエストのタイムアウトと再試行の設定 {#set-a-timeout-and-retries-for-flag-configuration-requests}

ブラウザプロバイダーは、デフォルトではタイムアウトや再試行を追加しません。`@datadog/openfeature-browser` 1.4.0 以降を npm でインストールした場合は、`withTimeout` と `withRetry` を使用して各リクエスト試行に制限を設け、一時的な失敗時に再試行します。これらのヘルパーは CDN (コンテンツ配信ネットワーク) バンドルでは利用できません。

<div class="alert alert-info">この <code>flagConfigurationFetch</code> オプションはフラグ設定リクエストにのみ適用されます。これは、エクスポージャー、集計されたフラグ評価、またはRUMテレメトリのリクエストには影響しません。</div>

{{< code-block lang="javascript" >}}
import { DatadogProvider, withRetry, withTimeout } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  // Other provider options...
  flagConfigurationFetch: withRetry(withTimeout(globalThis.fetch, 5_000), 1),
});
{{< /code-block >}}

`withTimeout(fetch, timeoutMs)`
: レスポンスボディ全体のダウンロードを含め、各リクエスト試行のタイムアウトをミリ秒単位で設定します。タイマーを無効にするには、タイムアウトを `0` に設定します。指定できる値は、`2_147_483_647`までの非負の整数です。

`withRetry(fetch, retryCount)`
: 最初の試行後の再試行回数を設定します。再試行を無効にするには、再試行回数を `0` に設定します。指定できる値は、`0`から`10`までの整数です。再試行の対象は、Fetch `TypeError` の失敗、タイムアウトエラー、HTTP (ハイパーテキスト転送プロトコル) 408、および HTTP 5xx レスポンスです。呼び出し元によるキャンセルと HTTP 429 レスポンスは再試行されません。再試行には、最大 30 秒のランダム化された指数バックオフが使用されます。HTTP 503 の場合、30 秒以下の有効な `Retry-After` 値がバックオフ前の最小遅延になります。より長い遅延を要求するレスポンスは再試行されません。ブラウザはネットワーク、CORS (オリジン間リソース共有)、CSP (コンテンツセキュリティポリシー) の失敗を `TypeError` として報告するため、ラッパーはこれらの原因を区別できません。

この例では、`withTimeout` は `withRetry` の中にあります。したがって、各試行にはそれぞれ 5 秒のタイムアウトがあり、`1` は最初のリクエスト後に 1 回の再試行を許可します。

### フラグのサブセットの読み込み {#load-a-subset-of-flags}

`@datadog/openfeature-browser` 2.2.0 以降では、環境内のすべてのフラグではなく、アプリケーションが必要とするフラグのみを読み込むために `flagSelection` を使用します。サブセットを読み込むと SDK がダウンロードしてキャッシュするフラグ設定のサイズが小さくなるため、環境に多くのアプリケーション用のフラグが含まれている場合に役立ちます。

プロバイダーを作成する際に `flagSelection` を渡します。選択内容はプロバイダーの有効期間中固定されます。別のフラグセットを読み込むには、新しいプロバイダーを作成します。

`flagSelection`省略可能な 2 つのリストを受け入れます:

`tags`
: 一致させるフラグタグ（`app:checkout-web`など）。フラグは、リストされたタグのいずれかを持っている場合に一致します。タグは完全に一致する必要があり、大文字と小文字が区別されます。

`keyPatterns`
: フラグキー全体と照合するパターン。`*` は、パターン内のどの位置でも、空文字列を含む任意の文字列に一致します。`?`、`[`、`]`、`{`、`}`を含むその他のすべての文字は、それ自身にのみ一致します。例えば、`checkout-*` は `checkout-banner` には一致しますが `new-checkout-banner` には一致せず、`*-checkout-*` は `new-checkout-banner` に一致します。

フラグは、列挙されたタグのいずれか**または**キーパターンのいずれかに一致すると読み込まれます。次の例では、SDK は `app:checkout-web` というタグが付いたすべてのフラグと、キーが `checkout-` で始まるすべてのフラグを読み込みます:

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagSelection: {
    tags: ['app:checkout-web'],
    keyPatterns: ['checkout-*'],
  },
});
```

<div class="alert alert-warning">チームタグはフラグの所有権が変更されると変わる可能性があり、それによってアプリケーションが読み込むフラグも変わります。チームタグで選択する代わりに、次のような選択専用のタグをフラグに追加します <code>app:checkout-web</code>.</div>

#### 制限と検証{#limits-and-validation}

選択内容を送信する前に、SDK は各値の先頭と末尾の空白を削除し、空の値と重複する値を削除して、各リストを並べ替えます。この処理後、選択内容は以下の制限を満たす必要があります:

- `tags` には最大 31 個の値を含めることができます。
- `keyPatterns`最大 31 個の値を含めることができます。
- 各タグは最大 200 バイト (UTF-8) です。
- 各キーパターンは最大 200 バイト (UTF-8) です。

選択内容には 200 バイトを超えるタグを含められないため、フラグに追加する選択用タグは 200 バイト以下にします。

この処理後に両方のリストが空の場合、SDK は選択内容を送信せず、エラーを記録せずにフラグ設定全体を読み込みます。

フラグの選択内容が不正であるか制限を超えている場合、SDK はそれをフラグ設定リクエストで送信せず、ブラウザコンソールにエラーを記録し、フラグ設定全体を読み込みます。

SDK はこれらの制限を最初にチェックするため、制限を満たさない選択内容が Datadog に送信されることはありません。Datadog は、これらのチェックを通過した選択内容でも、例えば長すぎて 1 回のリクエストで送信できない場合には無視することがあります。その場合、Datadog は以下のいずれかの理由を示す `DD-Flag-Selection-Ignored` ヘッダーとともにフラグ設定全体を返し、SDK はブラウザコンソールにエラーを記録します:

| 理由 | 意味 |
| --- | --- |
| `too_many_values` | リストに 31 個を超える値が含まれているか、選択内容が長すぎて 1 回のリクエストで送信できません。|
| `invalid_tag` | タグが 200 バイトを超えています。|
| `invalid_key_pattern` | キーパターンが 200 バイトを超えています。|
| `malformed_selection` | 選択を解析できませんでした。|
| `tag_load_failed` | このリクエストのフラグタグを読み込めませんでした。評価を継続できるよう、完全な構成が返されます。|

SDK(ソフトウェア開発キット)はこれらのエラーをブラウザコンソールに記録します:

| メッセージ | 原因 |
| --- | --- |
| `Datadog Browser SDK: flagSelection was not sent (<REASON>: <DETAIL>). Loading the full flag configuration.` | 選択が不正であるか、制限を超えています。|
| `Datadog Browser SDK: flagSelection was ignored by the server (<REASON>). Loaded the full flag configuration.` | Datadogは選択を無視しました。前の表にある理由を参照してください。|

フラグ構成リクエストをプロキシ経由でルーティングする場合は、プロキシが転送する必要のあるヘッダーについて[Proxy Feature Flag SDK Traffic][8]を参照してください。

#### 選択範囲外のフラグを評価 {#evaluate-flags-outside-the-selection}

選択範囲外のフラグは読み込まれません。これらのフラグのいずれかを評価すると、指定したデフォルト値がエラーコード `FLAG_NOT_FOUND` とともに返されます:

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
// 'search-ranking' has no app:checkout-web tag and does not match checkout-*
const details = client.getBooleanDetails('search-ranking', false);

console.log(details.value);     // false (the supplied default)
console.log(details.errorCode); // 'FLAG_NOT_FOUND'
{{< /code-block >}}

#### 初期構成のフィルタリングなし {#initial-configuration-is-not-filtered}

`flagSelection`は、`initialFlagsConfiguration`で提供される構成をフィルタリングしません。SDK はその構成をそのまま使用します。詳細については、[初期の事前計算済みフォールバックデータを提供する](#supply-initial-precomputed-fallback-data)セクションを参照してください。

#### ルールベースの構成 {#rules-based-configuration}

`@datadog/openfeature-browser/rules-based`の`fetchRulesConfiguration()`は、同じマッチングルールと制限が適用される`flagSelection`オプションに対応しています。リクエスト URL は、エンコードされた選択内容を含めて最大 8,192 バイトである必要があります。これより長くなる場合、SDK は選択内容を送信せず、ブラウザコンソールに `too_many_values` エラーを記録し、完全な構成を読み込みます。[ブラウザのルールベース評価][4]を参照してください。

SDK は、選択内容を `selected_flag_tags` および `selected_flag_key_patterns` クエリパラメータとして送信し、各値に対して 1 つのパラメータを使用します。このリクエストをプロキシまたはカスタム `fetch` 実装経由でルーティングする場合は、これらのパラメータをすべて変更せずに転送します。レスポンスをキャッシュする場合は、異なる選択内容を持つリクエストがキャッシュされたレスポンスを共有しないように、これらのパラメータをキャッシュキーに含めます。

## 独自のデータストアにエクスポージャーを記録する {#record-exposures-in-your-own-data-store}

`ExposureHook`を使用して、独自のログ、データウェアハウス、または分析パイプラインにエクスポージャーを記録します。各フラグの評価後、プロバイダーが Datadog 向けに使用するものと同じエクスポージャー判定を渡して、ユーザーのコードを呼び出します。Datadog へのエクスポージャーの送信を停止するには、`trackExposures: false` を設定します。これには `@datadog/openfeature-browser` 2.3.0 以降が必要です。[独自のデータストアにフィーチャーフラグのエクスポージャーを記録する][7]を参照してください。

## 後の評価時にエクスポージャーを記録する {#record-the-exposure-at-a-later-evaluation}

一部のアプリケーションでは、被験者がバリアントを体験する前に、そのバリアントを割り当てます。例えば、アプリケーションがどのバージョンの通知を表示するかを選択し、被験者が通知を開いたときにそのバージョンが表示されます。後の評価でのみエクスポージャーを記録するには、エクスポージャーと評価のテレメトリをオフにした状態で、独自の OpenFeature ドメインの下に 2 つ目のプロバイダーを登録します。他のすべての評価には、デフォルトのプロバイダーを使用します:

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const options = {
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
};
const context = { targetingKey: 'user-123' };

await OpenFeature.setProviderAndWait(new DatadogProvider(options), context);
await OpenFeature.setProviderAndWait(
  'no-exposures',
  new DatadogProvider({ ...options, recordExposures: false, trackEvaluations: false }),
  context
);

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
const planned = OpenFeature.getClient('no-exposures').getStringValue('notification-copy', 'control');

// When the subject opens the notification: the same variant, and the exposure.
const seen = OpenFeature.getClient().getStringValue('notification-copy', 'control');
```

| プロバイダーオプション | `false` |に設定した場合
| --- | --- |
| `recordExposures` | このプロバイダーを通じた評価は、エクスポージャーではありません。このプロバイダーはエクスポージャーの取り込み先に何も送信せず、エクスポージャーキャッシュの読み取りや書き込みも行わず、`ExposureHook` は `isExposure()` を `false` として報告します。同じフラグを別のプロバイダーで後から評価した場合でも、エクスポージャーは記録されます。|
| `trackEvaluations` | このプロバイダーは、フラグ評価イベントを送信せず、RUM(リアルユーザーモニタリング)にフィーチャーフラグの評価を追加しません。|

どちらのオプションもデフォルトは `true` であり、`createDatadogExposureLoggingHook`、`createDatadogEvaluationLoggingHook`、および `createDatadogRumTrackingHook` からの共有フックを通じた場合も含め、それらのオプションを使用して作成したプロバイダーにのみ適用されます。これらは他の追跡オプションを制限することしかできず、追跡を再度有効にすることはできません。どちらのオプションも、フラグの値や割り当てを変更することはありません。

- `recordExposures: false``trackExposures: false`とは異なります。`trackExposures: false`を使用すると、プロバイダーはエクスポージャーの記録を継続し、Datadogへの送信のみを停止します。
- 各プロバイダーは、独自の割り当てを取得します。両方のプロバイダーに同じ評価コンテキストを渡し、同じバリアントが返されるようにします。2回の取得の間に割り当てが変更された場合、プロバイダーは異なるバリアントを返す可能性があります。
- 実験結果には、記録されたエクスポージャーのみがカウントされます。デフォルトのプロバイダーを介した評価なしで被験者がバリアントを体験した場合、その被験者は結果に含まれません。2 番目のプロバイダーは、エクスポージャーを記録する評価よりも前に行われる評価に対してのみ使用します。

## フラグ評価テレメトリと実験参加の制御 {#control-flag-evaluation-telemetry-and-experiment-participation}

`@datadog/openfeature-browser` バージョン `2.2.0` 以降では、個別の制御を使用して、各被験者のフラグ評価テレメトリと実験参加を管理します。両方の制御は、デフォルトで無効になっています。クライアント SDK 間での共有動作およびポリシー選択については、[フラグ評価と実験のオプトアウト][9]を参照してください。

### フラグ評価のオプトアウト {#flag-evaluation-opt-out}

プロバイダーを作成する際に、`enableEvaluationTelemetryOptOutParameter` を `true` に設定します。次に、被験者の評価コンテキストで `dd_evaluation_telemetry_opt_out` を Boolean の `true` に設定します:

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  enableEvaluationTelemetryOptOutParameter: true,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  dd_evaluation_telemetry_opt_out: true,
});
```

この属性を `true` に設定すると、その被験者に対する新しいフラグ評価イベント、集計された評価数、および自動 RUM フラグ注釈が抑制されます。Boolean の `true` のみが抑制を有効にします。属性が欠落している場合、`false`である場合、または文字列`'true'`のような他の型である場合は、抑制は有効になりません。

この制御は、フラグの結果や実験への参加には影響しません。実験のエクスポージャー、顧客フック、または関連のないアプリケーションテレメトリは抑制されません。キューに入れられたイベントや既存の RUM 注釈は削除されません。

この属性は、割り当てリクエストおよびエクスポージャー属性に残ります。ターゲティングルールでこれを使用できるため、割り当てが変更される可能性があります。これを変更すると、通常のコンテキスト更新プロセスが適用され、既存の重複排除ルールに従って別のエクスポージャーが発生する可能性があります。

フラグ評価テレメトリを再開するには、他のコンテキスト属性を保持したまま、値を `false` に設定します:

```javascript
await OpenFeature.setContext({
  ...OpenFeature.getContext(),
  dd_evaluation_telemetry_opt_out: false,
});
```

フラグ評価のオプトアウトは、一般的な同意システムではありません。割り当てリクエストやエクスポージャーには、依然として被験者データが含まれる可能性があります。

### 実験のオプトアウト {#experimentation-opt-out}

プロバイダーを作成する際に`experimentationOptOutMode`を設定します。アプリケーションは、被験者が意向を示したタイムスタンプを`dd_experimentation_opt_out_at`に記録・保存します。

| モード | 有効なタイムスタンプが存在する場合の動作 |
| --- | --- |
| `ExperimentationOptOutMode.Disabled` | 属性を無視します。これがデフォルトです。|
| `ExperimentationOptOutMode.Immediate` | ホールドアウトを含む、実験エクスポージャーをログに記録するすべての割り当てから被験者を除外します。|
| `ExperimentationOptOutMode.FutureExperimentsOnly` | タイムスタンプより厳密に前に有効化された、エクスポージャーを記録する割り当てを許可します。その時点以降に有効化された割り当て、または有効化メタデータのない割り当てはスキップされます。ホールドアウトも同じポリシーを使用します。|

割り当ては、ターゲティングルールがどのようにフラグバリアントを割り当てるかを定義します。除外は、他の実験バリアントと同様に、コントロールバリアントや 100% の実験割り当てにも適用されます。評価は、既存の順序で通常の機能割り当てを通じて継続されます。いずれも一致しない場合、SDK はアプリケーションのデフォルトを返します。スキップされた割り当ては、エクスポージャーをログに記録しません。

```javascript
import { DatadogProvider, ExperimentationOptOutMode } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  experimentationOptOutMode: ExperimentationOptOutMode.Immediate,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  // Use the subject's stored preference timestamp.
  dd_experimentation_opt_out_at: '2026-10-19T12:00:00Z',
});
```

`ExperimentationOptOutMode.FutureExperimentsOnly` を使用して、有効化時刻に基づいて実験を除外します。このモードでは、対象者の登録履歴ではなく、割り当ての有効化時刻を確認します。古い割り当てでも、対象者に初めて割り当てが行われることがあります。

`YYYY-MM-DDTHH:mm:ss[.fraction]` 形式の有効なタイムスタンプを指定し、その後に `Z` または `-04:00` のような数値オフセットを続けます。例えば、`2026-10-19T12:00:00Z` と `2026-10-19T08:00:00-04:00` は同じ瞬間を表します。比較ではナノ秒の精度が維持され、ナノ秒を超える小数桁は切り捨てられます。空の文字列、ブール値、`null`、無効な日付、およびタイムゾーンのないタイムスタンプは無効です。

モードが有効な場合、無効なタイムスタンプがあると割り当て要求は阻止されます。フラグ評価は、`INVALID_CONTEXT` とともにアプリケーションのデフォルトを返します。

有効化された 2 つのモードはいずれも即座に適用されます。将来のタイムスタンプでは、設定変更のスケジュールは設定されません。`Immediate` モードでは、有効なタイムスタンプがあれば対象者は即座に除外されます。`FutureExperimentsOnly` モードでは、将来のカットオフであっても、そのカットオフ前に有効化された実験は許可されます。

設定を更新するには、保存されたタイムスタンプと対象者の他の属性を指定して `OpenFeature.setContext()` を呼び出します。`targetingKey` は変更しないでください。実験を再度許可するには、属性を削除します: 

```javascript
const context = { ...OpenFeature.getContext() };
delete context.dd_experimentation_opt_out_at;
await OpenFeature.setContext(context);
```

いずれかの有効モードでは、コンテキストが変更されると、一致する割り当てが到着するまで以前の割り当ては保留されます。これは、オプトアウトのタイムスタンプがない対象者にも適用されます。評価は、更新に失敗した後も含め、待機中は `PROVIDER_NOT_READY` とともにアプリケーションのデフォルトを返します。プロバイダーは、要求されたオプトアウトポリシーを確認しない応答を拒否します。

実験のオプトアウトは、フラグ評価のテレメトリを抑制しません。両方の制御が必要な場合は、フラグ評価のオプトアウトを個別に有効にしてください。即時の撤回は実験中の対象者のエクスペリエンスを変化させる可能性があるため、実験結果を解釈する際にはこの点を考慮してください。

### アプリケーション管理構成によるオプトアウト{#opt-out-with-application-managed-configuration}

`DatadogCoreProvider` は両方の制御を受け入れ、ルールベースの構成に実験の除外をローカルで適用します。Datadog の評価フックと RUM 追跡フックは、そのフラグ評価テレメトリポリシーに従いますが、エクスポージャーフックは引き続き有効です。

事前計算された構成では、同じ `experimentationOptOutMode` を `fetchPrecomputedConfiguration` とプロバイダーに渡します。オプトアウト属性を含む同じコンテキストを、フェッチ関数と OpenFeature に渡します。コンテキストが変更されたら、アプリケーションは新しい割り当てを取得する必要があります。事前計算された実験のオプトアウトには、選択されたモードに対するバックエンドのサポートが必要です。

構成と追跡フックのセットアップについては、[Browser Rules-Based Evaluation][4] を参照します。

## 割り当てダウンロードの承認{#authorize-assignment-downloads}

サブジェクト承認を使用して、割り当てのダウンロードを認証済みのユーザーまたはアカウントに制限します。[Subject Authorization][11] に従って OIDC プロバイダーを登録し、環境を構成します。

`@datadog/openfeature-browser` バージョン `2.4.0` 以降では、予約済みの `dd_assignment_token` 評価コンテキストフィールドにバックエンドが発行した JWT を渡します。

トークンは、空白を含まない印刷可能な ASCII 文字からなる空でない文字列である必要があります。その他の値は割り当てリクエストから除外されます。

他のプロバイダーがトークンを含むコンテキストを共有しないように、専用の OpenFeature ドメインにプロバイダーを登録します。コンテキストの更新とフラグ評価にはそのドメインを使用します: 

{{< code-block lang="javascript" >}}
const domain = 'authorized-feature-flags';
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
});

// Obtain this token from your authenticated backend session.
const assignmentToken = '<SUBJECT_JWT>';

await OpenFeature.setProviderAndWait(domain, provider, {
  targetingKey: 'user-123',
  country: 'US',
  dd_assignment_token: assignmentToken,
});

const client = OpenFeature.getClient(domain);
const enabled = client.getBooleanValue('checkout_new', false);
{{< /code-block >}}

トークンの `sub` は `targetingKey` と一致する必要があり、その `environment_id` は `env` によって選択された環境を識別する必要があります。SDK は予約済みの `DD-Assignment-Token` ヘッダーでトークンを転送します。JWT クレームの解析やトークンの自動更新は行いません。

### トークンの更新とサブジェクトの変更{#refresh-tokens-and-change-subjects}

有効期限が切れる前に、バックエンドから新しいトークンを取得します。ターゲティングキーやターゲティング属性を含む完全なコンテキストとともに指定します: 

{{< code-block lang="javascript" >}}
await OpenFeature.setContext(domain, {
  targetingKey: 'user-123',
  country: 'US',
  dd_assignment_token: '<REPLACEMENT_SUBJECT_JWT>',
});
{{< /code-block >}}

別のサブジェクトの場合は、`targetingKey` を更新し、同じコンテキスト更新でそのサブジェクトに対して発行されたトークンを指定します。`dd_assignment_token` を省略するか、`null` または空の文字列に設定すると、認証情報が削除されます。トークンを削除しても、環境の認可は無効になりません。

トークンを更新するたびに、割り当てのダウンロードがトリガーされます。不要なトークンのみの更新は避けてください。レスポンスが更新されると、エクスポージャーの重複排除がリセットされ、次回のフラグ評価で再度エクスポージャーが発生する可能性があります。

トークンの有効期限が切れたり削除されたりしても、SDK によって既にダウンロードされた割り当てはクリアされません。

### トークンの処理とプロキシ{#token-handling-and-proxies}

SDK は、Datadog のターゲティング属性、テレメトリ、および割り当てキャッシュデータから `dd_assignment_token` を除外します。トークンをアプリケーションログに含めないでください。

**注**: トークンを他のプロバイダーと共有しないように、専用の OpenFeature ドメインを使用してください。グローバルなフックを含むアプリケーションフックからは、引き続き読み取ることができます。フックから `dd_assignment_token` をログに記録したり転送したりしないでください。

[proxy][8] を使用する場合は、`DD-Assignment-Token` を転送し、CORS プリフライトレスポンスで許可し、エラーレスポンスに CORS ヘッダーを含めます。そうしないと、ブラウザがリクエストをブロックしたり、SDK が認可の拒否を認識できなくなったりする可能性があります。評価コンテキストを通じて認証情報を設定します。カスタムヘッダーや RUM 属性では指定できません。

## 高度な設定: アプリケーション管理による構成{#advanced-application-managed-configuration}

SDK 2.0.0 以降で `@datadog/openfeature-browser/rules-based` の `DatadogCoreProvider` を使用するのは、アプリケーションが構成の配信を担う必要がある場合、またはコンテキストの変更時にルールをローカルで評価する必要がある場合に限ります。アプリケーションは `setConfiguration()` を使用して構成を提供および更新し、追跡フックを明示的に登録および管理します。

セットアップ、構成形式、およびオプションの追跡については、[Browser Rules-Based Evaluation][4] を参照します。このページで説明されている管理対象のセットアップでは、引き続き `DatadogProvider` を使用してください。

## ブラウザでのフラグのオーバーライド{#override-flags-in-your-browser}

組織のフラグを参照し、開発中にローカルでオーバーライドするには、`DatadogDevtools` ラッパーをプロバイダースタックに組み込み、[Datadog Browser SDK developer extension][3] の [**Feature Flags**](機能フラグ) タブを使用します。

## フラグの使用期間の制限{#limit-the-age-of-flags}

2 つのオプションのプロバイダー設定により、Datadog からの新しい応答なしでプロバイダーがフラグを使用する期間を制限できます。どちらもミリ秒単位で、デフォルトではオフになっています。これらは、`'off'` を含むすべての応答署名モードに適用され、永続キャッシュおよび `initialFlagsConfiguration` からのフラグにも適用されます。

| 設定| 制限に達した後| プロバイダーのステータス| 評価の理由|
| --- | --- | --- | --- |
| `staleAfter` | プロバイダーは引き続きフラグを提供します。| `STALE` | `STALE` |
| `expireAfter` | プロバイダーはデフォルト値を返します。| `ERROR` | `ERROR`、エラーコードは`GENERAL` |です。

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  env: '<ENV_NAME>',
  staleAfter: 60 * 60 * 1000, // 1 hour: serve with reason STALE
  expireAfter: 24 * 60 * 60 * 1000, // 24 hours: return default values
})
{{< /code-block >}}

- プロキシなどのネットワークコンポーネントがフラグの更新をブロックする可能性がある場合は、`expireAfter`を設定します。制限がない場合、このコンポーネントが更新をブロックしている間、古いフラグ値が使われ続ける可能性があります。`staleAfter`は、フラグが古いことをアプリケーションに通知するだけです。
- 経過時間は、プロバイダーがフラグのリクエストを送信した時点からカウントされます。ページをリロードした後、プロバイダーは各制限の残り時間のみを待機します。
- 負の値は`0`と同じです。`staleAfter: 0`は提供されるすべての値に`STALE`というマークを付け、`expireAfter: 0`はフラグを提供しません。`Infinity`は制限を設定しません。
- `staleAfter`が`expireAfter`より小さくない場合、プロバイダーは警告をログに記録し、フラグは古い状態になる期間を経ずに期限切れになります。
- フラグが`staleAfter`に達すると、プロバイダーのステータスは`STALE`に変わり、`PROVIDER_STALE`イベントが1回発行されます。経過時間が`staleAfter`未満の新しいレスポンスを受信すると、ステータスは`READY`に変わります。
- フラグが`expireAfter`に達すると、プロバイダーのステータスは`ERROR`に変わり、`PROVIDER_ERROR`が発行されます。評価はメッセージ`The flags are older than expireAfter`とともにデフォルト値を返します。プロバイダーは、すでに`expireAfter`より古いキャッシュされたフラグを使用しません。
- プロバイダーは、初期化時および評価コンテキストが変更されたときにのみフラグをフェッチします。フラグを使用し続けるには、`expireAfter`よりも頻繁に`OpenFeature.setContext()`を呼び出します。

## レスポンス署名{#verify-flag-responses-with-response-signing}でフラグレスポンスを検証する

レスポンス署名により、SDK は各フラグ割り当てレスポンスが Datadog からのものであり、変更やリプレイが行われていないことを検証できます。これはプレビュー版です。有効にして検証の失敗に対処するには、[レスポンス署名でフラグレスポンスを検証][10]を参照します。

## テスト{#testing}

実際の`DatadogProvider`を使用して専用の Datadog テスト環境に対してテストを行うか、OpenFeature の`InMemoryProvider`に置き換えてテストコード内で直接フラグ値を制御できます。このセクションでは、テストを外部環境から隔離し、オフラインで実行できるインメモリ方式について説明します。`InMemoryProvider`は`@openfeature/web-sdk`から直接エクスポートされるため、追加の依存関係は不要です。

サーバーサイド SDK とは異なり、Web SDK は初期化後にフラグを同期的に評価します。それでも、プロバイダーの準備ができていることを確認するために、`beforeEach`で一度`await` `setProviderAndWait`を実行します。

{{< code-block lang="javascript" >}}
import { beforeEach, afterAll, expect, test } from 'vitest';
import { OpenFeature, TypedInMemoryProvider } from '@openfeature/web-sdk';

const flags = {
  new_checkout_button: {
    variants: { on: true, off: false },
    defaultVariant: 'on',
    disabled: false,
  },
  ui_theme: {
    variants: { dark: 'dark', light: 'light' },
    defaultVariant: 'light',
    disabled: false,
  },
};

beforeEach(async () => {
  await OpenFeature.setProviderAndWait(new TypedInMemoryProvider(flags));
});

afterAll(async () => {
  await OpenFeature.close();
});

test('new checkout button is enabled by default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('new_checkout_button', false)).toBe(true);
});

test('missing flag returns default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('does-not-exist', false)).toBe(false);
});
{{< /code-block >}}

Web SDK のフラグの構造には、`variants`、`defaultVariant`、`disabled`が必要です。これらのいずれかを省略すると TypeScript のコンパイルが失敗し、実行時に不明なフラグキーを評価すると、指定されたデフォルト値が返されます。型チェックされたフラグ設定には、非推奨の`InMemoryProvider`よりも`TypedInMemoryProvider`を使用します。同じテストパターンが Jest + jsdom でも機能します。`vitest`のインポートを`@jest/globals`に置き換え、プロジェクトに`jest-environment-jsdom`を追加します。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /ja/account_management/api-app-keys/#client-tokens
[3]: /ja/feature_flags/browser_developer_extension/
[4]: /ja/feature_flags/implementation_patterns/browser_rules_based_evaluation/
[5]: /ja/feature_flags/concepts/monthly_flag_configuration_requests/
[6]: /ja/feature_flags/implementation_patterns/browser_rules_based_evaluation/#getting-started
[7]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: /ja/feature_flags/guide/proxy_sdk_traffic/

[9]: /ja/feature_flags/concepts/opt_out/
[10]: /ja/feature_flags/guide/prevent_response_tampering/
[11]: /ja/feature_flags/concepts/subject_authorization/