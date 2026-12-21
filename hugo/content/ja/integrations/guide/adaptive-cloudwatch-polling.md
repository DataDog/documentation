---
description: CloudWatch メトリクスの適応型ポーリング
further_reading:
- link: https://docs.datadoghq.com/integrations/amazon_web_services/
  tag: ドキュメント
  text: AWS インテグレーション
title: CloudWatch メトリクスの適応型ポーリング
---
## 概要 {#overview}

Datadog がユーザーに代わって CloudWatch のメトリクスをクエリすると、`GetMetricData` (GMD: GetMetricData) API 呼び出しにより AWS CloudWatch のコストが発生します。

適応型ポーリングは、30 日以上クエリされていないメトリクスのポーリング頻度を下げ、コストを削減します。ここでのクエリには、モニター、ダッシュボード、ノートブック、メトリクスクエリでの使用が含まれます。クエリされていないメトリクスのポーリングは、自動的に 1 時間間隔に制限されます。

クエリされていないメトリクスを確認するには、[Metrics Catalog][2] ページに移動し、[ファセットパネル][3]の **[Query Activity](クエリアクティビティ)** ファセットでフィルタリングします。

**注**: 新しく追加されたメトリクスは、デフォルトでクエリされていない状態になります。

## 考慮事項 {#considerations}

* Datadog モニターで使用されているメトリクスは、常にアクティブとみなされます。
* カスタムメトリクスは、適応型ポーリングの対象外です。

### 複数の AWS アカウント {#multiple-aws-accounts}

適応型ポーリングは、Datadog で監視されているすべての AWS アカウントに適用されます。

### ポーリング頻度が下がったメトリクスをクエリした場合の動作{#what-happens-when-a-slowed-metric-is-queried}

ダッシュボード、モニター、ノートブック、Metrics Explorer、API クエリなどでメトリクスがクエリされると、Datadog は直ちにそのメトリクスをアクティブ時の 10 分間隔のポーリング頻度に戻します。

**注:** クエリが行われてからデータが再びポーリングされるまでには、数分のタイムラグがあります。

例えば、メトリクスが最後に午後 1:00 にポーリングされ、ポーリング頻度が下がったメトリクスを含むダッシュボードが午後 1:02 に開かれた場合、そのメトリクスはアクティブな状態に戻りますが、8 分後の午後 1:10 の次のポーリングサイクルまで更新されません。 

### 適応型ポーリングの有効化とオプトアウト{#how-do-you-enable-this-or-opt-out-of-adaptive-polling}

すべての Datadog 組織と AWS アカウントは、自動的に適応型ポーリングの対象になります。オプトアウトするには、[Datadog サポート](https://www.datadoghq.com/support/)に連絡してください。

### 開かれていないダッシュボードおよびノートブック {#unopened-dashboards-and-notebooks}

ダッシュボードとノートブックは、開かれたときにのみメトリクスクエリを実行します。開かれていない場合、そのクエリに含まれるメトリクスは、クエリされていないものとして分類される可能性があります。

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/amazon-web-services/
[2]: https://app.datadoghq.com/metric/catalog
[3]: /ja/metrics/summary/#facet-panel