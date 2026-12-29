---
aliases:
- /ja/opentelemetry/guide/ingestion_sampling_with_opentelemetry/
further_reading:
- link: /tracing/guide/trace_ingestion_volume_control
  tag: ガイド
  text: トレースインジェスト量の制御
- link: /tracing/trace_pipeline/ingestion_controls
  tag: ドキュメント
  text: インジェスト制御
- link: /opentelemetry/
  tag: ドキュメント
  text: Datadog における OpenTelemetry サポート
title: OpenTelemetry によるインジェストサンプリング
---
## 概要 {#overview}

OpenTelemetry SDK と OpenTelemetry Collector は、アプリケーションの健全性を把握するためにトレースを 100% インジェストする必要はほとんどないため、サンプリング機能を提供します。Datadog にトレースを送信する前にサンプリングレートを構成することで、ビジネスやオブザーバビリティの目標に最も関連性の高いデータをインジェストし、全体的なコストを制御および管理できます。

このドキュメントでは、OpenTelemetry を使用して Datadog にトレースを送信する主な方法を 2 つ紹介します: 

- トレースを **[OpenTelemetry Collector][1]** に送信し、OTLP HTTP エクスポーターを使用して Datadog に転送します。
- トレースを **[Datadog Agent の OTLP インジェスト][3]** に送信すると、Datadog に転送されます。

**注**: Datadog は、OpenTelemetry Collector と Datadog Agent を同じホスト上で実行することをサポートしていません。

### OpenTelemetry Collector の使用 {#using-the-opentelemetry-collector}

この方法では、OpenTelemetry Collector が OpenTelemetry SDK からトレースを受信し、OTLP HTTP 経由で Datadog にエクスポートします。

{{< img src="/opentelemetry/setup/oss-collector.png" alt="OpenTelemetry SDK が OTLP データを OpenTelemetry Collector に送信し、Collector が OTLP HTTP 経由で Datadog にエクスポートします。" style="width:100%;" >}}

推奨される Collector 構成では、Collector がサンプリングを適用する前に、`span_metrics` コネクタが [APM トレースメトリクス][4] を計算します。

テールベースのサンプリングなど、OpenTelemetry Collector の高度な処理機能が必要な場合は、この方法を選択します。Collector を構成するには、[OpenTelemetry Collector のセットアップ][1] に従います。

### Datadog Agent の OTLP インジェストの使用 {#using-datadog-agent-otlp-ingestion}

この方法では、Datadog Agent は OTLP プロトコルを使用して OpenTelemetry SDK から直接トレースを受信します。これにより、別の OpenTelemetry Collector サービスを実行することなく、トレースを Datadog に送信できます。このシナリオでは、APM トレースメトリクスは Agent によって計算されます: 

{{< img src="/opentelemetry/guide/ingestion_otel/otel_apm_metrics_computation_agent.png" alt="Datadog Agent を使用した OpenTelemetry APM メトリクスの計算" style="width:100%;" >}}

