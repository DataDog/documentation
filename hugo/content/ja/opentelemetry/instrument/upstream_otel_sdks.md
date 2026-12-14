---
aliases:
- /ja/opentelemetry/instrument/otel_sdks/
description: OpenTelemetry Operator、アプリケーションビルド、またはデプロイ自動化を使用してアップストリームの OpenTelemetry
  SDK をデプロイし、テレメトリを Datadog に送信します。
further_reading:
- link: https://opentelemetry.io/docs/languages/
  tag: 外部サイト
  text: OpenTelemetry 言語 SDK
- link: /opentelemetry/setup/
  tag: ドキュメント
  text: OpenTelemetry データを Datadog に送信する
- link: /opentelemetry/compatibility/
  tag: ドキュメント
  text: OpenTelemetry 機能の互換性
title: アップストリーム OpenTelemetry SDK の使用
---
アップストリームの OpenTelemetry SDK は OpenTelemetry コミュニティによって保守およびサポートされており、OTLP でテレメトリをエクスポートします。Datadog はそれらのトレース、メトリクス、およびログをサポートしています。組織のポリシーでアップストリームの OpenTelemetry コンポーネントのみが許可されている場合、または DDOT SDK がまだ対応していない言語を使用している場合は、アップストリームの OpenTelemetry SDK を使用します。

<div class="alert alert-info">アップストリームの OpenTelemetry SDK からのトレース、メトリクス、およびログは Datadog で機能します。Live Debugger、Dynamic Instrumentation、SQL クエリレベルの Database Monitoring などの Datadog 固有の機能には、<a href="/opentelemetry/instrument/ddot_sdks/">DDOT SDKs</a>が必要です。詳細については、<a href="/opentelemetry/compatibility/">機能の互換性</a>を参照します。</div>

## デプロイ方法 {#deployment-methods}

既存のアップストリーム OpenTelemetry SDK は、置き換えることなくテレメトリを Datadog に送信できます。新規インストールでは、環境と言語に応じた OpenTelemetry のドキュメントに従います。

後から Datadog 固有の機能を追加するには、アップストリーム SDK を対応する [DDOT SDK][14] に置き換えます。OpenTelemetry API のインスツルメンテーションと構成はそのまま維持されます。

| 環境 | 方法 | 推奨される用途 |
|---|---|---|
| Kubernetes | [OpenTelemetry Operator][3] | Kubernetes リソースとワークロードアノテーションを通じた、一元管理された自動インスツルメンテーションと構成。|
| Kubernetes、その他のコンテナ、ホスト、またはサーバーレス | [言語固有の SDK インストール][4] | アプリケーションのビルド時またはデプロイ時に SDK や自動インスツルメンテーションを導入する場合。|

## Datadog へテレメトリを送信する {#send-telemetry-to-datadog}

テレメトリのルーティングとセットアップの手順については、[OpenTelemetry データを Datadog に送信する][7] を参照します。SDK のインストールとテレメトリのルーティングは、それぞれ個別の選択肢です。組織のポリシーでアップストリームの OpenTelemetry コンポーネントのみが許可されている場合は、[アップストリーム OpenTelemetry Collector][15] を使用します。

## テレメトリを表示する {#view-your-telemetry}

アプリケーションのトレースは [Trace Explorer][10] で、メトリクスは [Metrics Explorer][11] で、ログは [Log Explorer][12] で表示できます。テレメトリが欠落している場合は、[OpenTelemetry のトラブルシューティング][13] を参照します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[4]: https://opentelemetry.io/docs/languages/
[7]: /ja/opentelemetry/setup/
[10]: /ja/tracing/trace_explorer/
[11]: /ja/metrics/explorer/
[12]: /ja/logs/explorer/
[13]: /ja/opentelemetry/troubleshooting/
[14]: /ja/opentelemetry/instrument/ddot_sdks/
[15]: /ja/opentelemetry/setup/collector_exporter/