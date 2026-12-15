<!--
Python profiler setup — self-contained.
-->

プロファイラーは Datadog SDK に付属しています。アプリケーションで既に[トレースの収集に APM][1] を使用している場合は、ライブラリのインストールはスキップして、そのままプロファイラーの有効化に進んでください。

## 要件 {% #requirements %}

すべての言語における最小および推奨のランタイムバージョンとトレーサーバージョンの概要については、「[サポートされている言語とトレーサーのバージョン][2]」をお読みください。

- [Python 互換性要件][4]を参照して、Python と SDK のバージョンに互換性があることを確認します。
- 一部の機能には、SDK に必要な Python の最小バージョンより新しいバージョンが必要です。詳細については、「[プロファイルタイプ][5]」を参照してください。
- インストールには pip バージョン 18 以上が必要です。
- Continuous Profiler のサポートは、[AWS Lambda][6] などの一部のサーバーレスプラットフォームではプレビュー版です。

## インストール {% #installation %}

アプリケーションのプロファイリングを開始するには、次のようにします。

1. Datadog Agent v6 以上がインストールされ、実行されていることを確認します。Datadog では、[Datadog Agent v7 以上][3]の使用を推奨しています。

2. トレース機能とプロファイリング機能の両方を提供する `ddtrace` をインストールします。

   ```shell
   pip install ddtrace
   ```

   `ddtrace` のバイナリディストリビューションが提供されないプラットフォームをご使用の場合は、まず開発環境をインストールします。たとえば、Alpine Linux の場合は、次のようにします。

   ```shell
   apk install gcc musl-dev linux-headers
   ```

3. プロファイラーを有効にし、サービス、環境、バージョンを指定します。

   ```shell
   DD_PROFILING_ENABLED=true \
   DD_ENV=prod \
   DD_SERVICE=my-web-app \
   DD_VERSION=1.0.3 \
   ddtrace-run python app.py
   ```

   プロファイラーのライフサイクルを手動でコントロールするには、`ddtrace.profiling.Profiler` オブジェクトを使用します。

   ```python
   from ddtrace.profiling import Profiler

   prof = Profiler(
       env="prod",  # if not specified, falls back to environment variable DD_ENV
       service="my-web-app",  # if not specified, falls back to environment variable DD_SERVICE
       version="1.0.3",   # if not specified, falls back to environment variable DD_VERSION
   )
   prof.start()  # Should be as early as possible, eg before other imports, to ensure everything is profiled
   ```

4. オプション: [Source Code Integration][7] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

5. 数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][8]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][9]ガイドを参照してください。

### 注意事項 {% #caveats %}

`os.fork` を使用してプロセスがフォークすると、プロファイラーは自動的に
子プロセス内で再起動します (サポート対象の Python バージョンの場合)。手動による再起動は不要です。

## 構成 {% #configuration %}

[環境変数][10]を使用してプロファイラーを構成できます。

### コードの来歴 {% #code-provenance %}

Python プロファイラーはコードの来歴レポートをサポートしています。これにより、
コードを実行しているライブラリに関するインサイトが提供されます。これは
デフォルトで有効になっていますが、
`DD_PROFILING_ENABLE_CODE_PROVENANCE=0` を設定して無効にすることができます。

[1]: /ja/tracing/trace_collection/
[2]: /ja/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: /ja/tracing/trace_collection/compatibility/python
[5]: /ja/profiler/profile_types/?tab=python
[6]: /ja/serverless/aws_lambda/profiling/
[7]: /ja/integrations/guide/source-code-integration/?tab=python
[8]: https://app.datadoghq.com/profiling
[9]: /ja/profiler/profiler_troubleshooting/python/
[10]: https://ddtrace.readthedocs.io/en/stable/configuration.html#configuration
