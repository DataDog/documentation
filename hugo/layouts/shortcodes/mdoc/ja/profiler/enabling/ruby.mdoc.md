<!--
Ruby profiler setup — self-contained.
-->

プロファイラーは Datadog SDK に付属しています。アプリケーションで既に[トレースの収集に APM][1] を使用している場合は、ライブラリのインストールはスキップして、そのままプロファイラーの有効化に進んでください。

## 要件 {% #requirements %}

すべての言語における最小および推奨のランタイムバージョンとトレーサーバージョンの概要については、「[サポートされている言語とトレーサーのバージョン][2]」をお読みください。

Datadog プロファイラーには Ruby 2.5 以上が必要です (Ruby 3.2.3 以上を推奨)。JRuby および TruffleRuby はサポートされていません。

以下のオペレーティングシステムとアーキテクチャがサポートされています。
- Linux (GNU libc) x86-64、aarch64
- Alpine Linux (musl libc) x86-64、aarch64

`datadog` gem には、gem のインストール時にコンパイルされるネイティブ拡張が含まれています。`bundle install` を実行するシステムに、C コンパイラ (`gcc` など) と `make` をインストールします。

2.30 より前の `datadog` gem のバージョンでは、[`pkg-config`][4] または [`pkgconf`][5] いずれかのシステムユーティリティもインストールする必要があります。
最新バージョンでは、これは不要になりました。

Continuous Profiler は、AWS Lambda などのサーバーレスプラットフォームではサポートされていません。また、[シングルステップ APM インスツルメンテーション][6]を使用して Ruby プロファイラーをセットアップすることはできません。

## インストール {% #installation %}

アプリケーションのプロファイリングを開始するには、次のようにします。

1. Datadog Agent v6 以上がインストールされ、実行されていることを確認します。Datadog では、[Datadog Agent v7 以上][3]の使用を推奨しています。

2. `datadog` gem を `Gemfile` または `gems.rb` ファイルに追加し、`bundle install` を使用してインストールします。

    ```ruby
    gem 'datadog', '~> 2.30'
    ```

3. プロファイラーを有効にします。

   {% tabs %}

   {% tab label="環境変数" %}
   ```shell
   export DD_PROFILING_ENABLED=true
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ```
   {% /tab %}

   {% tab label="コード内" %}
   ```ruby
   Datadog.configure do |c|
     c.profiling.enabled = true
     c.env = 'prod'
     c.service = 'my-web-app'
     c.version = '1.0.3'
   end
   ```

   {% alert %}
   Rails アプリケーションの場合は、上記のコード設定を記述した `config/initializers/datadog.rb` ファイルを作成します。
   {% /alert %}
   {% /tab %}

   {% /tabs %}

4. Ruby アプリケーションの起動コマンドに `ddprofrb exec` コマンドを追加します。

    ```shell
    bundle exec ddprofrb exec ruby myapp.rb
    ```

    Rails example:

    ```shell
    bundle exec ddprofrb exec bin/rails s
    ```

    {% alert %}
    If starting the application with `ddprofrb exec` is not an option (for example, when using the Phusion Passenger web server), you can alternatively start the profiler by adding the following to your application entry point (such as `config.ru`, for a web application):

    ```ruby
    require 'datadog/profiling/preload'
    ```
    {% /alert %}

5. オプション: [Source Code Integration][7] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

6. 数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][8]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][9]ガイドを参照してください。

## 構成 {% #configuration %}

これらの設定は、最新のプロファイラーリリースに適用されます。

以下の環境変数を使用してプロファイラーを構成できます。

