---
aliases:
- /ja/metrics/otlp
description: OTLP メトリクスタイプ (Sum、Gauge、Histogram、Summary) が Datadog メトリクスタイプにどのようにマッピングされるかを理解します。
further_reading:
- link: metrics/distributions
  tag: ドキュメント
  text: ディストリビューションの詳細を確認
- link: opentelemetry/
  tag: ドキュメント
  text: OpenTelemetry の詳細を確認
- link: /opentelemetry/guide/otlp_delta_temporality/
  tag: ガイド
  text: OpenTelemetry を使用したデルタテンポラリティメトリクスの生成
title: OTLP メトリクスタイプ
---
## 概要 {#overview}

Datadog Agent と OpenTelemetry Collector は、OpenTelemetry でインスツルメント化されたアプリケーションが生成する OpenTelemetry 形式 (OTLP) のメトリクスを取り込むことができます。

Datadog Agent と OpenTelemetry Collector は、以下の OTLP メトリクスタイプをサポートしています。
- Sum
- Gauge
- Histogram
- Summary

これらの OTLP メトリクスタイプは、Datadog メトリクスタイプに次のようにマッピングされます。

- COUNT
- GAUGE
- DISTRIBUTION
- HISTOGRAM (Explicit, Exponential)

単一の OTLP メトリクスは、その意味を示すサフィックスが付いた複数の Datadog メトリクスにマッピングされる場合があります。

**注**: OpenTelemetry はメトリクス API インストゥルメント (`Gauge`、`Counter`、`UpDownCounter`、`Histogram`など) を提供しており、その測定値は OTLP メトリクス (Sum、Gauge、Histogram) としてエクスポートできます。OTLP メトリクスは、他のソースからも生成できます。アプリケーションやライブラリでは、生成する OTLP メトリクスをカスタマイズできる場合があります。OpenTelemetry SDK または OTLP を生成するアプリケーションのドキュメントを読み、生成される OTLP メトリクスとそのカスタマイズ方法を確認します。

**注**: OpenTelemetry プロトコルは、時間軸上のメトリクスを表現する 2 つの方法 ([累積テンポラリティとデルタテンポラリティ][2]) をサポートしており、その違いは以下で説明するメトリクスに影響します。OpenTelemetry 実装のテンポラリティ設定を **DELTA** にします。詳細については、[OpenTelemetry を使用したデルタテンポラリティメトリクスの生成][3]を参照します。

## メトリクスタイプ {#metric-types}

### マッピング {#mapping}


{{< tabs >}}
{{% tab "Sum" %}}

OTLP Sum は、一定の時間枠にわたって報告された測定値の合計を表します。例えば、Sum を使用して、データベースへの接続総数やエンドポイントへのリクエスト総数を追跡できます。Sum には、マッピングに影響を与える 2 つの特性があります。

- *集計テンポラリティ* (累積またはデルタ)デルタメトリクスの時間枠は重複しませんが、累積メトリクスは固定の開始時点からの時間枠を表します。
- *単調性*単調な Sum は減少せず、基礎となるカウントへの加算のみをサポートします。

デフォルトのマッピングは以下の通りです。
1. 累積単調 Sum の場合、連続するポイント間のデルタが計算され、カウントとして Datadog に報告されます。最初のポイントは保存されますが、報告されません。OTLP ペイロード内の値を復元するには、[`cumsum`算術関数][1]を使用します。
2. 累積非単調 Sum は、Datadog ゲージとしてエクスポートされます。
3. デルタ Sum は、Datadog カウントとしてエクスポートされます。

   これらのカウントを同等の Datadog レートメトリクスと組み合わせる場合は、[OpenTelemetry カウントの正確な 1 秒あたりのビューを取得する][2]を参照します。

[1]: /ja/dashboards/functions/arithmetic/#cumulative-sum
[2]: /ja/metrics/open_telemetry/query_metrics/#get-accurate-per-second-views-of-opentelemetry-counts
{{% /tab %}}
{{% tab "Gauge" %}}

OTLP Gauge は、特定の時点でサンプリングされた値を表します。特定の時間枠内の最後の値のみが OTLP メトリクスに含まれます。

OTLP Gauge は集計セマンティクスを提供しないため、Datadog Gauge にマッピングされます。整数と浮動小数点数の両方の Gauge データポイントは、Datadog 形式の浮動小数点数にマッピングされます。

{{% /tab %}}
{{% tab "Histogram" %}}

OTLP は、値の分布を表すために 2 種類のヒストグラムを定義しています。

