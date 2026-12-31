---
aliases:
- /ja/opentelemetry/guide/service_entry_spans_mapping/
- /ja/opentelemetry/schema_semantics/service_entry_spans/
further_reading:
- link: /opentelemetry/integrations/trace_metrics
  tag: ドキュメント
  text: OpenTelemetry トレースメトリクス
title: OpenTelemetry セマンティック規約からサービスエントリースパンへのマッピング
---
## 概要 {#overview}
Datadog は、[Trace Metrics][2] や [APM Trace Explorer][3] などの機能のために、プラットフォーム全体で [サービスエントリースパン][1] を使用しています。この規約は Datadog 固有のものですが、以下のオプトインガイドに従うことで、OpenTelemetry の [`SpanKind`][4] 属性からマッピングできます。

## セットアップ {#setup}

要件と構成は、インジェストパスによって異なります。

{{< tabs >}}
{{% tab "OTLP HTTP および span_metrics" %}}

この設定には、OpenTelemetry Collector Contrib v0.154.0 以降が必要です。

[推奨される OpenTelemetry Collector 設定][6]を使用します。その `span_metrics` ディメンションにより、Datadog は追加設定なしでサービスエントリースパンとオペレーション名を識別できます。

[6]: /ja/opentelemetry/setup/collector_exporter/#span-metrics-connector
{{% /tab %}}
{{% tab "Datadog エクスポーターおよびコネクター" %}}

この設定には、OpenTelemetry Collector Contrib v0.100.0 以降が必要です。

新しいサービスエントリースパン識別ロジックを有効にするには、[Datadog エクスポーター][2] および [Datadog コネクター][1] で `traces::compute_top_level_by_span_kind` 設定オプションを `true` に設定します。両方のコンポーネントを使用する場合は、両方にオプションを設定します。このオプションのデフォルト値は `false` です。

DDOT Collector のデフォルト設定では、Datadog コネクターには `compute_top_level_by_span_kind: true` が設定されていますが、Datadog エクスポーターには設定されていません。

個別の `traces::compute_stats_by_span_kind` オプションのデフォルト値は `true` です。サーバー、コンシューマー、クライアント、またはプロデューサーの `span.kind` を持つスパンのトレースメトリクスを計算します。どのスパンがサービスエントリースパンであるかは変わりません。

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.100.0/connector/datadogconnector/examples/config.yaml#L48-L53
[2]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.100.0/exporter/datadogexporter/examples/collector.yaml#L365-L370
{{% /tab %}}
{{% tab "Datadog Agent の OTLP インジェストパイプライン" %}}

このセットアップには、Datadog Agent v7.53.0 以降が必要です。

新しいサービスエントリースパン識別ロジックを有効にするには、Datadog Agent の設定にある [apm_config.features][1] に `"enable_otlp_compute_top_level_by_span_kind"` を追加するか、`DD_APM_FEATURES` 環境変数に追加します。

[1]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example
{{% /tab %}}
{{< /tabs >}}

## サポートされている規約 {#supported-conventions}

[Trace Metrics][2] は、サービスエントリースパンおよび計測対象スパンに対して生成されます。これらのスパン規約は Datadog 固有のものであるため、OpenTelemetry スパンは以下のマッピングで識別されます。
| OpenTelemetry 規約 | Datadog 規約 |
| --- | --- |
| ルートスパン | サービスエントリースパン |
| サーバースパン (`span.kind: server`) | サービスエントリースパン |
| コンシューマースパン (`span.kind: consumer`) | サービスエントリースパン |
| クライアントスパン (`span.kind: client`) | 計測対象スパン |
| プロデューサースパン (`span.kind: producer`) | 計測対象スパン |
| 内部スパン (`span.kind: internal`) | トレースメトリクスの生成なし |

## 移行 {#migration}

この新しいサービスエントリースパン識別ロジックにより、トレースメトリクスを生成するスパンの数が増加する可能性があり、トレースメトリクスに基づく既存のモニターに影響を与える可能性があります。内部スパンしかないユーザーの場合、トレースメトリクスは減少します。

トレースメトリクスに基づく既存のモニターがある場合は、この変更によってトレースメトリクスの一貫性が向上するため、アップグレード後にモニターを更新できます。内部スパンのみを持つ場合は、トレースメトリクスとサービスエントリースパンを受け取れるように、上記の表に従ってインストルメンテーションを更新します。

[`SpanKind`][4] は通常、スパンの作成時に設定されますが、OpenTelemetry Collector の [トランスフォームプロセッサー][5] を使用して更新し、上記のマッピングを制御することもできます。例えば、内部スパンのトレースメトリクスが必要な場合、以下の設定では `http.path: "/health"` を持つ内部スパンをクライアントスパンに変換します: 

```yaml
  transform:
    trace_statements:
      - context: span
        statements:
          - set(kind.string, "Client") where kind.string == "Internal" and attributes["http.path"] == "/health"
```

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ja/glossary/#service-entry-span
[2]: https://docs.datadoghq.com/ja/opentelemetry/integrations/trace_metrics/
[3]: https://docs.datadoghq.com/ja/tracing/trace_explorer
[4]: https://opentelemetry.io/docs/specs/otel/trace/api/#spankind
[5]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/transformprocessor/README.md