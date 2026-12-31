---
description: 統合されたオブザーバビリティ、リアルタイムメトリクス、OpenFeature互換の段階的ロールアウトを使用して、機能のデリバリーを管理します。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドSDK
- link: /feature_flags/server/
  tag: ドキュメント
  text: Server-Side SDKs
- link: https://www.datadoghq.com/blog/feature-flags/
  tag: ブログ
  text: Datadog Feature Flags で機能をより速く、より安全にリリースする
- link: https://www.datadoghq.com/blog/experimental-data-datadog/
  tag: ブログ
  text: 統合データを通じて実験におけるスピードと品質を両立させる方法
- link: https://www.datadoghq.com/blog/datadog-feature-flags-cloud-resilience/
  tag: ブログ
  text: Datadog Feature Flagsがクラウドプロバイダーの障害に強い仕組み
- link: https://www.datadoghq.com/blog/guardrail-metrics
  tag: ブログ
  text: ガードレールメトリクスを活用し、リリースをつきっきりで監視する作業をなくす
- link: https://www.datadoghq.com/blog/ab-testing/
  tag: ブログ
  text: すべてのチームが A/B テストを行うべき理由
- link: https://www.datadoghq.com/blog/product-signal-latency-gap/
  tag: ブログ
  text: 成長を鈍化させるプロダクトシグナルのレイテンシーギャップ
- link: https://www.datadoghq.com/blog/coordinate-product-launches-with-datadog/
  tag: ブログ
  text: Datadog でプロダクトのローンチを調整する
site_support_id: getting_started_feature_flags
title: Feature Flagsの利用を開始する
---
## 概要 {#overview}

Datadogのフィーチャーフラグは、組み込みのオブザーバビリティとプラットフォーム全体にわたるシームレスな連携を備え、機能のデリバリーを管理するための強力な統合ソリューションを提供します。

- **リアルタイムメトリクス:**各バリアントを受け取っているユーザーと、フラグがアプリケーションの健全性とパフォーマンスに与える影響を、すべてリアルタイムで把握できます。

- **一般的なフラグタイプに対応:**ブール値、文字列、整数、数値(float/double)、JSON のバリアントを使用できます。JavaScript SDKは整数と数値のバリアントの両方に`getNumberValue()`を使用しますが、Java、Swift、Kotlin、Pythonは、整数と浮動小数点数の評価メソッドを個別に公開しています。

- **実験向けに設計:**A/B テストの対象ユーザーを指定し、カナリアリリースで機能を段階的にロールアウトし、性能低下が検出された場合は自動的にロールバックします。

- **OpenFeature 互換:**OpenFeature 標準に基づいて構築されており、既存の OpenFeature 実装との互換性を確保し、ベンダーに依存しないフィーチャーフラグ管理方法を提供します。

## フィーチャーフラグSDK {#feature-flags-sdks}

このガイドでは、JavaScriptブラウザSDKを例として使用します。以下のいずれかのSDKを使用して、Datadog Feature Flagsをあらゆるアプリケーションに統合できます。

