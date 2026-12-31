---
aliases:
- /ja/product_analytics/experimentation/
description: Datadog Experiments を使用して、新しいエクスペリエンスや機能がビジネス成果、ユーザー行動、アプリケーションパフォーマンスに与える因果的な影響を測定します。
further_reading:
- link: https://www.datadoghq.com/blog/experiments
  tag: ブログ
  text: Datadog Experiments によるすべての製品変更のビジネスへの影響の測定
- link: https://www.datadoghq.com/blog/datadog-product-analytics
  tag: ブログ
  text: Product Analytics によるデータに基づいた設計上の意思決定
title: 実験の計画と開始
---
## 概要 {#overview}

[実験][8] を計画して開始し、新しい機能がビジネス成果、ユーザー行動、アプリケーションパフォーマンスにどのように影響するかを測定します。

## 前提条件 {#prerequisites}

<div class="alert alert-info">実験を作成して開始するには、適切な <a href="https://docs.datadoghq.com/account_management/rbac/permissions/#product-analytics">Product Analytics</a> および <a href="https://docs.datadoghq.com/account_management/rbac/permissions/#feature-flags">Feature Flags</a> の権限が必要です。</div>

開始する前に、以下が準備されていることを確認してください。

- テストする実験バリアントをデプロイおよび管理するための [機能フラグ][4]。
- 実験の結果を測定するための 1 つ以上の [実験メトリクス][2]。
- Datadog が実験をランダム化するレベルを設定するための [対象タイプ][6]。

## 実験の計画 {#plan-your-experiment}

実験に名前と仮説を付け、設定を定義します。

### 実験のドラフト作成 {#draft-your-experiment}

実験のドラフトを作成するには、以下の手順に従います。

1. Datadog Product Analytics の [{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Experiment List{{< /ui >}}][1] に移動します。
1. {{< ui >}}Create Experiment{{< /ui >}} をクリックしてダイアログを開き、{{< ui >}}Experiment name{{< /ui >}} と {{< ui >}}Hypothesis{{< /ui >}} を入力します。
1. {{< ui >}}Create Draft Experiment{{< /ui >}} をクリックして実験のセットアップページを開き、[実験をセットアップする](#set-up-your-experiment) に進みます。

{{< img src="/product_analytics/experiment/exp_plan_launch_create_experiment.png" alt="実験名が [New Product Photos Experiment](新しい製品写真の実験) で、高解像度の製品写真がカートへの追加のコンバージョン率を高めるという仮説が入力され、[Create Draft Experiment](実験のドラフトを作成) ボタンが強調表示された [Create new draft experiment](新しい実験のドラフトを作成) ダイアログ。" style="width:80%;" >}}

機能フラグの詳細ページから直接実験を作成することもできます。

1. [{{< ui >}}Feature Flags{{< /ui >}}][7] ページに移動し、{{< ui >}}Overview{{< /ui >}} タブを選択します。
1. 実験に使用する機能フラグを選択して、その詳細ページを開きます。
1. {{< ui >}}Targeting rules & rollouts{{< /ui >}} セクションで、{{< ui >}}Create New Experiment{{< /ui >}} をクリックしてダイアログを開きます。
1. ダイアログで、{{< ui >}}Create Experiment{{< /ui >}} をクリックして実験のセットアップページを開きます。
1. 実験セットアップページで、Datadog は機能フラグの名前を {{< ui >}}Experiment name{{< /ui >}} に自動入力します。必要に応じて編集します。
1. {{< ui >}}Hypothesis{{< /ui >}} を入力し、[実験をセットアップする](#set-up-your-experiment) に進みます。

{{< img src="/product_analytics/experiment/exp_plan_launch_ff_new_experiment.png" alt="[new_product_photos] という名前の機能フラグの詳細ページ。ターゲティングルール、コントロールバリアントとトリートメントバリアントに 50/50 で振り分けるロールアウトが表示され、下部の [Create New Experiment](新しい実験を作成) ボタンが強調表示されています。" style="width:80%;" >}}

### 実験のセットアップ {#set-up-your-experiment}

実験を作成した後、メトリクス、機能フラグ、およびランダム化設定を定義します。

#### 判定メトリクスの設定 {#set-decision-metrics}

実験の結果を測定するメトリクスを定義するには、次の手順を実行します。

1. {{< ui >}}Calculate metrics by{{< /ui >}} ドロップダウンを使用して、対象タイプを選択します。
   - カスタム対象タイプを定義するには、ドロップダウンから {{< ui >}}Create subject type{{< /ui >}} を選択します。
1. {{< ui >}}Primary metric{{< /ui >}} ボタンをクリックして、ピッカーを開きます。
   1. 測定する結果の主要メトリクスを選択します。
   1. (オプション) {{< ui >}}Certified{{< /ui >}} または {{< ui >}}Non-certified{{< /ui >}} タブをクリックして、リストをフィルタリングします。
   1. (オプション) {{< ui >}}Create Metric{{< /ui >}} をクリックして、新しいメトリクスを定義します。セットアップ手順については、[実験メトリクスの作成][2] を参照してください。
1. (オプション) {{< ui >}}Secondary metrics{{< /ui >}} ボタンをクリックして、パフォーマンス、エンゲージメント、収益など、実験が他の領域に与える意図しない影響を監視するガードレールメトリクスを追加します。
1. [サンプルサイズの計算 (オプション)](#run-a-sample-size-calculation-optional) に進むか、[機能フラグの追加](#add-a-feature-flag) に進みます。

{{< img src="/product_analytics/experiment/exp_plan_launch_decision_metric.png" alt="[Decision metrics](判定メトリクス) セクションが表示された実験設定ページ。[Calculate metrics by](メトリクスの集計対象) ドロップダウンは [User (@usr.id)](ユーザー (@usr.id)) に、プライマリメトリクスは [Add to Cart Conversion](カートへの追加のコンバージョン) に設定され、[Secondary metrics](セカンダリメトリクス) セクションも表示されています。" style="width:80%;" >}}

#### サンプルサイズの計算 (オプション) {#run-a-sample-size-calculation-optional}

サンプルサイズ計算ツールは、意味のある効果を検出するために必要なユーザー数と期間を推定します。ユーザーを実験に割り当てるイベントであるエントリーポイントを選択すると、Datadog はそのイベントへのトラフィック量を使用して推定値を生成します。

計算を実行するには、

1. {{< ui >}}Run a sample size calculation (optional){{< /ui >}} セクションで、**サンプルサイズ計算ツール** リンクをクリックしてサイドパネルを開きます。
1. {{< ui >}}Calculation details{{< /ui >}} を展開します。プライマリメトリクスとセカンダリメトリクスが {{< ui >}}Metrics{{< /ui >}} の下に表示されます。
1. {{< ui >}}Entry point{{< /ui >}} ドロップダウンを使用して、チェックアウトページの表示やカートへの追加ボタンのクリックなど、ユーザーを実験に割り当てるイベントを選択します。Datadog はこのイベントを使用してトラフィック量を推定します。
1. (オプション) {{< ui >}}Filter entry point{{< /ui >}} で、エントリーポイントの対象ユーザーを絞り込みます。
   1. {{< ui >}}\+ Filter{{< /ui >}} をクリックし、ピッカーからプロパティを選択します。必要なプロパティが表示されない場合は、{{< ui >}}Custom property{{< /ui >}} フィールドにプロパティ名を入力し、{{< ui >}}Add{{< /ui >}} をクリックします。
   1. 表示されたフィルター行で、必要に応じて演算子を変更し、ドロップダウンから値を選択します。
   1. (オプション) {{< ui >}}\+ Filter{{< /ui >}} をクリックして行を追加します。行の間にあるドロップダウンを使用して {{< ui >}}or{{< /ui >}} または {{< ui >}}and{{< /ui >}} を選択し、フィルターの組み合わせ方法を設定します。
1. {{< ui >}}Number of variants{{< /ui >}} と {{< ui >}}Traffic exposure{{< /ui >}} を設定します。
1. {{< ui >}}Additional inputs{{< /ui >}} を展開し、統計的な {{< ui >}}Power{{< /ui >}} を選択して、{{< ui >}}Target experiment duration{{< /ui >}} を週単位で入力します。
   - {{< ui >}}Target experiment duration{{< /ui >}} の値は 1 または偶数である必要があります。これは、計算ツールが 1、2、4、6、8 週間の間隔で MDE (最小検出効果) の値と予想ユーザー数を推定するためです。
1. {{< ui >}}Run Calculation{{< /ui >}} をクリックして、メトリクスの **[最小検出効果 (MDE)][3] の経時的な推定値** を確認します。
1. サイドパネルを閉じ、[機能フラグの追加](#add-a-feature-flag) に進みます。

{{< img src="/product_analytics/experiment/exp_plan_launch_sample_size.png" alt="サンプルサイズ計算ツールのサイドパネル。計算の詳細が表示され、プライマリメトリクスは [Add to Cart Conversion]、セカンダリメトリクス (ガードレール) は [Number of cart views](カートの表示回数)、エントリーポイントは [ADD TO CART](カートに追加) のクリックに設定されています。また、トラフィックへの露出率が 100% の 2 つのバリアントと、検出力および目標実験期間の追加入力欄も表示されています。" style="width:80%;" >}}

#### 機能フラグの追加 {#add-a-feature-flag}

Datadog が実験バリアント間でトラフィックを分割する方法を制御する機能フラグを追加するには: 

1. {{< ui >}}Feature flag{{< /ui >}} セクションで、{{< ui >}}Add a feature flag{{< /ui >}} ボタンをクリックしてピッカーを開きます。
1. 実験用の機能フラグを選択します。
   - 機能フラグを作成していない場合は、{{< ui >}}Create New Feature Flag{{< /ui >}} をクリックします。設定手順については、[Create your first feature flag][9]を参照します。
1. [ランダム化の設定](#configure-randomization)に進みます。

{{< img src="/product_analytics/experiment/exp_plan_launch_add_ff.png" alt="作成日順に並んだ利用可能なフラグの一覧を示すフィーチャーフラグピッカー。new_product_photos が選択され、フラグキー new-product-photos、タイプ Boolean などの詳細と、下部の [Create New Feature Flag](新しいフィーチャーフラグを作成) リンクが表示されています。" style="width:80%;" >}}

#### ランダム化の設定{#configure-randomization}

ユーザーを無作為に割り当て、実験のバリアント間でトラフィックを分割します。

フィーチャーフラグを選択すると、Datadog はフラグの設定に基づいてランダム化設定を事前入力します。

<div class="alert alert-info">ここで構成するランダム化設定は、実験を開始した後に次の効果をもたらします。<br><br><ul><li>Datadog は、選択したフィーチャーフラグにターゲティングルールを追加します。</li><li>複数の実験で同じフラグを共有している場合、Datadog はフラグのターゲティングルールの順序に基づいてトラフィックを評価します。実験を開始する前に、確認ダイアログでターゲティングルールの順序を変更できます。</li></ul></div>

ランダム化を構成するには:

1. ドロップダウンから実験の{{< ui >}}Environment{{< /ui >}}を選択します。
1. {{< ui >}}Targeting rules{{< /ui >}}の下で、[評価コンテキスト][10]に設定したカスタム属性(ユーザーロールやサブスクリプションティアなど)に基づいてユーザーをターゲットにするフィルターを構成します。
   1. {{< ui >}}Add Filter{{< /ui >}}をクリックします。`IF`行について、属性と値を入力し、ドロップダウンから演算子を選択します。
   1. (オプション) ターゲティングルールを絞り込みます:
      - 同じフィルター内に`AND`行を追加するには、{{< ui >}}Add Condition{{< /ui >}}をクリックします。
      - `OR`で結合された別のフィルターを追加するには、{{< ui >}}Add Filter{{< /ui >}}をクリックします。
1. {{< ui >}}Variants{{< /ui >}}の下で、{{< ui >}}Randomize users and split traffic{{< /ui >}}ドロップダウンを使用して{{< ui >}}Equally (recommended){{< /ui >}}または{{< ui >}}Custom{{< /ui >}}を選択します。これにより、Datadog がバリアント間でトラフィックをどのように分割するかが設定されます。各ユーザーには、実験期間中、割り当てられたバリアントのみが表示されます。
   - {{< ui >}}Custom{{< /ui >}}を選択した場合は、各バリアントのパーセンテージを入力します。パーセンテージの合計は 100% にする必要があります。
1. {{< ui >}}Traffic exposure{{< /ui >}}の下で、実験に含めるターゲティングルールに一致するユーザーの割合を設定します。
1. (オプション) [段階的なロールアウトのスケジュール設定](#schedule-a-staged-rollout)、[追加設定の構成](#additional-configs)、またはその両方を行います。
1. 実験の構成後、[実験の開始](#launch-your-experiment)に進みます。

{{< img src="/product_analytics/experiment/exp_plan_launch_randomization_section.png" alt="環境が prod に設定されたランダム化セクション。OR で結合された 2 つのターゲティングルールフィルター(それぞれに IF 条件と AND 条件、および [Add Condition](条件を追加) ボタンが含まれます)、その下の [Add Filter](フィルターを追加) ボタン、Control (true) と Treatment (false) のバリアント間の 50/50 の均等な分割、および [Add Rollout Steps](ロールアウトステップを追加) オプションを備え、対象トラフィックの 100% に設定されたトラフィック露出。" style="width:80%;" >}}

{{% collapse-content title="追加の構成設定(オプション)" level="h4" expanded=false id="additional-configs" %}}

##### 段階的なロールアウトのスケジュール設定{#schedule-a-staged-rollout}

実験トラフィックをすべてのユーザーに一度に公開するのではなく、段階的に増やすには:

1. {{< ui >}}Randomization{{< /ui >}}セクションで、{{< ui >}}Add Rollout Steps{{< /ui >}}をクリックし、ドロップダウンからプリセットのステップ構成を選択します(例: 5% から 100% までの 3 ステップ)。
1. 必要に応じて、各ステップの{{< ui >}}Traffic exposure{{< /ui >}}パーセンテージを調整します。
1. {{< ui >}}Scheduled rollout by holding between steps for{{< /ui >}}の横にある 2 つのドロップダウンを使用して、数値と時間単位を選択します(例: {{< ui >}}1{{< /ui >}}と {{< ui >}}days{{< /ui >}})。これにより、次のステップに進むまでの各ステップの実行時間が設定されます。

各ロールアウトステップで、Datadog は対象ユーザーから一定の割合を抽出し、実験に含めます。サンプルの対象外となったユーザーには引き続きデフォルト(コントロール)のエクスペリエンスが表示されますが、Datadog はそれらのユーザーを実験結果に含めません。

##### 通知の設定{#set-notifications}

実験の進行に合わせて、適切な担当者に通知をルーティングします。

{{< ui >}}Notifications{{< /ui >}}セクションで、{{< ui >}}Recipients{{< /ui >}}ドロップダウンを使用して、実験結果が統計的有意性に達した場合や Datadog が問題を検出した場合など、実験のライフサイクルイベントに関する通知の受信者を選択します。

##### 統計分析プランの選択{#choose-a-statistical-analysis-plan}

Datadog が実験の統計的有意性を計算する方法を設定します。手法の選択に関するガイダンスについては、[Analysis Methods][11]を参照してください。

実験を作成すると、Datadog は組織のデフォルトの統計分析設定をコピーします。組織がデフォルト設定を構成している場合、{{< ui >}}COMPANY DEFAULT{{< /ui >}}バッジが表示されます。組織のデフォルト設定を後から変更した場合、その変更は新たに作成される実験にのみ適用され、既存の実験には影響しません。

統計分析プランを変更するには:

1. {{< ui >}}Statistical analysis plan{{< /ui >}}セクションを展開します。
1. {{< ui >}}Confidence interval method{{< /ui >}}ドロップダウンから手法を選択します。
   - {{< ui >}}Bayesian{{< /ui >}}を選択した場合は、ドロップダウンから{{< ui >}}Standard Deviation of Prior{{< /ui >}}を選択します。
1. {{< ui >}}Confidence level{{< /ui >}}ドロップダウンから割合を選択します。
1. [CUPED][12]を無効にするには、{{< ui >}}CUPED calculation{{< /ui >}}をオフに切り替えます。CUPED はデフォルトで有効になっており、各被験者の実験前のデータを使用してメトリクスの分散を抑え、実験の感度を向上させます。
1. ファミリーワイズ誤り率を制御するには、{{< ui >}}Multiple testing correction{{< /ui >}}をオンに切り替えます。この設定では、複数のメトリクスとトリートメントバリアントの比較に対して調整を行い、より保守的な結果を得られます。詳細については、[多重比較補正][13]を参照してください。
   - {{< ui >}}Bayesian{{< /ui >}}手法を使用している場合、この設定は利用できません。
1. {{< ui >}}Reset to Default{{< /ui >}}をクリックすると、実験作成時にコピーされた統計分析のデフォルト設定(その時点で有効な会社全体のデフォルト設定を含む)が復元されます。

##### 分割基準となる探索ディメンションの追加{#add-split-by-exploration-dimensions}

[評価コンテキスト][10]のプロパティ(属性とも呼ばれます)で実験結果をセグメント化します。

分割ディメンションを設定するには:

1. {{< ui >}}Split-by exploration dimensions{{< /ui >}}セクションを展開します。
1. {{< ui >}}Properties to compute for dimensional analysis{{< /ui >}}ドロップダウンからプロパティを選択します。利用可能なプロパティには`context.`プレフィックスが付いています。
1. 必要なプロパティが表示されない場合:
   1. ドロップダウンフィールドにプロパティ名を入力し、`context.`をプレフィックスとして付けます(例: `context.team`)。次に、{{< ui >}}Add custom property{{< /ui >}}をクリックして{{< ui >}}Split-by exploration dimensions{{< /ui >}}ダイアログを開きます。
   1. {{< ui >}}Column Name{{< /ui >}}が入力したプロパティ名と一致していることを確認します。
   1. ドロップダウンからプロパティ{{< ui >}}Type{{< /ui >}}を選択します。
   1. {{< ui >}}Save{{< /ui >}}をクリックします。カスタムプロパティが{{< ui >}}Properties to compute for dimensional analysis{{< /ui >}}ドロップダウンに表示されます。

{{% /collapse-content %}}

## 実験の開始{#launch-your-experiment}

実験を開始する前に、その実験が[ホールドアウト][15]に属しているかどうかを確認してください。グローバルホールドアウトは、対象となる実験を自動的に追加します。実験がドラフトの状態である間に、選択的ホールドアウトに追加します。勝利したバリアントのロールアウトが完了するまで、両方のホールドアウトグループはコントロールエクスペリエンスを受け取ります。

フラグまたは環境に承認が必要な場合は、[実験の承認][14]に従って設定をレビュー用に提出します。リクエストの提出や承認を行っても、適用しなければ実験は開始されません。権限を持つユーザーが適用する必要があります。以下の手順は、承認を必要としない実験に適用されます。

実験を開始するには:

1. [{{< ui >}}Start Experiment{{< /ui >}}] をクリックして、[{{< ui >}}Confirm starting the experiment{{< /ui >}}] ダイアログを開きます。
1. ダイアログで、環境、フィーチャーフラグ、およびフラグのターゲティングルールが正確であることを確認します。
   - 複数の実験で同じフラグを共有している場合は、各ターゲティングルールの上下矢印を使用して順序を変更します。
1. [{{< ui >}}Start Experiment & Enable Flag{{< /ui >}}] をクリックして実験を開始します。

実験を開始すると、[{{< ui >}}Flag & Exposures{{< /ui >}}] ページが開きます。設定が有効になっていることの確認:
- {{< ui >}}Exposure balance check{{< /ui >}}を確認し、バリアントが設定した割合で分割されていることを確認します。
- [{{< ui >}}View Exposures Log{{< /ui >}}] をクリックして、実験へのユーザーの参加状況をリアルタイムで監視します。

データを確認するには、[実験結果の読み方][5]を参照してください。

##  参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/experiments
[2]: /ja/experiments/defining_metrics
[3]: /ja/experiments/statistics/minimum_detectable_effect
[4]: /ja/getting_started/feature_flags
[5]: /ja/experiments/reading_results
[6]: https://app.datadoghq.com/product-analytics/experiments/settings/subject-types
[7]: https://app.datadoghq.com/feature-flags
[8]: /ja/experiments/
[9]: /ja/getting_started/feature_flags/#create-your-first-feature-flag
[10]: https://docs.datadoghq.com/ja/feature_flags/client#context-attribute-requirements
[11]: /ja/experiments/statistics/analysis_methods
[12]: /ja/experiments/statistics/cuped
[13]: /ja/experiments/statistics/multiple_testing_correction
[14]: /ja/experiments/approvals/
[15]: /ja/experiments/holdouts/