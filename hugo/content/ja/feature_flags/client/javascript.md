---
description: ブラウザ JavaScript アプリケーション用に Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドの Feature Flags
- link: https://openfeature.dev/docs/reference/sdks/client/web/
  tag: OpenFeature
  text: OpenFeature Web SDK
- link: /real_user_monitoring/application_monitoring/browser/
  tag: ドキュメント
  text: ブラウザのモニタリング
- link: /feature_flags/browser_developer_extension/
  tag: ドキュメント
  text: ブラウザ開発者用拡張機能
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: ガイド
  text: Feature Flag SDK トラフィックのプロキシ
- link: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
  tag: ドキュメント
  text: ブラウザのルールベース評価
title: JavaScript Feature Flags
---
## 概要 {#overview}

このページでは、Datadog Feature Flags SDK を使用してブラウザ JavaScript アプリケーションをインスツルメントする方法について説明します。Datadog Feature Flags は、アプリ内の機能の可用性をリモートで制御し、安全に実験を行い、自信を持って新しいエクスペリエンスを提供するための統一された方法を提供します。

JavaScript 用 Datadog Feature Flags SDK は、Feature Flag 管理のオープン標準である [OpenFeature][1] 上に構築されています。このガイドでは、SDK のインストール方法、Datadog プロバイダーの設定方法、およびアプリケーションでのフラグの評価方法について説明します。

## インストール {#installation}

お好みのパッケージマネージャーを使用して、Datadog OpenFeature プロバイダーと OpenFeature Web SDK をインストールします。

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

## プロバイダーを選択する {#choose-a-provider}

**ほとんどのアプリケーションには `DatadogProvider` を使用します。**これは、事前計算された割り当てを取得し、評価コンテキストが変更されたときに更新された割り当てを取得し、組み込みのテレメトリを管理します。このページに示すセットアップと例では、このプロバイダーを使用します。

`DatadogCoreProvider`は、構成の配信と更新をアプリケーション制御で行うための、OpenFeature 互換の高度な代替方法です。また、コンテキストが変更された場合でも、新しい割り当てを取得せずに、ローカルルールの評価を行えます。構成の取得やトラッキングフックのインストールは行われません。「[高度: アプリケーション管理の構成](#advanced-application-managed-configuration)」を参照してください。

セッション中にコンテキストが繰り返し変更される場合は、`DatadogCoreProvider` を使用し、[ルールを一度読み込み、コンテキストが変更された場合も続けて評価][6]します。初回のルール取得およびそれ以降の更新は、[MFCR (月間フラグ構成リクエスト)][5] の回数として計測されますが、ローカルコンテキストの変更は計測されません。

`DatadogProvider`は、カスタムフェッチ動作と初期事前計算済みフォールバックデータをサポートしています。これらのユースケースのみであれば、高度なプロバイダーは不要です。

## プロバイダーを初期化する {#initialize-the-provider}

Datadog の資格情報を使用して `DatadogProvider` インスタンスを作成します。ライブ Browser Feature Flags の構成には、`applicationId`、`clientToken`、`site`、および `env` が必要です。クライアントトークンの作成については、[クライアントトークン][2] を参照してください。

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Browser Feature Flags は、選択された <a href="/getting_started/site">Datadog サイト</a> ではサポートされていません ({{< region-param key="dd_site_name" >}})。</div>{{< /site-region >}}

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

## 評価コンテキストを設定する {#set-the-evaluation-context}

評価コンテキストを使用して、フラグの評価が誰または何に適用されるかを定義します。評価コンテキストには、どのフラグバリエーションを返すかを決定するために使用されるユーザー情報やセッション情報が含まれます。これらの属性をターゲティングルールで参照して、各バリアントを表示する対象を制御します。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキスト属性が文字列、数値、ブール値といったフラットなプリミティブ値でなければなりません。ネストされたオブジェクトや配列は渡さないでください。これらはサポートされておらず、エクスポージャーデータが破棄される原因となる可能性があります。</div>

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
  email: 'user@example.com',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);
{{< /code-block >}}

<div class="alert alert-info"> <code>targetingKey</code> は、パーセンテージベースのターゲティングにおけるランダム化の対象として使用されます。フラグが対象のパーセンテージ (例: 50%) をターゲットにする場合、 <code>targetingKey</code> がどの「バケット」に分類されるかを決定します。同じ <code>targetingKey</code> のユーザーは、特定のフラグに対して常に同じバリアントを受け取ります。</div>

