---
description: Ruby アプリケーション向けに Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドフィーチャーフラグ
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/
  tag: ドキュメント
  text: Ruby トレーシング
- link: /tracing/
  tag: ドキュメント
  text: アプリケーションパフォーマンスモニタリング (APM) について学ぶ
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
title: Ruby フィーチャーフラグ
---
## 概要 {#overview}

Datadog Ruby SDK は、デフォルトで Datadog から直接フラグ構成を受信し、ローカルでフラグを評価します。これは、フィーチャーフラグ管理のオープン標準である [OpenFeature][3] と統合されています。

## はじめに {#getting-started}

Ruby 3.1 以降と `datadog` 2.49.0 以降、`openfeature-sdk` 0.5.1 以降を使用します。`datadog` gem には、フラグ評価に必要なネイティブ拡張が含まれています。本番環境のサポートは、[サポートされている Linux オペレーティングシステム][2]に限定されています。JRuby の場合は、[Java SDK](#use-the-java-sdk-on-jruby) を使用します。

1. これらの依存関係を `Gemfile` に追加し、`bundle install` を実行します: 

   ```ruby
   gem 'datadog', '~> 2.49'
   gem 'openfeature-sdk', '>= 0.5.1'
   ```

2. アプリケーションプロセスで、Datadog の [API キー][4] とフラグ環境を設定します: 

   ```bash
   export DD_API_KEY='<DATADOG_API_KEY>'
   export DD_ENV='<YOUR_ENVIRONMENT>'
   ```

   組織で `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します: 

   ```bash
   export DD_SITE={{< region-param key="dd_site" code="true" >}}
   ```

3. Enable a Boolean flag named `my-flag` for your environment with the **Server** distribution channel. Register the provider and evaluate the flag:

   ```ruby
   require 'datadog'
   require 'open_feature/sdk'
   require 'datadog/open_feature/provider'

   OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)
   client = OpenFeature::SDK.build_client
   enabled = client.fetch_boolean_value(flag_key: 'my-flag', default_value: false)
   ```

Datadog Agent、APM インストルメンテーション、有効化設定、ソース設定は不要です。プロバイダー登録により、構成の配信が開始されます。gemのインストールやプロバイダーの構築だけでは、ポーリングは開始されません。

Agent 配信を使用する既存の環境では、これらの手順を使用する前に [既存のセットアップを移行する](#migrate-an-existing-setup) に従います。

## プロバイダーを初期化する{#initialize-the-provider}

`set_provider_and_wait`は、最初の有効な構成を待機します。デフォルトの初期化タイムアウトは 30 秒です。初期化に失敗した場合、このメソッドは`OpenFeature::SDK::ProviderInitializationError`を送出します。

アプリケーションを呼び出し元が指定したデフォルト値で起動する必要がある場合は、その例外を処理します。一時的な配信失敗の後もポーリングは継続され、有効な構成が到着するとプロバイダーは回復できます。非ブロッキング初期化には、`OpenFeature::SDK.set_provider` を使用します。構成が利用可能になるまで、評価はデフォルト値を返します。

初期化タイムアウトを変更するには、`config.feature_flags.initialization_timeout_ms` または `DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS` を使用します。OpenFeature メソッドは `timeout:` 引数を受け付けません。

## 評価コンテキストを設定する{#set-the-evaluation-context}

フラグのターゲティング対象となるユーザーまたはエンティティを識別する評価コンテキストを定義します。評価コンテキストには、返すフラグバリエーションの決定に使用する属性が含まれます: 

<div class="alert alert-warning">Datadog Feature Flags の評価コンテキスト属性には、文字列、数値、ブール値など、フラットなプリミティブ値を使用する必要があります。ネストされたオブジェクトや配列は渡さないでください。サポートされておらず、エクスポージャーデータが破棄される可能性があります。</div>

```ruby
context = OpenFeature::SDK::EvaluationContext.new(
  targeting_key: 'user-123',  # Targeting key (typically user ID)
  email: 'user@example.com',
  country: 'US',
  tier: 'premium',
  age: 25
)
```

ターゲティングキーは、一貫したトラフィック分散 (パーセンテージロールアウト) に使用されます。追加の属性により、上記の例にある「米国のユーザーに対して有効にする」や「プレミアムティアのユーザーに対して有効にする」といったターゲティングルールが可能になります。

## フラグ評価のテレメトリと実験への参加を制御する{#control-flag-evaluation-telemetry-and-experiment-participation}

テレメトリのオプトアウトには、`datadog` バージョン `2.47.0` 以降が必要です。実験のオプトアウトには、`datadog` バージョン `2.49.0` 以降が必要です。組み合わせた例には、`2.49.0`以降が必要です。どちらの制御も独立しており、デフォルトでは無効になっています。共通の動作については、[Flag Evaluation and Experimentation Opt-Out][15] を参照してください。

プロバイダーを構築する前に、これらの変数を設定します: 

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

起動時にプロバイダーを初期化します。評価のたびに、対象者の設定を渡します: 

```ruby
require 'datadog'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)
client = OpenFeature::SDK.build_client

