---
description: パーセンタイルクエリ、回復しきい値、制限事項を含め、メトリック値を過去のベースラインと比較するための相対しきい値(プレビュー)を設定します。
title: 相対しきい値
---
## 概要 {#overview}

{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
相対しきい値はプレビュー版であり、メトリックモニターで使用できます。
{{< /callout >}}

相対しきい値を使用すると、固定のしきい値を選択することなく、メトリックが過去の傾向から逸脱したときにアラートを出すことができます。

100 msなどの特定の値をメトリックが超えたときにアラートを出すのではなく、過去のベースラインの倍数を超えたときにアラートを出します。たとえば、メトリックが過去1週間の平均の `1.5x` を超えたときにアラートを出します。

相対しきい値は、サービス、ホスト、その他のグループ間で通常の値が異なるメトリックや、時間の経過とともに徐々に変化するメトリックに役立ちます。これらは、一定の度合いの変化を検出したい場合に、静的しきい値や異常検知に代わる手段を提供します。

## 相対しきい値の仕組み {#how-relative-thresholds-work}

相対しきい値は、次の2つの値を比較します。

- **現在の値**: 過去5分間の平均など、モニターの評価期間にわたって計算されたメトリック値。
- **過去のしきい値**: 過去のメトリックデータから計算され、係数を掛け合わせたしきい値。

たとえば、次の場合にアラートを出すようにモニターを構成します。

`Average over the last 5 minutes > 1.5x the average over the last week`

あるサービスの過去の平均リクエストレイテンシが200 msの場合、そのアラートしきい値は300 msになります。過去の平均が後に250 msに増加した場合、そのアラートしきい値は375 msになります。

静的しきい値とは異なり、しきい値はメトリックの過去の動作に適応します。

### 過去のベースライン {#historical-baseline}

過去のしきい値は、より長い期間にわたる集計を使用して計算されます。集計方法と時間枠によって、ベースラインに過去の傾向がどのように反映されるかが決まります。

相対しきい値は、1週間から6か月までの履歴期間をサポートしています。

過去のしきい値は、毎日UTCの午前0時に再計算されます。計算されたしきい値は次の更新まで一定に保たれますが、モニターは設定された評価頻度で現在のメトリック値の評価を継続します。

毎日の再計算により、短期的な変動に即座に反応することなく、長期的な変化に適応する安定したベースラインが提供されます。

### グループ化されたモニター {#grouped-monitors}

`service`、`host`、または`region`などのディメンションでグループ化されたモニターの場合、Datadogはグループごとに個別の履歴しきい値を計算します。

たとえば、`service`でグループ化されたモニターには、次の値が含まれる場合があります。

| サービス | 履歴平均 | 乗数 | アラートしきい値 |
|---|---:|---:|---:|
| サービス A | 100 ms | `1.5x` | 150 ms |
| サービス B | 400 ms | `1.5x` | 600 ms |
| サービス C | 800 ms | `1.5x` | 1,200 ms |

各サービスは、独自のしきい値に対して個別に評価されます。

グループごとのしきい値を使用すると、個別の静的しきい値を必要とせずに、通常の動作特性が異なるサービスを単一のモニターでカバーできます。

## 相対しきい値の設定 {#configure-a-relative-threshold}

相対しきい値を構成するには、次の手順を実行します。

1. [メトリックモニター][1]を作成または編集します。
2. メトリックとその評価期間を定義します。
3. アラート条件で、相対しきい値を選択します。
4. しきい値の集計とルックバック期間を選択します。
5. 乗数を設定します。増加を検出するには1より大きい乗数を、減少を検出するには1より小さい乗数を使用します。
6. 必要に応じて、回復しきい値を設定します。
7. 保存する前に、プレビューグラフで計算されたしきい値を確認します。

### クエリ構文 {#query-syntax}

相対しきい値は、数式と関数を使ったクエリを使用するメトリックモニターでサポートされています。

モニタークエリは、計算されたしきい値のプレースホルダーとして`threshold`を使用します。

```text
formula("query1").rollup("avg").last("5m") > threshold
```

履歴しきい値は`options.thresholds.critical_query`で定義されます。

```text
formula("query1").rollup("avg").last("1w").multiplier(1.5)
```

履歴クエリは次の構造になっています。

```text
formula("<EXPRESSION>").rollup("<AGGREGATION>").last("<WINDOW>").multiplier(<FACTOR>)
```

- `formula`: メトリッククエリ変数を参照する数式。数式には算術式を含めることができます。
- `rollup`: `avg`や`percentile`など、履歴値の計算に使用される集計。モニタークエリと履歴クエリでは、異なる集計を使用できます。
- `last`: `1w`や`1mo`など、履歴のルックバックウィンドウ。
- `multiplier`: 集計された履歴値に適用される数値の乗数。アラートしきい値クエリに必須です。

乗数は、個々のデータポイントではなく、履歴集計の結果に適用されます。`1.5x`しきい値の場合は、クエリで`.multiplier(1.5)`を使用します。

アラート乗数は0より大きく、`1x`と等しくなく、小数点以下2桁以内である必要があります。

`options.thresholds.critical_query`と同じ構文を使用して、`options.thresholds.critical_recovery_query`でオプションの回復クエリを定義します。回復乗数はオプションです。設定する場合、その値は`1x`より大きく、アラート乗数より小さくなければなりません。

### APIの例{#api-examples}

#### 増加時のアラート {#alert-on-an-increase}

以下の例では、5分間の平均ジョブ実行時間が、ジョブごとにグループ化された過去の週間平均の`1.5x`を超えた場合にアラートを出します。

```json
{
  "name": "Job duration above historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Job duration is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.2)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.job.duration{env:prod} by {job}"
      }
    ]
  }
}
```

`example.job.duration`を使用するメトリックに置き換えます。

この例では:

- モニターは、現在の平均実行時間が過去の週間平均の`1.5x`を超えると`ALERT`に入ります。
- モニターは、現在の平均が過去の週間平均の`1.2x`以下に低下すると復旧します。
- 各ジョブには、個別に計算されたしきい値があります。

#### 減少時のアラート {#alert-on-a-drop}

以下の例では、15分間の平均サービススループットが、サービスごとにグループ化された過去の週間平均の`0.5x`を下回った場合にアラートを出します。減少アラートのモニタークエリには `< threshold` を使用します。

```json
{
  "name": "Service throughput below historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"15m\") < threshold",
  "message": "Service throughput is below its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.9)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.service.throughput{env:prod} by {service}"
      }
    ]
  }
}
```

`example.service.throughput`を使用するメトリックに置き換えます。

この例では:

- モニターは、15分間の平均スループットが過去の週間平均の`0.5x`を下回ると`ALERT`に入ります。
- モニターは、現在の平均が過去の週間平均の`0.9x`以上に上昇すると復旧します。
- 各サービスには、個別に計算されたしきい値があります。

その他の設定オプションについては、[Monitors API][2] を参照してください。

### パーセンタイルクエリ {#percentile-queries}

相対しきい値は、パーセンタイルが有効になっている [分布メトリクス][6] でのパーセンタイル集計をサポートしています。モニターの評価期間に使用する集計は、履歴期間に使用する集計とは別に選択します。

`p95:example.request.duration{env:prod} by {service}`のようなメトリック変数の場合:

- メトリック変数の `p95:` プレフィックスは、パーセンタイルランクを設定し、この場合は 95 パーセンタイルに設定します。
- `.rollup("percentile")``.last(...)`で指定されたウィンドウ内の分布データ全体でそのパーセンタイルを計算します。
- `.rollup("avg")`そのウィンドウ全体でクエリの時系列値を平均化します。`p95:`変数を使用する場合、これは時系列内のp95値の平均となります。

**注:** p95 値の平均と、ウィンドウ全体の分布データから計算された p95 は異なる場合があります。`.rollup("avg")` を `p95:` 変数で使用しても、その変数が `avg:` に変わることはありません。

以下の例では、両方のウィンドウで同じ `p95:` 変数を使用しています。各サービスには独自のしきい値があり、`1.5x` 乗数は履歴集計の後に適用されます。

| 比較 | 5 分間の現在値 | 1 週間の履歴しきい値 |
|---|---|---|
| パーセンタイル対パーセンタイル | 分布データの p95 | `1.5x` 分布データの p95 |
| パーセンタイル対平均 | 分布データの p95 | `1.5x` p95 時系列値の平均 |
| 平均対パーセンタイル | p95 時系列値の平均 | `1.5x` 分布データの p95 |

`example.request.duration` を、パーセンタイルが有効な分布メトリックに置き換えます。

{{< tabs >}}
{{% tab "パーセンタイル対パーセンタイル" %}}

5 分間のリクエスト所要時間の p95 が `1.5x` 過去 1 週間の p95 を超えた場合にアラートを送信します。

```json
{
  "name": "Request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"percentile\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{% tab "パーセンタイル対平均" %}}

5 分間のリクエスト所要時間の p95 が `1.5x` 過去 1 週間の p95 時系列値の平均を超えた場合にアラートを送信します。

```json
{
  "name": "Request duration p95 above historical average of p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"percentile\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{% tab "平均対パーセンタイル" %}}

5 分間のリクエスト所要時間の p95 時系列値の平均が `1.5x` 過去 1 週間の p95 を超えた場合にアラートを送信します。

```json
{
  "name": "Average request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Average request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{< /tabs >}}

## 制限事項 {#limitations}

相対しきい値には、以下の制限があります。

| 制限 | 説明 |
|---|---|
| モニタータイプ | [Formulas and Functions](数式と関数) クエリを使用するメトリクスモニターでサポートされています。|
| 履歴ウィンドウ | 1 週間から 6 か月の間で、かつモニターの評価ウィンドウ以上の長さである必要があります。|
| しきい値タイプ | クリティカルしきい値クエリとクリティカル復旧しきい値クエリをサポートしています。相対警告しきい値は、このプレビューではサポートされていません。|
| 静的しきい値 | 相対しきい値と静的しきい値を同じモニター内で組み合わせることはできません。|
| クエリ結果 | しきい値クエリは、現在の評価値と比較可能な数値のしきい値を、一致するグループごとに生成する必要があります。|
| 履歴データ | グループのしきい値を計算するために十分な履歴データが必要です。|
| 更新頻度 | 履歴しきい値は、モニター評価のたびではなく、毎日再計算されます。|

モニタークエリと履歴クエリは、比較のために互換性のある結果を生成する必要があります。Datadogがグループの履歴しきい値を計算できない場合、モニターはそのグループの比較を実行できません。例えば、グループに一致する履歴データがない場合があります。

履歴データが利用できない場合、評価可能な結果が得られないときの処理方法は、モニターの [No data settings][3] (データなし設定) によって決まります。

## 相対しきい値のユースケース {#use-cases-for-relative-thresholds}

確立されたベースラインからの有意な変化を検出するには、相対しきい値を使用します。予想される変化は、比率として表現できる必要があります。

{{% collapse-content title="パフォーマンスの低下を検出する" level="h3" expanded=false %}}

リクエストのレイテンシー、処理時間、キュー処理時間などのメトリクスを監視します。

例えば、ジョブの実行時間が `1.5x` そのジョブの過去の平均実行時間を超えた場合にアラートを送信します。単一のグループ化されたモニターで、実行時間が異なるジョブ間のパフォーマンス低下を検出できます。

{{% /collapse-content %}}

{{% collapse-content title="異なるベースラインを持つリソースを監視する" level="h3" expanded=false %}}

リソースごとに個別のしきい値を選択することなく、サービスやホストの一群を監視します。

例えば、あるサービスの CPU 使用率は通常 10% で、別のサービスでは 60% になる場合があります。相対しきい値を使用すると、単一のグループ化されたモニターで、各サービスの通常の動作からの増加を特定できます。

{{% /collapse-content %}}

{{% collapse-content title="時間の経過とともに増加するワークロードを監視する" level="h3" expanded=false %}}

ビジネスやサービスの進化に伴い、期待値が徐々に増加または減少するメトリクスを監視します。

例えば、定期実行されるデータ処理ジョブの実行時間が `1.5x` 過去の平均を超えた場合にアラートを送信します。

しきい値は時間の経過とともに適応するため、通常の動作条件が変化するたびに静的なしきい値を繰り返し調整する必要はありません。

{{% /collapse-content %}}

## 相対しきい値の代替案 {#alternatives-to-relative-thresholds}

相対しきい値は、現在の値を 1 日 1 回更新される集計済みの過去のベースラインと比較します。このアプローチは、メトリクスに固定の障害ポイントがある場合、ベースラインがゼロに近い場合、強い反復パターンがある場合、履歴が限られている場合、または予想される範囲が 1 日より短い間隔で変化する場合、うまく機能しません。以下のセクションでは、それぞれのケースについて説明し、代替案を推奨します。

{{% collapse-content title="絶対的な限界値がわかっているメトリクス" level="h3" expanded=false %}}

メトリクスに明確な障害境界がある場合は、静的なしきい値を使用します。

例えば、ディスク使用率が 90% を超えたときにアラートを出す方が、ディスク使用率が `1.5x` 過去の平均を超えたときにアラートを出すよりも通常は適切です。

相対しきい値は持続的な劣化とともに上昇する可能性があり、不健全な値がベースラインの一部となってしまう恐れがあります。

{{% /collapse-content %}}

{{% collapse-content title="ゼロに近いベースライン" level="h3" expanded=false %}}

過去の値がゼロまたは小さい場合、相対的な比較は誤解を招く可能性があります。

例えば、1 時間あたりのエラーが 1 件から 3 件に増加すると 200% の増加となりますが、必ずしも対応が必要なインシデントを意味するわけではありません。

発生件数の少ないメトリクスで小さな変化があってもアラートを発するべきではない場合は、絶対しきい値の使用を検討します。

{{% /collapse-content %}}

{{% collapse-content title="日次または週次の季節性を持つメトリクス" level="h3" expanded=false %}}

相対しきい値は、特定の時間帯や曜日の予想される動作をモデル化するのではなく、より長い期間にわたる履歴データを集計します。

例えば、リクエスト数は、営業時間中よりも夜間の方が一貫して低くなる可能性があります。夜間のトラフィックを 1 週間全体の平均と比較すると、不要なアラートが発生する可能性があります。

明確な周期的パターンがあるメトリクスについては、[異常検知モニター][4]または[変化アラート][5]の使用を検討してください。

{{% /collapse-content %}}

{{% collapse-content title="短期間のみ存在するグループやスパースなデータ" level="h3" expanded=false %}}

相対しきい値では、意味のあるベースラインを計算するために十分な履歴データが必要です。

新しいサービス、一時的なリソース、または報告頻度の低いメトリクスでは、十分な過去の観測データが得られない場合があります。これにより、評価が妨げられたり、通常の動作を正確に反映しないベースラインが生成されたりする可能性があります。

このような場合は、静的しきい値や、データの予想頻度に基づいて設計されたモニターの使用を検討してください。

{{% /collapse-content %}}

{{% collapse-content title="継続的に変化する予想範囲" level="h3" expanded=false %}}

履歴しきい値は毎日更新され、長期的な動作からの逸脱を検出することを目的としています。

予想範囲が変化する状況に継続的に適応する必要がある場合は、異常検知など、別の検知方法を検討してください。

{{% /collapse-content %}}

[1]: /ja/monitors/types/metric/
[2]: /ja/api/latest/monitors/#create-a-monitor
[3]: /ja/monitors/configuration/?tab=thresholdalert#no-data
[4]: /ja/monitors/types/anomaly/
[5]: /ja/monitors/types/change-alert/
[6]: /ja/metrics/distributions/#enabling-advanced-query-functionality