ほとんどのアプリケーションは、別のサービスからのデータ取得や構成の読み込みなど、起動時にいくつかの非同期タスクを実行します。この例では、機能フラグの初期化のみを示しています。ベストプラクティスとして、すべてのスタートアッププロミスをまとめて開始し、結果が必要になる直前に (`Promise.all` などを使用して) グループとして待機させるようにしてください。個別に順番に待機させることは避けてください。これにより、合計のスタートアップ時間をすべてのタスクの合計ではなく最も遅いタスクに近い時間に抑えることができます。

## フラグを評価する {#evaluate-flags}

プロバイダーが初期化された後は、アプリケーション内のどこでもフラグを評価できます。フラグの評価は_ローカルで即座に_行われます。SDK はローカルにキャッシュされたデータを使用するため、フラグを評価する際にネットワークリクエストは発生しません。

### クライアントを取得する {#get-a-client}

フラグを評価するために OpenFeature クライアントを取得します。

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
{{< /code-block >}}

### ブールフラグ {#boolean-flags}

オン/オフや真/偽の条件を表すフラグには、`getBooleanValue(key, defaultValue)` を使用します。

{{< code-block lang="javascript" >}}
const isNewCheckoutEnabled = client.getBooleanValue('checkout_new', false);

if (isNewCheckoutEnabled) {
  showNewCheckoutFlow();
} else {
  showLegacyCheckout();
}
{{< /code-block >}}

### 文字列フラグ {#string-flags}

複数のバリアントや構成文字列を選択するフラグには、`getStringValue(key, defaultValue)` を使用します。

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

### 数値フラグ {#number-flags}

制限、パーセンテージ、乗数などの数値フラグには、`getNumberValue(key, defaultValue)` を使用します。

{{< code-block lang="javascript" >}}
const maxItems = client.getNumberValue('cart_items_max', 20);
const priceMultiplier = client.getNumberValue('pricing_multiplier', 1.0);
{{< /code-block >}}

### オブジェクトフラグ {#object-flags}

構造化された構成データには、`getObjectValue(key, defaultValue)` を使用します。

{{< code-block lang="javascript" >}}
const config = client.getObjectValue('promo_banner_config', {
  color: '#00A3FF',
  message: 'Welcome!',
});
{{< /code-block >}}

### フラグ評価の詳細 {#flag-evaluation-details}

フラグの値のみではなく、詳細が必要な場合は、詳細なメソッドを使用します。これらは、評価された値とその評価を説明するメタデータの両方を返します。

{{< code-block lang="javascript" >}}
const details = client.getBooleanDetails('checkout_new', false);

console.log(details.value);       // Evaluated value (true or false)
console.log(details.variant);     // Variant name, if applicable
console.log(details.reason);      // Why this value was chosen
console.log(details.errorCode);   // Error code, if evaluation failed
{{< /code-block >}}

## 完全な例 {#complete-example}

JavaScript アプリケーションで Datadog Feature Flags をセットアップして使用する方法を示す完全な例をご紹介します。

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

## 評価コンテキストを更新する {#update-the-evaluation-context}

初期化後に評価コンテキストを更新するには (ユーザーがログインするときなど)、`OpenFeature.setContext()` を使用します。

{{< code-block lang="javascript" >}}
await OpenFeature.setContext({
  targetingKey: user.id,
  user_id: user.id,
  email: user.email,
  plan: user.plan,
});
{{< /code-block >}}

## ブラウザプロバイダーオプションを構成する {#configure-browser-provider-options}

Web プロバイダーは、以下のオプション設定もサポートしています。