context = OpenFeature::SDK::EvaluationContext.new(
  targeting_key: 'user-123',
  dd_evaluation_telemetry_opt_out: true,
  dd_experimentation_opt_out_at: '2026-10-30T12:00:00Z'
)
enabled = client.fetch_boolean_value(
  flag_key: 'new-checkout',
  default_value: false,
  evaluation_context: context
)
```

例のタイムスタンプを、保存されている対象者の設定に置き換えます。

同等のプロバイダーオプションは`enable_evaluation_telemetry_opt_out_parameter: true`と`experimentation_opt_out_mode: :immediate`です。明示的なプロバイダーオプションは、デプロイメント設定よりも優先されます。有効なデプロイメントポリシーを上書きするには `:disabled` を使用し、デプロイメント設定を使用するにはこのオプションを省略します。

タイムスタンプより前に有効化された割り当てだけを保持するには、`future_experiments_only` または `experimentation_opt_out_mode: :future_experiments_only` を使用します。どちらの有効モードも、不正な形式の対象者タイムスタンプを`INVALID_CONTEXT`で拒否し、アプリケーションのデフォルト値を返します。Future-experiments-only モードでは、過去の登録ではなく、割り当ての有効化を確認します。

テレメトリのオプトアウトは、アプリケーションで有効にした次の各項目を抑制します: 新しい評価イベント、評価メトリクス、自動フラグスパン注釈。エクスポージャーは、対象となる割り当てに対して有効なままです。リクエストごとに個別のコンテキストを指定します。テレメトリを再開するには、ブール値 `false` を指定するか、属性を削除します。実験を再び許可するには、タイムスタンプを削除します。継承されたコンテキスト値の適用方法については、[サーバー SDK を設定する][16]を参照してください。

## フラグを評価する{#evaluate-flags}

`OpenFeature`クライアントを作成した後、アプリ全体でフラグ値の読み取りを開始できます。フラグ評価はローカルにキャッシュされたデータを使用するため、フラグを評価する際にネットワークリクエストは発生しません。

各フラグは、一意の文字列_キー_によって識別されます。フラグは、期待される型と一致する値を返す型指定されたメソッドを使用して評価されます。フラグが存在しない場合、または評価できない場合、SDK はデフォルト値を返します。

### ブール値フラグ{#boolean-flags}

オン/オフまたは真/偽の条件を表すフラグには、`fetch_boolean_value()` を使用します: 

```ruby
enabled = client.fetch_boolean_value(
  flag_key: 'new-checkout-flow',
  default_value: false,
  evaluation_context: context
)

if enabled
  show_new_checkout
else
  show_legacy_checkout
end
```

### 文字列フラグ{#string-flags}

複数のバリアントまたは構成文字列から選択するフラグには、`fetch_string_value()` を使用します: 

```ruby
theme = client.fetch_string_value(
  flag_key: 'ui-theme',
  default_value: 'light',
  evaluation_context: context
)

case theme
when 'dark'
  set_dark_theme
when 'light'
  set_light_theme
else
  set_light_theme
end
```

### 数値フラグ{#number-flags}

数値フラグには、`fetch_integer_value()`または`fetch_float_value()`を使用します。Ruby には `fetch_number_value()` も用意されており、デフォルト値に基づいて適切な型を返します。これらのメソッドは、上限、パーセンテージ、乗数などの数値パラメーターに機能が依存する場合に適しています: 

```ruby
max_items = client.fetch_integer_value(
  flag_key: 'cart-max-items',
  default_value: 20,
  evaluation_context: context
)

discount_rate = client.fetch_float_value(
  flag_key: 'discount-rate',
  default_value: 0.0,
  evaluation_context: context
)

# Generic number method (type based on default)
batch_size = client.fetch_number_value(
  flag_key: 'batch-size',
  default_value: 100,  # Returns integer
  evaluation_context: context
)
```

### オブジェクトフラグ{#object-flags}

構造化データには、`fetch_object_value()`を使用します。このメソッドはハッシュを返します。複数の設定プロパティが関連している場合は、オブジェクトフラグを使用します。

```ruby
config = client.fetch_object_value(
  flag_key: 'feature-config',
  default_value: {
    'maxRetries' => 3,
    'timeout' => 30
  },
  evaluation_context: context
)

max_retries = config['maxRetries'] || 3
timeout = config['timeout'] || 30
```

### フラグ評価の詳細{#flag-evaluation-details}

フラグ値以外の情報も必要な場合は、`fetch_<type>_details`メソッドを使用します。これらのメソッドは、評価された値と、その評価を説明するメタデータの両方を返します: 

```ruby
details = client.fetch_boolean_details(
  flag_key: 'new-feature',
  default_value: false,
  evaluation_context: context
)

puts "Value: #{details.value}"
puts "Variant: #{details.variant}"
puts "Reason: #{details.reason}"
puts "Error Code: #{details.error_code}"
puts "Error Message: #{details.error_message}"
```

フラグの詳細は、評価の動作をデバッグし、なぜユーザーが特定の値を受け取ったのかを理解するのに役立ちます。

## コンテキストなしの評価{#evaluation-without-context}

評価コンテキストを指定せずにフラグを評価できます。これは、ユーザー固有のターゲティングが不要なグローバルフラグに役立ちます: 

```ruby
# Global feature flag - no context needed
maintenance_mode = client.fetch_boolean_value(
  flag_key: 'maintenance-mode',
  default_value: false
)

if maintenance_mode
  halt 503, { error: 'Service temporarily unavailable' }.to_json
end
```

## 独自のデータストアにエクスポージャーを記録する{#record-exposures-in-your-own-data-store}

`Datadog::OpenFeature::ExposureHook`を使用して、独自のログ、データウェアハウス、または分析パイプラインにエクスポージャーを記録します。このフックは、各フラグ評価の後に、プロバイダーが Datadog 向けに使用するものと同じエクスポージャー判定を渡して、アプリケーションのコードを呼び出します。Datadog へのエクスポージャーの送信を停止するには、`DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` を設定します。SDK の最小要件やその他の詳細については、[Record Feature Flag Exposures in Your Own Data Store][13] を参照してください。

## 高度な設定 {#advanced-configuration}

`DD_SERVICE` および `DD_VERSION` は、サービスとアプリケーションのバージョン情報を追加します。これらは、フラグ設定の受信には必須ではありません。環境によってフラグ設定が選択されます。

SDK は 30 秒ごとにポーリングし、デフォルトで 5 秒のリクエストタイムアウトを使用します。有効な設定を受信した後、一時的な配信エラーが発生してもその設定を保持します。ポーリングとカスタムエンドポイントの設定については、[Configuration Sources][6] を参照してください。

### エクスポージャーと評価イベントの送信 {#send-exposures-and-evaluation-events}

エージェントレス配信では、Ruby は実験のエクスポージャーと集計されたフラグ評価イベントに対して、互換性のあるローカルの Event Platform Proxy (EVP) リレーを優先的に使用します。互換性のあるリレーが利用できない場合、両方のイベントタイプを Datadog に直接送信します。直接配信では、アプリケーションの `DD_API_KEY` と `DD_SITE` の設定を使用します。

サーバーレスのテレメトリオプションについては、[Send feature flag telemetry][12] を参照してください。フラグ評価メトリクスは、別の OpenTelemetry エクスポートパスを使用します。

### エージェント配信 {#agent-delivery}

Agent を介してフラグ設定を受信するには、Remote Configuration を明示的に選択します。

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
export DD_REMOTE_CONFIGURATION_ENABLED=true
export DD_ENV='<YOUR_ENVIRONMENT>'
```

