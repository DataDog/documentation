---
description: APMトレーシングの仕組みを使ってスパンのインジェスト量を制御し、オブザーバビリティを維持しながらコストを管理する方法を学びます。
further_reading:
- link: /tracing/trace_pipeline/ingestion_controls/
  tag: ドキュメント
  text: インジェスト制御ページ
- link: https://www.datadoghq.com/architecture/mastering-distributed-tracing-data-volume-challenges-and-datadogs-approach-to-efficient-sampling/
  tag: アーキテクチャセンター
  text: '分散トレーシングの習得: データ量の課題と、効率的なサンプリングに対する Datadog のアプローチ'
title: APM分散トレーシングによるインジェスト量制御
---
## 概要 {#overview}

[インジェスト制御ページ][1]では、エージェントと SDK における全サービスのインジェスト設定を詳細に確認できます。すべての[インジェストメカニズム][2]についてのドキュメントが公開されており、設定も可能です。

インジェスト制御ページを使用すると、スパンのインジェスト量を完全に把握し、制御できます。その結果、以下のことが可能になります。
- ビジネスおよびオブザーバビリティの目標に最も関連性の高いデータを取り込みます。
- 使用しないトレースデータを Datadog プラットフォームに送信しないことで、ネットワークコストを削減します。
- 全体的なコストを制御および管理します。

## トレースインジェスト量を削減した場合の影響 {#effects-of-reducing-trace-ingestion-volume}

{{< img src="/tracing/guide/trace_ingestion_volume_control/sampling_25_percent.png" alt="25%の完全なトレースがインジェストされていることを示すAPMインジェストサンプリング" style="width:70%;" >}}

特定のサービスのインジェスト量を削減することにした場合でも、**リクエスト、エラー、レイテンシの[メトリクス][3]** (Requests、Errors、Duration の頭文字をとった RED (Requests、Errors、Duration) メトリクス)は、サンプリング設定に関係なく、アプリケーションのトラフィックの 100% に基づいて計算されるため、精度は 100% のままです。これらのメトリクスは Datadog APM の購入プランに含まれています。アプリケーションのトラフィックを完全に把握できるよう、これらのメトリクスを使ってダッシュボード、モニター、SLO (サービスレベル目標)を作成し、サービスやリソースで発生する可能性のあるエラーを検出できます。

**注**: アプリケーションやサービスが OpenTelemetry ライブラリでインストルメント化されており、SDK レベルやコレクターレベルでサンプリングを設定している場合、APM メトリクスはデフォルトで **サンプリングされた**データセットに基づきます。詳細については、[Ingestion Sampling with OpenTelemetry][4] を参照します。

<div class="alert alert-info">サンプリングされていない OpenTelemetry データから APM メトリクスを計算するには、<a href="/opentelemetry/setup/collector_exporter/#span-metrics-connector"><code>span_metrics</code> connector</a> をサンプリングプロセッサより前に配置します。Datadog Connector は、既存の設定で同じ結果を実現します。詳細については、<a href="/opentelemetry/ingestion_sampling/">Ingestion Sampling with OpenTelemetry</a> を参照してください。</div>

トレースデータは非常に反復性が高いため、インジェストサンプリングを行っても、問題を調査するためのトレースサンプルは引き続き利用できます。高スループットのサービスでは、すべてのリクエストを収集する必要は通常なく、重要な問題であれば複数のトレースに兆候が現れるはずです。インジェスト制御は、予算内に収めながら、問題のトラブルシューティングに必要な可視性を確保するのに役立ちます。

#### スパンから生成されるメトリクス{#metrics-from-spans}

[スパンから生成されるメトリクス][5]は、インジェストされたスパンに基づいています。

インジェストサンプリングレートを下げると、**count** タイプのメトリクスすべてに影響します。**Distribution** タイプのメトリクス(例: `duration` measures)は、サンプリングがほぼ均一であり、レイテンシの分布がトラフィックを代表するため、影響を受けません。

#### モニター{#monitors}

