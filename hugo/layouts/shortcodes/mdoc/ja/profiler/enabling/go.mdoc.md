<!--
Go profiler setup — self-contained.
-->

プロファイラーは Datadog SDK に付属しています。アプリケーションで既に[トレースの収集に APM][1] を使用している場合は、ライブラリのインストールはスキップして、そのままプロファイラーの有効化に進んでください。

## 要件 {% #requirements %}

すべての言語における最小および推奨のランタイムバージョンとトレーサーバージョンの概要については、「[サポートされている言語とトレーサーのバージョン][2]」をお読みください。

Datadog プロファイラーには、最新の 2 つの Go メジャーリリースのいずれかが必要です。これらは、[Go プロジェクトによってサポートされている][4]メジャー Go リリースです。

[トレースとプロファイリングの統合][5]および[エンドポイントプロファイリング][6]には、`dd-trace-go` バージョン 1.51.0 以上を使用します。

Continuous Profiler は、AWS Lambda などのサーバーレスプラットフォームではサポートされていません。

## インストール {% #installation %}

アプリケーションのプロファイリングを開始するには、次のようにします。

1. Datadog Agent v6 以上がインストールされ、実行されていることを確認します。Datadog では、[Datadog Agent v7 以上][3]の使用を推奨しています。

2. インストール `dd-trace-go`:

    ```shell
    go get github.com/DataDog/dd-trace-go/v2/profiler
    ```

    {% alert %}
    If you are using v1 of the Go tracer,
    see the [migration guide][7]
    to upgrade to v2 and for all future updates and features.
    {% /alert %}

3. [プロファイラー][8]をインポートし、アプリケーションで起動します。

    ```go
    import "github.com/DataDog/dd-trace-go/v2/profiler"
    ```

    ```go
    err := profiler.Start(
        profiler.WithService("<SERVICE_NAME>"),
        profiler.WithEnv("<ENVIRONMENT>"),
        profiler.WithVersion("<APPLICATION_VERSION>"),
        profiler.WithTags("<KEY1>:<VALUE1>", "<KEY2>:<VALUE2>"),
        profiler.WithProfileTypes(
          profiler.CPUProfile,
          profiler.HeapProfile,
          // The profiles below are disabled by default to keep overhead
          // low, but can be enabled as needed.

          // profiler.BlockProfile,
          // profiler.MutexProfile,
          // profiler.GoroutineProfile,
        ),
    )
    if err != nil {
        log.Fatal(err)
    }
    defer profiler.Stop()
    ```

    Optional: Enable the [timeline feature][9], see [prerequisites][10].

4. オプション: [Source Code Integration][11] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

5. 数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][12]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][13]ガイドを参照してください。

{% alert %}
デフォルトでは、CPU プロファイルおよびヒーププロファイルのみが有効になっています。[profiler.WithProfileTypes][14] および[プロファイルタイプ][15]を使用します。レガシー v1 ドキュメントでは、[profiler.WithProfileTypes][16] を参照して、追加の[プロファイルタイプ][17]を有効にします。
{% /alert %}

[Orchestrion][18] を使用して Go アプリケーションを自動的にインスツルメントすると、Continuous Profiler のコードがアプリケーションに追加されます。実行時にプロファイラーを有効にするには、環境変数 `DD_PROFILING_ENABLED=true` を設定します。

## PGO を使用して本番環境で CPU を最大 14% 削減する {% #save-up-to-14-cpu-in-production-with-pgo %}

[Go 1.21][19] 以降、Go コンパイラは PGO (プロファイルガイド付き最適化) をサポートしています。PGO は、本番ワークロードの CPU プロファイルによってホットと識別されたコードに対して、追加の最適化を有効にします。これは Datadog Go Continuous Profiler と互換性があり、本番ビルドに使用できます。

[PGO セットアップガイド][20]に従って設定してください。

## 構成 {% #configuration %}

プロファイラーのパラメーターは、コード内で以下の関数を使用して設定します。

| 関数 | タイプ          | 説明                                                                                                  |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
|  WithService     | 文字列        | Datadog の[サービス][21]名 (例: `my-web-app`)。            |
|  WithEnv         | 文字列        | Datadog の[環境][21]名 (例: `production`)。        |
|  WithVersion     | 文字列        | アプリケーションのバージョン。                                                                            |
|  WithTags        | 文字列のリスト        | アップロードされたプロファイルに適用するタグのリスト。タグは `<KEY>:<VALUE>` の形式である必要があります。|

または、環境変数を使用してプロファイラーの設定を行うこともできます。

| 環境変数                             | 型          | 説明                                                                                      |
| ------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| `DD_ENV`                                         | 文字列        | [環境][21]名 (例: `production`)。|
| `DD_SERVICE`                                     | 文字列        | [サービス][21]名 (例: `web-backend`)。|
| `DD_VERSION`                                     | 文字列        | サービスの[バージョン][21]。|
| `DD_TAGS`                                        | 文字列        | アップロードされたプロファイルに適用するタグ。`<key>:<value>` のカンマ区切りリストである必要があります (例: `layer:api,team:intake`)。  |

### CPU プロファイルに C 関数呼び出しを表示する {% #showing-c-function-calls-in-cpu-profiles %}

デフォルトでは、Go の CPU プロファイラーには Go コードの詳細情報のみが表示されます。プログラムが C コードを呼び出す場合、C コードの実行に費やされた時間はプロファイルに反映されますが、呼び出しスタックには Go の関数呼び出しのみが表示されます。

CPU プロファイルに C 関数呼び出しに関する詳細情報を追加するには、[ianlancetaylor/cgosymbolizer][22] のようなライブラリを使用できます。このライブラリを使用するには、次のようにします。

1. パッケージをダウンロードします。

    ```shell
    go get github.com/ianlancetaylor/cgosymbolizer@latest
    ```

2. プログラム内の任意の場所に、以下のインポートを追加します。

    ```go
    import _ "github.com/ianlancetaylor/cgosymbolizer"
    ```

{% alert level="warning" %}
このライブラリは実験的なものと見なされています。C++ 例外を使用するプログラムや、`tcmalloc` のように呼び出しスタックも収集するライブラリを使用するプログラムでは、(まれに) デッドロックを引き起こす場合があります。
{% /alert %}

[1]: /ja/tracing/trace_collection/
[2]: /ja/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://go.dev/doc/devel/release
[5]: /ja/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[6]: /ja/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[7]: /ja/tracing/trace_collection/custom_instrumentation/go/migration
[8]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#pkg-constants
[9]: /ja/profiler/connect_traces_and_profiles/#span-execution-timeline-view
[10]: /ja/profiler/connect_traces_and_profiles/#prerequisites
[11]: /ja/integrations/guide/source-code-integration/?tab=go
[12]: https://app.datadoghq.com/profiling
[13]: /ja/profiler/profiler_troubleshooting/go/
[14]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#WithProfileTypes
[15]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#ProfileType
[16]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/profiler#WithProfileTypes
[17]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/profiler#ProfileType
[18]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/go
[19]: https://tip.golang.org/doc/go1.21
[20]: /ja/profiler/guide/save-cpu-in-production-with-go-pgo
[21]: /ja/getting_started/tagging/unified_service_tagging
[22]: https://pkg.go.dev/github.com/ianlancetaylor/cgosymbolizer#pkg-overview
