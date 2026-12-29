---
description: Observability Pipelines Worker を使用して、OpenTelemetry Collector からログ、メトリクス、またはトレースを収集する方法を学びます。
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/manage-metrics-cost-control-with-observability-pipelines
  tag: ブログ
  text: Observability Pipelines による環境内のメトリクス量とタグの管理
- link: https://www.datadoghq.com/blog/otel-ai-observability-pipelines-clickhouse/
  tag: ブログ
  text: Observability Pipelines を使用した AI アプリから ClickHouse と Datadog への OTel データのルーティング
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
- icon: metrics
  name: メトリクス
  url: /observability_pipelines/configuration/?tab=metrics#pipeline-types
title: OpenTelemetry ソース
---
{{< product-availability >}}

## 概要 {#overview}

Observability Pipelines の OpenTelemetry (OTel) ソースを使用して、HTTP または gRPC 経由で OTel Collector からログやメトリクスを収集します。

**注記**: 
- Datadog Agent と並行して別のプロセスとして実行される OpenTelemetry Collector である Agent の Collector を使用している場合は、OpenTelemetry ソースを使用して[Observability Pipelines にデータを送信](#send-data-from-the-datadog-distribution-of-opentelemetry-collector-to-observability-pipelines)します。
- OpenTelemetry Collector の Splunk HEC Distribution を使用している場合は、[Splunk HEC ソース][4]を使用してログを Observability Pipelines に送信します。

### このソースを使用する場面 {#when-to-use-this-source}

このソースを使用する一般的なシナリオは以下のとおりです: 

- データの収集とルーティングの標準的な方法として [OpenTelemetry][1] を使用しており、データをさまざまな宛先にルーティングする前に正規化したい場合。
- 複数のソースからデータを収集しており、一貫した処理を行うためにそれらを一箇所に集約したい場合。
    - たとえば、一部のサービスが OpenTelemetry を使用してログをエクスポートし、他のサービスが Datadog Agent やその他の Observability Pipelines の[ソース][2]を使用している場合、すべてのデータを Observability Pipelines に送信して処理できます。

## 前提条件 {#prerequisites}

フォワーダーが SSL を有効にするようにグローバルに設定されている場合は、適切な TLS 証明書と、秘密鍵の作成に使用したパスワードが必要です。

## セットアップ {#setup}

<div class="alert alert-danger">シークレット管理の場合: OpenTelemetry HTTP および gRPC リスナーアドレスの識別子と、該当する場合は TLS キーのパスワードの識別子のみを入力します。実際の値は入力<b>しません</b>。</div>

[パイプラインを設定][6]する際に、このソースを設定します。パイプラインは、[UI][10]、[API][11]、または [Terraform][12] を使用して設定できます。このセクションの手順は、UI でソースを設定するためのものです。

パイプライン UI で OpenTelemetry ソースを選択した後: 

1. HTTP リスナーアドレスの識別子を入力します。空白のままにすると、[デフォルト](#secret-defaults)が使用されます。
1. gRPC リスナーアドレスの識別子を入力します。空白のままにすると、[デフォルト](#secret-defaults)が使用されます。

{{% observability_pipelines/secrets_env_var_note %}}

### オプションの TLS 設定 {#optional-tls-settings}

{{% observability_pipelines/tls_settings %}}

{{% observability_pipelines/tls_settings_mtls %}}

{{< img src="observability_pipelines/sources/otel_settings.png" alt="OpenTelemetry ソース設定" style="width:35%;" >}}

## シークレットのデフォルト {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- HTTP アドレス識別子: 
	- Observability Pipelines Worker が OTel Collector からのデータを受信する HTTP ソケットアドレスを参照します。
	- デフォルトの識別子は`SOURCE_OTEL_HTTP_ADDRESS`です。
- gRPC アドレス識別子: 
	- Observability Pipelines Worker が OTel Collector からのデータを受信する gRPC ソケットアドレスを参照します。
	- デフォルトの識別子は`SOURCE_OTEL_GRPC_ADDRESS`です。
- TLS パスフレーズ識別子 (TLS が有効な場合): 
	- デフォルトの識別子は`SOURCE_OTEL_KEY_PASS`です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/opentelemetry %}}

{{% /tab %}}
{{< /tabs >}}

## Observability Pipelines Worker へのデータ送信 {#send-data-to-the-observability-pipelines-worker}

OTel エクスポーターが HTTP または gRPC を指すように設定します。Worker は、各プロトコルに対して設定可能なリスナーポートを公開します。

<div class="alert alert-info">以下に示すポート 4318 (HTTP) および 4317 (gRPC) は例にすぎません。Worker では、どちらのプロトコルについてもポート値を設定できます。OTel エクスポーターが選択したポート値と一致していることを確認してください。</a></div>

{{< tabs >}}
{{% tab "ログ" %}}

### HTTP 設定例 {#http-configuration-example}

Worker は、デフォルトのポート 4318 で HTTP エンドポイントを公開します。Worker でポート値を設定できます。

たとえば、Python で HTTP 経由の OTel ログエクスポーターを設定するには、次のようにします: 

```python
    from opentelemetry.exporter.otlp.proto.http._log_exporter import OTLPLogExporter
    http_exporter = OTLPLogExporter(
        endpoint="http://worker:4318/v1/logs"
    )
```

### gRPC 設定例 {#grpc-configuration-example}

Worker は、デフォルトのポート 4317 で gRPC エンドポイントを公開します。Worker でポート値を設定できます。

たとえば、Python で gRPC 経由の OTel ログエクスポーターを設定するには、次のようにします: 

```python
    from opentelemetry.exporter.otlp.proto.grpc._log_exporter import OTLPLogExporter
    grpc_exporter = OTLPLogExporter(
        endpoint="grpc://worker:4317"
    )
```

リスナーアドレスの環境変数を以下のデフォルト値に設定します。Worker で異なるポート値を設定した場合は、代わりにそれらを使用します。

- HTTP リスナーアドレス: `worker:4318`
- gRPC リスナーアドレス: `worker:4317`

{{% /tab %}}

{{% tab "メトリクス" %}}

### HTTP 設定例 {#http-configuration-example-1}

Worker は、デフォルトのポート 4318 で HTTP エンドポイントを公開します。Worker でポート値を設定できます。

たとえば、Python で HTTP 経由の OTel メトリクスエクスポーターを設定するには、次のようにします: 

```python
    from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
    http_exporter = OTLPMetricExporter(
        endpoint="http://worker:4318/v1/metrics"
    )
```

### gRPC 設定例 {#grpc-configuration-example-1}

Worker は、デフォルトのポート 4317 で gRPC エンドポイントを公開します。Worker でポート値を設定できます。

たとえば、Python で gRPC 経由の OTel メトリクスエクスポーターを設定するには、次のようにします: 

```python
    from opentelemetry.exporter.otlp.proto.grpc.metric_exporter import OTLPMetricExporter
    grpc_exporter = OTLPMetricExporter(
        endpoint="grpc://worker:4317"
    )
```

リスナーアドレスの環境変数を以下のデフォルト値に設定します。Worker で異なるポート値を設定した場合は、代わりにそれらを使用します。

- HTTP リスナーアドレス: `worker:4318`
- gRPC リスナーアドレス: `worker:4317`

{{% /tab %}}
{{< /tabs >}}

## Agent の Collector から Observability Pipelines へのデータ送信 {#send-data-from-the-datadog-distribution-of-opentelemetry-collector-to-observability-pipelines}

{{< tabs >}}
{{% tab "ログ" %}}

Agent の Collector からログを送信するには、次のようにします: 
1. Helm を使用して Agent の Collector をデプロイします。手順については、[Agent の Collector を Kubernetes DaemonSet としてセットアップする][5]を参照してください。
1. Observability Pipelines で[OpenTelemetry ソース](#set-up-the-source-in-the-pipeline-ui)を使用して、[パイプラインをセットアップ][6]します。
    1. (オプション) Datadog では、ログに `source` フィールドがない場合に備えて、`op_otel_ddot:true` フィールドを追加する [Edit Fields processor][7] をパイプラインに追加することを推奨しています。
    1. Worker をインストールする際、OpenTelemetry ソースの環境変数には以下を設定します: 
        1. HTTP リスナーを `0.0.0.0:4318` に設定します。
        1. gRPC リスナーを `0.0.0.0:4317` に設定します。
    1. Worker をインストールしてパイプラインをデプロイした後、OpenTelemetry Collector の[`otel-config.yaml`][9]を更新し、Observability Pipelines にログを送信するエクスポーターを含めます。例: 
        ```
        exporters:
            otlphttp:
                endpoint: http://opw-observability-pipelines-worker.<NAMESPACE>.svc.cluster.local:4318
        ...
        service:
            pipelines:
                logs:
                    exporters: [otlphttp]
        ```
        Replace `<NAMESPACE>` with the Kubernetes namespace where the Observability Pipelines Worker is deployed (for example, `default`).
    1. Redeploy the Datadog Agent with the updated [`otel-config.yaml`][9]. For example, if the Agent is installed in Kubernetes:
        ```
        helm upgrade --install datadog-agent datadog/datadog \
        --values ./agent.yaml \
        --set-file datadog.otelCollector.config=./otel-config.yaml
        ```

**注記**: 
- Agent の Collector は Datadog Agent 自体ではなく Observability Pipelines にログを送信しているため、Agent の Collector から Observability Pipelines にログを送信する場合、以下の設定は機能しません: 
    - `DD_OBSERVABILITY_PIPELINES_WORKER_LOGS_ENABLED`
    - `DD_OBSERVABILITY_PIPELINES_WORKER_LOGS_URL`
- Agent の Collector から送信されたログには、Datadog がログを正しく解析できない原因となるネストされたオブジェクトが含まれている可能性があります。これを解決するために、Datadog では [Custom Processor][8] を使用して、ネストされた `resource` オブジェクトをフラット化することを推奨しています。
- Agent の Collector と Observability Pipelines Worker が同じホスト上で実行されている場合、デフォルトの OTLP レシーバーポート (4317/4318) が競合する可能性があります。一般的な Kubernetes デプロイメントでは、Collector と Worker は別々のポッドで実行されるため、この問題は発生しません。

[5]: /ja/opentelemetry/setup/agent/collector/kubernetes_daemonset/?tab=datadogoperator
[6]: /ja/observability_pipelines/configuration/set_up_pipelines/
[7]: /ja/observability_pipelines/processors/edit_fields#add-field
[8]: /ja/observability_pipelines/processors/custom_processor
[9]: https://docs.datadoghq.com/ja/opentelemetry/setup/agent/collector/kubernetes_daemonset/?tab=helm#configure-the-opentelemetry-collector

{{% /tab %}}

{{% tab "メトリクス" %}}

Agent の Collector からメトリクスを送信するには、次のようにします。
1. Helm を使用して Agent の Collector をデプロイします。手順については、[Set Up the Agent's Collector as a Kubernetes DaemonSet][5] を参照してください。
1. Observability Pipelines で [OpenTelemetry ソース](#set-up-the-source-in-the-pipeline-ui)を使用して、[パイプラインをセットアップ][6] します。
    1. (任意) Datadog では、パイプラインに [Edit Fields プロセッサ][7] を追加し、フィールド `op_otel_ddot:true` を付加することを推奨しています。
    1. Worker をインストールする際、OpenTelemetry ソースの環境変数を次のように設定します:
        1. HTTP リスナーを `0.0.0.0:4318` に設定します。
        1. gRPC リスナーを `0.0.0.0:4317` に設定します。
    1. Worker のインストールとパイプラインのデプロイが完了したら、OpenTelemetry Collector の [`otel-config.yaml`][9] を更新し、Observability Pipelines にメトリクスを送信するエクスポーターを含めます。例:
        ```
        exporters:
            otlphttp:
                endpoint: http://opw-observability-pipelines-worker.<NAMESPACE>.svc.cluster.local:4318
        ...
        service:
            pipelines:
                metrics:
                    exporters: [otlphttp]
        ```
        Replace `<NAMESPACE>` with the Kubernetes namespace where the Observability Pipelines Worker is deployed (for example, `default`).
    1. Redeploy the Datadog Agent with the updated [`otel-config.yaml`][9]. For example, if the Agent is installed in Kubernetes:
        ```
        helm upgrade --install datadog-agent datadog/datadog \
        --values ./agent.yaml \
        --set-file datadog.otelCollector.config=./otel-config.yaml
        ```

**注**:
- Agent の Collector は Datadog Agent 自体ではなく Observability Pipelines にメトリクスを送信しているため、Agent の Collector から Observability Pipelines にメトリクスを送信する場合、以下の設定は機能しません。
    - `DD_OBSERVABILITY_PIPELINES_WORKER_METRICS_ENABLED`
    - `DD_OBSERVABILITY_PIPELINES_WORKER_METRICS_URL`
- Agent の Collector から送信されたメトリクスには、Datadog がメトリクスを正しく解析できない原因となるネストされたオブジェクトが含まれている可能性があります。これを解決するために、Datadog では [Custom Processor][8] を使用して、ネストされた `resource` オブジェクトをフラット化することを推奨しています。
- Agent の Collector と Observability Pipelines Worker が同じホスト上で実行されている場合、デフォルトの OTLP レシーバーポート (4317/4318) が競合する可能性があります。一般的な Kubernetes デプロイメントでは、Collector と Worker は別々のポッドで実行されるため、この問題は発生しません。

[5]: /ja/opentelemetry/setup/agent/collector/kubernetes_daemonset/?tab=datadogoperator
[6]: /ja/observability_pipelines/configuration/set_up_pipelines/
[7]: /ja/observability_pipelines/processors/edit_fields#add-field
[8]: /ja/observability_pipelines/processors/custom_processor
[9]: https://docs.datadoghq.com/ja/opentelemetry/setup/agent/collector/kubernetes_daemonset/?tab=helm#configure-the-opentelemetry-collector

{{% /tab %}}
{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/collector/
[2]: /ja/observability_pipelines/sources/
[3]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#bootstrap-options
[4]: /ja/observability_pipelines/sources/splunk_hec/#send-logs-from-the-splunk-distributor-of-the-opentelemetry-collector-to-observability-pipelines
[5]: /ja/opentelemetry/setup/agent/collector/kubernetes_daemonset/?tab=datadogoperator
[6]: /ja/observability_pipelines/configuration/set_up_pipelines/
[7]: /ja/observability_pipelines/processors/edit_fields#add-field
[8]: /ja/observability_pipelines/processors/custom_processor
[9]: https://docs.datadoghq.com/ja/opentelemetry/setup/agent/collector/kubernetes_daemonset/?tab=helm#configure-the-opentelemetry-collector
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /ja/api/latest/observability-pipelines/
[12]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline