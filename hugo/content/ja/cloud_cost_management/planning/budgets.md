---
aliases:
- /ja/cloud_cost_management/budgets/
description: Cloud Cost Management でコストの取り込みを開始したら、予算を設定し、予算に対する支出の状況を可視化します。
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/cloud-cost-management-oci
  tag: ブログ
  text: Datadog Cloud Cost Management で OCI(Oracle Cloud Infrastructure) コストを管理および最適化する
- link: https://www.datadoghq.com/blog/cloud-cost-management-budget-forecasting/
  tag: ブログ
  text: Datadog の予算予測でクラウド支出を予測および管理する
title: 予算
---
## 概要 {#overview}
予算を設定し、エンジニアリングチームが予算に対する支出の状況を可視化できるようにします。

予算は 3 種類作成できます。

- {{< ui >}}Basic{{< /ui >}}: クラウドコストを追跡するための、単一レベルのフラットな予算です。
- {{< ui >}}Hierarchical{{< /ui >}}: 組織構造を反映した方法でコストを追跡するための、親と子の2レベルの予算です。例えば、組織が多くのチームで構成される部門に分かれている場合、部門 (親) とチーム (子) のレベルで予算を立て、両方のレベルで予算の健全性を追跡できます。さらに、このオプションを使用すると、複数の予算を作成する必要がなく、単一の予算を作成できます。
- {{< ui >}}AI Spend Limits{{< /ui >}}: 各ユーザーの AI(人工知能) モデルおよびエージェントの利用料に対する日次または月次の制限です。[AI 利用限度額](#ai-spend-limits)セクションを参照してください。

## 予算を設定する {#set-up-budgets}

{{< tabs >}}
{{% tab "基本" %}}

基本予算を作成するには：

1. [**Cloud Cost > Plan > Budgets**][1] に移動するか、[API(アプリケーションプログラミングインターフェース)][2] または [Terraform][3] を使用して予算を作成します。
1. {{< ui >}}New Budget{{< /ui >}}をクリックします。
1. {{< ui >}}Basic{{< /ui >}}をクリックして、基本予算を作成します。
1. {{< ui >}}uploading a CSV{{< /ui >}}UI(ユーザーインターフェース) で提供されているテンプレートを使用して  予算情報を追加するか、{{< ui >}}enter your budget directly{{< /ui >}}以下の詳細を使用して  予算情報を追加できます。

   {{< img src="cloud_cost/budgets/budget-create-basic-1.mp4" alt="CSV(カンマ区切り値) をアップロードして予算情報を追加するか、UI 内で直接入力するかを選択します。" video="true">}}

   - {{< ui >}}Budget Name{{< /ui >}}: 予算の名前を入力します。
   - {{< ui >}}Start Date{{< /ui >}}: 予算の開始日を入力します (過去の月も指定可能です)。予算は月単位で設定されます。
   - {{< ui >}}End Date{{< /ui >}}: 予算の終了日を設定します (未来の日付も指定可能です)。
   - {{< ui >}}Provider(s){{< /ui >}}: AWS(Amazon Web Services)、Azure、Google Cloud、Oracle Cloud、またはその他の SaaS(サービスとしてのソフトウェア) (Datadog やカスタムコストを含む) の任意の組み合わせで予算を設定します。
   - {{< ui >}}Dimension to budget by{{< /ui >}}: 追跡するディメンション（チーム、サービス、環境など）を指定します。次に、予算テーブルで具体的な値を直接定義します。例えば、上位 4 チームの予算を作成するには、ディメンションとして "team" を選択し、テーブルの行として各チームを追加します。既存のタグ値を選択するか、新しいタグ値を追加して将来の支出を追跡できます。

1. テーブル内のすべての予算額を入力します。最初の月の値を残りの月に適用するには、行の最初の列に値を入力し、{{< ui >}}copy{{< /ui >}} ボタンをクリックします。

   {{< img src="cloud_cost/budgets/budget-copy-paste.png" alt="予算作成ビュー: 予算の詳細を入力します。" style="width:100%;" >}}

1. {{< ui >}}Save{{< /ui >}}をクリックします。

[1]: https://app.datadoghq.com/cost/plan/budgets
[2]: /ja/api/latest/cloud-cost-management/#create-or-update-a-budget
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/cost_budget

{{% /tab %}}

{{% tab "階層型" %}}

階層型予算を作成するには:

1. [**Cloud Cost > Plan > Budgets**][1] に移動するか、[API][2] を使用して予算を作成します。
1. {{< ui >}}New Budget{{< /ui >}}をクリックします。
1. {{< ui >}}Hierarchical{{< /ui >}}をクリックして、階層型予算を作成します。
1. 以下の説明を参考に、予算情報を入力します。

   - {{< ui >}}Budget Name{{< /ui >}}: 予算の名前を入力します。
   - {{< ui >}}Start Date{{< /ui >}}: 予算の開始日を入力します (過去の月を指定することも可能です)。予算は月単位で設定されます。
   - {{< ui >}}End Date{{< /ui >}}: 予算の終了日を設定します (未来の日付を指定することも可能です)。
   - {{< ui >}}Scope to Provider(s){{< /ui >}}: AWS、Azure、Google Cloud、Oracle Cloud、またはその他の SaaS (Datadog やカスタムコストを含む) の任意の組み合わせで予算を設定します。
   - {{< ui >}}Parent Level{{< /ui >}}: 親レベルのタグを選択します。
   - {{< ui >}}Child Level{{< /ui >}}: 子レベルのタグを選択します。
   - {{< ui >}}Dimension to budget by{{< /ui >}}: 追跡するディメンション（チーム、サービス、環境など）を指定します。次に、予算テーブルで具体的な値を直接定義します。例えば、上位 4 チームの予算を作成するには、ディメンションとして "team" を選択し、テーブルの行として各チームを追加します。既存のタグ値を選択するか、新しいタグ値を追加して将来の支出を追跡できます。

1. テーブル内のすべての予算額を入力します。最初の月の値を残りの月に適用するには、行の最初の列に値を入力し、{{< ui >}}copy{{< /ui >}} ボタンをクリックします。

   {{< img src="cloud_cost/budgets/budget-copy-paste.png" alt="予算作成ビュー: 予算の詳細を入力します。" style="width:100%;" >}}

1. {{< ui >}}Save{{< /ui >}}をクリックします。

[1]: https://app.datadoghq.com/cost/plan/budgets
[2]: /ja/api/latest/cloud-cost-management/#create-or-update-a-budget

{{% /tab %}}

{{% tab "AI 利用限度額" %}}

<div class="alert alert-info">AI 利用限度額はプレビュー版です。</div>

**注**: AI 利用限度額を作成または編集するには、`ccm_budget_write`、`monitors_write`、`workflows_write`、および `workflows_read` の権限が必要です。これらの権限がない場合、{{< ui >}}AI Spend Limits{{< /ui >}}オプションは無効になります。

AI利用限度額を作成するには：

1. [**Cloud Cost > Plan > Budgets**][1] に移動します。
1. {{< ui >}}New Budget{{< /ui >}}をクリックします。
1. {{< ui >}}AI Spend Limits{{< /ui >}}をクリックします。
1. 以下の詳細を参照して、AI 利用限度額の情報を入力します。

   - {{< ui >}}Name{{< /ui >}}: 利用限度額の名前を入力します。
   - {{< ui >}}Active period{{< /ui >}} (Cloud Cost のみ、必須): 開始月と終了月を設定します。アラートとステータスページは、この期間内の利用額のみを対象とします。
   - {{< ui >}}Limit spend for{{< /ui >}}: ユーザーごとの限度額を、日次または月次で設定します。
   - {{< ui >}}From sources{{< /ui >}}: 利用額のソースを選択します:
     - {{< ui >}}Cloud Cost{{< /ui >}}: 選択した AI プロバイダーからのコスト (`user_email` ごとにグループ化)。
     - {{< ui >}}Metrics{{< /ui >}}: 任意のメトリクスクエリ (ユーザーのメールアドレスタグごとにグループ化)。デフォルトでは、[LLM Observability][2] のコストメトリクス `ml_obs.span.llm.total.cost` が使用されます。
   - {{< ui >}}Monthly ceiling{{< /ui >}} (Cloud Cost のみ、任意): 全ユーザーの合計利用限度額を設定します。この上限は、有効期間中の各月に適用されます。
   - {{< ui >}}Alert individual{{< /ui >}}: 各ユーザーへの通知タイミングを表示します (利用額が限度額の 100% に達したとき)。これは、保存後に通知ワークフローで変更できます。
   - {{< ui >}}Slack notification{{< /ui >}}: ユーザーがダイレクトメッセージを受け取る Slack ワークスペースを選択します。

   {{< img src="cloud_cost/budgets/ai-spend-limit-create.png" alt="ユーザーごとの月額利用限度額を $3,000、ソースを Cloud Cost、Slack ワークスペースを設定して AI 利用限度額を作成するフォーム。" style="width:100%;" >}}

1. {{< ui >}}Save AI Spend Limit{{< /ui >}}をクリックします。

[1]: https://app.datadoghq.com/cost/plan/budgets
[2]: /ja/llm_observability/

{{% /tab %}}
{{< /tabs >}}

## AI 利用限度額 {#ai-spend-limits}

<div class="alert alert-info">AI 利用限度額はプレビュー版です。</div>

AI 利用限度額は、各ユーザーの AI モデルおよびエージェントの利用額が限度額に達した際に通知します。Datadog で Slack 連携が設定されていない場合や、ユーザーが Slack で見つからない場合はメールで、それ以外の場合は Slack のダイレクトメッセージでユーザーに通知されます。利用限度額を保存すると、Datadog はそれに対する [モニター][5] と [ワークフロー][6] を作成します。

各利用限度額にはステータスページがあります。[Budgets ページ][1] から利用限度額を開きます:
- Cloud Cost の限度額については、このページに合計支出と予測支出、および各ユーザーの支出、限度額、アラートが表示されます。
- メトリクス制限については、このページにモニターのステータスと、モニター、通知ワークフロー、AI(人工知能) コストダッシュボードへのリンクが表示されます。

{{< img src="cloud_cost/budgets/ai-spend-limit-status.png" alt="月次上限に対する実績コストと予測コスト、および各ユーザーの支出とステータスを表示するAI支出制限ステータスページ。" style="width:100%;" >}}

## 予算ステータスの表示{#view-budget-status}
[Budgets](予算) ページには組織のすべての予算が一覧表示され、予算作成者や超過した予算、
その他の関連情報が強調表示されます。{{< ui >}}View Performance{{< /ui >}}をクリックして予算を調査し、予算超過の原因となっている可能性のあるものを把握します。

   {{< img src="cloud_cost/budgets/budget-list-1.png" alt="すべての予算の一覧">}}

個別の予算の {{< ui >}}View Performance{{< /ui >}} ページで、左上の表示オプションを切り替えることができます:

<div class="alert alert-info">
コストメトリクスは 15 か月間保持されるため、15 か月より前の予算と実績を表示することはできません。
</div>

- {{< ui >}}current month{{< /ui >}} の予算ステータスを表示できます:

   {{< img src="cloud_cost/budgets/budget-status-month-2.png" alt="予算ステータスビュー: 当月の表示">}}

- または、{{< ui >}}entire duration (all){{< /ui >}} の予算ステータスを表示できます:

   {{< img src="cloud_cost/budgets/budget-status-all-2.png" alt="予算ステータスビュー: 予算合計の表示">}}

予算を調査するには:
1. 個別の予算ページから、上部のドロップダウンを使用して予算をフィルタリングするか、テーブル内の{{< ui >}}Apply filter{{< /ui >}}をクリックして、予算を超過しているディメンションを調査します。
   {{< img src="cloud_cost/budgets/budget-investigate-3.png" alt="ドロップダウンフィルターまたはテーブル内の [Apply Filter](フィルターを適用) を使用して、予算を超過しているディメンションを調査します。">}}
2. {{< ui >}}Copy Link{{< /ui >}}をクリックして予算を他のユーザーと共有し、予算超過の原因を把握するのに役立てます。または、予算を財務部門と共有して、予算に対する進捗状況を把握してもらいます。

## 予算の変更または削除{#modify-or-delete-a-budget}
予算を変更するには、[Budgets] ページで編集アイコンをクリックします。

{{< img src="cloud_cost/budgets/budget-edit-1.png" alt="編集アイコンをクリックして予算を編集"  style="width:70%;">}}

予算を削除するには、[Budgets] ページでゴミ箱アイコンをクリックします。

{{< img src="cloud_cost/budgets/budget-delete-2.png" alt="削除アイコンをクリックして予算を削除"  style="width:70%;">}}

## ダッシュボードへの予算の追加{#add-a-budget-to-a-dashboard}

ダッシュボードに予算を追加するには、次の2つの方法があります。

- 予算レポートを作成し、{{< ui >}}Share{{< /ui >}} > {{< ui >}}Save to dashboard{{< /ui >}}をクリックします。

  {{< img src="cloud_cost/budgets/budget-share-from-dashboard.png" alt="[Share](共有) をクリックし、[Save to dashboard](ダッシュボードに保存) を選択して、予算レポートをダッシュボードに追加"  style="width:100%;">}}

- ダッシュボードから、{{< ui >}}Budget Summary{{< /ui >}}ウィジェットを追加します。

  {{< img src="cloud_cost/budgets/budgets-widgets.png" alt="どのダッシュボードからでも、[Budget Summary](予算サマリー) ウィジェットを検索して追加"  style="width:100%;">}}

## 予算アラートの作成{#create-an-alert-for-your-budget}

実際の支出または予測支出が予算の一定割合を超えると予測された場合にアラートを発するには、[予算ベースのモニター][2]を作成します。

予算モニターは2つのしきい値をサポートしています。
- **アラートしきい値** (`Over Budget`): 必須。予算の 100%以上に設定します。
- **警告しきい値** (`At Risk`): 任意。予算が超過する前に超過のリスクについて通知を受けられるよう、アラートしきい値より低く設定します。

両方のしきい値は、予算モニターフォームから、または予算を作成・編集する際の{{< ui >}}Alert threshold{{< /ui >}}セクションから設定できます。予算のしきい値を編集すると、そのモニターも更新されます。

## 予算の予測の表示{#view-forecasts-in-budgets}

予測情報が利用可能な場合、予算カードには予測情報が自動的に表示され、各予算期間の予測コストが示されます。予測コストが予算を超えると予想される場合、予算ステータスに{{< ui >}}Projected Over{{< /ui >}}が表示され、予算超過前に対処できるようになります。

予算の詳細な予測情報を表示するには、{{< ui >}}View Performance{{< /ui >}}をクリックし、{{< ui >}}Show Forecast{{< /ui >}}を切り替えて、予測コストを実際の支出と並べて視覚化します。

[予測][3]の仕組みとデータ要件の詳細を確認します。

## 予算予測のカスタマイズ{#customize-your-budget-forecast}

Datadog は各予算に対して自動的に **Bits 予測**を生成し、過去の支出から将来のコストを予測します。計画中の製品リリース、移行、季節的な需要、廃止されたワークロードなど、Bits 予測では捉えきれない情報がある場合は、Bits 予測を独自の値で上書きできます。この上書き設定は**カスタム予測**と呼ばれます。

カスタム予測値は以下の通りです。

- `ccm_forecast_write`権限で編集可能（[権限](#permissions)を参照）。
- 当月および翌月以降の編集が可能

[階層型予算](#set-up-budgets)の場合、カスタム予測値は子レベルで編集します。親レベルには、その子レベルの合計が反映されます。

一度設定すると、カスタム値は、予算ステータスページ、[Budgets] ページの予測合計、および [予算モニター][2] において、Bits 予測よりも優先されます。

### カスタム予測値の追加または編集{#add-or-edit-custom-forecast-values}

{{< tabs >}}
{{% tab "予算を作成する際" %}}

1. [予算を設定する](#set-up-budgets)の手順に従って、予算の作成を開始します。
1. {{< ui >}}Customize Bits Forecast{{< /ui >}}をオンにして、予算列の間に予測列を表示します。各月には、{{< ui >}}Budget{{< /ui >}}列と{{< ui >}}Forecast{{< /ui >}}列が表示されます。

  {{< img src="cloud_cost/budgets/cust-fcst-during-create.png" alt="[Customize Bits Forecast](Bits 予測をカスタマイズ) を切り替えて予測列を表示" style="width:100%;">}}

1. 各予測セルには、Bits予測がグレーのプレースホルダーとして表示されます。上書きするには、ドル額を入力します。負の値は許可されていません。

   プレビューチャートは編集に合わせて更新されるため、保存前に最終的な予測を確認できます。

  {{< img src="cloud_cost/budgets/cust-fcst-during-create-table.png" alt="[Customize Bits Forecast] を切り替えて予測列を表示" style="width:100%;">}}

1. {{< ui >}}Save{{< /ui >}}をクリックします。

{{% /tab %}}
{{% tab "予算を編集する場合" %}}

1. [Budgets] ページで、予算の編集アイコンをクリックします。

   `ccm_forecast_write`権限がある場合、予測列が自動的に表示されます。各予測セルには、保存済みの上書き値が表示され、上書き値がない場合は Bits 予測がグレーのプレースホルダーとして表示されます。

1. 任意の予測セルでドル額を入力または変更します。負の値は許可されていません。
1. 上書きした値を元の自動計算された値と比較するには、{{< ui >}}Show Bits AI forecast{{< /ui >}} をオンにして、各予測列の横に読み取り専用の Bits AI 列を表示します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

[1]: https://app.datadoghq.com/cost/plan/budgets

{{% /tab %}}
{{< /tabs >}}

編集中は、各予測セルの表示がその状態を示します。

| セルの外観 | 意味 |
|---|---|
| グレーのテキスト | Bits 予測プレースホルダー: このセルには上書き設定がありません。|
| 黒のテキスト | 保存済みのカスタム予測上書き。|
| 青い枠線付きの黒のテキスト | 入力したものの、まだ保存していない上書き。|

上書きを削除するには、セルの内容を消去します。セルはグレーの Bits 予測プレースホルダーに戻ります。

<div class="alert alert-info">Datadog は最初に予算を保存し、次にカスタム予測を保存します。予算は保存されたもののカスタム予測が保存されなかった場合は、編集ページから再試行するように通知が表示されます。</div>

### カスタム予測の用途{#how-custom-forecasts-are-used}

- **予算ステータス**: 予算ステータスページおよび [Budgets] ページの予測合計には、カスタム予測が含まれます。
- **予算モニター**: [予算モニター][2]が評価される際、カスタム予測が存在する場合は、Bits予測よりもカスタム予測が優先されます。
- **CSV(カンマ区切り値) エクスポート**: 予算を CSV としてダウンロードすると、設定されているカスタム予測値が含まれます。
- **予算の削除**: 予算を削除すると、それに関連付けられているカスタム予測値も削除されます。

## 権限 {#permissions}

| アクション | 必要な権限 |
|--------|---------------------|
| 予算を表示する | `cloud_cost_management_read` |
| 予算を作成、編集、または削除する | `ccm_budget_write` |
| カスタム予測値を編集する | `ccm_forecast_write` |
| AI 支出制限を作成または編集する | `ccm_budget_write`、`monitors_write`、`workflows_write`、および `workflows_read` |

CCM (Cloud Cost Management) の権限の一覧については、[権限に関するドキュメント][4]を参照します。

## 詳細情報 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/budgets
[2]: /ja/cloud_cost_management/cost_changes/monitors/
[3]: /ja/cloud_cost_management/planning/forecasting
[4]: /ja/cloud_cost_management/setup/permissions
[5]: /ja/monitors/
[6]: /ja/actions/workflows/