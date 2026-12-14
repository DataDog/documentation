---
description: Datadog Agent を使用してアプリケーションから OTLP データを受信するか、Agent と並行して OpenTelemetry
  Collector を実行します。
further_reading:
- link: /opentelemetry/setup/otlp_ingest_in_the_agent
  tag: ドキュメント
  text: Agent の OTLP エンドポイントをセットアップする
- link: /opentelemetry/setup/ddot_collector/install/
  tag: ドキュメント
  text: Agent の Collector をセットアップする
- link: /opentelemetry/setup/ddot_collector/custom_components
  tag: ドキュメント
  text: Agent の Collector にコンポーネントを追加する
- link: /opentelemetry/migrate/ddot_collector
  tag: ドキュメント
  text: Agent の Collector に移行する
title: Datadog Agent 経由で OpenTelemetry データを送信する
---
## 概要 {#overview}

Datadog Agent を実行している場合は、それを通じて OpenTelemetry データを送信できます。Agent は、Agent を必要とする次のような Datadog の機能を追加します: [{{< translate key="integration_count" >}}+ Datadog インテグレーション][1]、[Live Container Monitoring][3]、[Cloud Network Monitoring][7]、[Universal Service Monitoring][5]。

Agent は、以下の 2 つの方法で OpenTelemetry データを処理します。

- **[Agent の OTLP エンドポイント](#otlp-ingest-in-the-agent)**: Agent がアプリケーションから OTLP データを受信します。
- **[Agent の Collector](#agents-collector)**: OpenTelemetry Collector が Agent と並行して別のプロセスとして実行されるため、独自のパイプラインを構成できます。

Agent を使用せずに OpenTelemetry データを送信するには、[Send OpenTelemetry Data to Datadog][9] を参照します。

## Agent の OTLP エンドポイント {#otlp-ingest-in-the-agent}

OpenTelemetry SDK でインスツルメントされたアプリケーションは、OTLP 経由で Datadog Agent にテレメトリを送信します。

{{< img src="/opentelemetry/setup/otel-agents-otlp-endpoint.png" alt="OpenTelemetry SDK でインスツルメントされたアプリケーションは、Datadog Agent の OTLP エンドポイントに OTLP を送信します。Datadog Agent はそれを Datadog に送信します。" style="width:100%;" >}}

**推奨されるケース**: 設定をほとんど行わず、パイプラインを管理せずに OTLP を Datadog に送信したいチーム。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/otlp_ingest_in_the_agent" >}}Agent の OTLP エンドポイントをセットアップする{{< /nextlink >}}
{{< /whatsnext >}}

## Agent の Collector {#agents-collector}

Agent の Collector は、Datadog Agent と並行して別のプロセスとして実行される OpenTelemetry Collector です。標準の OpenTelemetry Collector の設定を使用して構成します。

Agent なしで実行される DDOT Collector については、[DDOT Collector][10] を参照します。

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" >}}
Agent の Collector の Remote Configuration は<strong>プレビュー版</strong>です。アクセスをリクエストするには、このフォームを使用します。
{{< /callout >}}

{{< img src="/opentelemetry/setup/otel-agents-collector.png" alt="OpenTelemetry SDK でインスツルメントされたアプリケーションは、Agent の Collector に OTLP を送信し、Agent の Collector がそれを Datadog に送信します。Datadog Agent は Agent の Collector と並行して別のプロセスとして実行され、独自のデータを Datadog に送信します。" style="width:100%;" >}}

**推奨されるケース**: OpenTelemetry パイプラインを制御したい、または Datadog 以外の宛先にも OTLP を送信したいチーム。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/install/" >}}Agent の Collector をセットアップする{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/custom_components" >}}Agent の Collector にコンポーネントを追加する{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/migrate/ddot_collector" >}}Agent の Collector に移行する{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/
[3]: /ja/containers/
[5]: /ja/universal_service_monitoring/
[7]: /ja/network_monitoring/cloud_network_monitoring/
[9]: /ja/opentelemetry/setup/
[10]: /ja/opentelemetry/setup/ddot_collector/