---
description: PHP アプリケーション向けに Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドフィーチャーフラグ
- link: /tracing/trace_collection/dd_libraries/php/
  tag: ドキュメント
  text: PHP トレーシング
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: ガイド
  text: サーバーサイドフラグ評価メトリクスをセットアップする
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: ガイド
  text: Feature Flags 向けの APM トレースエンリッチメントをセットアップする
- link: /feature_flags/concepts/flag_graphs/
  tag: コンセプト
  text: フィーチャーフラググラフ
title: PHP Feature Flags
---
## はじめに {#getting-started}

エージェントレス配信を使用して、Datadog から直接フラグ設定を受信します。SDK は、キャッシュされた設定からローカルでフラグを評価します。

### SDK をインストールする {#install-the-sdk}

Datadog PHP 拡張機能のバージョン **1.28.0 以降**をインストールします。[PHP ライブラリのインストール手順][4]に従います。この拡張機能は Feature Flags API を提供し、Agent と APM トレーシングはオプションです。

PHP 7 以降では Datadog PHP API を使用します。PHP 8 アプリケーションでは、[OpenFeature][1] アダプターも使用できます。

### フラグ配信を設定する {#configure-flag-delivery}

PHP を起動する前に、これらの環境変数を設定します:

{{< code-block lang="bash" >}}
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

`DD_ENV`を [Feature Flags 環境][5]に設定します。Datadog の [API キー][3]を使用します。組織で `datadoghq.com`以外のサイトを使用している場合は、`DD_SITE`を設定します。このページで選択したサイトには、次を使用します {{< region-param key="dd_site" code="true" >}}.

PHP では、`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`を明示的に設定する必要があります。プロバイダーの登録や`DD_FEATURE_FLAGS_ENABLED=true`の設定だけでは、設定の配信は開始されません。`DD_FEATURE_FLAGS_ENABLED=false`が設定されている場合は、削除するか `true`に設定します。

### フラグを評価する {#evaluate-a-flag}

`my-flag`という名前のブール値フラグを作成します。その**Server**配信チャネルを有効にし、ターゲット環境で有効にします。

PHP 7 または PHP 8 の場合、Datadog クライアントを作成し、フラグを評価します:

{{< code-block lang="php" >}}
<?php

use DDTrace\FeatureFlags\Client;

$flags = new Client();
$enabled = $flags->getBooleanValue('my-flag', false);
{{< /code-block >}}

`my-flag`を環境内のフラグキーに置き換えます。この例では、ターゲティング属性なしでグローバルフラグを評価します。

PHP 8 の OpenFeature API を使用する場合は、`open-feature/sdk`のバージョン 2.1 以降をインストールします:

{{< code-block lang="bash" >}}
composer require open-feature/sdk:^2.1
{{< /code-block >}}

Datadog プロバイダーを登録し、フラグを評価します:

{{< code-block lang="php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\OpenFeatureAPI;

$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());
$client = $api->getClient('my-service');
$enabled = $client->getBooleanValue('my-flag', false);
{{< /code-block >}}

どちらの API も、同じ拡張機能と環境設定を使用します。最初の評価では、初期設定を最大 10 秒間待機します。設定が利用できない場合、SDK は指定されたデフォルト値を返します。その後の評価では、別の初期化待機を開始することなく、利用可能な更新が使用されます。

## 評価コンテキストを設定する {#set-the-evaluation-context}

フラグターゲティングのユーザーまたはエンティティを識別する評価コンテキストを定義します。ターゲティングキーは、パーセンテージロールアウトなどでトラフィックを一貫して割り当てるために使用されます。追加の属性により、「米国のユーザーに対して有効にする」や「プレミアムティアのユーザーに対して有効にする」といったターゲティングルールが可能になります。

### Datadog API{#datadog-api}

Datadog PHP API の場合、コンテキストを `targetingKey`キーと `attributes`キーを持つ配列として渡します:

{{< code-block lang="php" >}}
$context = [
    'targetingKey' => 'user-123',
    'attributes' => [
        'email' => 'user@example.com',
        'country' => 'US',
        'tier' => 'premium',
        'age' => 25,
    ],
];
{{< /code-block >}}

### OpenFeature アダプター {#openfeature-adapter}

OpenFeature アダプターの場合、OpenFeature PHP SDK の `EvaluationContext`を使用します:

{{< code-block lang="php" >}}
use OpenFeature\implementation\flags\Attributes;
use OpenFeature\implementation\flags\EvaluationContext;

$context = new EvaluationContext(
    'user-123',
    new Attributes([
        'email' => 'user@example.com',
        'country' => 'US',
        'tier' => 'premium',
        'age' => 25,
    ])
);
{{< /code-block >}}

<div class="alert alert-warning">評価コンテキストの属性は、文字列、数値、ブール値といったフラットなプリミティブ値である必要があります。ネストされた配列、オブジェクト、null 値は、ターゲティングとエクスポージャーレポートでは無視されます。</div>

## フラグを評価する {#evaluate-flags}

クライアントをセットアップした後、アプリケーション全体でフラグを評価できます。各フラグは一意の文字列キーによって識別され、期待される型の値を返す型指定されたメソッドで評価されます。フラグが存在しない場合、または評価できない場合、SDK は指定されたデフォルト値を返します。

### ブール値フラグ{#boolean-flags}

オン/オフまたは真/偽の条件を表すフラグには、`getBooleanValue`を使用します:

{{< code-block lang="php" >}}
$enabled = $flags->getBooleanValue('new-checkout-flow', false, $context);

if ($enabled) {
    showNewCheckout();
} else {
    showLegacyCheckout();
}
{{< /code-block >}}

OpenFeature を使用する場合:

{{< code-block lang="php" >}}
$enabled = $client->getBooleanValue('new-checkout-flow', false, $context);
{{< /code-block >}}

### 文字列フラグ{#string-flags}

バリアントまたは構成文字列を選択するフラグには、`getStringValue`を使用します:

{{< code-block lang="php" >}}
$theme = $flags->getStringValue('ui-theme', 'light', $context);

switch ($theme) {
    case 'dark':
        setDarkTheme();
        break;
    case 'light':
    default:
        setLightTheme();
        break;
}
{{< /code-block >}}

### 数値フラグ{#numeric-flags}

数値フラグには、`getIntegerValue`または`getFloatValue`を使用します。これらのメソッドは、制限、パーセンテージ、乗数などの数値パラメーターに機能が依存する場合に適しています:

{{< code-block lang="php" >}}
$maxItems = $flags->getIntegerValue('cart-max-items', 20, $context);

$discountRate = $flags->getFloatValue('discount-rate', 0.0, $context);
{{< /code-block >}}

### オブジェクトフラグ{#object-flags}

構造化データには、`getObjectValue`を使用します。これは PHP 配列を返します:

{{< code-block lang="php" >}}
$config = $flags->getObjectValue('feature-config', [
    'maxRetries' => 3,
    'timeout' => 30,
], $context);

$maxRetries = $config['maxRetries'] ?? 3;
$timeout = $config['timeout'] ?? 30;
{{< /code-block >}}

### フラグ評価の詳細 {#flag-evaluation-details}

フラグの値だけでなく、それ以上の情報が必要な場合は、`get<Type>Details`メソッドを使用します。これらのメソッドは、評価された値と評価を説明するメタデータの両方を返します:

{{< code-block lang="php" >}}
$details = $flags->getBooleanDetails('new-feature', false, $context);

printf("Value: %s\n", $details->getValue() ? 'true' : 'false');
printf("Variant: %s\n", $details->getVariant() ?? 'none');
printf("Reason: %s\n", $details->getReason());

if ($details->isError()) {
    printf("Error Code: %s\n", $details->getErrorCode());
    printf("Error Message: %s\n", $details->getErrorMessage());
}
{{< /code-block >}}

フラグの詳細は、評価の動作をデバッグし、なぜユーザーが特定の値を受け取ったのかを理解するのに役立ちます。

## 独自のデータストアにエクスポージャーを記録する {#record-exposures-in-your-own-data-store}

`DDTrace\OpenFeature`の `ExposureHook`を使用して、独自のログ、データウェアハウス、または分析パイプラインにエクスポージャーを記録します。このフックは、OpenFeature アダプターを介した各フラグ評価の後に、ユーザーのコードを呼び出します。繰り返しを含め、すべてのエクスポージャーが報告されるため、レコードの重複は自分で排除します。Datadog へのエクスポージャーの送信を停止するには、`DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`を設定します。SDK の最小要件やその他の詳細については、[Record Feature Flag Exposures in Your Own Data Store][12]を参照します。

## 一通りの使用例 {#complete-examples}

以下の例では、初期化、評価コンテキスト、型指定された評価、および評価の詳細を組み合わせています。

### PHP 7 および PHP 8: Datadog API {#php-7-and-php-8-datadog-api}

{{< code-block lang="php" >}}
<?php

use DDTrace\FeatureFlags\Client;

$flags = new Client();

$context = [
    'targetingKey' => 'user-123',
    'attributes' => [
        'country' => 'US',
        'tier' => 'premium',
    ],
];

$details = $flags->getStringDetails('checkout-copy', 'control', $context);

if ($details->isError()) {
    error_log(sprintf(
        'Flag evaluation failed: %s %s',
        $details->getErrorCode(),
        $details->getErrorMessage()
    ));
}

if ($details->getValue() === 'treatment') {
    showTreatmentCopy();
} else {
    showControlCopy();
}
{{< /code-block >}}

### PHP 8: OpenFeature アダプター {#php-8-openfeature-adapter}

{{< code-block lang="php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\implementation\flags\Attributes;
use OpenFeature\implementation\flags\EvaluationContext;
use OpenFeature\OpenFeatureAPI;

$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());

$client = $api->getClient('checkout-service', '1.0.0');
$context = new EvaluationContext(
    'user-123',
    new Attributes([
        'country' => 'US',
        'tier' => 'premium',
    ])
);

$details = $client->getStringDetails('checkout-copy', 'control', $context);
$error = $details->getError();

if ($error !== null) {
    error_log(sprintf(
        'Flag evaluation failed: %s %s',
        $error->getResolutionErrorCode()->getValue(),
        $error->getResolutionErrorMessage()
    ));
}

if ($details->getValue() === 'treatment') {
    showTreatmentCopy();
} else {
    showControlCopy();
}
{{< /code-block >}}

## コンテキストなしの評価 {#evaluation-without-context}

評価コンテキストを提供せずにフラグを評価できます。これは、ユーザー固有のターゲティングを必要としないグローバルフラグに役立ちます:

{{< code-block lang="php" >}}
$maintenanceMode = $flags->getBooleanValue('maintenance-mode', false);

if ($maintenanceMode) {
    http_response_code(503);
    echo 'Service temporarily unavailable';
    return;
}
{{< /code-block >}}

## 追加設定 {#additional-configuration}

### サービスの識別とトレーシング {#service-identification-and-tracing}

テレメトリ内でアプリケーションを識別するために、`DD_SERVICE`と`DD_VERSION`を設定します。これらの設定は、フラグを受信するために必須ではありません。

{{< code-block lang="bash" >}}
export DD_SERVICE=<YOUR_SERVICE_NAME>
export DD_VERSION=<YOUR_APP_VERSION>
{{< /code-block >}}

APM トレーシングを追加するには、[Tracing PHP Applications][4]に従います。トレースアノテーションについては、[APM trace enrichment][9]を参照します。

### エージェント配信 {#agent-delivery}

Datadog Agent 経由でフラグを受信するには、[API キー][3]を使用して Agent を設定し、[Remote Configuration][2]を有効にします。以下のアプリケーション環境変数を設定します:

{{< code-block lang="bash" >}}
export DD_FEATURE_FLAGS_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
export DD_REMOTE_CONFIG_ENABLED=true
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

アプリケーション API は変更されません。アプリケーションの必要に応じてサービス識別を設定します。

### Agent 配信からの移行 {#migrate-from-agent-delivery}

`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`を設定し、PHP プロセスの環境で `DD_API_KEY`を指定します。`DD_ENV`をフラグ環境と一致させておきます。組織が`datadoghq.com`以外のサイトを使用している場合は、`DD_SITE`を設定します。次に、`DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED`を削除して PHP ワーカーを再起動します。

`DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true`のみを `DD_FEATURE_FLAGS_ENABLED=true`に置き換えると、設定の配信が停止します。PHP では、明示的なソースも必要です。Agent 配信を維持するには、`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`を設定します。

他の Datadog 製品が Remote Configuration を使用している場合は、Remote Configuration を有効にしたままにします。共通の移行手順については、[Migrate an existing Remote Configuration setup][8]を参照します。

### 配信設定 {#delivery-settings}

SDK は 30 秒ごとにフラグの更新をポーリングします。リクエストのタイムアウトは 5 秒です。これらの値は `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_POLL_INTERVAL_SECONDS`と `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_REQUEST_TIMEOUT_SECONDS`で設定します。

初回評価のタイムアウトを変更するには、`DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS` を設定します。デフォルト値は `10000` ミリ秒です。認証情報、エンドポイント、および環境設定は、プロセスの起動時に解決されます。変更後は PHP ワーカーを再起動します。

エージェントレス配信には、PHP ライブラリのサブプロセスサイドカーが必要です。デフォルトの `auto` サイドカーモードでは、利用可能な場合にサブプロセスを使用します。スレッドモード(スレッドモードへの自動フォールバックを含む)は、エージェントレス配信をサポートしていません。

その他のソース設定については、[構成ソース][10] を参照します。

## テスト {#testing}

実際の Datadog プロバイダーを使用して専用の Datadog テスト環境でテストするか、ユニットテストで機能フラグの評価をテストダブルに置き換えることができます。

OpenFeature PHP SDK 2.1 には、組み込みのインメモリプロバイダーは含まれていません。ユニットテストでは、機能フラグの評価をアプリケーションインターフェースでラップし、フェイク実装を注入します: 

{{< code-block lang="php" filename="FeatureFlags.php" >}}
<?php

use DDTrace\FeatureFlags\Client;

interface FeatureFlagReader
{
    public function getBooleanValue($flagKey, $defaultValue, array $context = []);
}

final class DatadogFeatureFlagReader implements FeatureFlagReader
{
    private $client;

    public function __construct(Client $client = null)
    {
        $this->client = $client ?: new Client();
    }

    public function getBooleanValue($flagKey, $defaultValue, array $context = [])
    {
        return $this->client->getBooleanValue($flagKey, $defaultValue, $context);
    }
}

final class InMemoryFeatureFlagReader implements FeatureFlagReader
{
    private $flags;

    public function __construct(array $flags)
    {
        $this->flags = $flags;
    }

    public function getBooleanValue($flagKey, $defaultValue, array $context = [])
    {
        return array_key_exists($flagKey, $this->flags)
            ? (bool) $this->flags[$flagKey]
            : $defaultValue;
    }
}
{{< /code-block >}}

テスト設定でフェイクを使用します: 

{{< code-block lang="php" filename="CheckoutTest.php" >}}
$flags = new InMemoryFeatureFlagReader([
    'new-checkout-flow' => true,
]);

$checkout = new CheckoutService($flags);

self::assertTrue($checkout->usesNewCheckoutFlow('user-123'));
{{< /code-block >}}

## トラブルシューティング {#troubleshooting}

### 機能フラグが常にデフォルト値を返す {#feature-flags-always-return-default-values}

機能フラグが予期せず常にデフォルト値を返す場合は、以下を確認してください。

- PHP 拡張機能のバージョンが 1.28.0 以降であることを確認します。
- `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` が PHP の起動前に設定されていることを確認します。
- `DD_FEATURE_FLAGS_ENABLED` が `false` に設定されていないことを確認します。
- PHP プロセスが `DD_API_KEY`、`DD_ENV`、および正しい `DD_SITE` を受信していることを確認します。
- `DD_ENV` がフラグ用に構成された環境と一致していることを確認します。
- PHP サイドカーが Datadog に接続でき、サブプロセスモードを使用していることを確認します。
- 評価の詳細を調べ、返されたデフォルト値と正常なフラグ評価を区別します。
- `remote_config` を選択した場合は、Agent の接続性と Remote Configuration の設定を確認します。[Agent の可用性][11] を参照します。

### OpenFeature プロバイダーが見つからない {#openfeature-provider-not-found}

OpenFeature アダプターは、PHP 8 アプリケーションでのみ利用可能です。`DDTrace\OpenFeature\DataDogProvider` が見つからない場合: 

- アプリケーションが PHP 8 以降で実行されていることを確認します。
- `open-feature/sdk` が Composer を通じてインストールされていることを確認します。
- Datadog PHP トレーサーのバージョンが機能フラグをサポートしていることを確認します。

### ターゲティングルールが一致しない {#targeting-rules-do-not-match}

ターゲティングルールが期待どおりに一致しない場合: 

- 評価対象のユーザー、組織、セッション、またはエンティティに対して、安定した `targetingKey` を設定します。
- Datadog API を使用する際は、`attributes` キーの下にカスタムターゲティングデータを渡します。
- フラットなプリミティブ属性のみを使用します。ネストされた配列、オブジェクト、および null 値は無視されます。
- [{{< ui >}}Feature Flag Environments{{< /ui >}}][5] に `DD_ENV` の値が表示されていることを確認します。

### Datadog {#verify-flag-metrics-and-exposures-in-datadog} でフラグメトリクスとエクスポージャーを確認します。

#### フラグ評価メトリクス {#flag-evaluation-metrics}

オプションの `feature_flag.evaluations` メトリクスは、個別の OpenTelemetry (OTLP) エクスポートパスを使用します。`DD_METRICS_OTEL_ENABLED=true` を設定し、OTLP レシーバーを構成してこのメトリクスを使用します。これらの設定は、フラグの受信や、実験のエクスポージャーおよび評価カウントイベントの送信には必須ではありません。

各評価は、フラグキー、結果のバリアント、および評価理由でタグ付けされたカウンターを出力します。レシーバーのセットアップとトラブルシューティングについては、[サーバーサイドのフラグ評価メトリクスを設定する][6] を参照します。可視化オプションについては、[機能フラグのグラフ][7] を参照します。

#### 実験のエクスポージャー {#experiment-exposures}

エージェントレス配信では、利用可能な場合にローカルイベントプロキシを介して実験のエクスポージャーおよび評価カウントイベントを送信します。それ以外の場合、SDK は `DD_API_KEY` および `DD_SITE` を使用して、これらのイベントを Datadog に直接送信します。

エクスポージャーは、実験に関連付けられたフラグに対してのみ表示されます。実験に関連付けられていない標準の機能フラグは、エクスポージャーイベントを生成しません。エクスポージャーが表示されない場合: 

1. Datadog UI で、フラグが実験に関連付けられていることを確認します。
2. エージェントレス配信の場合は、PHP プロセスが有効な `DD_API_KEY` と正しい `DD_SITE` を持っていることを確認します。
3. サイドカーがローカルイベントプロキシまたは Datadog イベントインテークに到達できることを確認します。Agent 配信の場合は、Agent の API キーを確認します。
4. 評価コンテキストでは、フラットなプリミティブ属性を使用します。ネストされた配列、オブジェクト、および null 値は、エクスポージャーレポートでは無視されます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /ja/agent/remote_config/
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/tracing/trace_collection/dd_libraries/php/
[5]: /ja/feature_flags/concepts/environments/
[6]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[7]: /ja/feature_flags/concepts/flag_graphs/
[8]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /ja/feature_flags/guide/apm_trace_enrichment/
[10]: /ja/feature_flags/concepts/configuration_sources/
[11]: /ja/feature_flags/concepts/configuration_sources/#agent-availability
[12]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/