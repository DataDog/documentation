---
description: Python アプリケーション用に Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドフィーチャーフラグ
- link: /tracing/trace_collection/dd_libraries/python/
  tag: ドキュメント
  text: Pythonトレーシング
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: ガイド
  text: サーバーサイドフラグ評価メトリクスをセットアップする
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: ガイド
  text: フィーチャーフラグ用のAPMトレースエンリッチメントをセットアップする
- link: /feature_flags/concepts/flag_graphs/
  tag: コンセプト
  text: フィーチャーフラググラフ
- link: /feature_flags/concepts/configuration_sources/
  tag: コンセプト
  text: サーバー SDK(ソフトウェア開発キット)構成ソース
title: Python フィーチャーフラグ
---
## 概要 {#overview}

Datadog Python SDK は、デフォルトで Datadog から直接フラグ構成を受け取り、ローカルでフラグを評価します。Datadog Agent やトレーシングのインスツルメンテーションは不要です。このプロバイダーは [OpenFeature][1] を実装しています。

## はじめに {#getting-started}

`ddtrace` 4.17.0 以降および `openfeature-sdk` 0.10.0 以降を使用します。`my-flag` という名前のブール値フラグを作成します。その **Server** 配信チャネルを有効にし、ターゲット環境でもフラグを有効にします。

SDK をインストールします:

```bash
pip install 'ddtrace>=4.17.0' 'openfeature-sdk>=0.10.0'
```

起動前に、アプリケーションの API キーとフラグ環境を設定します:

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。選択したサイトでは、次を使用します {{< region-param key="dd_site" code="true" >}}.

プロバイダーを登録し、フラグを評価します:

```python
from ddtrace.openfeature import DataDogProvider
from openfeature import api

api.set_provider_and_wait(DataDogProvider())
client = api.get_client()
enabled = client.get_boolean_value("my-flag", False)
print(enabled)
```

プロバイダーの初期化により、構成のポーリングが開始されます。新規セットアップの場合、`ddtrace-run`、トレーシング設定、Feature Flags の有効化、またはソース設定は不要です。既存の Agent セットアップについては、[既存の Remote Configuration セットアップを移行する][8] に従います。

## 初期化オプション{#initialization-options}

`set_provider_and_wait` は初期構成を待機し、プロバイダーのデフォルトのタイムアウトは 10 秒です。アプリケーションがデフォルト値で続行する必要がある場合は、初期化エラーを処理します。バックグラウンド初期化には `api.set_provider(DataDogProvider())` を使用します。

## 評価コンテキストの設定{#set-the-evaluation-context}

フラグのターゲティング対象となるユーザーまたはエンティティを識別する評価コンテキストを定義します。評価コンテキストには、返すフラグのバリエーションを決定するために使用される属性が含まれます:

<div class="alert alert-warning">Datadog Feature Flagsでは、評価コンテキストの属性が文字列、数値、ブール値といったフラットなプリミティブ値である必要があります。ネストされたオブジェクトや配列はサポートされておらず、エクスポージャーデータが破棄される可能性があるため、渡さないでください。</div>

{{< code-block lang="python" >}}
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",  # Targeting key (typically user ID)
    attributes={
        "email": "user@example.com",
        "country": "US",
        "tier": "premium",
        "age": 25
    }
)
{{< /code-block >}}

ターゲティングキーは、一貫したトラフィック分散(パーセンテージロールアウト)に使用されます。追加の属性により、上記の例のような「米国のユーザーに対して有効にする」や「プレミアムティアのユーザーに対して有効にする」といったターゲティングルールが可能になります。

## フラグの評価{#evaluate-flags}

プロバイダーを設定し、クライアントを作成した後、アプリケーション全体でフラグを評価できます。フラグの評価は、SDK がローカルにキャッシュされた構成データを使用するため、評価中にネットワークリクエストが発生せず、ローカルで高速に行われます。

各フラグはキー(一意の文字列)によって識別され、期待される型の値を返す型指定されたメソッドで評価できます。フラグが存在しない場合、または評価できない場合、SDK は指定されたデフォルト値を返します。

### ブールフラグ{#boolean-flags}

オン/オフまたは真/偽の条件を表すフラグには、`get_boolean_value` を使用します:

{{< code-block lang="python" >}}
enabled = client.get_boolean_value("new-checkout-flow", False, eval_ctx)

if enabled:
    show_new_checkout()
else:
    show_legacy_checkout()
{{< /code-block >}}

### 文字列フラグ{#string-flags}

複数のバリアントまたは構成文字列から選択するフラグには、`get_string_value` を使用します:

{{< code-block lang="python" >}}
theme = client.get_string_value("ui-theme", "light", eval_ctx)

if theme == "dark":
    set_dark_theme()
elif theme == "light":
    set_light_theme()
else:
    set_light_theme()
{{< /code-block >}}

### 数値フラグ{#numeric-flags}

数値フラグには、`get_integer_value` または `get_float_value` を使用します。これらは、機能が上限、パーセンテージ、乗数などの数値パラメーターに依存する場合に適しています。