- **明示的バケットヒストグラム**: 固定された、ユーザー定義または SDK デフォルトのバケット境界を使用します。各バケットは、その境界内に収まる測定値の数をカウントします。また、合計、カウント、およびオプションの最小値/最大値も格納します。
- **指数ヒストグラム**: スケールパラメータ (`base = 2^(2^(-scale))`) に基づいて動的に計算されたバケット境界を使用し、小さな相対誤差で広いダイナミックレンジを実現します。Datadog は `[-4, 8]` の範囲のスケールをサポートしています。

両方のタイプに、マッピングに影響を与える特性が1つあります。

- *集計テンポラリティ* (累積またはデルタ)デルタメトリクスの時間枠は重複しませんが、累積メトリクスは固定の開始時点からの時間枠を表します。

両方のヒストグラムのテンポラリティタイプのデフォルトのマッピングは次のとおりです。

- **デルタ (デフォルトおよび推奨)**: 明示的バケットヒストグラムと指数ヒストグラムは、元のバケット構造を維持したままネイティブに取り込まれ、保存されます。カウントが 0 のヒストグラムは除外されます。
- **累積**: 連続するポイント間の差分が計算され、分布として Datadog に報告されます。カウントが 0 のデルタは報告されません。

**注**: 設定手順については、[OpenTelemetry を使用したデルタテンポラリティメトリクスの生成][3]を参照します。

パーセンタイル集計は、ネイティブのバケット構造から直接計算されます。最小値と最大値は提供された場合に保存されます。元のデータに存在しない場合は、バケットの境界から導出されます。

[3]: /ja/opentelemetry/guide/otlp_delta_temporality/

{{% /tab %}}
{{% tab "サマリー" %}}

OTLP Summary は、一定の時間枠における母集団の分位点情報を伝えるレガシータイプです。OTLP Summary タイプは OpenTelemetry SDK では生成されませんが、後方互換性のために他のコンポーネントで生成される場合があります。

`<METRIC_NAME>.sum`
: アプリケーションがメトリクスの生成を開始してからの値の合計。<br>
**Datadog アプリ内タイプ**: COUNT

`<METRIC_NAME>.count`
: 母集団内の値の数。<br>
**Datadog アプリ内タイプ**: COUNT

`<METRIC_NAME>.quantile`、タグ `quantile` 付き
: 指定された分位点の値。<br>
**Datadog アプリ内タイプ**: GAUGE

{{% /tab %}}
{{< /tabs >}}

### 属性マッピング {#attribute-mapping}

OTLP は、データポイントレベルの属性とリソース属性という 2 種類の属性をサポートしています。これらの属性は、OpenTelemetry のセマンティック規約に従い、既知のセマンティクスを持つ場合があります。

Datadog Agent と Datadog OTLP intake は、データポイントレベルの属性をタグとしてマッピングします。OpenTelemetry のセマンティック規約に従うリソース属性は、同等の Datadog 規約が存在する場合、それにマッピングされます。

Collector の OTLP HTTP エクスポーターを使用する際にすべてのリソース属性をタグとして追加するには、[`dd-otel-metric-config`ヘッダー][6]で `resource_attributes_as_tags` を設定します。

### 例 {#example}

{{< tabs >}}
{{% tab "Sum" %}}

単一のアプリケーションで OpenTelemetry Counter インストゥルメントを使用しており、デフォルトで累積 **単調** Sum タイプのメトリクスがエクスポートされる場合を考えます。次の表は、Datadogの動作をまとめたものです。

| 収集期間 | Counter 値    | OTLP Sum 値 | Datadog への報告値 | Datadog アプリ内タイプ | 備考                                          |
|-------------------|-------------------|----------------|---------------------------| ------------------- |------------------------------------------------|
| #1                | [1,1,1,2,2,2,3,3] | 15             | なし                      |  COUNT              | 最初の収集期間の値は報告されません。 |
| #2                | [3,4,1,2]         | 25             | 10                        |  COUNT              | 値の差分が報告されます。     |
| #3                | []                | 25             | 0                         |  COUNT              | この期間には新しい値は報告されませんでした。   |

単一のアプリケーションから、デフォルトで累積 Sum タイプのメトリクスをエクスポートする OpenTelemetry の UpDownCounter インストゥルメントを使用していると仮定します。次の表は、Datadog の動作をまとめたものです。

