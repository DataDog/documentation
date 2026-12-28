---
description: プロトコルを使用して再利用可能な実験のデフォルトを定義することで、すべてのチームが同じメトリクス、ランダム化設定、統計分析計画で実験を実行できるようにします。
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: ドキュメント
  text: 実験の計画と実施開始
- link: /experiments/defining_metrics
  tag: ドキュメント
  text: 実験メトリクスの作成
- link: /experiments/statistics/analysis_methods
  tag: ドキュメント
  text: 分析手法
- link: https://www.datadoghq.com/blog/best-practices-for-scaling-ab-testing-with-experiment-protocols/
  tag: ブログ
  text: 実験プロトコルを使用して A/B テストをスケーリングするためのベストプラクティス
title: プロトコルによる実験の標準化
---
## 概要 {#overview}

プロトコルは、実験設定のための再利用可能なテンプレートです。これには、チームがある種の実験に適用するメトリクス、ランダム化設定、期間、統計分析計画が保存されます。

ほとんどのチームは、同じ種類の実験を繰り返し実行しています。プロダクトチームは、すべての機能ロールアウトに対して同じ一連のメトリクスを測定します。検索チームは、ランキングの変更を毎回同じ統計手法でテストします。プロトコルは、これらの選択を一度記録します。実験者は、設定を毎回構成し直す代わりに、プロトコルを選択します。

プロトコルを使用して、以下のことを行います。

- 実験者が実験を作成する際に行う決定の数を減らします。
- 一連の実験全体に同じメトリクスと統計手法を適用します。
- チームが選択できる承認済みの実験デザインのセットを提供します。

## 前提条件 {#prerequisites}

開始する前に、以下が揃っていることを確認します。

- 適切な[権限][11]へのアクセス。`product_analytics_experiments_read`権限は読み取りアクセスを許可します。`product_analytics_experiments_write`権限があると、プロトコルを作成、編集、公開、アーカイブ、削除できます。
- Datadog が実験をランダム化するレベルを設定するための[サブジェクトタイプ][3]。
- (任意) すべての実験の決定メトリクスを設定するための 1 つ以上の[実験メトリクス][2]。

## プロトコルの作成 {#create-a-protocol}

プロトコルを作成するには、次の手順に従います。

1. Datadog Product Analytics で[{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Protocols{{< /ui >}}][1]に移動します。
1. {{< ui >}}Create Protocol{{< /ui >}}をクリックしてダイアログを開きます。
1. {{< ui >}}Protocol name{{< /ui >}}を入力します。名前は組織内で一意である必要があります。
1. (任意) プロトコルを使用する場面を説明する {{< ui >}}Description{{< /ui >}}を入力します。
1. {{< ui >}}Create Protocol{{< /ui >}}をクリックします。

Datadog はプロトコルをドラフトとして作成し、その設定ページを開きます。[プロトコルの構成][10]に進みます。

{{< img src="/product_analytics/experiment/protocols/exp_protocols_list.png" alt="[Protocols](プロトコル) ページには、[Create Protocol](プロトコルを作成) ボタン、フィルターフィールド、[Draft](ドラフト) と [Published](公開済み) に設定された [Status](ステータス) フィルター、プロトコル名、ステータス、サブジェクトタイプ、プライマリメトリクス、実験数、最終更新時刻を列に持つ公開済みおよびドラフトのプロトコルの表が表示されています。行には、Pricing and promotions test や Backend migration guardrail などの公開済みプロトコルと、Search Engine Optimization という名前のドラフトプロトコルが含まれています。" style="width:90%;" >}}

## プロトコルの構成 {#configure-the-protocol}

セットアップページには、6つの番号付きステップが表示されます。Datadog は作業中にドラフトプロトコルへの変更を保存するため、個別の保存操作は不要です。

フッターに進捗状況が表示されます。プロトコルが公開可能になると、{{< ui >}}Required steps complete{{< /ui >}}が表示されます。それまでは、{{< ui >}}Complete steps 1 and 2{{< /ui >}}のように、まだ入力が必要なステップの名前が表示されます。

{{< img src="/product_analytics/experiment/protocols/exp_protocols_setup.png" alt="Cart Optimization という名前のドラフトプロトコルのセットアップページには、名前、説明、所有者を含むステップ 1 の [Protocol details](プロトコルの詳細) と、プライマリメトリクス 1 つとセカンダリメトリクス 2 つを含むステップ 2 の [Decision metric defaults](決定メトリクスのデフォルト) が表示されています。フッターには [Required steps complete](必須ステップ完了) と表示され、その横に [Publish](公開) ボタンがあります。" style="width:90%;" >}}

### ステップ 1: プロトコルの詳細 {#step-1-protocol-details}

プロトコルの識別情報を設定します。

1. {{< ui >}}Protocol name{{< /ui >}}を確認または編集します。このフィールドは必須です。
1. （任意）{{< ui >}}Description{{< /ui >}}を編集します。

{{< ui >}}Owner{{< /ui >}}フィールドには、プロトコルを作成したユーザーが表示されます。このフィールドは読み取り専用です。

### ステップ 2: 決定メトリクスのデフォルト {#step-2-decision-metric-defaults}

このプロトコルから作成された実験の結果を測定するメトリクスを設定します。

1. {{< ui >}}Calculate metrics by{{< /ui >}}ドロップダウンを使用して、サブジェクトタイプを確認または変更します。Datadogは、プロトコルの作成時に、このフィールドを組織のデフォルトのサブジェクトタイプに設定します。このフィールドを空にすることはできません。
1. (任意) {{< ui >}}Primary metric{{< /ui >}}で {{< ui >}}Select a primary metric{{< /ui >}}をクリックし、主な結果を測定するメトリクスを選択します。Datadog は、実験が成功したかどうかを判断するためにこのメトリクスを使用します。
1. (任意) {{< ui >}}Secondary metrics{{< /ui >}}の下にある {{< ui >}}Add secondary metrics{{< /ui >}}をクリックして、ガードレールメトリクスを追加します。ガードレールメトリクスは、パフォーマンス、エンゲージメント、収益など、他の領域への意図しない悪影響がないかを確認します。

このステップで必須のフィールドは、サブジェクトタイプのみです。プライマリメトリクスがないプロトコルを公開することもでき、その場合、実験者は各実験で決定メトリクスを選択します。そのプロトコルから作成されるすべての実験で同じ結果を測定したい場合は、プライマリメトリクスを設定します。

メトリクスはプライマリメトリクスまたはセカンダリメトリクスのいずれかになりますが、両方にすることはできません。

メトリクスを選択した後にサブジェクトタイプを変更すると、Datadogは{{< ui >}}Change subject type?{{< /ui >}}ダイアログを開きます。ダイアログには、新しいサブジェクトタイプと互換性のないメトリクスが一覧表示されます。確認すると、Datadogはそのメトリクスをプロトコルから削除します。

{{< img src="/product_analytics/experiment/protocols/exp_protocols_decision_metrics.png" alt="プロトコルの [Decision metric defaults] ステップには、[Calculate metrics by](メトリクスの計算基準) ドロップダウンが [User](ユーザー) に設定され、プライマリメトリクスに Add to Cart Conversion、セカンダリメトリクスに Checkout Conversion と Revenue が設定されています。" style="width:80%;" >}}

### ステップ3：すべての実験に追加するメトリクス {#step-3-additional-metrics-to-add-to-every-experiment}

決定メトリクスに加えて、Datadogがすべての実験に付加するメトリクスを追加します。

1. (任意) {{< ui >}}Set maximum number of metrics on the experiment to:{{< /ui >}}をオンにして、正の整数を入力します。Datadogは、このプロトコルから作成された実験で、実験者がこの制限を超えられないようにします。
1. (任意) メトリクスグループを追加するには:
   1. {{< ui >}}Add metric group{{< /ui >}}をクリックしてメトリクスピッカーを開き、含めるメトリクスを選択します。メトリクスを選択すると、Datadogがグループを作成します。
   1. 表示されたフィールドにグループ名を入力します。
   1. 既存のグループにメトリクスを追加するには、そのグループ内の{{< ui >}}Add Metrics{{< /ui >}}をクリックします。
1. (任意) 繰り返してグループを追加します。

メトリクスグループは、実験結果ページで関連するメトリクスを整理します。

### ステップ4：ランダム化のデフォルト {#step-4-randomization-defaults}

このプロトコルから作成された実験のトラフィック分割方法を設定します。{{< ui >}}Environment{{< /ui >}}および {{< ui >}}Targeting rules{{< /ui >}}の設定は、Datadog Feature Flags にのみ適用されます。

1. （オプション）ドロップダウンから{{< ui >}}Environment{{< /ui >}}を選択します。ターゲティングルールやトラフィックの露出を設定する前に、環境を選択する必要があります。
1. (任意) {{< ui >}}Targeting rules{{< /ui >}}で、ユーザーロールやサブスクリプションのプランなどのカスタム属性によって実験の対象を制限するフィルターを追加します。
1. {{< ui >}}Traffic exposure{{< /ui >}}で、条件に一致するユーザーのうち実験に含める割合を設定します。また、ロールアウトステップを定義して、時間をかけてトラフィックを増加させることもできます。
1. （オプション）{{< ui >}}Require splitting traffic equally between variants{{< /ui >}}をオンにします。これにより、このプロトコルから作成された実験では、バリアント間でトラフィックを均等に分割することが記録されます。

{{< img src="/product_analytics/experiment/protocols/exp_protocols_randomization.png" alt="プロトコルの [Randomization defaults](ランダム化のデフォルト) ステップ。[Environment](環境) ドロップダウンは [Production](本番環境) に設定され、[Targeting rules](ターゲティングルール) セクションには [Add Filter](フィルターを追加) と [Add Saved Filter](保存済みフィルターを追加) のオプションがあります。[Traffic exposure](トラフィック露出) は対象トラフィックの 100% に設定され、[Add Rollout Steps](ロールアウトステップを追加) のオプションと、バリアント間でトラフィックを均等に分割することを必須にするトグルが表示されています。" style="width:80%;" >}}

### ステップ 5: 期間のデフォルト {#step-5-duration-default}

このプロトコルから作成された実験の実行期間を設定します。

1. （オプション）{{< ui >}}Add a duration{{< /ui >}}をクリックし、数値を入力して単位を選択します。この値が、実験の目標期間になります。最小実験期間を設定するには、まずこのデフォルト期間を設定する必要があります。
1. {{< ui >}}Enforcements{{< /ui >}}で、実験期間に関する条件を設定します。
   - {{< ui >}}Enforce a minimum experiment duration of{{< /ui >}}をオンにし、数値を入力して{{< ui >}}days{{< /ui >}}または{{< ui >}}weeks{{< /ui >}}を選択します。最小期間はデフォルト期間を超えられないため、最初にデフォルト期間を設定します。
   - {{< ui >}}Require a duration to start the experiment{{< /ui >}}をオンに切り替えて、プロトコルから作成された実験に期間が必要であることを記録します。

最小期間を設定したとき、または信頼区間法で期間が必要なとき、Datadogは{{< ui >}}Require a duration to start the experiment{{< /ui >}}をオンの位置に固定します。

### ステップ 6: 追加設定のデフォルト {#step-6-additional-setting-defaults}

通知、統計分析計画、およびディメンション分析に使用できるプロパティを設定します。

Datadogは、組織のデフォルトの実験分析設定から統計分析計画を事前入力します。

#### 通知 {#notifications}

{{< ui >}}Notifications{{< /ui >}}の下で、{{< ui >}}Recipients{{< /ui >}}ドロップダウンを使用して通知の受信者を選択します。受信者を追加すると、すべてのトリガーが選択された状態で{{< ui >}}Notify when{{< /ui >}}リストが表示されます。不要なトリガーの選択を解除するか、{{< ui >}}Select all{{< /ui >}} をクリックして選択を元に戻します。

利用可能なトリガーは以下の通りです。

| トリガー | 説明 |
| --- | --- |
| {{< ui >}}Experiment started{{< /ui >}} | 実験が開始されます。|
| {{< ui >}}Experiment issue detected{{< /ui >}} | Datadogが実験の問題を検出します。|
| {{< ui >}}Warehouse data pipeline issue detected{{< /ui >}} | Datadogがウェアハウスデータパイプラインの問題を検出します。|
| {{< ui >}}Experiment results are statistically significant{{< /ui >}} | メトリクスが統計的有意性に達します。|
| {{< ui >}}Experiment reached target duration{{< /ui >}} | 実験が目標期間にわたって実行されます。|
| {{< ui >}}Experiment winner rolled out{{< /ui >}} | チームが最も成果の高いバリアントを展開します。|
| {{< ui >}}Sample size calculator run completed{{< /ui >}} | サンプルサイズの計算が完了します。|

Datadogはこれらの通知設定をプロトコルから作成された各実験にコピーし、実験者はその後受信者を調整できます。

プロトコルから通知を削除するには、すべての受信者またはすべてのトリガーの選択を解除します。

#### 統計分析計画 {#statistical-analysis-plan}

方法の選択については、[分析手法][4]を参照します。

1. {{< ui >}}Confidence interval method{{< /ui >}} ドロップダウンから方法を選択します: {{< ui >}}Sequential{{< /ui >}}、{{< ui >}}Fixed Sample{{< /ui >}}、{{< ui >}}Sequential Hybrid{{< /ui >}}、または {{< ui >}}Bayesian{{< /ui >}}。
1. {{< ui >}}Confidence level{{< /ui >}}ドロップダウンからパーセンテージを選択します。
1. {{< ui >}}Enable CUPED calculation{{< /ui >}}をオンまたはオフに切り替えます。[CUPED][5](Controlled-experiment Using Pre-Experiment Data) は、各被験者の実験前データを使用してメトリクスの分散を低減します。
1. ファミリーワイズ誤り率を制御するには、{{< ui >}}Enable multiple testing correction{{< /ui >}}をオンに切り替えます。詳細については、[多重検定補正][6]を参照します。
   - {{< ui >}}Bayesian{{< /ui >}}メソッドを選択している場合、この設定は利用できません。

#### ディメンション分析のプロパティ {#dimensional-analysis-properties}

{{< ui >}}Properties to compute for dimensional analysis{{< /ui >}}の下で、実験者が結果のフィルタリングや比較に使用するプロパティを選択します。リストにないプロパティを追加するには、その名前を入力し、カスタムプロパティとして追加するオプションをクリックします。詳細については、[プロパティ別のメトリクスの内訳表示][7]を参照します。

{{< img src="/product_analytics/experiment/protocols/exp_protocols_additional_settings.png" alt="プロトコルの期間と追加設定のデフォルト。最小実験期間は 12 日間で、統計分析計画では逐次信頼区間法、信頼水準 95%、CUPED 計算が有効、多重検定補正が無効に設定されています。" style="width:80%;" >}}

## プロトコルを公開する{#publish-a-protocol}

実験者は公開済みのプロトコルのみを選択できます。プロトコルを公開するには: 

1. 必要な手順を完了します。フッターには{{< ui >}}Required steps complete{{< /ui >}}が表示されます。
1. {{< ui >}}Publish{{< /ui >}}をクリックします。

Datadogは、プロトコル内のメトリクス、サブジェクトタイプ、環境、およびその他の参照が依然として存在することを確認します。参照が見つからない場合、公開は失敗し、Datadogはその問題を報告します。

公開後、プロトコルは{{< ui >}}Overview{{< /ui >}}タブと{{< ui >}}Experiments{{< /ui >}}タブを備えた読み取り専用ビューで開きます。{{< ui >}}Experiments{{< /ui >}}タブには、そのプロトコルを使用する実験がリストされます。

## プロトコルから実験を作成する{#create-an-experiment-from-a-protocol}

プロトコルを新しい実験に適用するには: 

1. [{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Experiment List{{< /ui >}}][8]に移動し、{{< ui >}}Create Experiment{{< /ui >}}をクリックします。
1. {{< ui >}}Experiment name{{< /ui >}}を入力します。
1. {{< ui >}}Protocol{{< /ui >}}で、プロトコルを選択します。リストには公開済みのプロトコルのみが表示されます。フィルターフィールドを使用して、名前、説明、サブジェクトタイプ、または主要メトリクスで検索します。
   - プロトコルなしで実験を作成するには、{{< ui >}}Start from scratch{{< /ui >}}を選択します。
1. プロトコルが適用するデフォルト設定が表示されるサマリーパネルを確認します。
1. {{< ui >}}Create Draft Experiment{{< /ui >}}をクリックします。

プロトコル自体から開始することもできます。公開済みのプロトコルで、{{< ui >}}Experiments{{< /ui >}}タブを開き、{{< ui >}}Create Experiment from Protocol{{< /ui >}}をクリックします。

{{< img src="/product_analytics/experiment/protocols/exp_protocols_create_experiment.png" alt="プロトコルから開いた [Create new draft experiment](新しいドラフト実験を作成) ダイアログ。[Experiment name](実験名) フィールドと、[Pricing and promotions test](価格とプロモーションのテスト) に固定されたプロトコル選択欄のほか、プロトコルが適用する決定メトリクスと追加メトリクスのデフォルト設定を一覧表示するサマリーパネルが表示されています。" style="width:90%;" >}}

### プロトコルが適用する設定{#what-the-protocol-applies}

プロトコルから実験を作成すると、Datadogは以下の設定を適用します。

| 設定 | 実験への影響 |
| --- | --- |
| サブジェクトタイプ | 実験のランダム化単位を設定します。|
| 主要メトリクスと副次メトリクス | 実験に決定メトリクスを関連付けます。|
| メトリクスグループ | 実験に追加のメトリクスグループを関連付けます。|
| 統計分析計画 | 信頼区間法、信頼水準、CUPED、および多重検定補正を設定します。|
| 期間 | プロトコルのデフォルト値に基づいて実験の目標期間を設定し、最小期間を適用します。Datadogは、週単位で設定された最小期間を日単位に変換します。|
| ランダム化のデフォルト | 実験設定ページで、環境、ターゲティングルール、トラフィック露出を事前入力します。|
| 通知 | プロトコルの通知受信者とトリガーを実験にコピーします。|
| ディメンション分析のプロパティ | 選択したプロパティ別に結果の内訳を表示できるようにします。|

Datadog は、実験がどのプロトコルを使用しているかを記録します。これらの実験を見つけるには、実験リストで {{< ui >}}Protocol{{< /ui >}} フィルターを使用します。

[実験の計画と開始][9] に進み、フィーチャーフラグを追加して実験を開始します。

## 公開済みプロトコルの編集 {#edit-a-published-protocol}

公開済みプロトコルを変更するには: 

1. [{{< ui >}}Protocols{{< /ui >}}][1] ページからプロトコルを開きます。
1. {{< ui >}}Edit{{< /ui >}} をクリックします。
1. 設定を更新します。
1. {{< ui >}}Save Changes{{< /ui >}} をクリックするか、{{< ui >}}Cancel{{< /ui >}} をクリックして編集内容を破棄します。

変更内容は、保存後に作成される実験に適用されます。既存の実験は、作成時のプロトコル設定を保持します。

## プロトコルの管理 {#manage-protocols}

プロトコルを開き、アクションメニューを使用します。利用可能なアクションは、{{< ui >}}Duplicate protocol{{< /ui >}}、{{< ui >}}Archive protocol{{< /ui >}}、{{< ui >}}Delete protocol{{< /ui >}}です。同じアクションは、[{{< ui >}}Protocols{{< /ui >}}][1] リストの各行のアクションメニューにも {{< ui >}}Duplicate{{< /ui >}}、{{< ui >}}Archive{{< /ui >}}、{{< ui >}}Delete{{< /ui >}} として表示され、{{< ui >}}Archive{{< /ui >}} は公開済みのプロトコルにのみ表示されます。

### プロトコルの複製 {#duplicate-a-protocol}

複製すると、設定が新しいドラフトにコピーされ、そのドラフトが開かれます。Datadog はコピーにデフォルト名を割り当てます。別の名前にしたい場合は、[ステップ 1: プロトコルの詳細][12] で名前を変更します。複製は、承認済みのデザインのバリエーションが必要な場合に便利です。

### プロトコルのアーカイブ {#archive-a-protocol}

プロトコルをアーカイブすると、プロトコルピッカーから非表示になり、実験者が新しい実験でそのプロトコルを選択できなくなります。そのプロトコルを既に使用している実験は、設定を保持したまま実行が継続されます。

**注**: アーカイブは元に戻せません。

### プロトコルの削除 {#delete-a-protocol}

プロトコルを削除すると、完全に削除されます。Datadog は、削除前に確認を求めます。削除すると、その名前を再利用できるようになります。

実験で参照されているプロトコルは削除できません。代わりにアーカイブします。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/experiments/protocols
[2]: /ja/experiments/defining_metrics
[3]: /ja/experiments/concepts/subject_types
[4]: /ja/experiments/statistics/analysis_methods
[5]: /ja/experiments/statistics/cuped
[6]: /ja/experiments/statistics/multiple_testing_correction
[7]: /ja/experiments/metric_property_breakouts
[8]: https://app.datadoghq.com/product-analytics/experiments
[9]: /ja/experiments/plan_and_launch_experiments
[10]: #configure-the-protocol
[11]: /ja/account_management/rbac/permissions/#product-analytics
[12]: #step-1-protocol-details