---
description: Java アプリケーション向け Datadog Feature Flags のセットアップ
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドフィーチャーフラグ
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
  tag: ドキュメント
  text: Java APM および分散トレーシング
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: ガイド
  text: サーバーサイドフラグ評価メトリクスのセットアップ
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: ガイド
  text: フィーチャーフラグの APM トレースエンリッチメントのセットアップ
- link: /feature_flags/concepts/flag_graphs/
  tag: コンセプト
  text: フィーチャーフラググラフ
- link: /feature_flags/concepts/configuration_sources/
  tag: コンセプト
  text: サーバー SDK 構成ソース
title: Java フィーチャーフラグ
---
## 概要 {#overview}

Datadog Java プロバイダーは [OpenFeature](https://openfeature.dev/) 標準を実装しており、フラグをローカルで評価します。エージェントレス配信がデフォルトです。プロバイダーは、Datadog Agent や `dd-java-agent` を使用せずに、Datadog から直接フラグ構成を受け取ります。

<a id="installation"></a>

## はじめに {#getting-started}

Java 11 以降を使用します。`my-feature` という名前のブール値フラグを作成します。その [**Server**](サーバー) 配信チャネルを有効にし、ターゲット環境でもフラグを有効にします。

1. アプリケーションに`com.datadoghq:dd-openfeature:1.69.0`を追加します。OpenFeature SDK の依存関係が含まれています。

{{< tabs >}}
{{% tab "Gradle (Groovy)" %}}
{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation 'com.datadoghq:dd-openfeature:1.69.0'
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Gradle (Kotlin)" %}}
{{< code-block lang="kotlin" filename="build.gradle.kts" >}}
dependencies {
    implementation("com.datadoghq:dd-openfeature:1.69.0")
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Maven" %}}
{{< code-block lang="xml" filename="pom.xml" >}}
<dependency>
    <groupId>com.datadoghq</groupId>
    <artifactId>dd-openfeature</artifactId>
    <version>1.69.0</version>
</dependency>
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

2. Datadog の [API キー][7] とフラグ環境をアプリケーションプロセス内で設定します: 

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

組織が `datadoghq.com` 以外の [サイト][14] を使用している場合は、`DD_SITE` を設定します。

3. プロバイダーを登録し、構成を待ってから、フラグを評価します: 

{{< code-block lang="java" >}}
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

public class App {
    public static void main(String[] args) throws Exception {
        OpenFeatureAPI api = OpenFeatureAPI.getInstance();
        api.setProviderAndWait(new Provider());
        boolean enabled = api.getClient().getBooleanValue(
            "my-feature", false, new MutableContext("user-123"));
    }
}
{{< /code-block >}}

`my-feature`をフラグキーに、`user-123`を安定したサブジェクト識別子に置き換えます。

Feature Flags の有効化や構成ソースの設定は不要です。既存の Agent セットアップについては、[既存の Remote Configuration セットアップの移行][11]を参照してください。

## 互換性要件 {#compatibility-requirements}

- **Java 11 以降**
- **Datadog OpenFeature プロバイダー** (`com.datadoghq:dd-openfeature`): バージョン **1.69.0** 以降
- **OpenFeature SDK**: バージョン **1.23.0** 以降。`dd-openfeature` に含まれます

エージェントレス配信には、アプリケーションプロセス内の API キーと、Datadog へのアウトバウンド HTTPS アクセスが必要です。フラグ構成を含む環境に`DD_ENV`を設定します。組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。`DD_SERVICE` と `DD_VERSION` はオプションのメタデータです。

設定には、まずアタッチされた Java エージェントの構成、次に `dd.` JVM システムプロパティ、最後に環境変数が使用されます。OpenFeature の依存関係を個別に管理している場合は、プロバイダーフックが `MultiProvider` 内で実行されるように、OpenFeature SDK 1.23.0 以降を使用します。

## OpenFeatureプロバイダーの初期化{#initialize-the-openfeature-provider}

アプリケーションの起動コードで Datadog OpenFeature プロバイダーを初期化します。プロバイダーは、選択した構成ソースを起動します。

{{< code-block lang="java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.exceptions.ProviderNotReadyError;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class App {
    private static final Logger logger = LoggerFactory.getLogger(App.class);
    private static Client client;

    public static void main(String[] args) throws Exception {
        // Initialize the Datadog provider
        logger.info("Initializing Datadog OpenFeature Provider...");
        OpenFeatureAPI api = OpenFeatureAPI.getInstance();

        try {
            // Set provider and wait for initial configuration (recommended)
            api.setProviderAndWait(new Provider());
            client = api.getClient("my-app");
            logger.info("OpenFeature provider initialized successfully");
        } catch (ProviderNotReadyError e) {
            // Handle gracefully - app will use default flag values
            logger.warn("Provider not ready (configuration unavailable), continuing with defaults", e);
            client = api.getClient("my-app");
            logger.info("App will use default flag values until provider is ready");
        } catch (Exception e) {
            logger.error("Failed to initialize OpenFeature provider", e);
            throw e;
        }

        // Your application code here
    }
}
{{< /code-block >}}

`setProviderAndWait()` を使用して、選択したソースから初期フラグ構成が提供されるまで評価をブロックします。これにより、アプリケーションがトラフィックの処理を開始する前にフラグが読み込まれます。デフォルトの初期化タイムアウトは 30 秒です。

`ProviderNotReadyError`は、初期化中にプロバイダーがタイムアウトしたときにスローされるOpenFeature SDK例外です。これをキャッチすることで、構成の配信が利用できない場合に、デフォルトのフラグ値でアプリケーションを開始できます。キャッチされない場合、例外が伝播し、アプリケーションの起動が妨げられる可能性があります。可用性の要件に基づいて処理します。

### 非同期初期化 {#asynchronous-initialization}

ブロックせずに初期化するには、`setProvider()` を使用してプロバイダーイベントをリッスンします: 

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
Client client = api.getClient();

// Listen for provider state changes
client.on(ProviderEvent.PROVIDER_READY, (event) -> {
    logger.info("Feature flags ready!");
});

client.on(ProviderEvent.PROVIDER_ERROR, (event) -> {
    logger.error("Provider error: {}", event.getMessage());
});

client.on(ProviderEvent.PROVIDER_STALE, (event) -> {
    logger.warn("Provider configuration is stale");
});

// Set provider asynchronously
api.setProvider(new Provider());
{{< /code-block >}}

## 評価コンテキストの設定{#set-the-evaluation-context}

評価コンテキストは、フラグ評価の対象（ユーザー、デバイス、セッション）を定義します。これは、ターゲティングルールに基づいてどのフラグバリエーションが返されるかを決定します。

<div class="alert alert-warning">Datadog Feature Flagsでは、評価コンテキストの属性は、文字列、数値、ブール値といったフラットなプリミティブ値である必要があります。ネストされたオブジェクトや配列は渡さないでください。これらはサポートされておらず、エクスポージャーデータが破棄される原因となる可能性があります。</div>

{{< code-block lang="java" >}}
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;

// Create an evaluation context with a targeting key and attributes
EvaluationContext context = new MutableContext("user-123")
    .add("email", "user@example.com")
    .add("tier", "premium");

// Use the context for flag evaluations (see next section)
{{< /code-block >}}

`targetingKey` (例: `user-123`)は、一貫したフラグ評価とパーセンテージベースのロールアウトに使用される主要な識別子です。通常は、ユーザー ID、セッション ID、またはデバイス ID です。

## フラグ評価のテレメトリと実験への参加の制御{#control-flag-evaluation-telemetry-and-experiment-participation}

テレメトリのオプトアウトには、`dd-openfeature` バージョン `1.68.0` 以降が必要です。実験のオプトアウトには、`dd-openfeature` バージョン `1.69.0` 以降が必要です。組み合わせた例には、`1.69.0` 以降が必要です。両方のコントロールは独立しており、デフォルトで無効になっています。共有動作については、[Flag Evaluation and Experimentation Opt-Out][24] を参照してください。

プロバイダーを構築する前に、これらの変数を設定します: 

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

起動時にプロバイダーを初期化します。各評価のコンテキストで両方の設定を渡します: 

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());

MutableContext context = new MutableContext("user-123")
    .add("dd_evaluation_telemetry_opt_out", true)
    .add("dd_experimentation_opt_out_at", "2026-10-30T12:00:00Z");
boolean enabled = api.getClient().getBooleanValue("new-checkout", false, context);
```

例のタイムスタンプを、対象の保存済み設定に置き換えます。選択したセットアップに必要な既存の構成配信と Java エージェントの要件を維持します。

プログラムによる構成には、`new Provider.Options().enableEvaluationTelemetryOptOutParameter(true)` および `.experimentationOptOutMode(ExperimentationOptOutMode.IMMEDIATE)` を使用します。`com.datadog.openfeature` から `ExperimentationOptOutMode` をインポートします。明示的なオプションは、デプロイメント設定を上書きします。`DEFAULT` はデプロイメント設定を使用し、`DISABLED` はそれらを上書きします。

タイムスタンプより厳密に前に有効化された割り当てを保持するには、`future_experiments_only` または `ExperimentationOptOutMode.FUTURE_EXPERIMENTS_ONLY` を使用します。サブジェクトのタイムスタンプが無効な場合、いずれの有効モードでも `INVALID_CONTEXT` を伴うデフォルト値が返されます。オプトアウトしたサブジェクトが future-experiments-only モードを使用している場合、無効なアクティベーションメタデータは、影響を受けるフラグに対して `PARSE_ERROR` を返します。

テレメトリのオプトアウトは、新しい評価イベントとカウント、評価メトリクス、および自動フラグスパン注釈を抑制します。エクスポージャーは、対象となる割り当てに対して有効なままです。個別のリクエストに対してグローバルコンテキストを更新しないようにします。テレメトリを再開するには、ブール値 `false` を指定するか、属性を削除します。実験を再度許可するには、タイムスタンプを削除します。継承されたコンテキスト値の適用方法については、[Configure server SDKs][25] を参照してください。

## フラグの評価 {#evaluate-flags}

OpenFeature クライアントを使用してフィーチャーフラグを評価します。Boolean、string、integer、double、object のすべてのフラグ型がサポートされています。

{{< tabs >}}
{{% tab "Boolean" %}}
{{< code-block lang="java" >}}
// Simple Boolean evaluation
boolean enabled = client.getBooleanValue("checkout.new", false, context);

if (enabled) {
    // New checkout flow
} else {
    // Old checkout flow
}

// Get detailed evaluation result
import dev.openfeature.sdk.FlagEvaluationDetails;

FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("checkout.new", false, context);

logger.info("Value: {}", details.getValue());
logger.info("Variant: {}", details.getVariant());
logger.info("Reason: {}", details.getReason());
{{< /code-block >}}
{{% /tab %}}

{{% tab "String" %}}
{{< code-block lang="java" >}}
// Evaluate string flags (e.g., UI themes, API endpoints)
String theme = client.getStringValue("ui.theme", "light", context);

String apiEndpoint = client.getStringValue(
    "payment.api.endpoint",
    "https://api.example.com/v1",
    context
);
{{< /code-block >}}
{{% /tab %}}

{{% tab "数値" %}}
{{< code-block lang="java" >}}
// Integer flags (e.g., limits, quotas)
int maxRetries = client.getIntegerValue("retries.max", 3, context);

// Double flags (e.g., thresholds, rates)
double discountRate = client.getDoubleValue("pricing.discount.rate", 0.0, context);
{{< /code-block >}}
{{% /tab %}}

{{% tab "オブジェクト" %}}
{{< code-block lang="java" >}}
import dev.openfeature.sdk.Value;

// Evaluate object/JSON flags for complex configuration
Value config = client.getObjectValue("ui.config", new Value(), context);

// Access structured data
if (config.isStructure()) {
    Value timeout = config.asStructure().getValue("timeout");
    Value endpoint = config.asStructure().getValue("endpoint");
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## エラー処理 {#error-handling}

OpenFeature SDK はデフォルト値パターンを使用します。何らかの理由で評価が失敗した場合、提供したデフォルト値が返されます。

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ErrorCode;

// Check evaluation details for errors
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("checkout.new", false, context);

if (details.getErrorCode() != null) {
    switch (details.getErrorCode()) {
        case FLAG_NOT_FOUND:
            logger.warn("Flag does not exist: {}", "checkout.new");
            break;
        case PROVIDER_NOT_READY:
            logger.warn("Provider not initialized yet");
            break;
        case TARGETING_KEY_MISSING:
            logger.warn("Evaluation context missing targeting key");
            break;
        case TYPE_MISMATCH:
            logger.error("Flag value type doesn't match requested type");
            break;
        default:
            logger.error("Evaluation error for flag: {}", "checkout.new", details.getErrorCode());
    }
}
{{< /code-block >}}

### 一般的なエラーコード {#common-error-codes}

| エラーコード | 説明 | 解決策 |
|------------|-------------|------------|
| `PROVIDER_NOT_READY` | 初期構成を受信していない | プロバイダーの初期化を待つか、`setProviderAndWait()` | を使用する
| `FLAG_NOT_FOUND` | 構成にフラグが存在しない | フラグキーを確認するか、Datadog UI でフラグを作成する |
| `TARGETING_KEY_MISSING` | 評価コンテキストにターゲティングキーがない | コンテキスト作成時にターゲティングキーを指定する |
| `TYPE_MISMATCH` | フラグ値を要求された型に変換できない | フラグの型に適した評価メソッドを使用する |
| `INVALID_CONTEXT` | 評価コンテキストが null | 有効な評価コンテキストを指定する |

## 高度な設定 {#advanced-configuration}

ソースの選択と運用設定については、[Server SDK Configuration Sources][9] を正式な参照資料として使用します: 

- [エージェントレス配信を設定する][12] (ポーリング、リクエストタイムアウト、エンドポイントの設定を含む)
- [カスタムエージェントレスエンドポイントを使用する][10] (高度なテスト、ローカル開発、または運用者が管理するプロキシ向け)
- [Agent delivery を使用する][13] (Remote Configuration を通じて設定を受信するため)
- [既存の Remote Configuration 設定を移行する][11] し、非推奨の `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` 設定を削除します
- [アプリケーションより先に Agent を起動する][18] (Agent delivery を使用する場合)

スタンドアロンプロバイダーは、実験のエクスポージャーと集計されたフラグ評価イベントを Datadog に直接送信します。この経路では、アプリケーションの `DD_API_KEY` と `DD_SITE` の設定を使用します。`dd-java-agent` がアタッチされている場合、エージェントレス配信では Datadog Agent のイベントプロキシを優先し、直接配信にフォールバックできます。

`feature_flag.evaluations` メトリクスは、[サーバーサイドフラグ評価メトリクス][8] ガイドに記載された別の OTLP 設定を使用します。

利用可能なグラフ表示の詳細については、[Feature Flag Graphs](/feature_flags/concepts/flag_graphs/) を参照します。

### フラグ評価を含むトレースの収集{#collect-traces-with-flag-evaluations}

このオプション設定を使用して、フラグバリアントごとのリクエストエラーとレイテンシーを調査します。[Java APM トレーシング][22] を設定し、トレースが Datadog に到達することを確認します。`dd-java-agent` 1.69.0 以降を使用します。

[APM トレースエンリッチメント][21] を有効にし、アプリケーションの起動時に Java エージェントを読み込みます: 

```bash
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

トレースされたリクエスト中にフラグを評価します。SDK は、アクティブなトレースのルートスパンにフラグ評価データを添付します。アプリケーションの既存のフラグ設定ソースを維持します。トレースとエンリッチメントのために変更する必要はありません。

[はじめに](#getting-started) の最小限の設定で、フラグの受信と評価には十分です。トレースを収集する場合や、評価をトレースに添付する場合は、Java エージェントを追加します。

### Agent delivery の使用{#use-agent-delivery}

Datadog Agent を介してフラグ設定を受信するには、`dd-openfeature` と `dd-java-agent` バージョン 1.69.0 以降を使用します。この設定には、アプリケーションの JVM 内の Java エージェントと、別の Datadog Agent サービスの両方が必要です。

1. Agent 7.55 以降に API(アプリケーションプログラミングインターフェース) キーと Datadog サイトを設定し、Remote Configuration を有効にします。[Agent delivery を使用する][13] を参照します。
2. `dd-java-agent` を `-javaagent` JVM オプションで読み込み、`remote_config` を選択します: 

{{< code-block lang="bash" >}}
export DD_ENV='<YOUR_ENVIRONMENT>'
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config

java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
{{< /code-block >}}

Java エージェントのインストール手順については、[Java SDK を JVM に追加する][20] を参照します。ランタイムが Java コマンドを制御している場合は、`JAVA_TOOL_OPTIONS` を通じて `-javaagent` を設定します。

3. `com.datadog.openfeature.Provider` を [はじめに](#getting-started) に示すように登録します。

Remote Configuration は、エージェントレス配信にフォールバックしません。既存のインストールを切り替えるには、[既存の Remote Configuration 設定を移行する][11] の手順に従います。

### アプリケーションのシャットダウン{#application-shutdown}

アプリケーションのシャットダウン時に `OpenFeatureAPI.getInstance().shutdown()` を呼び出して、ポーリングを停止し、保留中のイベントをフラッシュします。プロバイダーは、Java エージェントなしで実行される場合、JVM シャットダウンフックも登録します。

### カスタム初期化タイムアウト{#custom-initialization-timeout}

プロバイダーが初期設定を待つ時間を設定します: 

{{< code-block lang="java" >}}
import com.datadog.openfeature.Provider;
import java.util.concurrent.TimeUnit;

Provider.Options options = new Provider.Options()
    .initTimeout(10, TimeUnit.SECONDS);

api.setProviderAndWait(new Provider(options));
{{< /code-block >}}

### 構成変更イベント{#configuration-change-events}

選択した設定ソースからの更新をリッスンします: 

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

client.on(ProviderEvent.PROVIDER_CONFIGURATION_CHANGED, (event) -> {
    logger.info("Flag configuration updated: {}", event.getMessage());
    // Optionally re-evaluate flags or trigger cache refresh
});
{{< /code-block >}}

プロバイダーの準備が完了すると、受信した新しいフラグ設定ごとに `PROVIDER_CONFIGURATION_CHANGED` を発行します。

### 複数のクライアント{#multiple-clients}

名前付きクライアントを使用して、ドメインまたはチームごとにコンテキストとフラグを整理します。

{{< code-block lang="java" >}}
// Named clients share the same provider instance but can have different contexts
Client checkoutClient = api.getClient("checkout");
Client analyticsClient = api.getClient("analytics");

// Each client can have its own evaluation context
EvaluationContext checkoutContext = new MutableContext("session-abc");
EvaluationContext analyticsContext = new MutableContext("user-123");

boolean newCheckout = checkoutClient.getBooleanValue(
    "checkout.ui.new", false, checkoutContext
);

boolean enhancedAnalytics = analyticsClient.getBooleanValue(
    "analytics.enhanced", false, analyticsContext
);
{{< /code-block >}}

`Provider` インスタンスはグローバルに共有されます。クライアント名は整理のみを目的としており、個別のプロバイダーインスタンスを作成するものではありません。すべてのクライアントは、同じ基盤となる Datadog プロバイダーとフラグ設定を使用します。

## 独自のデータストアへのエクスポージャーの記録{#record-exposures-in-your-own-data-store}

`com.datadog.openfeature.ExposureHook`を使用して、独自のログ、データウェアハウス、または分析パイプラインにエクスポージャーを記録します。プロバイダーが Datadog 向けに使用するものと同じエクスポージャー判定を渡して、各フラグ評価の後にユーザーのコードを呼び出します。Datadog へのエクスポージャーの送信を停止するには、`DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` を設定します。[独自のデータストアにフィーチャーフラグのエクスポージャーを記録する][19] を参照します。

## 評価テレメトリとエクスポージャーの設定{#configure-evaluation-telemetry-and-exposures}

両方のオプションはデフォルトで有効になっており、構成するプロバイダーにのみ適用されます。

| プロバイダーオプション| `false` | に設定した場合
| --- | --- |
| `evaluationTelemetryEnabled` | プロバイダーはフラグ評価イベントを送信せず、`feature_flag.evaluations` メトリクスを記録せず、APM スパンにフラグ評価データを追加しません。|
| `exposuresEnabled` | プロバイダーを介した評価は、エクスポージャーとして記録されません。プロバイダーは Datadog にエクスポージャーを送信せず、`ExposureHook` にも報告しません。これらの評価は、他のプロバイダーのエクスポージャーの重複排除には計上されません。|

これら2つのオプションは独立しています。どちらもフラグの値や割り当てを変更しません。プロバイダーは作成時にそれらを読み取ります。

`Provider.Options` でオプションを設定します: 

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI.getInstance().setProviderAndWait(new Provider(new Provider.Options()
    .evaluationTelemetryEnabled(false)
    .exposuresEnabled(false)));
```

プロセス全体を制御するには、次の環境変数を使用します: 

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` は Datadog へのエクスポージャーの送信を停止します。`exposuresEnabled` を `false` に設定する場合とは異なり、エクスポージャーの記録は継続され、`ExposureHook` は引き続きそれらを受信します。
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false`フラグ評価イベントのみを停止します。

### 後の評価でエクスポージャーを記録{#record-the-exposure-at-a-later-evaluation}

一部のアプリケーションでは、対象者がバリアントを体験する前にバリアントを割り当てます。例えば、アプリケーションが送信する通知のバージョンを選択し、対象者がその通知を開いたときにそのバージョンが表示される場合などです。後の評価でのみエクスポージャーを記録するには、両方のオプションを`false`に設定した状態で、独自のOpenFeatureドメインの下に2つ目のプロバイダーを登録します。他のすべての評価にはデフォルトのプロバイダーを使用します: 

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.Client;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
api.setProviderAndWait("no-exposures", new Provider(new Provider.Options()
    .evaluationTelemetryEnabled(false)
    .exposuresEnabled(false)));

Client client = api.getClient();
Client noExposuresClient = api.getClient("no-exposures");

MutableContext user = new MutableContext("user-123");

// When sending the notification: the variant, with no exposure or evaluation telemetry.
String planned = noExposuresClient.getStringValue("digest-subject-line", "control", user);

// When the subject opens the notification: the same variant, and the exposure.
String seen = client.getStringValue("digest-subject-line", "control", user);
```

- 両方のプロバイダーは同じフラグ設定を使用するため、同じフラグ、ターゲティングキー、属性に対して同じバリアントを返します。
- `no-exposures` クライアントを介した評価では対象者はエクスポージャーとして記録されないため、デフォルトクライアントを介した後の評価でエクスポージャーが記録されます。
- 実験結果には、記録されたエクスポージャーのみがカウントされます。デフォルトのプロバイダーを介した評価なしで対象者がバリアントを体験した場合、その対象者は結果に含まれません。`no-exposures` クライアントは、エクスポージャーを記録する評価よりも前に行われる評価にのみ使用します。
- 両方のプロバイダーは、プロセス内で 1 つのフラグ設定を共有します。2つ目のプロバイダーは、設定を再ダウンロードしません。
- `experimentationOptOutMode` を設定する場合は、両方のプロバイダーに同じ値を設定します。

## ベストプラクティス{#best-practices}

### 早期の初期化{#initialize-early}
アプリケーションのライフサイクルのできるだけ早い段階 (例: `main()` やアプリケーションの起動時) で、OpenFeature プロバイダーを初期化します。これにより、ビジネスロジックが実行される前にフラグを準備しておくことができます。

### 意味のあるデフォルト値を使用する {#use-meaningful-default-values}
フラグの評価が失敗した場合でも安全な動作を維持できるよう、適切なデフォルト値を必ず指定します:

{{< code-block lang="java" >}}
// Good: Safe default that maintains current behavior
boolean useNewAlgorithm = client.getBooleanValue("algorithm.new", false, context);

// Good: Conservative default for limits
int rateLimit = client.getIntegerValue("rate.limit", 100, context);
{{< /code-block >}}

### コンテキストを一度作成する {#create-context-once}
リクエスト/ユーザー/セッションごとに評価コンテキストを 1 回作成し、すべてのフラグ評価で再利用します:

{{< code-block lang="java" >}}
// In a web filter or request handler
EvaluationContext userContext = new MutableContext(userId)
    .add("email", user.getEmail())
    .add("tier", user.getTier());

// Reuse context for all flags in this request
boolean featureA = client.getBooleanValue("feature.a", false, userContext);
boolean featureB = client.getBooleanValue("feature.b", false, userContext);
{{< /code-block >}}

フラグ評価のたびに評価コンテキストを再構築すると、不要なオーバーヘッドが発生します。リクエストのライフサイクルの開始時にコンテキストを 1 回作成し、その後のすべてのフラグ評価に渡します。

### 初期化の失敗を処理する（オプション） {#handle-initialization-failures-optional}
デフォルトのフラグ値でアプリケーションが機能する場合は、初期化の失敗を処理することを検討します:

{{< code-block lang="java" >}}
try {
    api.setProviderAndWait(new Provider());
} catch (ProviderNotReadyError e) {
    // Log error and continue with defaults
    logger.warn("Feature flags not ready, using defaults", e);
    // Application will use default values for all flags
}
{{< /code-block >}}

機能フラグがアプリケーションの動作に不可欠な場合は、例外を伝播させて起動を阻止します。

### 一貫したターゲティングキーを使用する {#use-consistent-targeting-keys}
一貫性のある安定した識別子をターゲティングキーとして使用します:
- **推奨**: ユーザー ID、セッション ID、デバイス ID
- **非推奨**: タイムスタンプ、ランダムな値、頻繁に変更される ID

### フラグ評価を監視する {#monitor-flag-evaluation}
詳細な評価結果をログ記録やデバッグに使用します:

{{< code-block lang="java" >}}
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("feature.critical", false, context);

logger.info("Flag: {} | Value: {} | Variant: {} | Reason: {}",
    "feature.critical",
    details.getValue(),
    details.getVariant(),
    details.getReason()
);
{{< /code-block >}}

## 評価イベントとプライバシー {#evaluation-events-and-privacy}

EVP フラグ評価イベントでターゲティングキーのハッシュ化と環境設定によるコンテキスト収集を行うには、`dd-openfeature` と `dd-java-agent` 1.68.0 以降を使用します。これらのイベントはデフォルトで有効になっています。このイベントパスだけを無効にするには、`DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` を設定します。収集されるデータ、オプトアウトの範囲、配信要件については、[サーバーサイド評価イベントとプライバシー][23] を参照してください。

## テスト{#testing}

専用の Datadog 環境で `com.datadog.openfeature.Provider` を使用してテストするか、OpenFeature の `InMemoryProvider` を使用してテスト内のフラグ値を制御します。次の例では、オフラインテストに `InMemoryProvider` を使用しています。これは `dd-openfeature` に含まれる OpenFeature SDK の依存関係に同梱されています。

{{< code-block lang="java" >}}
import dev.openfeature.sdk.Client;
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.providers.memory.Flag;
import dev.openfeature.sdk.providers.memory.InMemoryProvider;
import java.util.Map;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class CheckoutFlagTest {
    private Client client;

    @BeforeEach
    void setUp() {
        Map<String, Flag<?>> flags = Map.of(
            "new-checkout-flow", Flag.<Boolean>builder()
                .variant("on", true)
                .variant("off", false)
                .defaultVariant("on")
                .build(),
            "ui-theme", Flag.<String>builder()
                .variant("dark", "dark")
                .variant("light", "light")
                .defaultVariant("light")
                .build()
        );

        OpenFeatureAPI api = OpenFeatureAPI.getInstance();
        api.setProviderAndWait(new InMemoryProvider(flags));
        client = api.getClient();
    }

    @AfterEach
    void tearDown() {
        OpenFeatureAPI.getInstance().shutdown();
    }

    @Test
    void newCheckoutEnabledByDefault() {
        assertTrue(client.getBooleanValue("new-checkout-flow", false));
    }

    @Test
    void missingFlagReturnsDefault() {
        assertFalse(client.getBooleanValue("does-not-exist", false));
    }
}
{{< /code-block >}}

`OpenFeatureAPI.getInstance()` はシングルトンです。常に `@AfterEach` (または同等の処理) で `shutdown()` を呼び出します。そうしないと、プロバイダーの状態がテストクラス間に漏れ、テストスイートが不安定になります。

Spring Boot テストでは、`@TestConfiguration` Bean または `@SpringBootTest` クラスの `@BeforeAll` フックを通じて `InMemoryProvider` を登録します。OpenFeature API シングルトンは Spring コンテキストの存続期間中保持されるため、初期化は 1 回だけ実行すれば十分です。

## トラブルシューティング{#troubleshooting}

**Flagging Platform** から、選択した構成ソースを経由して **Java SDK** までのフラグデータの経路を追跡します。Agentless と Remote Configuration では要件が異なります。接続のトラブルシューティングを行う前に、使用中の構成ソースを確認します。

### 1. Flagging Platform: フラグの構成を確認{#1-flagging-platform-verify-flag-configuration}

インフラストラクチャを確認する前に、フラグ自体が正しく設定されていることを確認します:

1. フラグが対象の環境で **有効** になっており、無効になっていないこと。フラグは各環境でデフォルトで無効になっています。
2. フラグが **正しい環境** (`DD_ENV`) を対象としていること。フラグは特定のサービスを対象とするものではなく、有効化された環境内のすべてのサービスに適用されます。
3. `DD_ENV` の値が [{{< ui >}}Feature Flag Environments{{< /ui >}}][5] に表示されること。表示されない場合、その環境ではまだフラグのトラフィックが発生していません。

### 2. 構成ソースの確認 {#2-verify-the-configuration-source}

#### Agentless 配信 {#agentless-delivery}

1. `dd-openfeature` がバージョン 1.69.0 以降であることを確認します。
2. `DD_FEATURE_FLAGS_ENABLED` が未設定か、`true` に設定されていることを確認します。
3. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` が設定されているか、ソースとレガシープロバイダーの設定がどちらも未設定であることを確認します。
4. アプリケーションコードが `com.datadog.openfeature.Provider` を初期化していることを確認します。
5. アプリケーションプロセスに `DD_API_KEY` と正しい `DD_ENV` があることを確認します。組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` が設定されていることを確認します。
6. アプリケーションが Datadog へのアウトバウンド HTTPS リクエストを行えることを確認します。
7. デバッグログを有効にし、認証、タイムアウト、または構成形式の不正に関するメッセージがないか確認します。

#### Agent 配信 {#agent-delivery}

1. `dd-openfeature` と `dd-java-agent` がバージョン 1.69.0 以降であることを確認します。
2. JVM が `-javaagent` を使用して `dd-java-agent` を読み込むことを確認します。
3. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` が設定されていることを確認します。
4. `DD_FEATURE_FLAGS_ENABLED` が未設定か、`true` に設定されていることを確認します。
5. Agent 7.55 以降が稼働しており、接続できることを確認します。[APM 接続エラー][2] を参照してください。
6. Agent で Remote Configuration が有効になっていることを確認します。[Remote Configuration][1] を参照してください。
7. Agent に有効な API キーと正しい `DD_SITE` があることを確認します。
8. `datadog-agent status` を実行し、Remote Configuration セクションを確認します。[Agent コマンド][6] を参照してください。

### 3. SDK: Java SDK の状態を確認 {#3-sdk-verify-java-sdk-state}

#### デバッグログを有効にする {#enable-debug-logging}

アプリケーションのログ構成で `com.datadog.openfeature` の DEBUG ログを有効にします。Agentless 配信では、プロバイダーの初期化後に構成のポーリングが開始されることを確認します。`DD_TRACE_DEBUG=true` を設定して、評価診断も有効にします。

`remote_config` を使用する場合、プロバイダーには Java エージェントへの接続が必要です。接続を利用できない場合、評価は `PROVIDER_NOT_READY` とともに呼び出し元のデフォルト値を返します。プロバイダーの登録だけでは、構成の配信は確認されません。プロバイダーは Agentless 配信にフォールバックしません。

#### プロバイダーの状態変化を監視する {#monitor-provider-state-changes}

アプリケーションの起動初期にイベントリスナーを追加し、プロバイダーのライフサイクルの遷移を監視します。イベントリスナーは、初期化後の接続の変化を検出します:

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

client.on(ProviderEvent.PROVIDER_READY, (event) -> {
    logger.info("Feature flag provider is ready");
});

client.on(ProviderEvent.PROVIDER_ERROR, (event) -> {
    logger.error("Feature flag provider error: {}", event.getMessage());
});

client.on(ProviderEvent.PROVIDER_STALE, (event) -> {
    logger.warn("Feature flag provider configuration is stale");
});

client.on(ProviderEvent.PROVIDER_CONFIGURATION_CHANGED, (event) -> {
    logger.info("Feature flag configuration updated");
});
{{< /code-block >}}

通常の動作後に `PROVIDER_ERROR` または `PROVIDER_STALE` イベントが発生した場合は、選択した構成ソースで障害が発生したことを示します。

#### プロバイダーの準備未完了 {#provider-not-ready}

`PROVIDER_NOT_READY` は、プロバイダーが選択したソースから最初の構成を受け取る前にフラグ評価が試行された場合に返されます。

一般的な原因:

- **非同期初期化**: `setProviderAndWait()` の代わりに `setProvider()` が使用されました。最初の構成が到着する前の評価は `PROVIDER_NOT_READY` を返します。
- **初期化タイムアウト**: `setProviderAndWait()` がタイムアウトし (デフォルトは 30 秒)、スローされた `ProviderNotReadyError` がキャッチされました。アプリケーションは、最初の構成を待機している間、フラグの評価を継続します。

`PROVIDER_NOT_READY` がポーリング間隔と初期化間隔を超えて続く場合は、選択したソースを再度確認してください。

#### フラグ評価をデバッグする {#debug-flag-evaluations}

フラグが予期しない値を返す場合は、`getBooleanValue()` の代わりに `getBooleanDetails()` を使用します。`Details` バリアントは、プロバイダーの内部状態を公開する `FlagEvaluationDetails` オブジェクトを返します。

{{< code-block lang="java" >}}
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("your.flag.key", false, context);

logger.info("Flag evaluation details: value={}, variant={}, reason={}, errorCode={}",
    details.getValue(),
    details.getVariant(),
    details.getReason(),
    details.getErrorCode());
{{< /code-block >}}

プロバイダーが特定の結果を返した理由を理解するために、`reason` と `errorCode` を確認します。

####  型不一致エラー {#type-mismatch-errors}

評価メソッドがフラグに設定された型と一致しない場合、`TYPE_MISMATCH` が返されます。各フラグの型に適したメソッドを使用します: `getBooleanValue()`、`getStringValue()`、`getIntegerValue()`、`getDoubleValue()`。

### 4. フラグプラットフォーム: Datadog でのデータ表示の確認 {#4-flagging-platform-verify-data-appears-in-datadog}

<div class="alert alert-warning"> サポートされているテレメトリパスが設定されていない場合、Java はエクスポージャーイベントや <code>feature_flag.evaluations</code> メトリクスをエクスポートしません。それらが存在しないことは、設定の読み込みやローカル評価が失敗したことを示すものではありません。</div>

####  フラグ評価メトリクス {#flag-evaluation-metrics}

フラグ評価数は、フラグキー、結果バリアント、評価理由でタグ付けされた `feature_flag.evaluations` カウンターメトリクスとして Datadog に表示されます。完全なセットアップガイドとトラブルシューティングの手順については、<a href="/feature_flags/guide/server_flag_evaluation_metrics/">サーバーサイドフラグ評価メトリクスの設定</a> を参照します。

####  実験のエクスポージャー {#experiment-exposures}

選択した構成パスがエクスポージャーをサポートしている場合、エクスポージャーは実験に関連付けられたフラグに対してのみ表示されます。標準の機能フラグは、エクスポージャーイベントを生成しません。エクスポージャーが表示されない場合: 

1.  Datadog UI(ユーザーインターフェース) で、フラグが実験に関連付けられていることを確認します。
2.  スタンドアロンのエージェントレス配信を使用している場合は、アプリケーション API(アプリケーションプログラミングインターフェース) キー、サイト、アウトバウンドの HTTPS(Hypertext Transfer Protocol Secure) 接続を確認します。Agent イベントプロキシを使用している場合は、Agent の接続を確認します。
3.  Agent 配信を使用している場合は、アプリケーションの起動時に Agent が利用可能だったことを確認します。利用可能でなかった場合は、アプリケーションを再起動します。[Agent の可用性][18]を参照します。

##  詳細資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/remote_configuration/
[2]: /ja/tracing/troubleshooting/connection_errors/
[3]: /ja/agent/troubleshooting/site/
[5]: https://app.datadoghq.com/feature-flags/settings/environments
[6]: /ja/agent/configuration/agent-commands/
[7]: /ja/account_management/api-app-keys/#api-keys
[8]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[9]: /ja/feature_flags/concepts/configuration_sources/
[10]: /ja/feature_flags/concepts/configuration_sources/#use-a-custom-agentless-endpoint
[11]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[12]: /ja/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[13]: /ja/feature_flags/concepts/configuration_sources/#use-agent-remote-configuration
[14]: /ja/getting_started/site/
[18]: /ja/feature_flags/concepts/configuration_sources/#agent-availability
[19]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/
[20]: /ja/tracing/trace_collection/dd_libraries/java/#add-the-java-sdk-to-the-jvm
[21]: /ja/feature_flags/guide/apm_trace_enrichment/
[22]: /ja/tracing/trace_collection/dd_libraries/java/
[23]: /ja/feature_flags/guide/server_evaluation_events/
[24]: /ja/feature_flags/concepts/opt_out/
[25]: /ja/feature_flags/concepts/opt_out/#configure-server-sdks