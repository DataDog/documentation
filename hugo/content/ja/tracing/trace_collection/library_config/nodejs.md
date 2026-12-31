---
code_lang: nodejs
code_lang_weight: 30
further_reading:
- link: https://github.com/DataDog/dd-trace-js
  tag: ソースコード
  text: ソースコード
- link: https://datadog.github.io/dd-trace-js
  tag: ドキュメント
  text: API ドキュメント
- link: /tracing/trace_collection/trace_context_propagation/
  tag: ドキュメント
  text: トレースコンテキストの伝播
- link: tracing/glossary/
  tag: ドキュメント
  text: サービス、リソース、トレースを探索する
- link: tracing/
  tag: ドキュメント
  text: 高度な使用方法
- link: /opentelemetry/interoperability/environment_variable_support
  tag: ドキュメント
  text: OpenTelemetry 環境変数の構成
title: Node.js SDK の構成
type: multi-code-lang
---
コードで SDK をセットアップし、APM データを収集するように Agent を構成した後、必要に応じて [Unified Service Tagging][1] の設定など、SDK を構成します。

{{% apm-config-visibility %}}

サービスに `env`、`service`、`version` を設定するには、`DD_ENV`、`DD_SERVICE`、`DD_VERSION` の使用を推奨します。これらの環境変数の構成に関する推奨事項については、[Unified Service Tagging][1] のドキュメントを確認します。

ライブラリのその他の使用例については、[API ドキュメント][2] を参照します。

## エージェントレスモード{#agentless-mode}

`dd-trace` v5.125.0 および v6.14.0 以降、Datadog Agent を使用せずに Datadog にデータを直接送信できます。エージェントレスモードを有効にするには、次の環境変数を設定します: 

- `DD_AGENTLESS_ENABLED`: `true`
- `DD_API_KEY`: Datadog [API キー][7]
- `DD_SITE`: [Datadog サイト][8]

```shell
export DD_AGENTLESS_ENABLED=true
export DD_API_KEY=<YOUR_API_KEY>
export DD_SITE={{< region-param key="dd_site" >}}
```

`DD_AGENTLESS_ENABLED` が `true` で、`DD_API_KEY` が設定されていない場合、SDK はエラーをログに記録し、トレース、Remote Configuration リクエスト、Live Debugger データを送信しません。

エージェントレスモードでは、SDK は以下のデータを Datadog に直接送信します: 

- トレース
- [Remote Configuration][9]
- [Live Debugger][10]
- Bunyan、Pino、Winston からのログ
- [Test Optimization][11]
- [LLM Observability][12]
- [Feature Flags][16] の構成

以下の機能には Agent が必要であり、エージェントレスモードでは無効になります: 

- [Runtime metrics][17]
- [Data Streams Monitoring][18]
- DogStatsD custom metrics
- [Profiling][19] (`DD_PROFILING_EXPORTERS` に `agent` 以外のエクスポーターが含まれている場合を除く)

エージェントレスモードでは、以下の動作も変更されます: 

- `DD_TRACE_SAMPLING_RULES` と `DD_TRACE_RATE_LIMIT` は無視されます。`DD_TRACE_SAMPLE_RATE` は引き続き適用されます。
- ログの直接送信を停止するには、`DD_AGENTLESS_LOG_SUBMISSION_ENABLED` を `false` に設定します。

## 設定キー{#configuration-keys}

{{< partial name="apm/registry-config-list.html" >}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/tagging/unified_service_tagging/
[2]: https://datadog.github.io/dd-trace-js/
[3]: /ja/tracing/trace_pipeline/ingestion_mechanisms/
[4]: /ja/help/
[5]: /ja/tracing/trace_collection/trace_context_propagation/
[6]: /ja/tracing/guide/aws_payload_tagging/?code-lang=nodejs
[7]: /ja/account_management/api-app-keys/#api-keys
[8]: /ja/getting_started/site/
[9]: /ja/remote_configuration/
[10]: /ja/tracing/live_debugger/?prog_lang=node_js
[11]: /ja/tests/
[12]: /ja/llm_observability/
[13]: /ja/agent/configuration/network/#configure-ports
[14]: /ja/opentelemetry/interoperability/environment_variable_support
[15]: /ja/tracing/trace_collection/custom_instrumentation/nodejs/otel/
[16]: /ja/feature_flags/
[17]: /ja/tracing/metrics/runtime_metrics/
[18]: /ja/data_streams/
[19]: /ja/profiler/