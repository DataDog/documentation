---
aliases:
- /ja/opentelemetry/interoperability/trace_context_propagation/
description: OpenTelemetry SDK は、W3C Trace Context と Baggage を使用してトレースコンテキストを伝播します。これにより、そのトレースは
  Datadog SDK でインスツルメントされたサービスのトレースにも接続されます。
further_reading:
- link: tracing/glossary/
  tag: ドキュメント
  text: APM の用語を理解する
- link: https://www.datadoghq.com/blog/monitor-otel-with-w3c-trace-context/
  tag: ブログ
  text: W3C Trace Context への対応により、OpenTelemetry でインスツルメントされたアプリを監視する
- link: /opentelemetry/instrument/mixed_instrumentation/
  tag: ドキュメント
  text: OpenTelemetry と Datadog ネイティブのインスツルメンテーションの混在
- link: /tracing/trace_collection/trace_context_propagation/
  tag: ドキュメント
  text: Datadog SDK によるトレースコンテキストの伝播
title: トレースコンテキストの伝播
---
## 概要 {#overview}

OpenTelemetry SDK、DDOT SDK、およびアップストリームの OpenTelemetry SDK は、OpenTelemetry のデフォルトである [W3C Trace Context][1] (`tracecontext`) および [W3C Baggage][2] (`baggage`) プロパゲーターを使用して、分散トレースのコンテキストを伝播します。OpenTelemetry Operator もそれらを設定します。伝播の設定を行う必要はありません。

プロパゲーターを変更するには、標準の `OTEL_PROPAGATORS` 環境変数を設定します (例: `OTEL_PROPAGATORS=tracecontext,baggage,b3`)。[OpenTelemetry プロパゲーターの仕様][3]を参照します。DDOT SDK は `OTEL_PROPAGATORS` を `DD_TRACE_PROPAGATION_STYLE` にマッピングします。各言語でサポートされている値については、[構成][4]を参照します。

## Datadog SDK でインスツルメントされたサービス {#services-instrumented-with-datadog-sdks}

すべての Datadog SDK の最近のバージョンは、デフォルトで `datadog`、`tracecontext`、および `baggage` を抽出および注入するため、それらのトレースは W3C Trace Context を通じて OpenTelemetry SDK のトレースと接続されます。`datadog` スタイルのみを伝播するサービスを接続するには、[OpenTelemetry と Datadog ネイティブのインスツルメンテーションの混在][5]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.w3.org/TR/trace-context/
[2]: https://www.w3.org/TR/baggage/
[3]: https://opentelemetry.io/docs/specs/otel/context/api-propagators/
[4]: /ja/opentelemetry/instrument/configuration/#general-sdk-configuration
[5]: /ja/opentelemetry/instrument/mixed_instrumentation/#keep-the-traces-connected