[Remote Configuration][1] を有効にした Datadog Agent 7.55 以降を使用します。Agent で API キーを設定します。[Getting started](#getting-started) と同じアプリケーションコードでプロバイダーを登録します。

`remote_config` を選択すると、プロバイダーの登録前でも Datadog SDK の起動時に Feature Flags のサブスクリプションが有効になります。このソースは設定とイベントの配信に Agent を使用します。

### 既存のセットアップの移行 {#migrate-an-existing-setup}

ソースが明示的に選択されていない場合、レガシーの `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` または `config.open_feature.enabled = true` は Remote Configuration を維持します。レガシー値の `false` は Feature Flags を無効にします。

エージェントレス配信に移行するには: 

1. `datadog` 2.49.0 以降にアップグレードします。
2. アプリケーションプロセスで `DD_API_KEY` を設定し、`DD_ENV` のフラグ環境を維持します。
3. 組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。
4. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` を設定します。
5. `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` と `config.open_feature.enabled` の割り当てを削除します。
6. アプリケーションを再起動し、プロバイダーの初期化後に既知のフラグを確認します。

Agent 配信を維持するには、レガシー設定を削除する前に `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` を設定します。Feature Flags を無効にするには、`DD_FEATURE_FLAGS_ENABLED=false` を使用します。

検証とロールバックの手順については、[既存のリモート設定の移行][7] を参照してください。

### フラグ評価メトリクス {#flag-evaluation-metrics}

フラグ評価メトリクスは、別の OpenTelemetry パイプラインを使用します。アプリケーションのバンドルにメトリクスの gem を追加します: 

```ruby
gem 'opentelemetry-metrics-sdk', '>= 0.8.0'
gem 'opentelemetry-exporter-otlp-metrics', '>= 0.4.0'
```

`DD_METRICS_OTEL_ENABLED=true` を設定し、[サーバーサイドフラグ評価メトリクスの設定][5] の説明に従ってエクスポーターを設定します。エージェントレス配信を有効にしても、メトリクスエクスポートは設定されません。

## 評価テレメトリとエクスポージャーの設定 {#configure-evaluation-telemetry-and-exposures}

どちらのオプションもデフォルトで有効になっており、設定したプロバイダーにのみ適用されます。

| プロバイダーオプション | `false` | に設定した場合
| --- | --- |
| `evaluation_telemetry_enabled` | プロバイダーはフラグ評価イベントを送信せず、`feature_flag.evaluations` メトリクスを記録せず、APM スパンにフラグ評価データを追加しません。|
| `exposures_enabled` | プロバイダーを介した評価は、エクスポージャーとして記録されません。プロバイダーは Datadog にエクスポージャーを送信せず、`Datadog::OpenFeature::ExposureHook` にも報告しません。これらの評価は、他のプロバイダーにおけるエクスポージャーの重複排除にはカウントされません。|

2 つのオプションは独立しています。どちらもフラグ値や割り当てを変更しません。プロバイダーは作成時にそれらを読み取ります。

オプションを `Datadog::OpenFeature::Provider.new` に渡します: 

```ruby
OpenFeature::SDK.set_provider_and_wait(
  Datadog::OpenFeature::Provider.new(evaluation_telemetry_enabled: false, exposures_enabled: false)
)
```

プロセス全体を制御するには、次の環境変数を使用します: 

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` は Datadog へのエクスポージャーの送信を停止します。`exposures_enabled` を `false` に設定する場合とは異なり、エクスポージャーの記録は継続され、`Datadog::OpenFeature::ExposureHook` は引き続きエクスポージャーを受信します。
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false`フラグ評価イベントのみを停止します。

### 後の評価でのエクスポージャーの記録 {#record-the-exposure-at-a-later-evaluation}

一部のアプリケーションでは、対象者がバリアントを体験する前にバリアントを割り当てます。例えば、アプリケーションが送信する通知のバージョンを選択し、対象者が通知を開いたときにそのバージョンが表示される場合などです。後の評価でのみエクスポージャーを記録するには、両方のオプションを `false` に設定した 2 番目のプロバイダーを専用の OpenFeature ドメインに登録します。他のすべての評価には、デフォルトのプロバイダーを使用します: 

```ruby
OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)
OpenFeature::SDK.set_provider_and_wait(
  Datadog::OpenFeature::Provider.new(evaluation_telemetry_enabled: false, exposures_enabled: false),
  domain: "no-exposures"
)

client = OpenFeature::SDK.build_client
no_exposures_client = OpenFeature::SDK.build_client(domain: "no-exposures")
user = OpenFeature::SDK::EvaluationContext.new(targeting_key: "user-123")