{{< code-block lang="python" >}}
max_items = client.get_integer_value("cart-max-items", 20, eval_ctx)

discount_rate = client.get_float_value("discount-rate", 0.0, eval_ctx)
{{< /code-block >}}

### オブジェクトフラグ{#object-flags}

構造化データには、`get_object_value` を使用します。これは、複雑な設定を含む辞書を返します。

{{< code-block lang="python" >}}
config = client.get_object_value("feature-config", {
    "maxRetries": 3,
    "timeout": 30
}, eval_ctx)

max_retries = config.get("maxRetries", 3)
timeout = config.get("timeout", 30)
{{< /code-block >}}

### フラグ評価の詳細{#flag-evaluation-details}

フラグの値以外の情報も必要な場合は、`*_details` メソッドを使用します。これらは、評価された値と、その評価を説明するメタデータの両方を返します。

{{< code-block lang="python" >}}
details = client.get_boolean_details("new-feature", False, eval_ctx)

print(f"Value: {details.value}")
print(f"Variant: {details.variant}")
print(f"Reason: {details.reason}")
print(f"Error Code: {details.error_code}")
print(f"Error Message: {details.error_message}")
{{< /code-block >}}

フラグの詳細は、評価の動作をデバッグし、なぜユーザーが特定の値を受け取ったのかを理解するのに役立ちます。

### コンテキストなしの評価{#evaluation-without-context}

評価コンテキストを指定せずにフラグを評価することもできます。これは、ユーザー固有のターゲティングを必要としないグローバルフラグに役立ちます。

{{< code-block lang="python" >}}
# Global feature flag - no context needed
maintenance_mode = client.get_boolean_value("maintenance-mode", False)

if maintenance_mode:
    return "Service temporarily unavailable"
{{< /code-block >}}

## 独自のデータストアへのエクスポージャーの記録 {#record-exposures-in-your-own-data-store}

`ddtrace.openfeature` の `ExposureHook` を使用して、独自のログ、データウェアハウス、または分析パイプラインにエクスポージャーを記録します。各フラグ評価の後、プロバイダーが Datadog 向けに使用するのと同じエクスポージャー判定結果を渡して、ユーザーのコードを呼び出します。Datadog へのエクスポージャーの送信を停止するには、`DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` を設定します。SDK の最小要件やその他の詳細については、[独自のデータストアにフィーチャーフラグのエクスポージャーを記録する][14]を参照します。

## プロバイダーの初期化の待機 {#waiting-for-provider-initialization}

ブロッキング登録では、最初の構成を最大 10 秒間待ち、時間内に構成を取得できなければエラーが発生します。バックグラウンド登録は、初期化が完了する前に戻ります。プロバイダーは、構成が後で到着したときに回復できます。バックグラウンド登録後に準備が整ったことを確認するには、イベントハンドラーを使用します:

{{< code-block lang="python" >}}
import threading
from openfeature import api
from openfeature.event import ProviderEvent
from ddtrace.openfeature import DataDogProvider

# Create an event to wait for readiness
ready_event = threading.Event()

def on_ready(event_details):
    ready_event.set()

# Register event handler
api.add_handler(ProviderEvent.PROVIDER_READY, on_ready)

# Set provider
provider = DataDogProvider()
api.set_provider(provider)

# Wait for background initialization to complete
if ready_event.wait(timeout=30):
    print("Provider is ready")
else:
    print("Provider initialization timed out")

# Create client and evaluate flags
client = api.get_client()
{{< /code-block >}}

プロバイダーは、初期化タイムアウト後もポーリングを継続します。有効な構成が到着するまで、評価は呼び出し元が提供したデフォルト値を返します。

初期化タイムアウトを変更するには、`DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS` を正のミリ秒数に設定します。

## 高度な構成 {#advanced-configuration}

ソースの選択と運用設定については、[サーバー SDK 構成ソース][6]を正式なリファレンスとして参照します:

- [エージェントレス配信の構成][10]（ポーリング、リクエストタイムアウト、エンドポイント設定を含む）
- [カスタムエージェントレスエンドポイントの使用][7]（高度なテスト、ローカル開発、またはオペレーター管理のプロキシ用）
- [Agent 配信の使用][9](Remote Configuration を介して構成を受信するため)
- [既存の Remote Configuration セットアップの移行][8]と、非推奨の `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` 設定の削除

エージェントレス配信では、利用可能な場合、Python は互換性のあるローカルリレーを介して、実験のエクスポージャーと集約されたフラグ評価イベントを送信します。それ以外の場合は、アプリケーション API キーを使用して HTTPS で直接取り込みます。[`serverless-init`][11] はオプションのリレーです。

## 評価イベントとプライバシー {#evaluation-events-and-privacy}

Python はデフォルトで EVP フラグ評価イベントを出力します。実験のエクスポージャーや個別の `feature_flag.evaluations` OTLP メトリクスを無効にせずにこのイベントパスを無効にするには、`DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` を設定します。[サーバーサイド評価イベントとプライバシー][13]に記載されたプライバシーおよび直接配信の動作を利用するには、`ddtrace` 4.16.0 以降を使用します。