**メトリクス**モニターのうち、[スパンから生成されるメトリクス](#metrics-from-spans)を使用するものはすべて、インジェスト量の削減による影響を受けます。**trace.__** メトリクスに基づくメトリクスモニターは、これらのメトリクスがトラフィックの 100% に基づいて計算されるため、正確なままです。

カウントベースの [{{< ui >}}Trace analytics{{< /ui >}}][6] モニターも同様に影響を受けます。モニター管理ページで `type:trace-analytics` モニターを探し、トレース分析モニターが作成されているかどうかを確認します。

## サービスのインジェスト設定の評価 {#assess-your-services-ingestion-configuration}

アプリケーションのインストルメンテーションの現状を評価するには、エージェントと SDK の設定に関する詳細情報を提供する [Trace Ingestion Control page][1] を活用します。

### 月間インジェスト割り当て量内に収まっているかの確認 {#understanding-if-you-are-within-your-monthly-ingestion-allocation}

インジェストの月間使用量 KPI を使用して、APM ホスト 1 台あたり 150 GB のインジェストされたスパンという月間割り当て量(全 APM ホスト分を合算)に対する使用量の見積もりを確認します。

{{< img src="/tracing/guide/trace_ingestion_volume_control/ingestion_overage.png" alt="インジェスト超過 KPI: インフラストラクチャ全体の月間利用可能量 23.3 TB に対して推定月間使用量が 170% であることを示す表示" style="width:40%;" >}}

### 高度な APM 使用量の調査 {#advanced-apm-usage-investigation}

インジェスト設定は、サービスごとに調査できます。サービスの行をクリックすると、次の情報を示す [Service Ingestion Summary](サービスインジェストの概要)が表示されます:
- {{< ui >}}Ingestion reason breakdown{{< /ui >}}: インジェスト量に関与している[インジェストメカニズム][2]
- {{< ui >}}Top sampling decision makers{{< /ui >}}: [デフォルトのインジェストメカニズム][7]に関して、どのアップストリームサービスがインジェストされたスパンのサンプリングを決定しているか

[すぐに使えるダッシュボード][8]も利用でき、インジェストの使用量とボリュームに関する過去の傾向をさらに詳しく確認できます。このダッシュボードを複製すると、ウィジェットを編集して詳細な分析を実行できます。

## インジェスト量の削減 {#reduce-your-ingestion-volume}

### インジェスト量の大部分を占めるサービスの特定 {#identify-services-responsible-for-most-of-the-ingestion-volume}

インジェスト量の大部分を占めるサービスを特定するには、テーブルを {{< ui >}}Downstream Bytes/s{{< /ui >}} で並べ替えます。この列では、ダウンストリームサービスにも影響するサンプリングの決定を最も多く行っているサービスを特定できます。

サービスがトレースを開始している場合、**Downstream Bytes/s** には、そのサービスがサンプリングを決定したダウンストリームサービスからのスパン量も含まれます。

{{< ui >}}Traffic Breakdown{{< /ui >}}列は、サービスのサンプリング設定の適切な指標となります。

サービスの Downstream Bytes/s の値とサンプリングレート(トラフィック内訳列の青色で塗りつぶされた部分)がともに高い場合、このサービスのサンプリングレートを下げると、インジェスト量が大幅に減少すると予想されます。

{{< img src="/tracing/guide/trace_ingestion_volume_control/sampling_99_percent.png" alt="完全なトレースの 99% がインジェストされ、サンプリングが行われていないことを示す APM インジェストサンプリング" style="width:70%;" >}}

### Agent レベルでのインジェストサンプリングレートのグローバル設定 {#globally-configure-the-ingestion-sampling-rate-at-the-agent-level}

{{< ui >}}Configuration{{< /ui >}}列は、サービスにサンプリングルールが設定されているかどうかを示します。上位のサービスに`AUTOMATIC`設定のラベルが付いている場合、**エージェント設定**を変更すると、サービス全体でボリュームが削減されます。

Agent レベルでインジェスト量を削減するには、`DD_APM_TARGET_TPS` (デフォルトでは `10` に設定)を構成して、ヘッドベースサンプリングによる量の割合を減らします。[デフォルトのサンプリングメカニズム][7]の詳細を参照します。

**注**: この構成オプションは、**Datadog SDKs** を使用している場合にのみ有効になります。Agent の OTLP エンドポイントが OpenTelemetry でインストルメント化されたアプリケーションからデータを受信する場合、`DD_APM_TARGET_TPS` を変更しても、SDK で適用されるサンプリングレートは変更されません。

さらに、[エラー][9]および[レア][10]トレースの量を削減するには: 
- `DD_APM_ERROR_TPS` を構成して、エラーサンプリングの割合を減らします。
- `DD_APM_DISABLE_RARE_SAMPLER` を true に設定して、まれなトレースのサンプリングを停止します。

### ライブラリレベルでサービスの取り込みサンプリングレートを個別に構成します{#independently-configure-the-ingestion-sampling-rate-for-services-at-the-library-level}

少数の高スループットサービスのサンプリングレートを構成することで、「超過」している取り込み量の大部分を削減できます。

サービスをクリックして、{{< ui >}}Service Ingestion Summary{{< /ui >}}を表示します。サイドパネルの {{< ui >}}Ingestion reasons breakdown{{< /ui >}} で、各メカニズムに起因する取り込み量の割合の概要を確認します。

取り込み量の大部分の主な原因がヘッドベースのサンプリング（`auto`または`rule`）である場合、SDKレベルでサンプリングルールを設定することで、取り込み量を調整できます。

{{< ui >}}Manage Ingestion Rate{{< /ui >}}ボタンをクリックして、サービスのサンプリングレートを構成します。サービスの言語と、適用する取り込みサンプリングレートを選択します。

**注:**  構成の変更を適用するには、アプリケーションを再デプロイする必要があります。Datadogでは、[環境変数][11]を設定して変更を適用することを推奨しています。

### OpenTelemetry を使用したトレースサンプリング {#trace-sampling-with-opentelemetry}

アプリケーションやサービスがOpenTelemetryライブラリでインストルメント化されており、OpenTelemetryコレクターを使用している場合は、以下のOpenTelemetryサンプリング機能を使用できます。

- [TraceIdRatioBased][12] および [ParentBased][13] は、**SDK** レベルで trace_id に基づいた決定論的なヘッドベースのサンプリングを実装できる 2 つの組み込みサンプラーです。
- [Tail Sampling Processor][14]および[Probabilistic Sampling Processor][15]を使用すると、**コレクター**レベルで一連のルールに基づいてトレースをサンプリングできます。

2 つのオプションのいずれを使用しても、サンプリングされた [APM Metrics](#effects-of-reducing-trace-ingestion-volume) が生成されます。

## インジェスト理由の用語集 {#ingestion-reasons-glossary}

_どのインジェストメカニズムがインジェストボリュームの大部分を占めているかを把握する_

トレースをサンプリングするデフォルトのメカニズムは、ヘッドベースのサンプリングです。トレースをサンプリングするかどうかの決定は、そのライフサイクルの開始時に行われ、完全なトレースを常に表示および分析できるように、リクエストのコンテキスト内でダウンストリームに伝播されます。

ヘッドベースのサンプリングは、SDK または Datadog Agent で設定可能です:

| インジェスト理由   | 場所             | インジェストメカニズムの説明 | デフォルト |
|--------------------|-------------------|-----------------------|---------|
| `auto`             | [Agent](#globally-configure-the-ingestion-sampling-rate-at-the-agent-level)             | Datadog Agent がサンプリングレートを SDK に配布します。   | Agent あたり毎秒 10 トレース |
| `rule`             | [トレーシングライブラリ](#independently-configure-the-ingestion-sampling-rate-for-services-at-the-library-level) | 特定のサービスに対してライブラリで定義されたサンプリング率。  | null                 |


その他いくつかのインジェスト理由は、[Ingestion Control] ページおよび `datadog.estimated_usage.apm.ingested_bytes` メトリクスのタグとして表示されます。これらのインジェスト理由が、インジェストボリュームの原因となっている可能性があります。

| インジェスト理由   | 場所             | インジェストメカニズムの説明 | デフォルト |
|--------------------|-------------------|-----------------------|---------|
| `error`            | [Agent](#globally-configure-the-ingestion-sampling-rate-at-the-agent-level)             | ヘッドベースのサンプリングで捕捉されなかったエラーのサンプリング。            | Agent あたり毎秒 10 トレース (ルールが定義されている場合は null) |
| `rare`            | [Agent](#globally-configure-the-ingestion-sampling-rate-at-the-agent-level)             |  まれなトレースのサンプリング (スパンタグのセットのすべての組み合わせを捕捉)。       | Agent あたり毎秒 5 トレース (ルールが定義されている場合は null) |
| `manual`             | コード内         | スパンとその子スパンを保持/破棄するためのコード内での決定のオーバーライド。   | null |
| `analytics`          | Agent およびトレーシングライブラリ | 完全なトレースなしで単一のスパンをサンプリングする[非推奨のインジェストメカニズム][16]。  | null                 |

さらに、他の製品もサンプリングされたスパンの量に影響する場合があります。

- `synthetics` および `synthetics-browser`: API テストとブラウザテストは、テストによって生成されたトレースに接続されます。
- `rum`: Web アプリケーションおよびモバイルアプリケーションからのリクエストは、対応するバックエンドのトレースにリンクされます。
- `lambda`および `xray`: X-Ray または Datadog ライブラリでインストルメント化された AWS Lambda 関数から生成されたトレース。

インジェストの理由の詳細については、[インジェストメカニズムのドキュメント][2]を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_pipeline/ingestion_controls
[2]: /ja/tracing/trace_pipeline/ingestion_mechanisms/
[3]: /ja/tracing/metrics/metrics_namespace/
[4]: /ja/opentelemetry/guide/ingestion_sampling_with_opentelemetry/
[5]: /ja/tracing/trace_pipeline/generate_metrics/
[6]: /ja/monitors/types/apm/?tab=analytics
[7]: /ja/tracing/trace_pipeline/ingestion_mechanisms/#head-based-sampling
[8]: /ja/tracing/trace_pipeline/metrics/
[9]: /ja/tracing/trace_pipeline/ingestion_mechanisms/#error-traces
[10]: /ja/tracing/trace_pipeline/ingestion_mechanisms/#rare-traces
[11]: /ja/tracing/trace_pipeline/ingestion_mechanisms/?tab=environmentvariables#in-tracing-libraries-user-defined-rules
[12]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/sdk.md#traceidratiobased
[13]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/sdk.md#parentbased
[14]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md
[15]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/probabilisticsamplerprocessor/README.md
[16]: /ja/tracing/legacy_app_analytics