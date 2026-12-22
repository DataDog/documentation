---
further_reading:
- link: /account_management/billing/usage_metrics/finalized_usage_metrics/
  tag: ドキュメント
  text: 確定使用量メトリクス
- link: /account_management/billing/usage_metrics/estimated_usage_metrics/
  tag: ドキュメント
  text: 推定使用量メトリクス
title: 使用量メトリクス
---
Datadog で使用量をメトリクスとして分析するための主なソースは、確定使用量メトリクスと推定使用量メトリクス (EUMs (推定使用量メトリクス)) の 2 つです。

## 確定使用量メトリクス {#finalized-usage-metrics}

{{< img src="account_management/billing/usage_metrics/finalized-usage-query.png" alt="[Indexed Logs](インデックス化されたログ) について、[Usage](使用量) ソースを使用し、1 時間単位の合計ロールアップでクエリします。" style="width:100%;" >}}

確定使用量メトリクスは、請求対象となる値を反映した処理済みの使用量です。ダッシュボードや使用量モニターでこれらを使用して、使用量の経時的な傾向を確認し、使用量が想定どおりかを把握します。確定使用量メトリクスには、製品に応じて 4-24 h の遅延があります。

詳細については、[確定使用量メトリクス][1] を参照します。

## 推定使用量メトリクス {#estimated-usage-metrics}

{{< img src="account_management/billing/usage_metrics/estimated-usage-query.png" alt="datadog.estimated_usage.hosts のメトリクスクエリで、すべてを合計します。" style="width:100%;" >}}

推定使用量メトリクスは、使用量のほぼリアルタイムの推定値で、通常、請求対象の使用量との誤差は 10-20% 以内です。EUMs を使用して、変更が使用量に与える影響を確認し、予期しない急増を早期に検知します。

詳細については、[推定使用量メトリクス][2] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/billing/usage_metrics/finalized_usage_metrics/
[2]: /ja/account_management/billing/usage_metrics/estimated_usage_metrics/