| 環境変数                          | 型    | 説明                                                                                                                             |
| --------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `DD_PROFILING_ENABLED`                        | ブール値 | `true` に設定すると、プロファイラーが有効になります。デフォルトは `false` です。                                                                           |
| `DD_PROFILING_ALLOCATION_ENABLED`             | ブール値 | `true` に設定すると、アロケーションプロファイリングが有効になります。プロファイラーが既に有効になっている必要があります。デフォルトは `false` です。                     |
| `DD_PROFILING_MAX_FRAMES`                     | 整数 | プロファイラーによって収集される最大バックトレース (スタック) 深度。この値より深いスタックは切り捨てられます。デフォルトは `400` です。              |
| `DD_PROFILING_EXPERIMENTAL_HEAP_ENABLED`      | ブール値 | `true` に設定すると、ヒープライブオブジェクトプロファイリングが有効になります。アロケーションプロファイリングも有効になっている必要があります。デフォルトは `false` です。    |
| `DD_PROFILING_EXPERIMENTAL_HEAP_SIZE_ENABLED` | ブール値 | `true` に設定すると、ヒープライブサイズプロファイリングが有効になります。ヒープライブオブジェクトプロファイリングも有効になっている必要があります。デフォルトは `DD_PROFILING_EXPERIMENTAL_HEAP_ENABLED` と同じ値です。|
| `DD_PROFILING_NO_SIGNALS_WORKAROUND_ENABLED`  | ブール値 | 必要に応じて自動的に有効になります。この機能を強制的に有効または無効にするために使用できます。詳細は「[プロファイラーのトラブルシューティング][10]」を参照してください。|
| `DD_PROFILING_PREVIEW_OTEL_CONTEXT_ENABLED`   | 文字列  | `opentelemetry-sdk` で直接プロファイリングを使用する場合は `only` に設定し、読み取り元の正しいコンテキストを自動検出する場合は `true` に設定します。デフォルトは `false` です。|
| `DD_ENV`                                      | 文字列  | [環境][11]名 (例: `production`)。                                                                                 |
| `DD_SERVICE`                                  | 文字列  | [サービス][11]名 (例: `web-backend`)。                                                                                    |
| `DD_VERSION`                                  | 文字列  | サービスの[バージョン][11]。                                                                                                     |
| `DD_TAGS`                                     | 文字列  | アップロードされたプロファイルに適用するタグ。`<key>:<value>` のカンマ区切りリストである必要があります (例: `layer:api, team:intake`)。         |

または、`Datadog.configure` ブロック内で、これらの関数を使用してコード内でプロファイラーパラメーターを設定できます。コード内で指定されたパラメーターは、環境変数として指定されたパラメーターよりも優先されます。

| 環境変数                                  | 型    | 説明                                                                                                                             |
| ----------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `c.profiling.enabled`                                 | ブール値 | `true` に設定すると、プロファイラーが有効になります。デフォルトは `false` です。                                                                           |
| `c.profiling.allocation_enabled`                      | ブール値 | `true` に設定すると、アロケーションプロファイリングが有効になります。プロファイラーが既に有効になっている必要があります。デフォルトは `false` です。                     |
| `c.profiling.advanced.max_frames`                     | 整数 | プロファイラーによって収集される最大バックトレース (スタック) 深度。この値より深いスタックは切り捨てられます。デフォルトは `400` です。              |
| `c.profiling.advanced.experimental_heap_enabled`      | ブール値 | `true` に設定すると、ヒープライブオブジェクトプロファイリングが有効になります。アロケーションプロファイリングも有効になっている必要があります。デフォルトは `false` です。    |
| `c.profiling.advanced.experimental_heap_size_enabled` | ブール値 | `true` に設定すると、ヒープライブサイズプロファイリングが有効になります。ヒープライブオブジェクトプロファイリングも有効になっている必要があります。デフォルトは `c.profiling.advanced.experimental_heap_enabled` と同じ値です。|
| `c.profiling.advanced.no_signals_workaround_enabled`  | ブール値 | 必要に応じて自動的に有効になります。この機能を強制的に有効または無効にするために使用できます。詳細は「[プロファイラーのトラブルシューティング][10]」を参照してください。|
| `c.profiling.advanced.preview_otel_context_enabled`   | 文字列  | `opentelemetry-sdk` で直接プロファイリングを使用する場合は `only` に設定し、読み取り元の正しいコンテキストを自動検出する場合は `true` に設定します。デフォルトは `false` です。|
| `c.env`                                               | 文字列  | [環境][11]名 (例: `production`)。                                                                                 |
| `c.service`                                           | 文字列  | [サービス][11]名 (例: `web-backend`)。                                                                                    |
| `c.version`                                           | 文字列  | サービスの[バージョン][11]。                                                                                                     |
| `c.tags`                                              | ハッシュ    | アップロードされたプロファイルに適用するタグ。                                                                                                   |

[1]: /ja/tracing/trace_collection/
[2]: /ja/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://www.freedesktop.org/wiki/Software/pkg-config/
[5]: https://github.com/pkgconf/pkgconf
[6]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/
[7]: /ja/integrations/guide/source-code-integration/?tab=ruby
[8]: https://app.datadoghq.com/profiling
[9]: /ja/profiler/profiler_troubleshooting/ruby/
[10]: /ja/profiler/profiler_troubleshooting/ruby/#unexpected-failures-or-errors-from-ruby-gems-that-use-native-extensions
[11]: /ja/getting_started/tagging/unified_service_tagging