### クライアントサイドSDK {#client-side-sdks}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_large.svg" alt="Android" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_tv_large.svg" alt="Android TV" >}}
  {{< image-card href="/feature_flags/client/angular/" src="integrations_logos/angular_large.svg" alt="Angular" >}}
  {{< image-card href="/feature_flags/client/flutter/" src="integrations_logos/flutter_large.svg" alt="DartとFlutter" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/ios_large.svg" alt="iOS" >}}
  {{< image-card href="/feature_flags/client/javascript/" src="integrations_logos/javascript_large.svg" alt="JavaScript" >}}
  {{< image-card href="/feature_flags/client/react/" src="integrations_logos/react_large.svg" alt="React" >}}
  {{< image-card href="/feature_flags/client/reactnative/" src="integrations_logos/react-native_large.svg" alt="React Native" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/tv_os_large.svg" alt="tvOS" >}}
  {{< image-card href="/feature_flags/client/unity/" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
{{< /card-grid >}}

### Server-side SDKs {#server-side-sdks}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/server/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/feature_flags/server/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/feature_flags/server/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/feature_flags/server/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/feature_flags/server/php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/feature_flags/server/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/feature_flags/server/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
{{< /card-grid >}}

## 環境の設定 {#configure-your-environments}

組織には、開発、ステージング、本番用の設定済み環境がすでに用意されている可能性が高いです。環境クエリ、本番環境としてのマーク付け、環境の管理について詳しくは、[環境][4] を参照してください。

## 最初のフィーチャーフラグを作成する {#create-your-first-feature-flag}

<div class="alert alert-info">
<a href="/feature_flags/feature_flag_mcp_server/">Feature Flags MCP Server</a> を使用して、フィーチャーフラグを自動的にセットアップできます。接続後、AI エージェントに「アプリで Datadog Feature Flags をセットアップするのを手伝って」と指示します。MCP Server がコードベースを確認し、使用している言語とフレームワークに必要な SDK とコードスニペットをインストールします。
</div>

### ステップ 1: SDK をインポートして初期化する {#step-1-import-and-initialize-the-sdk}

フラグが評価される場所と一致する SDK を選択し、Datadog フィーチャーフラグプロバイダーを初期化します。

{{< tabs >}}
{{% tab "JavaScript browser" %}}

プロジェクトの依存関係として `@datadog/openfeature-browser`、`@openfeature/web-sdk`、および `@openfeature/core` をインストールします。

{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}

以下に示すように、ほとんどのブラウザアプリケーションには `DatadogProvider` を使用します。評価コンテキストが変更されると更新された割り当てを取得し、[月間フラグ構成リクエスト (MFCR)][2] に加算されます。セッション中にコンテキストが繰り返し変更される場合は、`fetchRulesConfiguration()` と `DatadogCoreProvider` を使用して [ルールを一度読み込み、変化するコンテキストで評価][1] します。初期のルール取得とその後の更新は MFCR にカウントされますが、ローカルでのコンテキスト変更はカウントされません。

SDK を初期化するために、以下をプロジェクトに追加します。`<YOUR_DD_SITE>` を使用する Datadog サイトに置き換えます。{{< region-param key="dd_site" code="true" >}}.

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">ブラウザのフィーチャーフラグは、選択された <a href="/getting_started/site">Datadog サイト</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

{{< code-block lang="javascript" >}}
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

// Initialize the provider
const provider = new DatadogProvider({
    // Required client-side Datadog credentials
    applicationId: '<APPLICATION_ID>',
    clientToken: '<CLIENT_TOKEN>',
    site: '<YOUR_DD_SITE>',
    env: '<YOUR_ENV>', // Same environment normally passed to the RUM SDK
    service: '<SERVICE_NAME>',
    version: '1.0.0',
    // The provider does not add a request timeout by default.
    // Limit each configuration request to five seconds (requires version 1.4.0+).
    // See /feature_flags/client/javascript/#set-a-timeout-and-retries-for-flag-configuration-requests.
    flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000)
});

// Set the provider
await OpenFeature.setProviderAndWait(provider);
{{< /code-block >}}

<div class="alert alert-info">ブラウザ SDK は、デフォルトで有効になっている 3 つの独立したテレメトリストリームを出力します。<code>trackExposures</code> (<code>enableExposureLogging</code> バージョン 2.3.0 より前) は、評価ごとのエクスポージャーイベントをエクスポージャーインテークに送信します。<code>enableFlagEvaluationTracking</code> 集計された評価テレメトリをフラグ評価インテークに送信します。<code>enableRumFeatureFlagTracking</code> フラグ評価を RUM(リアルユーザーモニタリング)イベントに添付する設定で、RUM の使用量に影響する可能性があります。不要なストリームのみを無効にします。</div>

[1]: /ja/feature_flags/implementation_patterns/browser_rules_based_evaluation/#getting-started
[2]: /ja/feature_flags/concepts/monthly_flag_configuration_requests/

{{% /tab %}}
{{% tab "Node.jsサーバー" %}}

Node.js 22 以降を使用します。`dd-trace`とOpenFeatureサーバーSDKをインストールします。

{{< code-block lang="bash" >}}
npm install dd-trace@^6.24.0 @openfeature/server-sdk@~1.23.0
{{< /code-block >}}

Datadog APIキーとフラグ環境を環境変数で設定します。

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'

# Optional: Enable flag evaluation metrics
export DD_METRICS_OTEL_ENABLED=true
{{< /code-block >}}

フラグ評価メトリクスには、Datadog AgentなどのOTLPレシーバーも必要です。[Set Up Server-Side Flag Evaluation Metrics][1]を参照してください。

トレーサーを初期化し、プロバイダーを登録します。

{{< code-block lang="javascript" >}}
import { OpenFeature } from '@openfeature/server-sdk'
import tracer from 'dd-trace';

tracer.init();

// Wait for the provider to initialize before evaluating flags.
await OpenFeature.setProviderAndWait(tracer.openfeature);
const client = OpenFeature.getClient();
{{< /code-block >}}

[1]: /ja/feature_flags/guide/server_flag_evaluation_metrics/

{{% /tab %}}
{{% tab "Java" %}}

OpenFeature SDKを含むDatadog OpenFeatureプロバイダーの依存関係（Java 11以降）を追加します。

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    // Datadog OpenFeature Provider
    implementation 'com.datadoghq:dd-openfeature:1.69.0'
}
{{< /code-block >}}

Datadog OpenFeature プロバイダーは、フラグ設定を受信するために `dd-java-agent` を必要としません。アプリケーションで APM を使用している場合は、`dd-java-agent` を保持します。Datadog APIキーとフラグ環境を設定します。

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

フラグ評価メトリクスを出力するには、OpenTelemetry SDKの依存関係を追加し、OTLPエンドポイントを設定します。[Set Up Server-Side Flag Evaluation Metrics][1]を参照してください。

Datadog OpenFeatureプロバイダーを登録します。

{{< code-block lang="java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
Client client = api.getClient("my-app");
{{< /code-block >}}

[1]: /ja/feature_flags/guide/server_flag_evaluation_metrics/

{{% /tab %}}
{{% tab "Python" %}}

Datadog APIキーとフラグ環境を環境変数で設定します。

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'

# Optional: Enable flag evaluation metrics
export DD_METRICS_OTEL_ENABLED=true
{{< /code-block >}}

フラグ評価メトリクスには、Datadog AgentなどのOTLPレシーバーも必要です。[Set Up Server-Side Flag Evaluation Metrics][1]を参照してください。

Datadog Python SDKとOpenFeature SDKをインストールします。

{{< code-block lang="bash" >}}
pip install 'ddtrace>=4.17.0' 'openfeature-sdk>=0.10.0'
{{< /code-block >}}

Datadog OpenFeatureプロバイダーを登録します。

{{< code-block lang="python" >}}
from openfeature import api
from ddtrace.openfeature import DataDogProvider

# Create and register the Datadog provider
provider = DataDogProvider()
api.set_provider_and_wait(provider)

# Create an OpenFeature client
client = api.get_client()
{{< /code-block >}}

[1]: /ja/feature_flags/guide/server_flag_evaluation_metrics/

{{% /tab %}}
{{< /tabs >}}

組織が `datadoghq.com` 以外のサイトを使用している場合は、サーバー SDK 用に `DD_SITE` を設定します。選択したサイトについては、以下を使用してください {{< region-param key="dd_site" code="true" >}}.

`DD_ENV`は、[Feature Flags environments][4]の環境クエリと一致している必要があります。一致しない場合、フラグはデフォルト値を返します。

以前のセットアップで`DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED`またはNode.jsの`experimental.flaggingProvider.enabled`オプションを設定した場合、`DD_API_KEY`を追加した後もSDKは引き続きAgent配信を使用できます。エージェントレス配信に切り替えるか、Agent配信を継続するかについては、Server SDK構成ソースの[既存のRemote Configurationセットアップを移行する][12]を参照してください。

#### 認証情報の概要 {#credentials-at-a-glance}

| 認証情報 | 使用先 | 設定場所 | 機密情報か？|
| --- | --- | --- | --- |
| クライアントトークン | ブラウザ、モバイル、およびゲームSDK | クライアントアプリケーション構成 | いいえ — 公開クライアントコードに含めても安全です |
| アプリケーションID | ブラウザおよびRUMベースのクライアントSDK | クライアントアプリケーション構成 | いいえ — 公開識別子 |
| APIキー | サーバーSDK（エージェントレス配信）またはDatadog Agent（Agent経由の配信） | アプリケーション環境（`DD_API_KEY`）またはAgent構成 | はい — サーバーサイドのみに保持してください |

APIキーをブラウザ、モバイル、またはゲームアプリケーションに入れないでください。

OpenFeature SDKの設定オプションに関する詳細は、その[ドキュメント][1]をご覧ください。APIキー、クライアントトークン、アプリケーションIDの作成に関する詳細は、[APIおよびアプリケーションキー][3]をご覧ください。

### ステップ 2: フィーチャーフラグを作成する {#step-2-create-a-feature-flag}

既存のフラグの設定を再利用するには、[フラグをクローン][11]します。

Datadog の [{{< ui >}}Create Feature Flag{{< /ui >}}][2] に移動し、以下を設定します。

- **[Name and key](名前とキー)**: フラグの表示名とコード内で参照されるキー
- **[SDK distribution channels](SDK の配信チャネル)**: フラグの設定を受け取る SDK(ソフトウェア開発キット)を制御します。[配信チャネル][6]を参照します。
- **[Variant type](バリアントタイプ)**と**[variant values](バリアント値)**: [バリアントとフラグタイプ][5]を参照します。

<div class="alert alert-warning">
  {{< ui >}}Flag keys{{< /ui >}}、{{< ui >}}variant keys{{< /ui >}}、および {{< ui >}}variant values{{< /ui >}} は、クライアント SDK に送信される際、公開情報として扱う必要があります。
</div>

{{< img src="getting_started/feature_flags/create-feature-flags-2.png" alt="[Create Feature Flag](フィーチャーフラグを作成)" style="width:100%;" >}}

### ステップ 3: フラグを評価し、フィーチャーコードを記述する {#step-3-evaluate-the-flag-and-write-feature-code}

アプリケーションコード内で SDK を使用してフラグを評価し、新機能の提供を制御します。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキストの属性として、文字列、数値、ブール値などのフラットなプリミティブ値が必要です。ネストされたオブジェクトや配列はサポートされておらず、エクスポージャーデータが破棄される可能性があるため、渡さないでください。</div>

{{< tabs >}}
{{% tab "JavaScript browser" %}}

{{< code-block lang="javascript" >}}
import { OpenFeature } from '@openfeature/web-sdk';

const client = OpenFeature.getClient();

// If applicable, set relevant attributes on the client's global context
// (e.g. org id, user email)
await OpenFeature.setContext({
    org_id: 2,
    user_id: 'user-123',
    email: 'user@example.com',
    targetingKey: 'user-123'
});

// This is what the SDK returns if the flag is disabled in
// the current environment
const fallback = false;

const showFeature = await client.getBooleanValue('show-new-feature', fallback);
if (showFeature) {
    // Feature code here
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Node.js サーバー" %}}

{{< code-block lang="javascript" >}}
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
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="java" >}}
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;

EvaluationContext context = new MutableContext("user-123")
    .add("email", "user@example.com")
    .add("tier", "premium");

boolean enabled = client.getBooleanValue("checkout.new", false, context);

if (enabled) {
    // New checkout flow
} else {
    // Old checkout flow
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="python" >}}
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",
    attributes={
        "email": "user@example.com",
        "tier": "premium"
    }
)

enabled = client.get_boolean_value("new-checkout-flow", False, eval_ctx)

if enabled:
    show_new_checkout()
else:
    show_legacy_checkout()
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

この手順が完了したら、アプリケーションを再デプロイしてこれらの変更を反映させます。その他の使用例は、上記にリンクされているプラットフォーム固有の SDK ページに掲載されています。

### ステップ 4: ターゲティングルールを定義し、フィーチャーフラグを有効にする {#step-4-define-targeting-rules-and-enable-the-feature-flag}

[ターゲティングルール][7]を設定して、どの対象が各バリアントを受け取るかを定義します。ルールを保存した後、選択した環境でフラグを有効にします。

<div class="alert alert-info">
一般的なベストプラクティスとして、Production 環境の前に Staging 環境で変更をロールアウトします。
</div>

パーセンテージによるロールアウトについては、[トラフィックの分割とランダム化][8]を参照します。

### ステップ 5: ロールアウトを監視する {#step-5-monitor-your-rollout}

リアルタイムのエクスポージャー追跡と {{< ui >}}error rate{{< /ui >}} や {{< ui >}}page load time{{< /ui >}} などのメトリクスを提供するフィーチャーフラグの詳細ページで、機能のロールアウトを監視します。フラグを使用して段階的に機能をリリースする際は、Datadog UI の {{< ui >}}Real-time metric overview{{< /ui >}} パネルを表示し、その機能がアプリケーションのパフォーマンスに与える影響を確認します。

{{< img src="getting_started/feature_flags/real-time-flag-metrics-2.png" alt="リアルタイムのフラグメトリクスパネル" style="width:100%;" >}}

サーバーサイドアプリケーションの場合、フラグ評価メトリクスを有効にして、各バリアントが返される頻度を追跡し、そのデータをダッシュボードでグラフ化することもできます。[サーバーサイドフラグ評価メトリクスの設定][9]を参照します。フィーチャーフラグのデータを APM(アプリケーションパフォーマンスモニタリング)トレースに付与し、フラグのバリアントでトレースをフィルタリングする方法については、[フィーチャーフラグの APM トレースエンリッチメントの設定][10]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/technologies/client/web/
[2]: https://app.datadoghq.com/feature-flags/create
[3]: https://docs.datadoghq.com/ja/account_management/api-app-keys/
[4]: /ja/feature_flags/concepts/environments/
[5]: /ja/feature_flags/concepts/variants_and_flag_types/
[6]: /ja/feature_flags/concepts/distribution_channels/
[7]: /ja/feature_flags/concepts/targeting_rules/
[8]: /ja/feature_flags/concepts/traffic_splitting/
[9]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[10]: /ja/feature_flags/guide/apm_trace_enrichment/
[11]: /ja/feature_flags/concepts/cloning/
[12]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup