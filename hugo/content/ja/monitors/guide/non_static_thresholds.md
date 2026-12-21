---
description: 相対しきい値、季節パターン、参照メトリクス、および複合モニターを使用して、可変しきい値を監視します。
further_reading:
- link: /monitors/types/composite/
  tag: ドキュメント
  text: 複合モニター
- link: /monitors/types/anomaly/
  tag: ドキュメント
  text: 異常モニター
title: 非静的しきい値を監視する方法
---
## 概要 {#overview}

一般的なメトリクスモニターは、単一のメトリクスが特定のしきい値を超えるとアラートをトリガーします。たとえば、ディスク使用率が 80% を超えた場合にアラートをトリガーするように設定できます。このアプローチは多くのユースケースで効率的ですが、しきい値が固定値ではなく可変の場合はどうなるでしょうか？

Watchdog搭載モニター（具体的には[anomaly][1]および[outlier][2]）は、メトリクスが正常範囲から外れているという明確な定義がない場合に特に役立ちます。ただし、可能な場合は、特定のユースケースに合わせてアラート条件を調整した通常のモニターを使用することで、精度を最大化し、アラートまでの時間を最小限に抑える必要があります。

必要な比較に基づいてアプローチを選択します:
  - [**相対しきい値 (Preview)** を使用して、メトリクスを過去のベースラインと比較します](#relative-thresholds)
  - [**季節変動**](#seasonal-threshold) から外れたメトリクスに対してアラートを通知します
  - [別の**参照**メトリクスの値に基づいてアラートを通知します](#reference-threshold)

## 相対しきい値{#relative-thresholds}

{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
メトリクスモニターの相対しきい値はプレビュー段階です。
{{< /callout >}}

相対しきい値は、メトリクスモニターの評価値を、同じクエリの過去のベースラインと比較します。Datadogはグループごとに個別のしきい値を計算するため、1つのモニターで異なる通常値を持つリソースをカバーできます。

例えば、5 分間の平均ジョブ実行時間が`1.5x`過去 1 週間の平均を超えた場合にアラートを発します。

現在の値と過去のベースラインには、異なる集計方法を使用できます。分布メトリクスの場合、パーセンタイルを過去のパーセンタイルまたは過去の平均と比較します。`p95:` メトリクス変数を使用する場合、`avg` ロールアップは p95 時系列値の平均を算出します。3つの比較例すべてについては、[相対しきい値ガイドのパーセンタイルクエリ][7]を参照してください。

履歴データの集計方法と、1週間から6か月までのルックバックウィンドウを選択します。履歴データに基づくしきい値は毎日UTCの午前0時に再計算され、次の更新まで一定に保たれます。モニターは、設定された評価頻度で現在の値を評価し続けます。

設定手順、クエリ構文、重大度の復旧しきい値、および Preview の制限については、[相対しきい値ガイド][6]を参照してください。

## 季節性しきい値 {#seasonal-threshold}

### コンテキスト {#context}

あなたは、Eコマースウェブサイトを担当するチームリーダーです。次のようなことを実現したいと考えています。
- ホームページへのトラフィックが予期せず低下した際にアラートを受け取る 
- 公共のインターネット接続事業者に影響するような、より局所的なインシデントを検知する
- 未知の障害シナリオに対応する

ウェブサイトのトラフィックは、夜間と日中、また平日と週末で変動します。「予期せず低い」という状態を定量化するための絶対的な数値は存在しません。しかし、トラフィックには予測可能なパターンがあるため、10% の差を、公共のインターネット接続事業者に影響する局所的なインシデントなど、問題を示す信頼できる指標と見なすことができます。

{{< img src="monitors/guide/non_static_thresholds/seasonal_line_graph.png" alt="周期的または季節的なメトリクスの折れ線グラフ" style="width:100%;" >}}

### モニター {#monitor}

チームは、[`nginx.requests.total_count`][3]メトリクスを使用して、NGINX Webサーバー上の接続数を測定します。

**リクエスト**は3つの部分で構成されています。
1. 現在のリクエスト数を取得するためのクエリ。
2. 1週間前の同時刻のリクエスト数を取得するためのクエリ。
3. 最初の2つのクエリ間の比率を計算する「数式」クエリ。

次に、時間集計を決定します。
- 時間枠を選択します。時間枠が大きいほど、異常を検出するために評価されるデータ量が多くなります。時間枠を大きくすると、モニターのアラートが増える可能性もあるため、まずは 1 時間に設定し、必要に応じて調整します。
- 集計方法を選択します。カウントメトリクスで比率を算出するため、`average` (または `sum`) が自然な選択肢となります。

以下のスクリーンショットに表示されているしきい値は、最初のクエリ（現在）の値と2番目のクエリ（1週間前）の値の間に10%の差を許容するように、0.9に設定されています。

{{< tabs >}}
{{% tab "UI設定" %}}

{{< img src="monitors/guide/non_static_thresholds/seasonal_threshold_config.png" alt="メトリクスクエリに week_before のタイムシフトを追加し、数式 a/b を設定するための構成" style="width:100%;" >}}

{{% /tab %}}

{{% tab "JSONの例" %}}
``` json
{
	"name": "[Seasonal threshold] Amount of connection",
	"type": "query alert",
	"query": "sum(last_10m):sum:nginx.requests.total_count{env:prod} by {datacenter} / week_before(sum:nginx.requests.total_count{env:prod} by {datacenter}) <= 0.9",
	"message": "The amount of connection is lower than yesterday by {{value}} !",
	"tags": [],
	"options": {
		"thresholds": {
			"critical": 0.9
		},
		"notify_audit": false,
		"require_full_window": false,
		"notify_no_data": false,
		"renotify_interval": 0,
		"include_tags": true,
		"new_group_delay": 60,
		"silenced": {}
	},
	"priority": null,
	"restricted_roles": null
}

```
{{% /tab %}}
{{< /tabs >}}

## Reference threshold

### Context
You are the QA team lead, in charge of the checkout process of your e-commerce website. You want to ensure that your customers have a good experience and can purchase your products without any issues. One indicator of that is the error rate.

The traffic is not the same throughout the day, so 50 errors/minute on a Friday evening is less worrying than 50 errors/minute on a Sunday morning. Monitoring an error rate rather than the errors themselves gives you a reliable view of what healthy and unhealthy metrics look like.

Get alerted when the error rate is high, but also when the volume of hits is significant enough.

### Monitor

Create 3 monitors in total:
1. [Metric monitor to alert on total number of hits.](#metric-monitor-to-alert-on-the-total-number-of-hits)
1. [Metric monitor to calculate the error rate.](#metric-monitor-to-calculate-the-error-rate)
1. [Composite monitor that triggers an alert if the first two monitors are in an ALERT state.](#composite-monitor)

#### Metric monitor to alert on the total number of hits

The first monitor tracks the total number of hits, both successes and failures. This monitor determines whether the error rate should trigger an alert.

{{< tabs >}}
{{% tab "UI Configuration" %}}

{{< img src="monitors/guide/non_static_thresholds/reference_total_hits.png" alt="Metric monitor configuration with formula to calculate total hits" style="width:100%;" >}}

{{% /tab %}}

{{% tab "JSON Example" %}}
```
{
	"name": "Number of hits",
	"type": "query alert",
	"query": "sum(last_5m):sum:shopist.checkouts.failed{env:prod} by {region}.as_count() + sum:shopist.checkouts.success{env:prod} by {region}.as_count() > 4000",
	"message": "このリージョンで 4000 件を超えるヒットが発生しました !",
	"tags": [],
	"options": {
		"thresholds": {
			"critical": 1000
		},
		"notify_audit": false,
		"require_full_window": false,
		"notify_no_data": false,
		"renotify_interval": 0,
		"include_tags": true,
		"new_group_delay": 60
	}
}

```
{{% /tab %}}
{{< /tabs >}}

#### Metric monitor to calculate the error rate

The second monitor calculates the error rate. Create a query on the number of errors divided by the total number of hits to get the error rate `a / a+b`:

{{< tabs >}}
{{% tab "UI Configuration" %}}

{{< img src="monitors/guide/non_static_thresholds/reference_error_rate.png" alt="Metric monitor configuration with formula to calculate error rate" style="width:100%;" >}}

{{% /tab %}}

{{% tab "JSON Example" %}}
```
{
	"name": "Error Rate",
	"type": "query alert",
	"query": "sum(last_5m):sum:shopist.checkouts.failed{env:prod} by {region}.as_count() / (sum:shopist.checkouts.failed{env:prod} by {region}.as_count() + sum:shopist.checkouts.success{env:prod} by {region}.as_count()) > 0.5",
	"message": "The error rate is currently {{value}} です !ご注意ください !",
	"tags": [],
	"options": {
		"thresholds": {
			"critical": 0.5
		},
		"notify_audit": false,
		"require_full_window": false,
		"notify_no_data": false,
		"renotify_interval": 0,
		"include_tags": true,
		"new_group_delay": 60
	}
}

```

{{% /tab %}}
{{< /tabs >}}


#### 複合モニター {#composite-monitor}

最後のモニターは複合モニターであり、前の 2 つのモニターがともに {{< ui >}}ALERT{{< /ui >}} 状態である場合にのみアラートを送信します。

{{< img src="monitors/guide/non_static_thresholds/reference_composite_monitor_config.png" alt="両方のモニターが ALERT 状態の場合にアラートを出すブール論理を示す複合モニター設定の例" style="width:100%;" >}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/types/anomaly/
[2]: /ja/monitors/types/outlier/
[3]: /ja/integrations/nginx/?tab=host#data-collected
[4]: /ja/account_management/billing/usage_metrics/estimated_usage_metrics/#types-of-usage
[5]: /ja/logs/log_configuration/logs_to_metrics/#logs-usage-metrics
[6]: /ja/monitors/guide/relative-thresholds/
[7]: /ja/monitors/guide/relative-thresholds/#percentile-queries