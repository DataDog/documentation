---
aliases:
- /ja/experiments/subject_types
- /ja/experiments/subject_types/
description: Datadog が実験をランダム化し、エクスポージャーをメトリクスに関連付けられるように、サブジェクトタイプを設定します。
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: ドキュメント
  text: 実験の計画と開始
- link: /experiments/defining_metrics/?tab=warehouse
  tag: ドキュメント
  text: データウェアハウスのデータから実験メトリクスを作成する
- link: /experiments/reading_results
  tag: ドキュメント
  text: 実験結果を読む
- link: /experiments/guide/connecting_a_data_warehouse/
  tag: ドキュメント
  text: データウェアハウスを接続する
- link: https://www.datadoghq.com/blog/best-practices-for-scaling-ab-testing-with-experiment-protocols/
  tag: ブログ
  text: 実験プロトコルを用いた A/B テストのスケーリングに関するベストプラクティス
title: サブジェクトタイプ
---
## 概要 {#overview}

このページでは、Datadog が実験トラフィックをランダム化する際に使用する単位(ユーザーや組織など)であるサブジェクトタイプを設定します。

実験では、トラフィックをエクスペリエンスの異なるバリエーションに割り当て、それらのグループ間で結果を測定します。サブジェクトはデフォルトでユーザーですが、他のランダム化単位を定義することもできます。

特定のサブジェクトに対して、Datadog SDK は評価のたびに同じバリアントを返すため、セッションやデバイス間でエクスペリエンスが一貫して保たれます。

サブジェクトタイプは、統計分析のために Datadog がメトリクスイベントと実験エクスポージャーをどのように関連付けるかも決定します。

## コード内でサブジェクト識別子を指定する {#specify-the-subject-identifier-in-code}

Datadog SDK を使用する際は、実験サブジェクトの一意の識別子を `targetingKey` として渡します。

```js
const evaluationContext = {
    targetingKey: 'user_1234',
};
```

ランダム化には決定論的ハッシュが使用されます。ユーザーがアプリケーションに戻るたびに、ターゲティングルールに基づいてユーザーが対象である限り、Datadog は同じバリアントを割り当てます。

## 実験エクスポージャーをメトリクスにマッピングする {#map-experiment-exposures-to-metrics}

[実験を計画する][1]際は、適切なサブジェクトタイプを選択します: 

{{< img src="/product_analytics/experiment/subject_types/select_subject_type.png" alt="プライマリメトリクスの選択欄の上にサブジェクトタイプの選択欄があり、[User](ユーザー) と [Organization](組織) の選択肢が表示された実験設定ページ。" style="width:80%;" >}}

デフォルトでは、Datadog には {{< ui >}}User{{< /ui >}} サブジェクトタイプが含まれています。サブジェクトタイプを管理するには、[{{< ui >}}Experiments{{< /ui >}}] > [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Subject Types{{< /ui >}}] に移動します: 

{{< img src="/product_analytics/experiment/subject_types/subject_type_list.png" alt="[User] と [Organization] のサブジェクトタイプが一覧表示されているサブジェクトタイプ設定ページ。" style="width:80%;" >}}

### データウェアハウスメトリクス {#warehouse-metrics}

[Metric SQL Models][2] を設定する際は、右側のパネルでデータウェアハウスのカラムをサブジェクトタイプにマッピングします。

{{< img src="/product_analytics/experiment/subject_types/sql_model_setup.png" alt="右側のパネルでデータウェアハウスのカラムがサブジェクトタイプにマッピングされている Metric SQL Model の設定ページ。" style="width:80%;" >}}

<div class="alert alert-info">[Subject Types](サブジェクトタイプ) ページでデフォルトのウェアハウスカラム ID を追加した場合(例えば、<code>user_id</code>)、Datadog はその名前を持つカラムを一致するサブジェクトタイプに自動的にマッピングします。</div>

Datadog は、[データウェアハウスを接続][4]する際に設定した出力スキーマの `g_exposures` テーブルに実験エクスポージャーを書き込みます。Datadog は、上記でマッピングしたサブジェクトカラムに基づいて、そのテーブルと Metric SQL を結合します。サブジェクトカラムの値は、Datadog SDK で渡す `targetingKey` と一致している必要があります。

例えば、Metric SQL Model が実験サブジェクトタイプに `user_id` カラムを使用する場合、Datadog は以下のような SQL で結果を分析します。

```sql
WITH assignments AS (
    -- Assignment deduplication and date filtering omitted for brevity
    SELECT * FROM g_exposures
),
measures AS (
    -- Your Metric SQL Model logic goes here
)
SELECT
    ...
FROM assignments
LEFT JOIN measures
    ON assignments.subject_id = measures.user_id
    AND measures.timestamp BETWEEN assignments.timestamp AND {{experiment_end_timestamp}}
```

### ID 解決 {#identity-resolution}

エクスポージャーとメトリクスイベントに異なる識別子を使用するデータウェアハウス実験では、ランダム化サブジェクトと追加サブジェクトを設定します。例えば、匿名のエクスポージャーを、サインインしたユーザー ID で記録された購入に紐付けます。データ要件と設定手順については、[ID 解決][5]を参照してください。

### Product Analytics と RUM(リアルユーザーモニタリング) のメトリクス {#product-analytics-and-rum-metrics}

各サブジェクトタイプには、関連付けられた**属性**があります。Datadog は、この属性を使用して、Product Analytics と Real User Monitoring (RUM) のデータを実験エクスポージャーに関連付けます。属性値は、`targetingKey`として渡す識別子と一致する必要があります。

例：

```js
const evaluationContext = {
    targetingKey: 'user_1234',
};

datadogRum.setUser({
    id: 'user_1234',
    name: 'John Doe',
    email: 'john@doe.com',
    plan: 'premium',
    ...
});
```

Datadog が実験結果を計算する際、実験エクスポージャーを、サブジェクトタイプ属性に基づいて Product Analytics と RUM のイベントと結合します。デフォルトでは、分析にはサブジェクトの最初のエクスポージャーから実験終了までの間に発生したイベントが含まれます。Datadog は、設定したメトリクス定義(例: カウントまたは合計)を使用してそれらのイベントを集計し、実験の[統計分析][3]を実行します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/experiments/plan_and_launch_experiments/
[2]: /ja/experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /ja/experiments/statistics/analysis_methods/
[4]: /ja/experiments/guide/connecting_a_data_warehouse/
[5]: /ja/experiments/concepts/identity_resolution/