別の OpenTelemetry Collector サービスを必要としない、よりシンプルなセットアップを希望する場合は、この方法を選択します。Datadog Agent が OTLP を使用してトレースを受信するように設定するには、[Set Up the Agent's OTLP Endpoint][15] の手順に従います。

## インジェスト量の削減 {#reducing-ingestion-volume}

OpenTelemetry では、OpenTelemetry ライブラリと OpenTelemetry Collector の両方でサンプリングを設定できます: 

- **ヘッドベースのサンプリング** (OpenTelemetry SDK で実行)
- **テールベースのサンプリング** (OpenTelemetry Collector で実行)
- **確率的サンプリング** (Datadog Agent で実行)

### ヘッドベースのサンプリング {#head-based-sampling}

SDK レベルで、_ヘッドベースのサンプリング_を実装できます。この方式では、トレースの開始時にサンプリングの判断が行われます。このタイプのサンプリングは、どのトレースをインジェストすることが最も重要かを明確に把握しており、トレーシングプロセスの早い段階でサンプリングを決定したい高スループットのアプリケーションに特に役立ちます。

#### 設定 {#configuring}

ヘッドベースのサンプリングを設定するには、OpenTelemetry SDK が提供する [TraceIdRatioBased][5] または [ParentBased][6] サンプラーを使用します。これらを使用すると、SDK レベルで `trace_id` に基づいて決定論的なヘッドベースのサンプリングを実装できます。

#### 考慮事項 {#considerations}

ヘッドベースのサンプリングは、APM メトリクスの計算に使用できるスパンを減らします。DDOT SDK については、[トレースメトリクスの外挿][27] を参照してください。

トレース分析モニターおよびスパンからのメトリクスに対するトレースサンプリング設定の影響について詳しくは、[インジェストボリューム制御ガイド][8] を参照してください。

#### Datadog SDK のトレースメトリクスの外挿 {#trace-metric-extrapolation-for-datadog-sdks}

DDOT SDK は、エクスポートされたスパンの `tracestate` にサンプリング確率を記録します。互換性のあるレシーバーはこれを使用して、サンプリングされたトレースから総トラフィックを推定します。外挿 (アップサンプリング) の仕組みについては、[OpenTelemetry 仕様][21] および [詳細なサンプリングしきい値の提案 (OTEP 235)][22] を参照してください。

自動外挿には、以下の最小バージョンを使用します: 

| トレースメトリクスを計算するコンポーネント | 最小バージョン |
| --- | --- |
| OpenTelemetry Collector Contrib の Span Metrics Connector (SMC) | [0.148.0][24] |
| OpenTelemetry Collector Contrib の Datadog コネクタ | [0.159.0][25] |
| DDOT の Datadog コネクタ、または Datadog Agent OTLP レシーバー | [7.82.0][26] |

サンプリングされたスパンからトレースメトリクスを設定するには: 

1. [サポートされている DDOT SDK バージョン][23] を使用します。
2. `tracestate` を保持し、メトリクスコネクタをすべての Collector サンプリングプロセッサの前に配置します。

有効な `ot.th` しきい値が存在する場合、外挿は自動的に行われます。正確なカウントを得るには、記録されたサンプリング確率が、実際にエクスポートされたスパンに適用された確率と一致している必要があります。

### テールベースのサンプリング {#tail-based-sampling}

OpenTelemetry Collector レベルでは、_テールベースのサンプリング_を実行でき、エラーや高レイテンシーのトレースの可視性を維持するための、より高度なルールを定義できます。

#### 設定 {#configuring-1}

テールベースのサンプリングを設定するには、[Tail Sampling Processor][9] または [Probabilistic Sampling Processor][10] を使用し、コレクターレベルでルールセットに基づいてトレースをサンプリングします。

#### 考慮事項 {#considerations-1}

テールベースのサンプリングの制限として、効果的なサンプリング決定を行うには、特定のトレースのすべてのスパンが同じコレクターインスタンスによって受信される必要があります。トレースが複数のコレクターインスタンスに分散しており、テールベースのサンプリングが使用されている場合、そのトレースの一部が Datadog に送信されない可能性があります。

推奨される Collector 構成ではエージェントデプロイメントパターンを使用しており、複数の Collector 間でトレース単位のルーティングは提供されません。分散テールベースサンプリングの場合は、[ゲートウェイデプロイメント][19] を使用し、トレースのすべてのスパンが同じゲートウェイ Collector に到達するようにルーティングを設定します。

サンプリングプロセッサの前に [`span_metrics` コネクタ][20] を設定します。エクスポート前にトレースをサンプリングする DDOT SDK については、[トレースメトリクス外挿の要件][27] に従います。

トレース分析モニターおよびスパンからのメトリクスに対するトレースサンプリング設定の影響については、[インジェストボリューム制御ガイド][8] を参照してください。

### 確率的サンプリング {#probabilistic-sampling}

Datadog Agent OTLP インジェストを使用する場合、Agent バージョン 7.70.0 以降で確率的サンプラーが利用可能です。

<div class="alert alert-danger">確率的サンプリングは Agent v7.54.0 で導入されましたが、v7.70.0 より前の Agent バージョンでは、サンプラーが有効になっていると、受信したすべての OTLP トレースデータが破棄される可能性があります。OTLP インジェストで確率的サンプリングを使用する前に、v7.70.0 以降にアップグレードします。</div>

#### 設定 {#configuring-2}

確率的サンプリングを設定するには、次のいずれかを行います。

- `DD_APM_PROBABILISTIC_SAMPLER_ENABLED` を `true` に設定し、`DD_APM_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE` をサンプリングするトレースの割合(`0` から `100` の間)に設定します。
- Agent の設定ファイルに以下の YAML を追加します。

  ```yaml
  apm_config:
    # ...
    # features: ["probabilistic_sampler_full_trace_id"] #Uncomment if you also sample with the OTel Collector.
    probabilistic_sampler:
        enabled: true
        sampling_percentage: 51 #In this example, 51% of traces are captured.
        hash_seed: 22 #A seed used for the hash algorithm. This must match other agents and OTel
  ```

**Datadog SDK と OTel SDK を混在させて使用している場合**: 

- 確率的サンプリングは、Datadog SDK と OTel SDK の両方からのスパンに適用されます。
- Datadog Agent **と** OTel Collector インスタンスの両方にスパンを送信する場合は、Collector と同じサンプリング判断を行うように Agent を設定します。
  1. Agent (`DD_APM_PROBABILISTIC_SAMPLER_HASH_SEED`)と Collector (`hash_seed`)で同じシードを設定します。
  2. Agent の APM 機能に `probabilistic_sampler_full_trace_id` を追加します。`DD_APM_FEATURES` を `probabilistic_sampler_full_trace_id` に設定するか、`apm_config` の下に `features: ["probabilistic_sampler_full_trace_id"]` を追加します。すでに APM 機能を設定している場合は、既存のリストにフラグを追加します。

  デフォルトでは、Agent はトレース ID の下位 64 ビットのみをハッシュ化し、Collector は 128 ビットすべてをハッシュ化します。このフラグがないと、同じシードを使用しても、両者は同じトレースに対して異なる決定を下します。Agent が Collector と一致するのは、Collector のデフォルトのモードである `hash_seed` モードの場合のみです。

<div class="alert alert-danger"><code>DD_OTLP_CONFIG_TRACES_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE</code> は非推奨となり、次のものに置き換えられました <code>DD_APM_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE</code>.</div>

#### 考慮事項{#considerations-2}

- 確率的サンプラーは、SDK レベルで設定されたスパンのサンプリング優先度を無視します。その結果、確率的サンプリングは **[ヘッドベースのサンプリング][16]と互換性がありません**。つまり、ヘッドベースでサンプリングされたトレースであっても、確率的サンプリングによってドロップされる可能性があります。
- 確率的サンプラーによってキャプチャされなかったスパンも、Datadog Agent の[エラーおよびレアサンプラー][12]によってキャプチャされる場合があります。
- `probabilistic_sampler_full_trace_id` を有効にする場合、すべての SDK で[128 ビットトレース ID][17]を生成および伝播する必要があります。SDK がトレース ID の上位 64 ビットをドロップすると、Agent はその SDK のスパンに対して異なるサンプリング判断を行い、トレースが不完全になります。

## Datadog での取り込みボリュームの監視{#monitoring-ingested-volumes-in-datadog}

[APM 推定使用量ダッシュボード][13]と `datadog.estimated_usage.apm.ingested_bytes` メトリクスを使用して、特定の期間における取り込みボリュームを可視化します。ダッシュボードを特定の環境やサービスでフィルタリングして、どのサービスが取り込みボリュームの大部分を占めているかを確認します。

取り込みボリュームが予想よりも多い場合は、サンプリングレートの調整を検討します。

## 統合サービスタグ付け{#unified-service-tagging}

OpenTelemetry から Datadog にデータを送信する際は、統合サービスタグ付けを使用してトレースデータを関連付けることが重要です。

統合サービスタグを設定することで、トレースが対応するサービスや環境に正確にリンクされるようになります。これにより、ホストの誤った割り当てを防ぐことができ、予期しない使用量やコストの増加を回避できます。

詳細については、[Unified Service Tagging][18]を参照します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/setup/collector_exporter/
[3]: /ja/opentelemetry/otlp_ingest_in_the_agent
[4]: /ja/tracing/metrics/metrics_namespace/
[5]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/sdk.md#traceidratiobased
[6]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/sdk.md#parentbased
[8]: /ja/tracing/guide/trace_ingestion_volume_control/#effects-of-reducing-trace-ingestion-volume
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md
[10]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/probabilisticsamplerprocessor/README.md
[12]: /ja/tracing/trace_pipeline/ingestion_mechanisms/#error-and-rare-traces
[13]: https://app.datadoghq.com/dash/integration/apm_estimated_usage
[15]: /ja/opentelemetry/interoperability/otlp_ingest_in_the_agent/?tab=host
[16]: /ja/tracing/trace_pipeline/ingestion_mechanisms#head-based-sampling
[17]: /ja/tracing/guide/span_and_trace_id_format/#128-bit-trace-ids
[18]: /ja/getting_started/tagging/unified_service_tagging/#opentelemetry
[19]: https://opentelemetry.io/docs/collector/deploy/gateway/
[20]: /ja/opentelemetry/setup/collector_exporter/#span-metrics-connector
[21]: https://opentelemetry.io/docs/specs/otel/trace/tracestate-handling/#sampling-threshold-value-th
[22]: https://github.com/open-telemetry/oteps/blob/main/text/trace/0235-sampling-threshold-in-trace-state.md
[23]: /ja/opentelemetry/instrument/configuration/#sampling-and-trace-metrics
[24]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.148.0
[25]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.159.0
[26]: https://github.com/DataDog/datadog-agent/releases/tag/7.82.0
[27]: /ja/opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks