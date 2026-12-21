---
aliases:
- /ja/tagging/using_tags/
description: Datadog 製品でのタグの使用方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/tagging-best-practices/
  tag: ブログ
  text: インフラストラクチャとアプリケーションにタグを付けるためのベストプラクティス
- link: /getting_started/tagging/
  tag: ドキュメント
  text: タグの使用を始める
- link: /getting_started/tagging/assigning_tags/
  tag: ドキュメント
  text: タグの割り当て方法を学びます
title: タグの使用
---
## 概要 {#overview}

[タグを割り当てた][1]ら、Datadog プラットフォームでタグを使用してデータをフィルタリングしたり、グループ化したりできます。タグを使用して、データを対象に含めたり、対象から除外したりできます。

複数のタグを含める、または除外する場合: 

* 含める場合の `AND` ロジック
* 除外する場合の `OR` ロジック

## イベント {#events}

[Events Explorer][2]には、指定した期間の環境からのイベントが表示されます。タグを使用してイベントリストをフィルタリングし、特定のイベントセットに絞り込みます。`tags:` の後にタグを入力すると、そのタグを持つホスト、[インテグレーション][3]、またはサービスからのすべてのイベントを確認できます。たとえば、`tags:(service:coffee-house)` を使用してタグ `service:coffee-house` を検索します。

複数のタグのいずれかに一致するイベントを検索するには、各タグを OR で区切ります: `tags:(service:coffee-house OR host:coffeehouseprod)`。複数のタグすべてに一致するイベントを検索するには、各タグを AND で区切ります: `tags:(service:coffee-house AND host:coffeehouseprod)`。

## ダッシュボード {#dashboards}

{{< tabs >}}
{{% tab "割り当て" %}}

タグを使用して、[ダッシュボードグラフ][1]に表示するメトリクスをフィルタリングしたり、表示するメトリクスの集計グループを作成したりします。表示するメトリクスをフィルタリングするには、{{< ui >}}from{{< /ui >}} テキストボックスにタグを入力します。このメトリクスは、その特定のタグが割り当てられたすべてのソースについて表示されます (下の例では `service:web-store`)。

{{< img src="tagging/using_tags/dashboards_tags_example.png" alt="ダッシュボードでメトリクスをフィルタリングするには、[from](対象) フィールドにタグを追加します。この例では、メトリクスは service:web-store に絞り込まれます。" style="width:80%;">}}

ブールフィルタを使用した高度なタグ値フィルタリングも利用可能です。以下のブール構文がサポートされています。

* `NOT`, `!`
* `AND`, `,`
* `OR`
* `key IN (tag_value1, tag_value2,...)`
* `key NOT IN (tag_value1, tag_value2,...)`

`AND`、`ORs` を使用して、特定のタグ別にメトリクスを確認します: 

{{< img src="tagging/using_tags/dashboard_advanced_tags_AND_OR.png" alt="AND/OR を使用したブールフィルタ" style="width:80%;">}}

`IN`、`NOT IN` を使用して、メトリクスを特定のタグに素早く絞り込みます: 

{{< img src="tagging/using_tags/dashboard_advanced_tags_NOT_IN.png" alt="IN/NOT IN を使用したブールフィルタ" style="width:80%;">}}

タグを使用して集計グループを作成するには、{{< ui >}}avg by{{< /ui >}} テキストボックスにタグのキー部分を入力します。たとえば、`service` というキーでタグ付けされたメトリクス (`service:web-store` など) を表示する時系列グラフがある場合、{{< ui >}}avg by{{< /ui >}} テキストボックスに `service` と入力すると、`service` タグ値ごとに 1 本の線が表示されます。各線は、その `service` タグ値を共有するすべてのソースにわたるメトリクスの平均値を表します。

{{< img src="tagging/using_tags/dashboard_group_by_tags.png" alt="ダッシュボードの [avg by](平均化の基準) テキストボックス内のタグ" style="width:80%;">}}

タグは、ダッシュボードにイベントをオーバーレイするためにも使用できます。これは [Events Explorer][2] と同じように機能します。
一致するイベントは、グラフ上に垂直バーとしてオーバーレイ表示されます。以下の例では `service:web-store` を使用します。

{{< img src="tagging/using_tags/dashboard_event_overlays.png" alt="タグを使用してダッシュボードにイベントオーバーレイを追加する" style="width:80%;">}}

[テンプレート変数][3]を使用すると、ダッシュボードのグラフで {{< ui >}}from{{< /ui >}} タグを切り替える時間を節約できます。以下の例では、`service` を使用して `service` タグキーを表しています。テンプレート変数を使用するには、グラフクエリの {{< ui >}}from{{< /ui >}} テキストボックスに `$service` テンプレート変数を追加します。

{{< img src="tagging/using_tags/dashboard_dynamic_template_variables.png" alt="ダッシュボードのテンプレート変数" style="width:80%;">}}

[1]: /ja/dashboards/
[2]: /ja/events/
[3]: /ja/dashboards/template_variables/
{{% /tab %}}
{{% tab "例" %}}

時系列グラフエディターを使用したタグの例を次に示します。最初のスクリーンショットでは、タグは適用されておらず、すべてのホストの平均 CPU(中央処理装置) 使用率が表示されています: 

{{< img src="tagging/using_tags/dashboard_timeseries_graph_editor_no_tags.png" alt="タグが追加されていない時系列グラフエディター" style="width:75%;">}}

次に、エディターを更新して、{{< ui >}}from{{< /ui >}} テキストボックスにタグ (`region:eastus`) を含めることで、Datadog が米国東部リージョンの CPU 使用率を確認できるようにします。ここでは例として `region` タグを使用していますが、`application`、`service`、`environment` など、Datadog プラットフォームに送信された任意のタグを使用できます。

{{< img src="tagging/using_tags/dashboard_timeseries_graph_editor_from_tag.png" alt="'region:us-east-1' タグでフィルタリングされた時系列グラフエディター" style="width:75%;">}}

最後に、2 つ目の空のフィールド ({{< ui >}}avg by{{< /ui >}} テキストボックス) を使用して、`host` ごとに時系列の線を 1 本ずつ表示します。米国東部リージョンで稼働している個々のホストについて、サーバーのCPU使用率が表示されます。

{{< img src="tagging/using_tags/dashboard_timeseries_graph_editor_sumby_tag.png" alt="'region:us-east-1' でフィルタリングされ、'host' でグループ化された時系列グラフエディター" style="width:75%;">}}

必要に応じて、さらに範囲を絞り込むために追加のタグ (例: `region:eastus` や `env:production` のホスト) を追加します。タグは Datadog 全体で使用でき、すべてのコア要素 (メトリクス、トレース、ログ) に適用できます。

{{% /tab %}}
{{< /tabs >}}

## インフラストラクチャ{#infrastructure}

[Host Map][4]、[Infrastructure List][5]、[Containers][6]、[Processes][7] をフィルタリングするには、ページ上部にある {{< ui >}}Filter by{{< /ui >}} テキストボックスにタグを入力します。ホストとコンテナは、{{< ui >}}Group by{{< /ui >}} テキストボックスを使用してタグキーごとにグループ化できます。グループボックスに `service` と入力すると、各サービスがグループ見出しとして表示されます。

{{< tabs >}}
{{% tab "[Host Map](ホストマップ)" %}}

このセクションでは、タグを使用してホストをフィルタリングまたはグループ化します。

{{< img src="tagging/using_tags/hostmaptags.png" alt="Host Map のタグ" style="width:80%;">}}

またはコンテナ: 

{{< img src="tagging/using_tags/containermaptags.png" alt="Container Map のタグ" style="width:80%;">}}
{{% /tab %}}

{{% tab "[Infrastructure List](インフラストラクチャ一覧)" %}}

[Infrastructure List] ページにあるフィルタとグループ化のテキストボックスは以下の通りです: 

{{< img src="tagging/using_tags/infrastructuretags.png" alt="[Infrastructure List] のタグ" style="width:80%;">}}
{{% /tab %}}

{{% tab "[Containers](コンテナ)" %}}

[Live Containers](ライブコンテナ) ページにあるフィルタとグループ化のテキストボックスは以下の通りです: 

{{< img src="tagging/using_tags/livecontainertags.png" alt="Live Container のタグ" style="width:80%;">}}
{{% /tab %}}

{{% tab "[Processes](プロセス)" %}}

[Live Processes](ライブプロセス) ページにあるフィルタとグループ化のテキストボックスは以下の通りです: 

{{< img src="tagging/using_tags/liveprocessestags.png" alt="Live Process のタグ" style="width:80%;">}}
{{% /tab %}}
{{< /tabs >}}

## モニター {#monitors}

モニターおよび[モニターのダウンタイム][31]を[割り当てられたタグ][32]でフィルタリングするには、検索バーまたはファセットチェックボックスを使用します。検索バーの形式は `tag:"<KEY>:<VALUE>"` です。例: `tag:"service:coffee-house"`。タグキーの任意の値に一致させるには、引用符内でワイルドカードがサポートされていないため、引用符を使用する代わりにバックスラッシュでコロンをエスケープします (`\`)。たとえば、`tag:service\:*` は `service` タグを持つすべてのモニターを返します。検索から特定のタグを持つモニターを除外するには、`-` を使用します。例: `-tag:"service:coffee-house"`。

{{< img src="/tagging/using_tags/manage_monitor_tags.png" alt="検索バーでタグを使用してモニターをフィルタリングする" style="width:80%;">}}

**注**: モニタータグはメトリクスタグとは異なり、別個のものです。詳細については、[モニタータグ][30]のドキュメントを参照してください。

新しいモニターを作成する際は、以下の項目で *メトリクスタグ* を使用します: 
* {{< ui >}}from{{< /ui >}} テキストボックス。モニターのスコープを、それらのタグを持つメトリクスのみに制限します。
* {{< ui >}}excluding{{< /ui >}}モニターのスコープから対応するメトリクスを除外するためのテキストボックス。
* {{< ui >}}avg by{{< /ui >}}タグ値ごとにモニターをマルチアラートモニターに変換するためのテキストボックス。

## メトリクス {#metrics}

[Metrics Explorer][8]でタグを使用してメトリクスをフィルタリングしたり、タグキーごとに複数のグラフを表示したりできます。以下の例では、`service:web-store` にわたるメトリクスをグラフ化しています。

{{< img src="tagging/using_tags/metrics_explorer.png" alt="個別のタグにスコープされたメトリクスグラフ" style="width:80%;">}}

## インテグレーション {#integrations}

一部のインテグレーションでは、タグを使用してメトリクスを任意に制限できます。

{{< tabs >}}
{{% tab "AWS" %}}

[AWS インテグレーションタイル][1]には、タグフィルター `to hosts with tag` と `to Lambdas with tag` があります。

これらのフィールドには、EC2 または Lambda リソースの収集に使用するフィルターを定義する、タグのカンマ区切りリスト(`<KEY>:<VALUE>` 形式)を指定できます。これらの `<KEY>:<VALUE>` を使用して、タグに基づいて関数を監視対象に含めたり、監視対象から除外したりできます。タグを除外するには、タグキーの前に `!` を追加します。`?` (単一文字用)や `*` (複数文字用)などのワイルドカードも使用できます。

フィルターは、`OR` ステートメントを使用して、包含タグのいずれかが付いたリソースを対象に含めます。次のフィルター例では、`datadog:monitored` または `env:production` のタグが付いた EC2 インスタンスを収集します: 

```text
datadog:monitored,env:production
```

除外タグを指定した場合、その条件が優先され、`AND` ステートメントになります。次のフィルター例では、`datadog:monitored` タグ、`env:production` タグ、または値が `c1.*` の `instance-type` タグが付いており、かつ `region:us-east-1` タグが付いていない EC2 インスタンスを収集します: 

```text
datadog:monitored,env:production,instance-type:c1.*,!region:us-east-1
```

AWS のタグ付けについて詳しくは、[EC2][2] と [Lambda][3] のドキュメントを参照してください。

[1]: https://app.datadoghq.com/account/settings#integrations/amazon-web-services
[2]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Using_Tags.html
[3]: https://docs.aws.amazon.com/lambda/latest/dg/tagging.html
{{% /tab %}}
{{% tab "Azure" %}}

[Azure インテグレーションタイル][1]には、タグフィルター `Optionally filter to VMs with tag` があります。

このフィールドには、Azure VM からのメトリクス収集に使用するフィルターを定義する、タグのカンマ区切りリスト(`<KEY>:<VALUE>` 形式)を指定できます。`?` (単一文字用)や `*` (複数文字用)などのワイルドカードも使用できます。定義されたタグのいずれかに一致する VM のみが Datadog にインポートされます。それ以外は無視されます。

タグの前に `!` を追加すると、特定のタグに一致する VM を除外することもできます。例: 

```text
datadog:monitored,env:production,!env:staging,instance-type:c1.*
```

[1]: https://app.datadoghq.com/account/settings#integrations/azure
{{% /tab %}}
{{% tab "Google Cloud" %}}

[Google Cloud インテグレーションタイル][1]には、タグフィルター `to hosts with tag` があります。

このフィールドには、GCP からのメトリクス収集に使用するフィルターを定義する、GCP ラベルのカンマ区切りリスト(`<KEY>:<VALUE>` 形式)を入力できます。`?` (単一文字用)や `*` (複数文字用)などのワイルドカードも使用できます。定義されたラベルのいずれかに一致するホストのみが Datadog にインポートされます。それ以外は無視されます。

タグの前に `!` を追加すると、特定のラベルに一致するホストを除外できます。例: 

```text
datadog:monitored,env:production,!env:staging,instance-type:c1.*
```

[ラベルの作成と管理][2]について詳しくは、Google Cloud のドキュメントを参照してください。

[1]: https://app.datadoghq.com/account/settings#integrations/google-cloud-platform
[2]: https://cloud.google.com/compute/docs/labeling-resources
{{% /tab %}}
{{< /tabs >}}

## APM {#apm}

{{< tabs >}}
{{% tab "Trace Explorer" %}}

[Trace Explorer][1] では、検索バーまたはファセットのチェックボックスを使用して、タグでトレースをフィルタリングできます。検索バーの形式は `<KEY>:<VALUE>` です。たとえば `service:coffee-house` です。高度な検索については、[クエリ構文][2]を参照してください。

{{< img src="tagging/using_tags/trace_explorer.png" alt="Trace Explorer のタグ" style="width:80%;">}}

[1]: /ja/tracing/trace_explorer/search/
[2]: /ja/tracing/trace_explorer/query_syntax/
{{% /tab %}}
{{% tab "Service Map" %}}

[タグを割り当てた][1]後、Service Map で特定のサービスをクリックすると、アプリケーションのさまざまな領域に移動できます。以下の例では、`service:coffee-house` タグでフィルタリングされた [Analytics][2]、[Monitors][3]、[Logs][4]、[Host Map][5] を表示します。

{{< img src="tagging/using_tags/servicemaptags.png" alt="Service Map のタグ" style="width:80%;">}}

[1]: /ja/getting_started/tagging/assigning_tags/
[2]: /ja/tracing/app_analytics/search/
[3]: /ja/monitors/manage/
[4]: /ja/logs/explorer/search/
[5]: /ja/infrastructure/hostmap/
{{% /tab %}}

{{< /tabs >}}

## Notebooks {#notebooks}

[Notebook][9] のグラフを作成する際は、{{< ui >}}from{{< /ui >}} テキストボックスでタグを使用してメトリクスを絞り込みます。さらに、{{< ui >}}avg by{{< /ui >}} テキストボックスでタグを使用してメトリクスをグループ化します。以下の例では、メトリクスを `service:coffee-house` に絞り込み、`host` でグループ化しています。

{{< img src="tagging/using_tags/notebooktags.png" alt="Notebook のタグ" style="width:80%;">}}

タグを除外するには、`</>` を使用してテキストを編集し、`!<KEY>:<VALUE>` 形式でタグを追加します。以下の例では、`!service:coffeehouse` を使用して `service:coffeehouse` を除外しています。

{{< img src="tagging/using_tags/notebooktagsexclude.mp4" alt="Notebook の除外タグ" video="true" width="80%">}}

## Logs {#logs}

Logs の [Search][10]、[Analytics][11]、[Patterns][12]、[Live Tail][13] では、検索バーまたはファセットのチェックボックスを使用してタグでログをフィルタリングします。検索バーの形式は `<KEY>:<VALUE>` で、たとえば `service:coffee-house` です。高度な検索については、[ログの検索][10]を参照してください。

さらに、タグはログの [Pipeline][14] のフィルタリングにも使用します。たとえば、coffee-house サービスのログだけをパイプラインで処理するには、フィルターフィールドに `service:coffee-house` タグを追加します。

## RUM & Session Replay {#rum-session-replay}

[RUM Explorer][15] は、指定した期間に環境内で発生したイベントを可視化します。

タグで RUM イベントデータをフィルタリングするには、検索バーまたはファセットのチェックボックスを使用します。検索バーの形式は `<KEY>:<VALUE>` で、たとえば `service:shopist` です。高度な検索については、[Search RUM Events][16]を参照してください。

{{< img src="tagging/using_tags/rumtags.png" alt="RUM のタグ" style="width:80%;">}}

## Synthetics {#synthetics}

{{< tabs >}}
{{% tab "Synthetic Tests" %}}

[Synthetic Tests][1] ページには、Synthetic テストが一覧表示されます。

タグでテストをフィルタリングするには、検索バーまたはファセットのチェックボックスを使用します。検索バーの形式は `<KEY>:<VALUE>` です。例: `tag:mini-website`。高度な検索については、[Search and Manage Synthetic Tests][2]を参照してください。

{{< img src="tagging/using_tags/syntheticstags.png" alt="Synthetics のタグ" style="width:80%;">}}


[1]: https://app.datadoghq.com/synthetics/tests
[2]: /ja/synthetics/search/
{{% /tab %}}
{{% tab "Explorer" %}}

[Synthetic Monitoring & Testing Results Explorer][1] には、テスト実行と、[CI(継続的インテグレーション)パイプライン][2]での実行バッチが表示されます。

タグでテスト実行をフィルタリングするには、検索バーまたはファセットのチェックボックスを使用します。検索バーの形式は`<KEY>:<VALUE>`です。例: `@ci.provider.name:github`。高度な検索については、[Search Test Batches][3]を参照してください。

{{< img src="tagging/using_tags/syntheticscitags.png" alt="Synthetics と CI のタグ" style="width:80%;">}}


[1]: https://app.datadoghq.com/synthetics/explorer/
[2]: /ja/continuous_testing/cicd_integrations
[3]: /ja/continuous_testing/explorer/search/
{{% /tab %}}
{{< /tabs >}}

## Service level objectives {#service-level-objectives}

{{< tabs >}}
{{% tab "SLOの管理" %}}

[割り当てられたタグ][1]でSLOをフィルタリングするには、検索バーまたはファセットのチェックボックスを使用します。検索バーの形式は `<KEY>:<VALUE>` で、たとえば `journey:add_item` です。特定のタグが付いた SLO を検索結果から除外するには、`-` を使用します。たとえば `-journey:add_item` です。

{{< img src="tagging/using_tags/manage_slo_tags.png" alt="SLO のタグ" style="width:80%;">}}

SLO タグは、SLO の基盤となるメトリクスやモニターで使用するメトリクスタグやモニタータグとは異なる、独立したタグです。

[1]: /ja/getting_started/tagging/assigning_tags/?tab=servicelevelobjectives#ui
{{% /tab %}}

{{% tab "メトリクスベースの SLO" %}}

[メトリクスベースの SLO][1] を作成する際は、SLO の成功率メトリクスクエリでメトリクスタグを使用します(すべてのメトリクスで同じメトリクスタグのセットを使用する必要があります): 

* {{< ui >}}from{{< /ui >}} テキストボックスを使用して、メトリクスのスコープをそれらのタグのみに制限します。
* {{< ui >}}sum by{{< /ui >}}テキストボックスを使用して、SLO 全体と各タグ値の両方について、ステータスの割合と残りのエラーバジェットを表示する、グループ化されたメトリクスベースの SLO を作成します。

[1]: /ja/service_level_objectives/metric/
{{% /tab %}}
{{% tab "モニターベースの SLO" %}}

単一の[グループ化されたモニター][2]を使用して[モニターベースの SLO][1]を作成する際は、{{< ui >}}Calculate on selected groups{{< /ui >}} トグルを使用して、元のモニターから最大 20 個のタグ値を選択し、SLO 全体と各タグ値の両方についてステータスの割合と残りのエラーバジェットを表示します: 

{{< img src="tagging/using_tags/monitor_based_slo_tags.png" alt="モニターベースの SLO タグ" style="width:80%;">}}

[1]: /ja/service_level_objectives/monitor/
[2]: /ja/getting_started/tagging/using_tags/?tab=newmonitor#monitors
{{% /tab %}}
{{< /tabs >}}

## CI Visibility {#ci-visibility}

{{< tabs >}}
{{% tab "テスト実行" %}}

[CI Visibility Explorer][101] には、CI パイプラインで実行されたテストが表示されます。

タグでテスト実行をフィルタリングするには、検索バーまたはファセットのチェックボックスを使用します。検索バーの形式は`<KEY>:<VALUE>`です。例: `@test.status:failed`。高度な検索については、[Test Optimization Explorer Search Syntax][102] を参照してください。

{{< img src="/continuous_integration/test_runs.png" alt="CI Visibility Explorer でのテスト実行" style="width:80%;">}}

[101]: https://app.datadoghq.com/ci/test-runs
[102]: /ja/tests/explorer/search_syntax

{{% /tab %}}
{{% tab "パイプライン実行" %}}

[CI Visibility Explorer][101] には、CI パイプラインの実行結果が表示されます。

タグでパイプラインの実行をフィルタリングするには、検索バーまたはファセットのチェックボックスを使用します。検索バーの形式は `<KEY>:<VALUE>` です。例: `@ci.provider.name:gitlab`。高度な検索については、[CI パイプラインの検索と管理][102] を参照してください。

{{< img src="/continuous_integration/pipeline_executions.png" alt="CI Visibility Explorer でのパイプライン実行" style="width:80%;">}}

[101]: https://app.datadoghq.com/ci/pipeline-executions
[102]: /ja/continuous_testing/explorer/search/

{{% /tab %}}
{{< /tabs >}}

## DORA Metrics {#dora-metrics}

[DORA Metrics Explorer][33] には、DORA Metrics の集計が表示されます。表示されるメトリクスと集計をタグでフィルタリングするには、{{< ui >}}\+ Filter{{< /ui >}} ボタンを使用して既存のタグのファセットを追加します。グラフやダッシュボードでタグを使用してクエリを実行する方法については、[DORA Metrics のカスタムダッシュボード作成][34] を参照してください。

{{< img src="/delivery_performance/dora_metrics/dora_ui_3.png" alt="Language カスタムタグでフィルタリングされた DORA Metrics の計算結果の概要" style="width:80%;">}}

## 開発者 {#developers}

タグは、[API][17] (アプリケーションプログラミングインターフェース) でさまざまな方法で使用できます。

各セクションへのリンクについては、このリストを参照してください。

* [モニターのダウンタイムをスケジュールする][18]
* [イベントエクスプローラーでクエリを実行する][19]
* [ホストを検索する][20]
* [AWS][21]および[Google Cloud][22]のインテグレーション
* [時系列ポイントをクエリする][23]
* [すべてのモニターの詳細を取得する][24]
* [モニターをミュートする][25]
* [モニター検索][24]
* [モニターグループ検索][24]
* [スクリーンボードを作成する][26]
* [タイムボードを作成する][26]
* [SLO (サービスレベル目標) を作成する][27]
* [SLO の詳細を取得する][28]
* [SLO を更新する][29]

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/tagging/assigning_tags/
[2]: /ja/events/explorer
[3]: /ja/integrations/
[4]: /ja/infrastructure/hostmap/
[5]: /ja/infrastructure/
[6]: /ja/infrastructure/livecontainers/
[7]: /ja/infrastructure/process/
[8]: /ja/metrics/explorer/
[9]: /ja/notebooks/
[10]: /ja/logs/explorer/search/
[11]: /ja/logs/explorer/analytics/
[12]: /ja/logs/explorer/patterns/
[13]: /ja/logs/live_tail/
[14]: /ja/logs/log_configuration/pipelines
[15]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[16]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/
[17]: /ja/api/
[18]: /ja/api/v1/downtimes/#schedule-a-downtime
[19]: /ja/api/v1/events/#query-the-event-stream
[20]: /ja/api/v1/hosts/
[21]: /ja/api/v1/aws-integration/
[22]: /ja/api/v1/gcp-integration/
[23]: /ja/api/latest/metrics/#query-timeseries-points
[24]: /ja/api/v1/monitors/#get-all-monitor-details
[25]: /ja/api/v1/monitors/#mute-a-monitor
[26]: /ja/api/v1/dashboards/#create-a-new-dashboard
[27]: /ja/api/v1/service-level-objectives/#create-a-slo-object
[28]: /ja/api/v1/service-level-objectives/#get-a-slos-details
[29]: /ja/api/v1/service-level-objectives/#update-a-slo
[30]: /ja/monitors/manage/#monitor-tags
[31]: /ja/monitors/downtimes/
[32]: /ja/getting_started/tagging/assigning_tags?tab=monitors
[33]: https://app.datadoghq.com/ci/dora
[34]: /ja/delivery_performance/dora_metrics/#create-custom-dashboards