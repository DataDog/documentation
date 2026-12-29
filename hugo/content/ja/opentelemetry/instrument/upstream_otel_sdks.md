---
aliases:
- /ja/opentelemetry/instrument/otel_sdks/
description: OpenTelemetry Operator、アプリケーションビルド、またはデプロイ自動化を使用してアップストリームの OpenTelemetry
  SDK をデプロイし、テレメトリを Datadog に送信します。
further_reading:
- link: https://opentelemetry.io/docs/languages/
  tag: 外部サイト
  text: OpenTelemetry の言語別 SDK
- link: /opentelemetry/setup/
  tag: ドキュメント
  text: OpenTelemetry データを Datadog に送信する
- link: /opentelemetry/compatibility/
  tag: ドキュメント
  text: OpenTelemetry 機能の互換性
title: アップストリームの OpenTelemetry SDK
---
## 概要 {#overview}

OpenTelemetry コミュニティは、OTLP(OpenTelemetry Protocol) でテレメトリをエクスポートするアップストリームの OpenTelemetry SDK を維持およびサポートしています。組織のポリシーでアップストリームの OpenTelemetry コンポーネントのみが許可されている場合、または DDOT SDK が対応していない言語を使用する場合は、これらを使用します。

<div class="alert alert-info">アップストリームの OpenTelemetry SDK からのトレース、メトリクス、ログは Datadog で利用できます。Live Debugger、Dynamic Instrumentation、SQL クエリレベルの Database Monitoring などの Datadog 固有の機能には、<a href="/opentelemetry/instrument/ddot_sdks/">DDOT SDK</a> が必要です。詳細については、<a href="/opentelemetry/compatibility/">機能の互換性</a> を参照します。</div>

## 言語 {#languages}

アップストリームの OpenTelemetry SDK は、OpenTelemetry が対応するすべての言語をカバーしています。セットアップページでは、Java、.NET、Node.js、Python、および Go をカバーしています。その他の言語については、[お使いの言語の OpenTelemetry ドキュメント][4] に従います。

## 開始 {#get-started}

<span id="deployment-methods"></span>
<span id="send-telemetry-to-datadog"></span>
<span id="view-your-telemetry"></span>

ご利用の環境に対応するセットアップページの [upstream OpenTelemetry](アップストリーム OpenTelemetry) タブで、アップストリームの OpenTelemetry SDK をセットアップします。

- **Kubernetes 環境**: [OpenTelemetry Operator による自動インジェクション][3]。
- **Kubernetes 以外の環境**: [お使いの言語の手動管理 SDK ページ][16]。
- **既存のアップストリーム OpenTelemetry SDK を使用している場合**: その SDK を引き続き使用し、Datadog 向けに設定を調整します。[既存のインストルメンテーションの移行][17] を参照します。

OpenTelemetry Collector のオプションについては、[OpenTelemetry データを Datadog に送信する][7] を参照します。組織のポリシーでアップストリームの OpenTelemetry コンポーネントのみが許可されている場合は、[アップストリーム OpenTelemetry Collector][15] を使用します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: /ja/opentelemetry/instrument/automatic_injection/
[4]: https://opentelemetry.io/docs/languages/
[7]: /ja/opentelemetry/setup/
[15]: /ja/opentelemetry/setup/collector_exporter/
[16]: /ja/opentelemetry/instrument/manually_managed_sdks/
[17]: /ja/opentelemetry/instrument/migrate/