| 収集期間 | UpDownCounter 値 | OTLP Sum 値 | Datadog への報告値 | Datadog アプリ内タイプ |
|-------------------|----------------------|----------------|---------------------------| ------------------- |
| #1                | [1,1,1,2,2,2,3,3]    | 15             | 15                        | GAUGE               |
| #2                | [3,-4,1,2]           | 17             | 17                        | GAUGE               |
| #3                | [-1]                 | 16             | 16                        | GAUGE               |

{{% /tab %}}
{{% tab "ゲージ" %}}

単一のアプリケーションから OpenTelemetry の Gauge インストゥルメント `temperature` を使用していると仮定します。
次の表は、Datadog の動作をまとめたものです。

| 収集期間 | Gauge インストゥルメント | OTLP Gauge 値 | Datadog への報告値 | Datadog アプリ内タイプ |
|-------------------|------------------|------------------|---------------------------| ------------------- |
| #1                | 71.5             | 71.5             | 71.5                      | GAUGE               |
| #2                | 72               | 72               | 72                        | GAUGE               |
| #3                | 70               | 70               | 70                        | GAUGE               |

{{% /tab %}}
{{% tab "ヒストグラム" %}}

2 台の Web サーバー `webserver:web_1` および `webserver:web_2` から OpenTelemetry の Histogram インストゥルメント `request.response_time.histogram` を使用していると仮定します。特定の収集期間において、`webserver:web_1` が値 `[1,1,1,2,2,2,3,3]` でメトリクスを報告し、`webserver:web_2` が同じメトリクスを値 `[1,1,2]` で報告すると仮定します。この収集期間中、以下の 5 つの集計は、両方の Web サーバーから収集されたすべての値のグローバルな統計分布を表しています。

| メトリクス名                                | 値  | Datadog アプリ内タイプ |
| ------------------------------------------ | ------ | ------------------- |
| `avg:request.response_time.distribution`   | `1.73` | GAUGE               |
| `count:request.response_time.distribution` | `11`   | COUNT               |
| `max:request.response_time.distribution`   | `3`    | GAUGE               |
| `min:request.response_time.distribution`   | `1`    | GAUGE               |
| `sum:request.response_time.distribution`   | `19`   | COUNT               |

追加の集計を設定する方法については、[分布の詳細][1]を参照します。

あるいは、`counters` モードを使用し、`send_aggregation_metrics` フラグが有効で、ヒストグラムのバケット境界が `[-inf, 2, inf]` に設定されている場合、以下のメトリクスが報告されます。

| メトリクス名                                 | 値  | タグ                                | Datadog アプリ内タイプ |
| ------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`  | `8`    | n/a                                 | COUNT               |
| `request.response_time.distribution.sum`    | `15`   | n/a                                 | COUNT               |
| `request.response_time.distribution.max`    | `3`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.min `   | `1`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.bucket` | `6`    | `lower_bound:-inf`, `upper_bound:2` | GAUGE               |
| `request.response_time.distribution.bucket` | `2`    | `lower_bound:2`, `upper_bound:inf`  | GAUGE               |

[1]: /ja/metrics/distributions
{{% /tab %}}
{{% tab "サマリー" %}}

1 台の Web サーバーからレガシーの OTLP Summary メトリクス `request.response_time.summary` を送信していると仮定します。特定の収集期間において、Web サーバーが値 `[1,1,1,2,2,2,3,3]` でメトリクスを報告すると仮定します。最小値、最大値、および中央値の分位数が有効になっている場合、以下のメトリクスが報告されます。

| メトリクス名                                   | 値  | タグ                                | Datadog アプリ内タイプ |
| --------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`    | `8`    | n/a                                 | COUNT               |
| `request.response_time.distribution.sum`      | `15`   | n/a                                 | COUNT               |
| `request.response_time.distribution.quantile` | `1`    | `quantile:0`                        | GAUGE               |
| `request.response_time.distribution.quantile` | `2`    | `quantile:0.5`                      | GAUGE               |
| `request.response_time.distribution.quantile` | `3`    | `quantile:1.0`                      | GAUGE               |


{{% /tab %}}
{{< /tabs >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/opentelemetry/schema_semantics/hostname/
[2]: https://opentelemetry.io/docs/reference/specification/metrics/data-model/#temporality
[3]: /ja/opentelemetry/guide/otlp_delta_temporality/
[4]: https://www.datadoghq.com/blog/engineering/computing-accurate-percentiles-with-ddsketch/
[5]: /ja/metrics/distributions/
[6]: /ja/opentelemetry/setup/collector_exporter/#dd-otel-metric-config-header