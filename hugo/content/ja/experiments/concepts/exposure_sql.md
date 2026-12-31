---
aliases:
- /ja/experiments/exposure_sql
- /ja/experiments/exposure_sql/
description: Datadog Feature Flags の外部でランダム化された実験を分析するには、Exposure SQL モデルを使用します。
further_reading:
- link: /experiments/guide/connecting_a_data_warehouse/
  tag: ドキュメント
  text: データウェアハウスの接続
- link: /experiments/defining_metrics/?tab=warehouse
  tag: ドキュメント
  text: ウェアハウスデータから実験メトリクスを作成する
- link: https://www.datadoghq.com/blog/experiments/
  tag: ブログ
  text: Datadog Experiments を使用して、すべての製品変更がビジネスに与える影響を測定する
title: Exposure SQL モデル
---
## 概要 {#overview}

Datadog Experiments は、[Datadog Feature Flags][1] または独立したランダム化システムで実行された実験を分析します。**Exposure SQL モデル**は、ウェアハウスからエクスポージャーレコードを読み取り、誰がいつ実験の対象になったかを Datadog に伝えます。Datadog Feature Flags の外部で実験対象をランダム化する場合は、独自のランダム化のために Exposure SQL モデルを作成します。判定メトリクスにウェアハウスデータを使用する Datadog Feature Flag 実験では、Exposure SQL モデルを使用し、Datadog がデフォルトでエクスポートするエクスポージャーログの代わりにエクスポージャーレコードを提供できます。ウェアハウスに Datadog Feature Flags のエクスポージャーを記録するには、[Record Feature Flag Exposures in Your Own Data Store][7] を参照します。


[Metric SQL モデル][2] と同様に、Exposure SQL モデルはウェアハウス内のエクスポージャーデータを記述する SQL クエリです。Exposure SQL モデルは、以下の列を返します。

| 列 | 必須 | 説明 |
|--------|----------|-------------|
| サブジェクトキー | はい | 実験にランダムに割り当てられたサブジェクトの一意の識別子。Datadog がエクスポージャーとメトリクスデータを結合できるように、モデルは実験のサブジェクトタイプと分析に必要なすべてのサブジェクトタイプをマッピングする必要があります。|
| タイムスタンプ | はい | ユーザーが実験の対象となった日時。|
| 実験 ID | はい | ユーザーが対象となった実験。1 つの Exposure SQL モデルで多くの実験を追跡できます。この列は、レコードを特定の実験に絞り込みます。|
| バリアント ID | はい | ユーザーに割り当てられたバリアント(例: `treatment` または `control`)。|
| 分割プロパティ | いいえ | 顧客層、デバイスタイプ、地域など、ディメンション分割チャートを作成するために使用されるカテゴリデータ。|

実験を作成する際、Datadog Feature Flags とウェアハウスのエクスポージャーは、どちらもフラグの選択時に表示されます:

{{< img src="/product_analytics/experiment/exposure-sql/whn-flag-selection.png" alt="実験作成時のフィーチャーフラグ選択インターフェース。リストでウェアハウスエクスポージャーソースが選択されています。" style="width:80%;" >}}

<div class="alert alert-info">Datadog SDK のイベントに基づいて構築されたメトリクスは、エクスポージャーの取得元が Datadog Feature Flags ではなくウェアハウスの場合、サポートされません。</div>

Datadog はエクスポージャーデータを自動的に重複排除します。アップストリームで重複排除を行う必要はありません。

- 同じユーザーと実験のペアに対して複数のレコードが存在する場合、Datadog は最初のレコードを使用します。
- 1 人のユーザーが同じ実験で複数のバリアントにさらされた場合、Datadog はそのユーザーを分析から除外します。

## 前提条件 {#prerequisites}

Exposure SQL モデルを作成する前に:

- [ウェアハウスを Datadog に接続します][3]。Datadog は BigQuery、Databricks、Redshift、Snowflake をサポートしています。
- 実験結果を測定するために、少なくとも 1 つの [Metric SQL モデル][2] とウェアハウスメトリクスを作成します。
- 上記の列を使用して、ウェアハウスにエクスポージャーレコードを保存します。

## Exposure SQL モデルの作成 {#create-exposure-sql-models}

### SQL の記述 {#write-your-sql}

Exposure SQL モデルは、ウェアハウス内のエクスポージャーデータをクエリします。例: 

```sql
SELECT
  user_id,
  exposed_at,
  experiment_id,
  variant_id,
  customer_tier
FROM analytics.experiment_exposures
```

Exposure SQL モデルを作成するには:

1. Datadog Product Analytics で {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Exposure SQL Models{{< /ui >}} の順に移動します。
1. {{< ui >}}Create Exposure SQL Model{{< /ui >}} をクリックします。
1. 必要な列を返す SQL クエリを入力します。クエリ内の列名は、Datadog のフィールド名と一致している必要はありません。
1. データをプレビューするには {{< ui >}}Run{{< /ui >}} をクリックします。

### 列を Datadog {#map-columns-to-datadog} にマッピングする

1. 右側のマッピングパネルで、各クエリ列を対応する Datadog フィールド(サブジェクトキー、タイムスタンプ、実験 ID、バリアント ID、および任意の分割プロパティ)にマッピングします。
1. モデルを保存するには {{< ui >}}Create Exposure SQL Model{{< /ui >}} をクリックします。

{{< img src="/product_analytics/experiment/exposure-sql/create-exposure-sql-model.png" alt="SQL エディターにエクスポージャークエリの例と、クエリ列を Datadog フィールドにマッピングするパネルが表示されている [Create Exposure SQL Model](Exposure SQL モデルの作成) ページ。" style="width:80%;" >}}

[ID 解決][6] を使用する実験では、両方の識別子をモデルの出力に含め、{{< ui >}}Subject columns{{< /ui >}} の下にマッピングします。追加の識別子が不明な場合も行を保持し、それらの参加者が実験の対象に残るようにします。

大規模なエクスポージャーテーブルでは、[SQL テンプレート変数][5] を使用して Datadog の日付フィルターをクエリに組み込み、実行ごとにウェアハウスがスキャンするデータ量を削減します。

## Exposure SQL モデルを使用した実験の作成 {#create-experiments-using-exposure-sql-models}

Exposure SQL モデルを保存すると、Datadog はモデルをスキャンして、異なる実験値とバリアント値を特定します。ウェアハウスのエクスポージャーを使用して[実験を作成する][4]には、次の手順に従います:

1. 実験設定ページで、フィーチャーフラグセレクターを開きます。
1. リストからウェアハウスの実験 ID を選択するか、最新のスキャン結果に表示されない場合は実験 ID を手動で入力します。

{{< img src="/product_analytics/experiment/exposure-sql/manually-add-flag.png" alt="最新のウェアハウススキャンで見つからなかった実験 ID を手動で入力するためのテキストフィールドがある、フィーチャーフラグ選択モーダル。" style="width:80%;" >}}

3. フラグを追跡する Exposure SQL モデルを選択します。

{{< img src="/product_analytics/experiment/exposure-sql/select-exposure-sql.png" alt="手動で入力した実験 ID を追跡する Exposure SQL モデルを選択するドロップダウンがある実験設定ページ。" style="width:80%;" >}}

## Datadog が結果を計算する方法 {#how-datadog-computes-results}

Exposure SQL モデルから実験を作成すると、Datadog は次の処理を行うデータパイプラインを実行します:

1. 関連する実験と期間にエクスポージャーをフィルタリングします。
1. サブジェクト（ユーザー）ごとに重複を排除し、複数のバリアントへのエクスポージャーが記録されたユーザーを除外します。
1. ユーザーとタイムスタンプに基づき、エクスポージャーをその後に発生したメトリクスイベントと結合します。
1. ユーザーレベルで集計し、ウィンザー化（分散を抑えるために極端なメトリクス値を制限）を適用します。
1. バリアントレベルで集計し、平均や分散を含む要約統計量を計算します。

### 更新スケジュール{#update-schedule}

Datadog は実験結果を毎晩更新します。結果をすぐに更新するには、実験概要ページを開き、{{< ui >}}Run an update now{{< /ui >}} をクリックします。

{{< img src="/product_analytics/experiment/exposure-sql/manual-trigger.png" alt="[Run an update now](今すぐ更新を実行) ボタンが強調表示された実験結果の概要ページ。" style="width:80%;" >}}

パイプラインのロジックの簡略版を表示するには、任意のウェアハウスメトリクスにある {{< ui >}}Copy SQL{{< /ui >}} をクリックします。

{{< img src="/product_analytics/experiment/exposure-sql/copy-sql.png" alt="ウェアハウスメトリクスの [Copy SQL](SQL をコピー) ボタンが強調表示された実験結果ページ。" style="width:80%;" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/
[2]: /ja/experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /ja/experiments/guide/connecting_a_data_warehouse/
[4]: /ja/experiments/plan_and_launch_experiments/
[5]: /ja/experiments/concepts/sql_template_variables/
[6]: /ja/experiments/concepts/identity_resolution/
[7]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/