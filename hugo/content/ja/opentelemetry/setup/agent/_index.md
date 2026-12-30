---
description: Datadog Agent を使用してアプリケーションから OTLP データを受信するか、Agent と並行して OpenTelemetry
  Collector を実行します。
further_reading:
- link: /opentelemetry/setup/otlp_ingest_in_the_agent
  tag: ドキュメント
  text: Agent の OTLP エンドポイントの設定
- link: /opentelemetry/setup/agent/collector/
  tag: ドキュメント
  text: Agent の Collector の設定
- link: /opentelemetry/setup/agent/custom_components
  tag: ドキュメント
  text: Agent の Collector へのコンポーネントの追加
- link: /opentelemetry/migrate/ddot_collector
  tag: ドキュメント
  text: Agent の Collector への移行
title: Datadog Agent 経由での OpenTelemetry データの送信
---
## 概要 {#overview}

Datadog Agent を実行している場合、それを通じて OpenTelemetry データを送信できます。Agent は、[{{< translate key="integration_count" >}}+ Datadog インテグレーション][1]、[Live Container Monitoring][3]、[Cloud Network Monitoring][7]、[Universal Service Monitoring][5] など、Agent を必要とする Datadog の機能を追加します。

Agent は、以下の 2 つの方法で OpenTelemetry データを処理します。

- **[Agent の OTLP エンドポイント](#otlp-ingest-in-the-agent)**: Agent がアプリケーションから OTLP データを受信します。
- **[Agent の Collector](#agents-collector)**: OpenTelemetry Collector が Agent と並行して別のプロセスとして実行されるため、独自のパイプラインを構成できます。

Agent を使用せずに OpenTelemetry データを送信するには、[OpenTelemetry データを Datadog に送信する][9]を参照してください。

## Agent の OTLP エンドポイント {#otlp-ingest-in-the-agent}

OpenTelemetry SDK でインスツルメントされたアプリケーションは、OTLP 経由で Datadog Agent にテレメトリを送信します。

{{< img src="/opentelemetry/setup/otel-agents-otlp-endpoint.png" alt="OpenTelemetry SDK でインスツルメントされたアプリケーションは、Datadog Agent の OTLP エンドポイントに OTLP を送信します。Datadog Agent はそれを Datadog に送信します。" style="width:100%;" >}}

**最適な用途**: 設定の手間を最小限に抑え、パイプラインを管理せずに OTLP を Datadog に送信したいチーム。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/otlp_ingest_in_the_agent" >}}Agent の OTLP エンドポイントの設定{{< /nextlink >}}
{{< /whatsnext >}}

## Agent の Collector {#agents-collector}

Agent の Collector は、Datadog Agent と並行して別のプロセスとして実行される OpenTelemetry Collector です。標準の OpenTelemetry Collector 設定を使用して構成します。

Agent なしで実行される DDOT Collector については、[DDOT Collector][10]を参照してください。

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" >}}
Agent の Collector のリモート構成は <strong>プレビュー版</strong>です。このフォームを使用してアクセスをリクエストしてください。
{{< /callout >}}

{{< img src="/opentelemetry/setup/otel-agents-collector.png" alt="OpenTelemetry SDK でインスツルメントされたアプリケーションは、OTLP を Agent の Collector に送信し、Agent の Collector がそれを Datadog に送信します。Datadog Agent は Agent の Collector と並行して別のプロセスとして実行され、独自のデータを Datadog に送信します。" style="width:100%;" >}}

**最適な用途**: OpenTelemetry パイプラインを制御したい、または Datadog だけでなく他の送信先にも OTLP を送信したいチーム。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/agent/collector/" >}}Agent の Collector の設定{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/agent/custom_components" >}}Agent の Collector へのコンポーネントの追加{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/migrate/ddot_collector" >}}Agent の Collector への移行{{< /nextlink >}}
{{< /whatsnext >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/
[3]: /ja/containers/
[5]: /ja/universal_service_monitoring/
[7]: /ja/network_monitoring/cloud_network_monitoring/
[9]: /ja/opentelemetry/setup/
[10]: /ja/opentelemetry/setup/ddot_collector/