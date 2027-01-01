---
description: DDOT Collector、アップストリームの OpenTelemetry Collector、OTLP の直接取り込み、Datadog
  Agent のいずれかを通じて OpenTelemetry データを Datadog に送信する方法を比較します。
further_reading:
- link: /opentelemetry/instrument/
  tag: ドキュメント
  text: アプリケーションのインスツルメンテーション
- link: https://www.datadoghq.com/blog/otel-deployments/
  tag: ブログ
  text: OpenTelemetry のデプロイ方法の選択
- link: https://learn.datadoghq.com/courses/otel-with-datadog
  tag: ラーニングセンター
  text: Datadog における OpenTelemetry の概要
- link: https://learn.datadoghq.com/courses/using-ddot
  tag: ラーニングセンター
  text: DDOT Collector の使用方法
title: OpenTelemetry データを Datadog に送信する
---
## 概要 {#overview}

OpenTelemetry のトレース、メトリクス、ログを、Collector 経由、Datadog Agent 経由、またはアプリケーションから直接 Datadog に送信します。これらのオプションは、テレメトリーの送信方法を説明しています。アプリケーションのインスツルメンテーションについては、[アプリケーションのインスツルメンテーション][1] を参照します。

SDK と Collector はそれぞれ別の選択肢です。DDOT SDK またはアップストリームの OpenTelemetry SDK は、OTLP を DDOT Collector またはアップストリームの OpenTelemetry Collector に送信できます。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/getting_started/kubernetes/" >}}クイックスタートを使用して Kubernetes で始める{{< /nextlink >}}
{{< /whatsnext >}}

## オプションの比較 {#compare-the-options}

| オプション | 使用するタイミング | Datadog Agent | プラットフォーム |
|---|---|---|---|
| [DDOT Collector](#ddot-collector) (推奨、プレビュー) | Kubernetes で Datadog がサポートする Collector を使用したい場合 | 推奨 | Kubernetes |
| [アップストリームの OpenTelemetry Collector](#upstream-opentelemetry-collector) | アップストリームの Collector または独自のビルドを使用している場合 | DDOT SDK との併用を推奨 | ホスト、VM、Docker、Kubernetes |
| [OTLP の直接取り込み](#direct-otlp-ingest) | Collector を実行できない場合 | 使用しない | サーバーレス関数、マネージドプラットフォーム、および Datadog に接続できるすべてのアプリケーション |
| [Datadog Agent](#datadog-agent) | すでに Datadog Agent を実行している場合 | 必須 | [Datadog Agent 対応プラットフォーム][7] |

各オプションがサポートする Datadog の機能を確認するには、[機能の互換性][8] を参照します。

## DDOT Collector (推奨) {#ddot-collector}

{{< img src="/opentelemetry/setup/otel-ddot-collector.png" alt="OpenTelemetry SDK が OTLP を DDOT Collector に送信し、DDOT Collector が Datadog にエクスポートします。推奨される Datadog Agent は Remote Configuration を提供します。" style="width:100%;" >}}

OpenTelemetry ツールである OpenTelemetry Operator (Datadog は推奨していますが、必須ではありません) または Helm チャートを使用して、Datadog OpenTelemetry (DDOT) Collector を Kubernetes にデプロイします。テレメトリを受信、処理して、Datadog に送信します。Datadog は、DDOT SDK の Datadog 固有の機能や、Cloud Network Monitoring などの Datadog Agent ベースの機能を利用するために、[Datadog Agent を併用すること][3] を推奨しています。トレース、メトリクス、ログは、引き続き OTLP 経由で Collector に送信されます。

**最適な用途**: Datadog による Collector の構築とサポートを希望する Kubernetes 上のチーム。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/kubernetes/" >}}Kubernetes への DDOT Collector のインストール{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/" >}}DDOT Collector について学ぶ{{< /nextlink >}}
{{< /whatsnext >}}

## アップストリームの OpenTelemetry Collector {#upstream-opentelemetry-collector}

{{< img src="/opentelemetry/setup/otel-route-upstream-collector.png" alt="OpenTelemetry SDK が OTLP をアップストリームの OpenTelemetry Collector に送信し、この Collector が HTTP 経由で OTLP を Datadog OTLP インテークに送信します。" style="width:100%;" >}}

アップストリームの OpenTelemetry Collector が、HTTP 経由で OTLP を Datadog OTLP インテークに送信します。Collector で Datadog Exporter を使用している場合は、[Datadog Exporter][4] を参照します。

**最適な用途**: アップストリームの OpenTelemetry Collector を使用し、OTLP 経由で Datadog にテレメトリを送信したいチーム。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/collector_exporter/" >}}アップストリームの OpenTelemetry Collector のセットアップ{{< /nextlink >}}
{{< /whatsnext >}}

## OTLP の直接取り込み {#direct-otlp-ingest}

{{< img src="/opentelemetry/setup/otel-route-direct-otlp.png" alt="OpenTelemetry SDK は、Collector や Datadog Agent を使用せずに、OTLP を Datadog OTLP インテークに直接送信します。" style="width:100%;" >}}

アプリケーションは、Collector や Datadog Agent を使用せずに、OTLP を Datadog に直接送信します。このオプションでは、それらのコンポーネントが提供するエンリッチメント、処理、および集中サンプリングは行われません。

**最適な用途**: サーバーレス関数やマネージドプラットフォームなど、Collector を実行できないワークロード。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/otlp_ingest/" >}}Datadog OTLP インテークにデータを送信する{{< /nextlink >}}
{{< /whatsnext >}}

## Datadog Agent {#datadog-agent}

{{< img src="/opentelemetry/setup/otel-route-datadog-agent.png" alt="OpenTelemetry SDK は OTLP を Datadog Agent に送信し、Datadog Agent が OTLP を Datadog に転送します。" style="width:100%;" >}}

Datadog Agent は、[Datadog Agent の OTLP エンドポイント][5] でアプリケーションから OTLP を受信するか、Datadog Agent と並行して実行される OpenTelemetry Collector である [Agent の Collector][6] を実行します。また、インテグレーションや Live Container Monitoring など、Datadog Agent ベースの機能も利用できます。

**最適な用途**: すでに Datadog Agent を実行しているチーム。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/agent/" >}}Datadog Agent 経由で OpenTelemetry データを送信する{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/instrument/
[3]: /ja/opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[4]: /ja/opentelemetry/setup/collector_exporter/datadog_exporter/
[5]: /ja/opentelemetry/setup/otlp_ingest_in_the_agent/
[6]: /ja/opentelemetry/setup/agent/collector/
[7]: /ja/agent/supported_platforms/
[8]: /ja/opentelemetry/compatibility/#feature-compatibility