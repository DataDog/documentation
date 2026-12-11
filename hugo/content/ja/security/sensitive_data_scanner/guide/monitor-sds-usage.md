---
description: スキャン済みバイト数の推定使用量メトリクスを使用して、Sensitive Data Scanner がスキャンしたデータ量を製品およびサービス別にグラフ化し、アラートを設定します。
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: ドキュメント
  text: 推定使用量メトリクスの詳細
- link: /security/sensitive_data_scanner/
  tag: ドキュメント
  text: Sensitive Data Scanner のセットアップ
- link: /metrics/explorer/
  tag: ドキュメント
  text: Metrics Explorer の詳細
- link: /monitors/types/metric/
  tag: ドキュメント
  text: メトリクスモニターのセットアップ方法を学ぶ
title: Sensitive Data Scanner の使用状況の監視
---
## 概要 {#overview}

Sensitive Data Scanner は、Logs、APM、RUM、および Events でスキャンしたデータ量を `datadog.estimated_usage.sds.scanned_bytes` [推定使用量メトリクス][1]で報告します。このガイドを使用して、スキャンされたデータ量をグラフで追跡し、アラートを設定します。また、製品やサービス別の内訳を正しく読み取ります。このガイドは、Sensitive Data Scanner の導入やコストを管理し、どの製品やサービスがスキャンデータ量に寄与しているかを確認したいチームを対象としています。

このメトリクスには、以下のタグが含まれています。

`product`
: スキャンされたデータの由来となる製品: Logs、APM、RUM、または Events。

`service`
: スキャンされたデータの由来となるサービス。`service` タグのないデータは、`service:unknown` の下にグループ化されます。一部の Events および Logs データは、代わりに `service:undefined` の下に表示されます。内訳を確認する際は、両方の値をサービスのないデータとして扱います。

`scanning_group_id`
: データをスキャンしたスキャングループ。`scanning_group_id:global` の値は、異なるスキャングループが同じイベントをスキャンした際に、そのイベントが複数回カウントされることを防ぎます。クエリから除外します。課金には影響しません。

## 前提条件 {#prerequisites}

開始する前に、以下があることを確認します。

- スキャングループとスキャンルールが設定された Sensitive Data Scanner。詳細については、[Sensitive Data Scanner のセットアップ][2]を参照します。
- ダッシュボードまたはモニターを作成するための[権限][3]。

## 製品およびサービス別のスキャンデータ量のグラフ化 {#graph-scanned-volume-by-product-and-service}

1. [Metrics Explorer][4] に移動するか、[ダッシュボード][5]に時系列ウィジェットを追加します。
1. メトリクスフィールドで、`datadog.estimated_usage.sds.scanned_bytes` を選択します。
1. {{< ui >}}from{{< /ui >}} フィールドに `!scanning_group_id:global` を追加して、グローバルスキャングループを除外します。
1. 空間集計を `sum` に設定し、`product` および `service` でグループ化します。
1. `as_count()` 関数を適用して、各間隔のスキャン済みバイト数をグラフ化します。結果のクエリは次のとおりです。

   ```
   sum:datadog.estimated_usage.sds.scanned_bytes{!scanning_group_id:global} by {product,service}.as_count()
   ```

## スキャンデータ量のモニターの作成 {#create-a-monitor-on-scanned-volume}

1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][6] に移動し、{{< ui >}}Metric{{< /ui >}} モニタータイプを選択します。
1. {{< ui >}}Define the metric{{< /ui >}} セクションに、同じクエリを入力します。

   ```
   sum:datadog.estimated_usage.sds.scanned_bytes{!scanning_group_id:global} by {product,service}.as_count()
   ```

1. モニタークエリの集計を {{< ui >}}sum{{< /ui >}} に設定し、評価ウィンドウ (例えば過去 1 時間) を選択します。クエリ内の `sum` プレフィックスは、タグを横断してのみ集計します。デフォルトでは、モニターはウィンドウ内の値を平均化します。`as_count()` を使用するクエリでは、ウィンドウ内の合計バイト数を評価するために `sum` が必要です。
1. {{< ui >}}Set alert conditions{{< /ui >}} セクションで、評価ウィンドウのしきい値をバイト単位で設定します。ベースラインを確立するには、1-2 週間にわたって同じウィンドウサイズのスキャン済みバイト数を確認し、そのベースラインより高いしきい値を設定します。
1. [通知][7]を設定し、影響を受けるサービスを担当するチーム名を記載したモニターメッセージを追加します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/billing/usage_metrics/
[2]: /ja/security/sensitive_data_scanner/
[3]: /ja/account_management/rbac/permissions/
[4]: https://app.datadoghq.com/metric/explorer
[5]: /ja/dashboards/
[6]: https://app.datadoghq.com/monitors/create/metric
[7]: /ja/monitors/notify/