| オプション | デフォルト | 使用 |
| --- | --- | --- |
| `trackExposures` | `true` | エクスポージャーイベントをエクスポージャーインテークに送信します。バージョン 2.3.0 以降で利用可能です。非推奨の `enableExposureLogging` オプションを置き換えます。独自のデータストアにエクスポージャーを記録するには、「[独自のデータストアに Feature Flag のエクスポージャーを記録する][7]」を参照してください。|
| `enableFlagEvaluationTracking` | `true` | 集計されたフラグ評価テレメトリを送信します。|
| `enableRumFeatureFlagTracking` | `true` | Browser RUM が利用可能な場合、RUM イベントにフラグ評価を追加します。このオプションを有効にすると、RUM 課金対象のイベント数が増加する可能性があります。|
| `enableEvaluationTelemetryOptOutParameter` | `false` | バージョン `2.2.0` 以降では、ブール値の `dd_evaluation_telemetry_opt_out` コンテキスト属性が適用されます。「[フラグ評価のオプトアウト](#flag-evaluation-opt-out)」を参照してください。|
| `experimentationOptOutMode` | `ExperimentationOptOutMode.Disabled` | バージョン `2.2.0` 以降では、`dd_experimentation_opt_out_at` コンテキストのタイムスタンプをどのように適用するかを選択します。「[実験のオプトアウト](#experimentation-opt-out)」を参照してください。|
| `flagEvaluationTrackingInterval` | `10000` ミリ秒 | フラグ評価テレメトリのフラッシュ間隔。|
| `initialFlagsConfiguration` | 未設定 | 取得に失敗した場合のフォールバックとして、コンテキストに一致する事前計算済みデータを提供します。「[初期事前計算済みフォールバックデータを提供する](#supply-initial-precomputed-fallback-data)」を参照してください。|
| `flaggingProxy` | 未設定 | プロキシ経由でフラグを取得し、`site` の代わりに使用します。|
| `customHeaders` | 未設定 | フラグ取得リクエストにヘッダーを追加します。|
| `overwriteRequestHeaders` | `false` | デフォルトのリクエストヘッダーを `customHeaders` に置き換えます。|
| `flagConfigurationFetch` | `globalThis.fetch` | フラグ構成リクエスト用にフェッチ対応の実装を提供します。|
| `flagSelection` | unset | タグまたはキーパターンのセットに一致するフラグのみを読み込みます。「[フラグのサブセットを読み込む](#load-a-subset-of-flags)」を参照してください。|

### 初期事前計算済みフォールバックデータを提供する {#supply-initial-precomputed-fallback-data}

`initialFlagsConfiguration` を使用して、起動時にアプリケーションによって提供される構成など、事前計算済みの割り当てを提供します。ブラウザ SDK 2.0.0 では、`DatadogProvider` は初期化中に構成を取得しようとします。取得に失敗し、提供された構成が有効な評価コンテキストと一致する場合、プロバイダーはそれを使用し、`STALE` ステータスを報告します。コンテキストが一致しない場合、プロバイダーは代わりに永続キャッシュを確認します。一致するフォールバックがない場合、初期化は失敗します。

ポータブルな事前計算済み構成文字列の場合は、文字列を解析し、関連するコンテキストを復元します。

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

プロバイダーが使用するものと同じ評価コンテキストに対して生成された、事前計算済みの割り当てを指定します。プロバイダーが追加するすべての RUM ユーザー属性を含めます。その後にコンテキストが変更された場合でも、割り当ての取得は試行されます。初期データがルールベースの構成になるわけではありません。

このオプションでは初期化リクエストはスキップ**されません**。提供された構成のみで初期化するには、[アプリケーション管理の構成](#advanced-application-managed-configuration)を使用します。

### フラグ構成リクエストのタイムアウトと再試行を設定する {#set-a-timeout-and-retries-for-flag-configuration-requests}

ブラウザプロバイダーは、デフォルトではタイムアウトや再試行を追加しません。`@datadog/openfeature-browser` 1.4.0 以降の npm インストールでは、`withTimeout` と `withRetry` を使用して、各リクエスト試行に制限を設け、一時的な失敗の場合に再試行します。これらのヘルパーは CDN バンドルでは使用できません。

<div class="alert alert-info"> <code>flagConfigurationFetch</code> オプションはフラグ構成リクエストにのみ適用されます。これは、エクスポージャー、集計されたフラグ評価、または RUM テレメトリリクエストには影響しません。</div>

{{< code-block lang="javascript" >}}
import { DatadogProvider, withRetry, withTimeout } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  // Other provider options...
  flagConfigurationFetch: withRetry(withTimeout(globalThis.fetch, 5_000), 1),
});
{{< /code-block >}}

`withTimeout(fetch, timeoutMs)`
: 完全なレスポンスボディのダウンロードを含む、各リクエスト試行のタイムアウトをミリ秒単位で設定します。タイマーを無効にするには、タイムアウトを `0` に設定します。許容される値は、`2_147_483_647` までの 0 以上の整数です。

`withRetry(fetch, retryCount)`
: 最初のリクエスト後の再試行回数を設定します。再試行を無効にするには、再試行回数を `0` に設定します。許容される値は、`0` から `10` までの整数です。再試行の対象は、`TypeError` によるフェッチの失敗、タイムアウトエラー、HTTP 408、HTTP 5xx の応答です。呼び出し元によるキャンセルと HTTP 429 の応答は再試行されません。再試行には、上限が 30 秒のランダム化指数バックオフが使用されます。HTTP 503 の場合、30 秒以下の有効な `Retry-After` 値が、バックオフ前の最小遅延となります。それより長い遅延を要求する応答は再試行されません。ブラウザはネットワーク、CORS、CSP の失敗を `TypeError` として報告するため、ラッパーはこれらの原因を区別できません。

この例では、`withTimeout` は `withRetry` 内にあります。したがって、各試行にはそれぞれ 5 秒間のタイムアウトがあり、`1` を指定すると最初のリクエストの後に 1 回再試行できます。

### フラグのサブセットを読み込む {#load-a-subset-of-flags}

`@datadog/openfeature-browser` 2.2.0 以降では、`flagSelection` を使用して、環境内のすべてのフラグではなく、アプリケーションが必要とするフラグのみを読み込みます。サブセットを読み込むと、SDK がダウンロードしてキャッシュするフラグ構成のサイズが小さくなり、環境内に多数のアプリケーションのフラグがある場合に役立ちます。

プロバイダーを作成する際に `flagSelection` を渡します。フラグの選択は、プロバイダーの存続期間中は変更されません。別のフラグのセットを読み込む場合は、新しいプロバイダーを作成します。

`flagSelection`は、次の 2 つのオプションリストを受け入れます。

`tags`
: 一致させるフラグのタグ (`app:checkout-web` など)。フラグに指定されたタグのいずれかがある場合、フラグは一致します。タグは完全に一致する必要があり、大文字と小文字が区別されます。

`keyPatterns`
: フラグキー全体と照合するパターン。`*` は、パターン内での出現箇所も問わず、任意の文字列に一致します (空の文字列を含みます)。`?`、`[`、`]`、`{`、`}` を含むその他のすべての文字は、それ自身とのみ一致します。たとえば、`checkout-*` は `checkout-banner` に一致しますが、`new-checkout-banner` には一致せず、`*-checkout-*` は `new-checkout-banner` に一致します。

フラグは、指定されたタグのいずれか**または**キーパターンのいずれかに一致する場合に読み込まれます。次の例では、SDK は `app:checkout-web` でタグ付けされたすべてのフラグと、`checkout-` で始まるキーを持つすべてのフラグを読み込みます。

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

<div class="alert alert-warning">チームタグはフラグの所有権が変更されると変わる可能性があり、その場合はアプリケーションが読み込むフラグも変更されます。チームタグでフラグを選択する代わりに、選択専用のタグをフラグに追加します。たとえば、 <code>app:checkout-web</code>です。</div>

#### 制限と検証 {#limits-and-validation}

フラグの選択を送信する前に、SDK は各値の先頭と末尾の空白を削除し、空の値と重複を削除して、各リストを並べ替えます。この処理の後、フラグの選択は以下の制限を満たしている必要があります。

- `tags` に含まれる値は最大 31 個であること。
- `keyPatterns`に含まれる値は最大 31 個であること。
- 各タグは最大 200 バイト (UTF-8) であること。
- 各キーパターンは最大 200 バイト (UTF-8) であること。

フラグの選択に 200 バイトを超えるタグを含めることはできません。そのため、フラグに追加する選択用のタグは 200 バイト以下にします。

この処理を行った後で両方のリストが空の場合、SDK はフラグの選択を送信せず、エラーをログに記録することなく、フラグ設定全体を読み込みます。

フラグの選択の形式が正しくないか、制限を超えている場合、SDK はそれをフラグ設定リクエストに含めて送信することはせず、ブラウザコンソールにエラーを記録して、フラグ設定全体を読み込みます。

SDK はこれらの制限を最初にチェックするため、制限を満たさないフラグの選択が Datadog に送信されることはありません。Datadog は、これらのチェックに合格したフラグの選択であっても無視する場合があります。たとえば、選択内容が長すぎて 1 回のリクエストで送信されない場合です。その場合、Datadog は以下のいずれかの理由を示す `DD-Flag-Selection-Ignored` ヘッダーとともにフラグ設定全体を返し、SDK はブラウザコンソールにエラーを記録します。

| 理由 | 意味 |
| --- | --- |
| `too_many_values` | リストに含まれる値が 31 個を超えているか、選択が長すぎて 1 回のリクエストで送信できません。|
| `invalid_tag` | タグが 200 バイトを超えています。|
| `invalid_key_pattern` | キーパターンが 200 バイトを超えています。|
| `malformed_selection` | 選択を解析できませんでした。|
| `tag_load_failed` | このリクエストのフラグタグを読み込めませんでした。評価を継続できるように、完全な設定が返されます。|

SDK はこれらのエラーをブラウザコンソールに記録します:

| メッセージ | 原因 |
| --- | --- |
| `Datadog Browser SDK: flagSelection was not sent (<REASON>: <DETAIL>). Loading the full flag configuration.` | フラグの選択の形式が正しくないか、制限を超えています。|
| `Datadog Browser SDK: flagSelection was ignored by the server (<REASON>). Loaded the full flag configuration.` | Datadog がフラグの選択を無視しました。前のテーブルに記載された理由を参照してください。|

フラグ設定リクエストをプロキシ経由でルーティングする場合は、プロキシが渡す必要があるヘッダーについて「[Feature Flag SDK トラフィックのプロキシ][8]」を参照してください。

#### 選択外のフラグの評価 {#evaluate-flags-outside-the-selection}

選択外のフラグは読み込まれません。これらのフラグのいずれかを評価すると、指定したデフォルト値がエラーコード `FLAG_NOT_FOUND` とともに返されます。

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
// 'search-ranking' has no app:checkout-web tag and does not match checkout-*
const details = client.getBooleanDetails('search-ranking', false);

console.log(details.value);     // false (the supplied default)
console.log(details.errorCode); // 'FLAG_NOT_FOUND'
{{< /code-block >}}

#### 初期設定はフィルタリングされない {#initial-configuration-is-not-filtered}

`flagSelection` は、`initialFlagsConfiguration` で指定された設定はフィルタリングしません。SDK はその設定を指定されたとおりに使用します。詳細については、「[初期事前計算済みフォールバックデータを提供する](#supply-initial-precomputed-fallback-data)」セクションを参照してください。

#### ルールベースの設定 {#rules-based-configuration}

`@datadog/openfeature-browser/rules-based` の `fetchRulesConfiguration()` は、同じ `flagSelection` オプションを受け入れ、同じ一致ルールと制限が適用されます。リクエスト URL は、エンコードされた選択を含め、最大 8,192 バイトである必要があります。これより長い場合、SDK はフラグの選択を送信せず、ブラウザコンソールに `too_many_values` エラーを記録して、設定全体を読み込みます。「[ブラウザのルールベース評価][4]」を参照してください。

SDK は、フラグの選択を `selected_flag_tags` および `selected_flag_key_patterns` クエリパラメーターとして送信します。値ごとに 1 つのパラメーターを使用します。このリクエストをプロキシまたはカスタム `fetch` 実装経由でルーティングする場合は、これらのパラメーターをすべて変更せずに転送します。レスポンスをキャッシュする場合は、これらのパラメーターをキャッシュキーに含めて、フラグの選択が異なるリクエストがキャッシュされたレスポンスを共有しないようにします。

## 独自のデータストアにエクスポージャーを記録する {#record-exposures-in-your-own-data-store}

独自のログ、データウェアハウス、または分析パイプラインにエクスポージャーを記録するには、`ExposureHook` を使用します。各フラグ評価の後、プロバイダーが Datadog に使用するものと同じエクスポージャーの判定に基づいてコードが呼び出されます。Datadog へのエクスポージャーの送信を停止するには、`trackExposures: false` を設定します。これには `@datadog/openfeature-browser` 2.3.0 以降が必要です。「[独自のデータストアに Feature Flag エクスポージャーを記録する][7]」を参照してください。

## フラグ評価テレメトリおよび実験参加を制御する {#control-flag-evaluation-telemetry-and-experiment-participation}

`@datadog/openfeature-browser` バージョン `2.2.0` 以降では、各サブジェクトのフラグ評価テレメトリと実験への参加を管理するために個別のコントロールを使用します。コントロールは両方ともデフォルトで無効になっています。クライアント SDK 間で共有される動作とポリシーの選択については、「[フラグ評価と実験のオプトアウト][9]」を参照してください。

### フラグ評価のオプトアウト {#flag-evaluation-opt-out}

プロバイダーを作成する際に、`enableEvaluationTelemetryOptOutParameter` を `true` に設定します。次に、サブジェクトの評価コンテキストで `dd_evaluation_telemetry_opt_out` をブール値 `true` に設定します。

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

この属性を `true` に設定すると、サブジェクトに対する新しいフラグ評価イベント、集計された評価回数、および自動 RUM フラグ注釈が抑制されます。ブール値 `true` を設定した場合にのみ、抑制が有効になります。属性がない場合、`false` を指定した場合、または文字列 `'true'` のような別の型を指定した場合は、抑制は有効になりません。

このコントロールによって、フラグの結果や実験への参加が変更されることはありません。実験のエクスポージャー、顧客フック、または関連のないアプリケーションテレメトリは抑制されません。キューに入れられたイベントや既存の RUM 注釈が削除されることはありません。

属性は、割り当てリクエストおよびエクスポージャー属性に残ります。ターゲティングルールでこれを使用できるため、割り当てが変更されることがあります。これを変更すると通常のコンテキスト更新プロセスが実行され、既存の重複排除ルールに従って別のエクスポージャーが生成される可能性があります。

フラグ評価テレメトリを再開するには、ほかのコンテキスト属性を保持したまま、値を `false` に設定します。

```javascript
await OpenFeature.setContext({
  ...OpenFeature.getContext(),
  dd_evaluation_telemetry_opt_out: false,
});
```

フラグ評価のオプトアウトは、一般的な同意システムではありません。割り当てリクエストとエクスポージャーには、引き続きサブジェクトデータが含まれる可能性があります。

### 実験のオプトアウト {#experimentation-opt-out}

プロバイダーを作成する際に、`experimentationOptOutMode` を設定します。アプリケーションは、サブジェクトの設定タイムスタンプを記録し、`dd_experimentation_opt_out_at` に格納します。

| モード | 有効なタイムスタンプが存在する場合の動作 |
| --- | --- |
| `ExperimentationOptOutMode.Disabled` | 属性を無視します。これがデフォルトです。|
| `ExperimentationOptOutMode.Immediate` | ホールドアウトを含め、実験エクスポージャーを記録するすべての割り当てからサブジェクトを除外します。|
| `ExperimentationOptOutMode.FutureExperimentsOnly` | タイムスタンプより厳密に前にアクティブ化された、エクスポージャーロギング割り当てを許可します。タイムスタンプ以降にアクティブ化された割り当て、またはアクティブ化メタデータがない割り当てをスキップします。ホールドアウトでも同じポリシーが使用されます。|

割り当てによって、ターゲティングルールによるフラグバリアントの割り当て方法が定義されます。除外は、コントロールバリアントや 100% の実験割り当て、およびその他の実験バリアントにも適用されます。評価は、通常の機能割り当てに対して既存の順序で続行されます。一致するものがない場合、SDK はアプリケーションのデフォルトを返します。スキップされた割り当ては、エクスポージャーをログに記録しません。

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

`ExperimentationOptOutMode.FutureExperimentsOnly` を使用して、アクティブ化時刻に基づいて実験を除外します。このモードは、サブジェクトの登録履歴ではなく、割り当てのアクティブ化時刻を確認します。古い割り当てであっても、サブジェクトを初めて割り当てることがあります。

`YYYY-MM-DDTHH:mm:ss[.fraction]` 形式の有効なタイムスタンプの後に `Z` または `-04:00` のような数値オフセットを指定します。たとえば、`2026-10-19T12:00:00Z` と `2026-10-19T08:00:00-04:00` は同じ瞬間を表します。比較はナノ秒単位の精度を保持し、ナノ秒未満の端数は切り捨てられます。空の文字列、ブール値、`null`、無効な日付、およびタイムゾーンのないタイムスタンプは無効です。

有効化されたモードでは、無効なタイムスタンプがあると割り当てリクエストが行われません。フラグ評価は `INVALID_CONTEXT` とともにアプリケーションのデフォルトを返します。

有効化されたどちらのモードも即座に適用されます。将来のタイムスタンプを指定しても、設定変更がスケジュールされることはありません。`Immediate` モードでは、有効なタイムスタンプがあるとサブジェクトが即座に除外されます。`FutureExperimentsOnly` モードでは、期限が将来に設定されていても、その期限より前に有効化された実験は許可されます。

設定を更新するには、保存されたタイムスタンプとサブジェクトのその他の属性を指定して `OpenFeature.setContext()` を呼び出します。`targetingKey` は変更しません。実験を再度許可するには、属性を削除します。

```javascript
const context = { ...OpenFeature.getContext() };
delete context.dd_experimentation_opt_out_at;
await OpenFeature.setContext(context);
```

有効化されたモードのいずれかを使用している場合、コンテキストが変更されても、一致する割り当てが到着するまで以前の割り当てが保持されます。これは、オプトアウトのタイムスタンプがないサブジェクトにも適用されます。評価は、更新に失敗した後も含め、待機中は `PROVIDER_NOT_READY` とともにアプリケーションのデフォルトを返します。プロバイダーは、要求されたオプトアウトポリシーを確認しない応答を拒否します。

実験のオプトアウトによって、フラグ評価テレメトリが抑制されることはありません。両方のコントロールが必要な場合は、フラグ評価のオプトアウトを個別に有効にします。即時に却下すると、実験中のサブジェクトのエクスペリエンスが変化する可能性があるため、実験結果を解釈する際にはこの点を考慮してください。

### アプリケーション管理構成によるオプトアウト {#opt-out-with-application-managed-configuration}

`DatadogCoreProvider` は両方のコントロールを受け入れ、ルールベースの構成に実験の除外をローカルに適用します。Datadog の評価フックと RUM のトラッキングフックはフラグ評価のテレメトリポリシーに従いますが、エクスポージャーフックは有効なままです。

事前計算された構成の場合は、同じ `experimentationOptOutMode` を `fetchPrecomputedConfiguration` とプロバイダーに渡します。オプトアウト属性を含む同じコンテキストを、フェッチ関数と OpenFeature に渡します。コンテキストが変更された場合、アプリケーションは代替割り当てをフェッチする必要があります。事前計算された実験のオプトアウトには、選択したモードのバックエンドサポートが必要です。

構成およびトラッキングフックの設定については、「[ブラウザのルールベース評価][4]」を参照してください。

## 高度: アプリケーション管理の構成 {#advanced-application-managed-configuration}

SDK 2.0.0 以降で `@datadog/openfeature-browser/rules-based` の `DatadogCoreProvider` を使用するのは、アプリケーションが構成の配信を自ら管理する必要がある場合、またはコンテキストが変化した場合もローカルでルールを評価する必要がある場合です。アプリケーションは `setConfiguration()` を使用して構成を提供および更新し、トラッキングフックを明示的に登録および管理します。

セットアップ、構成の形式、およびオプションのトラッキングについては、「[ブラウザのルールベース評価][4]」を参照してください。このページで説明されている管理対象の設定では、`DatadogProvider` を維持します。

## ブラウザでフラグをオーバーライドする {#override-flags-in-your-browser}

組織のフラグを参照し、開発中にローカルでオーバーライドするには、`DatadogDevtools`ラッパーをプロバイダースタックに構成し、[Datadog Browser SDK 開発者用拡張機能][3]の [**Feature Flags**] タブを使用します。

## テスト {#testing}

実際の `DatadogProvider` を使用して専用の Datadog テスト環境に対してテストを行うか、OpenFeature の `InMemoryProvider` に置き換えてテストコード内でフラグ値を直接制御することができます。このセクションでは、テストを外部から隔離し、オフライン環境でも実行可能なインメモリ方式について説明します。`InMemoryProvider` は `@openfeature/web-sdk` から直接エクスポートされるため、追加の依存関係は不要です。

サーバーサイド SDK とは異なり、Web SDK は初期化後にフラグを同期的に評価します。それでもプロバイダーの準備ができていることを確認するために、`beforeEach` で一度 `setProviderAndWait` を `await` してください。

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

Web SDK のフラグ形状には、`variants`、`defaultVariant`、および `disabled` が必要です。これらを省略すると TypeScript のコンパイルが失敗します。実行時に不明なフラグキーを評価すると、指定されたデフォルト値が返されます。タイプチェックされたフラグ構成には、非推奨の `InMemoryProvider` よりも `TypedInMemoryProvider` を使用してください。同じテストパターンが Jest + jsdom でも機能します。`vitest` のインポートを `@jest/globals` に置き換え、プロジェクトに `jest-environment-jsdom` を追加してください。

## 参考資料{#further-reading}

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