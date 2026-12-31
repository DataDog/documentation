---
aliases:
- /ja/tracing/python/
- /ja/tracing/languages/python/
- /ja/agent/apm/python/
- /ja/tracing/setup/python
- /ja/tracing/setup_overview/python
- /ja/tracing/setup_overview/setup/python
- /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/python
code_lang: python
code_lang_weight: 10
further_reading:
- link: https://github.com/DataDog/dd-trace-py
  tag: ソースコード
  text: ソースコード
- link: https://ddtrace.readthedocs.io/en/stable/
  tag: 外部サイト
  text: API ドキュメント
- link: tracing/glossary/
  tag: ドキュメント
  text: サービス、リソース、トレースを探索する
- link: tracing/
  tag: ドキュメント
  text: 高度な使用方法
- link: https://learn.datadoghq.com/courses/configure-manage-apm-sdk
  tag: ラーニングセンター
  text: アプリケーションの APM SDK を設定および管理する
title: Python アプリケーションのトレース
type: multi-code-lang
---
## 互換性要件 {#compatibility-requirements}
Datadog がサポートする Python のバージョンおよびフレームワークの全リスト (レガシーバージョンやメンテナンスバージョンを含む) については、[互換性要件][1]ページをご覧ください。

## はじめに {#getting-started}

<div class="alert alert-tip">Datadog は、アプリケーションコードを変更せずに Datadog Agent の設定から Python SDK をインストールしてそのバージョンを管理する <a href="/tracing/trace_collection/single-step-apm/">Single Step Instrumentation</a> (SSI) を推奨します。<a href="/tracing/trace_collection/single-step-apm/compatibility/">SSI が環境をサポートしていない場合</a>や、アプリケーションコード内で SDK を管理する必要がある場合は、このページの手動セットアップ手順を使用します。</div>

開始する前に、[Agent のインストールと設定][13]が完了していることを確認してください。

### アプリケーションのインスツルメンテーション {#instrument-your-application}

Datadog Agent のインストールと設定が完了したら、次のステップとして、アプリケーションに SDK を直接追加してインスツルメンテーションを行います。[互換性情報][1]の詳細をご覧ください。

Python で記述されたアプリケーションのトレースを開始するには、pip を使用して Datadog SDK `ddtrace` をインストールします。

```python
pip install ddtrace
```

**注:** このコマンドには、pip バージョン `18.0.0` 以上が必要です。Ubuntu、Debian、またはその他のパッケージマネージャーの場合は、次のコマンドを使用して pip のバージョンを更新します。

```python
pip install --upgrade pip
```

次に、Python アプリケーションのインスツルメンテーションを行うには、付属の `ddtrace-run` コマンドを使用します。これを使用するには、Python のエントリーポイントコマンドの前に `ddtrace-run` を付けます。

例えば、アプリケーションが `python app.py` で開始される場合、次のようになります。

```shell
ddtrace-run python app.py
```

セットアップが完了し、アプリケーションで SDK を実行したら、`ddtrace-run --info` を実行して設定が期待どおりに機能していることを確認できます。このコマンドの出力は、実行時にコード内で行われた設定変更を反映しないことに注意してください。

## 設定 {#configuration}

SDK は環境変数を通じて設定できます。これは、Agent のホスト、ポート、およびその他の設定を行うための推奨されるアプローチです。

Unified Service Tagging を含む設定オプションの包括的なリストについては、[Library Configuration][3]のドキュメントを参照してください。

## dd-trace-py v4 へのアップグレード{#upgrading-to-dd-trace-py-v4}

バージョン 4.0.0 では、Python 3.8 のサポートが終了し、非推奨の API が削除され、Django などのフレームワークのデフォルトの動作が変更されます。

完全な移行ガイドについては、[Migrate to dd-trace-py v4][20]を参照してください。

## dd-trace-py v3 へのアップグレード{#upgrading-to-dd-trace-py-v3}

バージョン 3.0.0 では、Python 3.7 のサポートが終了し、非推奨の API が削除され、設定名が整理されます。

完全な移行ガイドについては、[Migrate to dd-trace-py v3][21]を参照してください。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/compatibility_requirements/python
[2]: https://app.datadoghq.com/apm/service-setup
[3]: /ja/tracing/trace_collection/library_config/python/
[4]: https://ddtrace.readthedocs.io/en/stable/upgrading.html#upgrade-0-x
[5]: https://ddtrace.readthedocs.io/en/v1.0.0/release_notes.html
[11]: /ja/tracing/trace_collection/library_injection_local/
[13]: /ja/tracing/trace_collection/automatic_instrumentation/?tab=datadoglibraries#install-and-configure-the-agent
[14]: /ja/tracing/trace_collection/compatibility/python/#releases
[15]: /ja/tracing/trace_pipeline/ingestion_mechanisms/?tab=python
[16]: https://ddtrace.readthedocs.io/en/stable/configuration.html?highlight=dd_trace_methods#DD_TRACE_METHODS
[17]: /ja/tracing/trace_pipeline/ingestion_mechanisms/?tab=python#in-tracing-libraries-user-defined-rules
[18]: https://github.com/DataDog/dd-trace-py
[19]: https://github.com/DataDog/dd-trace-py/releases
[20]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/migrate/python/v4
[21]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/migrate/python/v3