## クリーンアップ{#cleanup}

アプリケーションの終了時に、OpenFeature API をシャットダウンしてリソースをクリーンアップします:

{{< code-block lang="python" >}}
api.shutdown()
{{< /code-block >}}

## テスト{#testing}

専用の Datadog テスト環境で実際の Datadog プロバイダーを使用してテストすることも、OpenFeature の `InMemoryProvider` に置き換えてテストコード内で直接フラグ値を制御することもできます。このセクションでは、テストを独立したオフライン環境で実行できるインメモリのアプローチを紹介します。`InMemoryProvider` は `openfeature-sdk` にバンドルされているため、追加の依存関係は不要です。

OpenFeature API はグローバルなシングルトンです(`openfeature.api.set_provider` はモジュールレベルの状態を変更します)。`function` スコープの pytest フィクスチャを使用し、ティアダウンで `api.shutdown()` を呼び出して、テスト間でフラグの状態が持ち越されないようにします。

{{< code-block lang="python" filename="test_flags.py" >}}
import pytest
from openfeature import api
from openfeature.evaluation_context import EvaluationContext
from openfeature.provider.in_memory_provider import InMemoryProvider, InMemoryFlag

@pytest.fixture
def client():
    flags = {
        "new-checkout-flow": InMemoryFlag(
            default_variant="off",
            variants={"on": True, "off": False},
        ),
        "ui-theme": InMemoryFlag(
            default_variant="light",
            variants={"light": "light", "dark": "dark"},
        ),
    }
    api.set_provider_and_wait(InMemoryProvider(flags))
    yield api.get_client()
    api.shutdown()

def test_boolean_flag_returns_default_variant(client):
    assert client.get_boolean_value("new-checkout-flow", True) is False

def test_string_flag_with_context(client):
    ctx = EvaluationContext(targeting_key="user-123")
    assert client.get_string_value("ui-theme", "dark", ctx) == "light"

def test_missing_flag_returns_default(client):
    assert client.get_boolean_value("does-not-exist", True) is True
{{< /code-block >}}

`InMemoryFlag` は `default_variant` (文字列のバリアント名) と `variants` (バリアント名を型付きの値に対応付ける辞書) を受け取ります。バリアント名ではなく値を `default_variant` として渡すのは、よくある間違いです。ターゲティングロジックには、フラグと `EvaluationContext` を受け取り、選択されたバリアントを保持する `FlagResolutionDetails` オブジェクトを返す `context_evaluator` コールバックを渡します。

## トラブルシューティング {#troubleshooting}

### エージェントレス配信が機能しない {#agentless-delivery-not-working}

以下を確認します。

- `ddtrace` はバージョン 4.17.0 以降で、`openfeature-sdk` はバージョン 0.10.0 以降であること。
- `DD_FEATURE_FLAGS_ENABLED`は未設定か、`true` に設定されています。
- `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE`は未設定か、`agentless` に設定されています。
- `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED`は未設定です。これを `true` に設定すると、明示的なソースが設定されていない移行期間中は Agent 経由の配信が選択されます。
- アプリケーションコードは `DataDogProvider` を OpenFeature API に登録します。
- `DD_API_KEY`および `DD_ENV` がアプリケーションプロセスで構成されています。
- `DD_SITE`は組織のサイトと一致します。デフォルトは `datadoghq.com` です。
- アプリケーションは Datadog にアウトバウンドの HTTPS(Hypertext Transfer Protocol Secure) リクエストを送信できます。

`DD_TRACE_DEBUG=true` を設定し、Feature Flags のエージェントレスエンドポイントからの認証エラー、タイムアウト、またはペイロードの形式が不正であることを示すメッセージを確認します。

### Agent 経由の配信が機能しない {#agent-delivery-not-working}

以下を確認します。

- `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` が設定されています。移行期間中、明示的なソースが設定されていない場合は、`DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` も Remote Configuration を選択します。
- Datadog Agent はバージョン 7.55 以降です。
- [Remote Configuration][2] が Agent で有効になっています。
- Agent にはターゲット組織の有効な API キーがあります。
- `DD_SERVICE`および `DD_ENV` がアプリケーションプロセスで構成されています。
- SDK(ソフトウェア開発キット) は Agent と通信できます。
- アプリケーションの起動時に Agent が利用可能でした。Agent が利用可能になった後も問題が続く場合は、アプリケーションを再起動します。[Agent の可用性][12] を参照します。

[1]: https://openfeature.dev/
[2]: /ja/agent/remote_config/
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /ja/feature_flags/concepts/flag_graphs/
[6]: /ja/feature_flags/concepts/configuration_sources/
[7]: /ja/feature_flags/concepts/configuration_sources/#use-a-custom-agentless-endpoint
[8]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /ja/feature_flags/concepts/configuration_sources/#use-agent-remote-configuration
[10]: /ja/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[11]: /ja/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[12]: /ja/feature_flags/concepts/configuration_sources/#agent-availability

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[13]: /ja/feature_flags/guide/server_evaluation_events/
[14]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/