# When sending the notification: the variant, with no exposure or evaluation telemetry.
planned = no_exposures_client.fetch_string_value(flag_key: "digest-subject-line", default_value: "control", evaluation_context: user)

# When the subject opens the notification: the same variant, and the exposure.
seen = client.fetch_string_value(flag_key: "digest-subject-line", default_value: "control", evaluation_context: user)
```

- 両方のプロバイダーは同じフラグ設定を使用するため、同じフラグ、ターゲティングキー、および属性に対して同じバリアントを返します。
- `no-exposures` クライアントを介した評価では対象者がエクスポージャー済みとしてマークされないため、デフォルトクライアントを介した後の評価でもエクスポージャーが記録されます。
- 実験結果では、記録されたエクスポージャーのみがカウントされます。対象者がデフォルトプロバイダーを介した評価なしでバリアントを体験した場合、その対象者は結果に含まれません。`no-exposures` クライアントは、エクスポージャーを記録する評価より前の評価にのみ使用します。

## 評価イベントとプライバシー {#evaluation-events-and-privacy}

EVP フラグ評価イベントでのターゲティングキーのハッシュ化と、環境変数によるコンテキスト収集の制御には、`datadog` 2.46.0 以降を使用します。これらのイベントはデフォルトで有効になっています。このイベントパスのみを無効にするには、`DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` を設定します。収集されるデータ、オプトアウトの範囲、配信要件については、[サーバーサイド評価イベントとプライバシー][14] を参照してください。

## テスト {#testing}

実際の `Datadog::OpenFeature::Provider` を使用して専用の Datadog テスト環境でテストするか、OpenFeature の `InMemoryProvider` に置き換えてテストコード内で直接フラグ値を制御できます。このセクションでは、テストを外部環境から隔離し、オフラインで実行できるようにするインメモリ方式について説明します。`InMemoryProvider` には `openfeature-sdk` が同梱されているため、追加の gem は不要です。

Ruby SDK の `InMemoryProvider` はフラグキーから値への単純なハッシュを受け取り、バリアントとターゲティングルールはサポートしません。OpenFeature プロバイダーはプロセス全体で共有されるシングルトンに設定されるため、プロバイダーを入れ替えるテストでは、フラグの状態が他のテストケースに漏れないよう、ティアダウンで元に戻す必要があります。`around` フックを使用すると、セットアップ、復元、例外処理を 1 つのブロックで行えます。

```ruby
# spec/support/feature_flags.rb
require 'open_feature/sdk'
require 'open_feature/sdk/provider/in_memory_provider'

RSpec.configure do |config|
  config.around(:each, :feature_flags) do |example|
    original = OpenFeature::SDK::API.instance.provider
    OpenFeature::SDK.configure do |c|
      c.set_provider(OpenFeature::SDK::Provider::InMemoryProvider.new(
        'new-checkout-flow' => true,
        'ui-theme' => 'dark',
        'discount-rate' => 0.15
      ))
    end
    example.run
  ensure
    OpenFeature::SDK.configure { |c| c.set_provider(original) } if original
  end
end

# spec/checkout_spec.rb
require 'spec_helper'

RSpec.describe Checkout, :feature_flags do
  let(:client) { OpenFeature::SDK.build_client }

  it 'returns the in-memory flag value' do
    expect(client.fetch_boolean_value(flag_key: 'new-checkout-flow', default_value: false)).to be true
  end

  it 'falls back to the default for unknown flags' do
    expect(client.fetch_boolean_value(flag_key: 'does-not-exist', default_value: false)).to be false
  end
end
```

テスト中にフラグの状態を変更するには、プロバイダーインスタンスで `add_flag(flag_key:, value:)` を呼び出します。同じパターンは Minitest にも適用できます。`around` フックを `setup`/`teardown` メソッドに置き換えます。

## JRuby での Java SDK の使用 {#use-the-java-sdk-on-jruby}

Ruby SDK は JRuby で Feature Flags をサポートしていません。JRuby では、Ruby SDK はログに警告を書き込み、Feature Flags を有効にしません。代わりに [Java SDK][8] を使用します。JRuby は Java 連携を通じて Java SDK を呼び出します。

`dd-openfeature` 1.69.0 以降と、[Java SDKの互換性要件][9] に記載されている依存関係を使用します。スタンドアロンのエージェントレス配信では、`dd-java-agent`は不要です。

1. `dd-openfeature` JAR ファイルとその依存関係を取得します。例えば、Maven を使用してそれらをディレクトリにコピーします。
2. JRuby を起動する前に、API キーとフラグ用の環境を設定します。組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。
3. `require` を使用してアプリケーションに JAR ファイルを読み込み、プロバイダーを登録します。

```shell
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'

jruby app.rb
```

```ruby
require 'java'

# Load the Datadog provider, the OpenFeature SDK, and their dependencies
Dir['/path/to/jars/*.jar'].each { |jar| require jar }

java_import 'dev.openfeature.sdk.OpenFeatureAPI'
java_import 'dev.openfeature.sdk.MutableContext'
java_import 'com.datadog.openfeature.Provider'

# Set the provider. Wait for the first flag configuration.
api = OpenFeatureAPI.getInstance
api.setProviderAndWait(Provider.new)
client = api.getClient('my-app')

context = MutableContext.new('user-123')
context.add('tier', 'premium')

enabled = client.getBooleanValue('checkout.new', false, context)
```

Agent 経由で配信する場合は、`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` を設定し、JVM オプション `-javaagent` を使用して互換性のある `dd-java-agent` を読み込みます。例えば、`jruby -J-javaagent:/path/to/dd-java-agent.jar app.rb` を実行します。Agent の要件については、[Java SDK の構成][8]を参照します。

プロバイダーイベント、エラー処理、および評価メソッドについては、[Java SDK][8] ページを参照します。JRuby でも同じクラスとメソッドを使用します。

## トラブルシューティング {#troubleshooting}

アプリケーションが JRuby で実行されている場合は、Java SDK を使用します。[JRuby で Java SDK を使用する][10]を参照します。

### エージェントレス配信が機能しない {#agentless-delivery-not-working}

- `datadog` 2.49.0 以降がインストールされ、アプリケーションが Datadog OpenFeature プロバイダーを登録していることを確認します。
- アプリケーションのプロセスで `DD_API_KEY` と `DD_ENV` を確認します。組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を確認します。
- `DD_FEATURE_FLAGS_ENABLED` が `false` ではないことを確認します。
- 新規セットアップの場合は `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE` を未設定のままにするか、`agentless` に設定します。移行時には、従来の有効化設定を削除します。
- `ufc-server.ff-cdn.<DD_SITE>` へのアウトバウンド HTTPS 通信を許可します。
- `DD_TRACE_DEBUG=true` を有効にし、トレーサーログで認証、タイムアウト、または構成のエラーを確認します。

最初の有効な構成が行われる前は、評価は呼び出し元が提供したデフォルト値を返します。初期化が成功した後は、一時的な配信エラーが発生しても、最後に有効だった構成が保持されます。

### Remote Configuration の接続に関する問題 {#remote-configuration-connection-issues}

- `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE` が `remote_config` に設定されていることを確認します。
- Agent と Ruby トレーサーで Remote Configuration が有効になっていることを確認します。
- アプリケーションの起動時に Datadog Agent が利用可能だったことを確認します。Agent が利用可能になった後も問題が続く場合は、アプリケーションを再起動します。[Agent の可用性][11]を参照します。
- Agent の API キーと、アプリケーションの `DD_ENV` を確認します。
- アプリケーションが Agent に接続できることを確認します。`DD_TRACE_DEBUG=true` を有効にし、トレーサーログで Remote Configuration のエラーを確認します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/remote_config/
[2]: /ja/tracing/trace_collection/compatibility/ruby/#supported-operating-systems
[3]: https://openfeature.dev/
[4]: /ja/account_management/api-app-keys/#api-keys
[5]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[6]: /ja/feature_flags/concepts/configuration_sources/
[7]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[8]: /ja/feature_flags/server/java/
[9]: /ja/feature_flags/server/java/#getting-started
[10]: #use-the-java-sdk-on-jruby
[11]: /ja/feature_flags/concepts/configuration_sources/#agent-availability
[12]: /ja/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[13]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/
[14]: /ja/feature_flags/guide/server_evaluation_events/
[15]: /ja/feature_flags/concepts/opt_out/
[16]: /ja/feature_flags/concepts/opt_out/#configure-server-sdks