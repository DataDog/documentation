---
aliases:
- /ja/cloud_cost_management/budgets/
description: Cloud Cost Management でコストの取り込みを開始したら、予算を設定し、予算に対する支出状況を可視化します。
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/cloud-cost-management-oci
  tag: ブログ
  text: Datadog Cloud Cost Management で OCI コストを管理および最適化する
- link: https://www.datadoghq.com/blog/cloud-cost-management-budget-forecasting/
  tag: ブログ
  text: Datadog の予算予測でクラウド支出を予測および管理する
title: 予算
---
## 概要 {#overview}
予算を設定し、エンジニアリングチームが予算に対する支出状況を可視化できるようにします。

作成できる予算には 3 つのタイプがあります。

- {{< ui >}}Basic{{< /ui >}}: クラウドコストを追跡するための、フラットな単一レベルの予算です。
- {{< ui >}}Hierarchical{{< /ui >}}: 組織構造を反映した方法でコストを追跡するための、親と子の 2 レベルの予算です。例えば、組織が多くのチームで構成される部門に分かれている場合、部門（親）とチーム（子）のレベルで予算を立て、両方のレベルで予算の健全性を追跡できます。さらに、このオプションを使用すると、複数の予算を作成する必要がなく、単一の予算を作成できます。
- {{< ui >}}AI Spend Limits{{< /ui >}}: 各ユーザーの AI モデルとエージェントの利用額に対する日次または月次の上限です。[AI 利用上限](#ai-spend-limits)セクションを参照してください。

## 予算の設定 {#set-up-budgets}

{{< tabs >}}
{{% tab "基本" %}}

基本予算を作成するには: 

1. [**Cloud Cost > Plan > Budgets**][1] に移動するか、[API][2] または [Terraform][3] を使用して予算を作成します。
1. {{< ui >}}New Budget{{< /ui >}}をクリックします。
1. {{< ui >}}Basic{{< /ui >}}をクリックして、基本予算を作成します。
1. UI に用意されたテンプレートを使用して {{< ui >}}uploading a CSV{{< /ui >}} するか、以下の詳細に従って {{< ui >}}enter your budget directly{{< /ui >}} して、予算情報を追加できます。

   {{< img src="cloud_cost/budgets/budget-create-basic-1.mp4" alt="CSV をアップロードして予算情報を追加するか、UI 内で直接入力するかを選択します。" video="true">}}

   - {{< ui >}}Budget Name{{< /ui >}}: 予算の名前を入力します。
   - {{< ui >}}Start Date{{< /ui >}}: 予算の開始日を入力します(過去の月も指定できます)。予算は月単位で設定されます。
   - {{< ui >}}End Date{{< /ui >}}: 予算の終了日を設定します(将来の日付も指定できます)。
   - {{< ui >}}Provider(s){{< /ui >}}: AWS、Azure、Google Cloud、Oracle Cloud、またはその他の SaaS (Datadog やカスタムコストを含む)の任意の組み合わせで予算を設定します。
   - {{< ui >}}Dimension to budget by{{< /ui >}}: 追跡するディメンション（チーム、サービス、環境など）を指定します。次に、予算テーブルで具体的な値を直接定義します。例えば、上位 4 チームの予算を作成するには、ディメンションとして「team」を選択し、テーブルの行として各チームを追加します。既存のタグ値を選択するか、新しいタグ値を追加して将来の支出を追跡できます。

1. テーブル内のすべての予算を入力します。最初の月の値を残りの月に適用するには、行の最初の列に値を入力し、{{< ui >}}copy{{< /ui >}} ボタンをクリックします。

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
1. 階層型予算を作成するには、{{< ui >}}Hierarchical{{< /ui >}}をクリックします。
1. 以下の説明に従って予算情報を入力します。

   - {{< ui >}}Budget Name{{< /ui >}}: 予算の名前を入力します。
   - {{< ui >}}Start Date{{< /ui >}}: 予算の開始日を入力します(過去の月も指定できます)。予算は月単位で設定されます。
   - {{< ui >}}End Date{{< /ui >}}: 予算の終了日を設定します(将来の日付も指定できます)。
   - {{< ui >}}Scope to Provider(s){{< /ui >}}: AWS、Azure、Google Cloud、Oracle Cloud、またはその他の SaaS (Datadog やカスタムコストを含む)の任意の組み合わせで予算を設定します。
   - {{< ui >}}Parent Level{{< /ui >}}: 親レベルのタグを選択します。
   - {{< ui >}}Child Level{{< /ui >}}: 子レベルのタグを選択します。
   - {{< ui >}}Dimension to budget by{{< /ui >}}: 追跡するディメンション（チーム、サービス、環境など）を指定します。次に、予算テーブルで具体的な値を直接定義します。例えば、上位 4 チームの予算を作成するには、ディメンションとして「team」を選択し、テーブルの行として各チームを追加します。既存のタグ値を選択するか、新しいタグ値を追加して将来の支出を追跡できます。

1. テーブル内のすべての予算を入力します。最初の月の値を残りの月に適用するには、行の最初の列に値を入力し、{{< ui >}}copy{{< /ui >}} ボタンをクリックします。

   {{< img src="cloud_cost/budgets/budget-copy-paste.png" alt="予算作成ビュー：予算の詳細を入力します。" style="width:100%;" >}}

1. {{< ui >}}Save{{< /ui >}}をクリックします。

[1]: https://app.datadoghq.com/cost/plan/budgets
[2]: /ja/api/latest/cloud-cost-management/#create-or-update-a-budget

{{% /tab %}}

{{% tab "AI 利用上限" %}}

<div class="alert alert-info">AI 利用上限はプレビュー版です。</div>

**注記**: AI 利用上限を作成または編集するには、`ccm_budget_write`、`monitors_write`、`workflows_write`、`workflows_read` の権限が必要です。これらの権限がない場合、{{< ui >}}AI Spend Limits{{< /ui >}}オプションは無効になります。

AI 利用上限を作成するには: 

1. [**Cloud Cost > Plan > Budgets**][1] に移動します。
1. {{< ui >}}New Budget{{< /ui >}}をクリックします。
1. {{< ui >}}AI Spend Limits{{< /ui >}}をクリックします。
1. 以下の項目に従って、利用上限の情報を入力します。

   - {{< ui >}}Name{{< /ui >}}: 利用上限の名前を入力します。
   - {{< ui >}}Active period{{< /ui >}} (Cloud Cost のみ、必須): 開始月と終了月を設定します。アラートと [Status] ページは、この期間内の利用額のみを対象とします。
   - {{< ui >}}Limit spend for{{< /ui >}}: ユーザーごとの上限を、1 日単位または 1 か月単位で設定します。
   - {{< ui >}}From sources{{< /ui >}}: 利用額のソースを選択します: 
     - {{< ui >}}Cloud Cost{{< /ui >}}: 選択した AI プロバイダーのコストを、`user_email` ごとにグループ化したものです。
     - {{< ui >}}Metrics{{< /ui >}}: 任意のメトリッククエリを、ユーザーのメールアドレスタグごとにグループ化したものです。デフォルトでは、[LLM Observability][2]のコストメトリック`ml_obs.span.llm.total.cost`が設定されています。
   - {{< ui >}}Monthly ceiling{{< /ui >}} (Cloud Cost のみ、任意): 全ユーザーの合計上限を設定します。この上限は、有効期間中の各月に適用されます。
   - {{< ui >}}Alert individual{{< /ui >}}: 各ユーザーの利用額が上限の 100% に達したときに通知されることを示します。これは、保存後に通知ワークフローで変更できます。
   - {{< ui >}}Slack notification{{< /ui >}}: ユーザーがダイレクトメッセージを受け取る Slack ワークスペースを選択します。

   {{< img src="cloud_cost/budgets/ai-spend-limit-create.png" alt="ユーザーごとの月額上限が $3,000、ソースが Cloud Cost、Slack ワークスペースが設定された AI 利用上限を作成するフォームです。" style="width:100%;" >}}

1. {{< ui >}}Save AI Spend Limit{{< /ui >}}をクリックします。

[1]: https://app.datadoghq.com/cost/plan/budgets
[2]: /ja/llm_observability/

{{% /tab %}}
{{< /tabs >}}

## AI 利用上限{#ai-spend-limits}

<div class="alert alert-info">AI 利用上限はプレビュー版です。</div>

AI 利用上限は、各ユーザーの AI モデルとエージェントの利用額が上限に達したときに通知します。ユーザーには Slack のダイレクトメッセージが送信されますが、Datadog で Slack 連携が設定されていない場合、またはユーザーが Slack で見つからない場合は、メールが送信されます。利用上限を保存すると、Datadog はその利用上限のために [モニター][5] と [ワークフロー][6] を作成します。

各利用上限にはステータスページがあります。[予算ページ][1] から利用上限を開きます: 
- Cloud Cost の上限については、このページに合計利用額と予測利用額、および各ユーザーの利用額、上限、アラートが表示されます。
- メトリクス制限の場合、ページにはモニターのステータスと、モニター、通知ワークフロー、AIコストダッシュボードへのリンクが表示されます。

{{< img src="cloud_cost/budgets/ai-spend-limit-status.png" alt="月間上限に対する実績コストと予測コスト、および各ユーザーの支出とステータスを示すAI利用限度額ステータスページ。" style="width:100%;" >}}

## [View budget status](予算ステータスを表示) {#view-budget-status}
[Budgets page][1] には、組織のすべての予算が一覧表示され、予算の作成者や超過した予算、
その他の関連情報が強調表示されます。{{< ui >}}View Performance{{< /ui >}}をクリックして予算を調査し、予算超過の原因となっている可能性のあるものを把握します。

   {{< img src="cloud_cost/budgets/budget-list-1.png" alt="すべての予算の一覧">}}

個別の予算の{{< ui >}}View Performance{{< /ui >}}ページから、左上の表示オプションを切り替えることができます。

<div class="alert alert-info">
コストメトリクスは 15 か月間保持されるため、15 か月より前の予算と実績を比較することはできません。
</div>

- {{< ui >}}current month{{< /ui >}}の予算ステータスを表示できます。

   {{< img src="cloud_cost/budgets/budget-status-month-2.png" alt="予算ステータスビュー: 当月の表示">}}

- または、{{< ui >}}entire duration (all){{< /ui >}}の予算ステータスを表示できます。

   {{< img src="cloud_cost/budgets/budget-status-all-2.png" alt="予算ステータスビュー: 合計予算の表示">}}

予算を調査するには: 
1. 個別の予算ページから、上部のドロップダウンを使用して予算をフィルタリングするか、テーブル内の{{< ui >}}Apply filter{{< /ui >}}をクリックして、予算を超過しているディメンションを調査します。
   {{< img src="cloud_cost/budgets/budget-investigate-3.png" alt="テーブルのドロップダウンフィルターまたは [Apply Filter](フィルターを適用) オプションを使用して、予算超過のディメンションを調査します。">}}
2. {{< ui >}}Copy Link{{< /ui >}}をクリックして予算を他のユーザーと共有し、予算超過の原因を把握できるようにします。または、予算を財務部門と共有して、予算に対する進捗状況を把握できるようにします。

## 予算の変更または削除 {#modify-or-delete-a-budget}
予算を変更するには、[Budgets](予算) ページで編集アイコンをクリックします。

{{< img src="cloud_cost/budgets/budget-edit-1.png" alt="予算を編集するための編集アイコンのクリック"  style="width:70%;">}}

予算を削除するには、[Budgets] ページでゴミ箱アイコンをクリックします。

{{< img src="cloud_cost/budgets/budget-delete-2.png" alt="予算を削除するための削除アイコンのクリック"  style="width:70%;">}}

## ダッシュボードへの予算の追加 {#add-a-budget-to-a-dashboard}

予算をダッシュボードに追加するには、次の 2 つの方法があります。

- 予算レポートを作成し、{{< ui >}}Share{{< /ui >}} > {{< ui >}}Save to dashboard{{< /ui >}}をクリックします。

  {{< img src="cloud_cost/budgets/budget-share-from-dashboard.png" alt="[Share](共有) をクリックして [Save to dashboard](ダッシュボードに保存) を選択し、予算レポートをダッシュボードに追加します。"  style="width:100%;">}}

- ダッシュボードから、{{< ui >}}Budget Summary{{< /ui >}}ウィジェットを追加します。

  {{< img src="cloud_cost/budgets/budgets-widgets.png" alt="任意のダッシュボードで [Budget Summary](予算サマリー) ウィジェットを検索して追加します。"  style="width:100%;">}}

## 予算のアラートの作成 {#create-an-alert-for-your-budget}

実際の支出または予測支出が予算の一定割合を超えると予想される場合に通知する[予算ベースのモニター][2]を作成します。

## 予算の予測の表示 {#view-forecasts-in-budgets}

予算カードには、利用可能な場合に予測情報が自動的に表示され、各予算期間の予測コストが示されます。予測コストが予算を超えると予想される場合、予算ステータスに{{< ui >}}Projected Over{{< /ui >}}と表示され、予算超過になる前に対策を講じることができます。

予算の詳細な予測情報を表示するには、{{< ui >}}View Performance{{< /ui >}}をクリックし、{{< ui >}}Show Forecast{{< /ui >}}を切り替えて、実際の支出と並べて予測コストを可視化します。

[予測][3]の仕組みとデータ要件の詳細をご覧ください。

## 予算予測のカスタマイズ {#customize-your-budget-forecast}

Datadog は各予算に対して **Bits 予測**を自動的に生成し、過去の支出から将来のコストを予測します。製品の計画的なリリース、移行、季節的な需要、廃止されたワークロードなど、Bits 予測では把握できない情報がある場合は、独自の値で上書きできます。この上書きは**カスタム予測**と呼ばれます。

カスタム予測値は以下の通りです。

- `ccm_forecast_write`権限で編集可能([権限](#permissions)を参照)
- 当月および将来の月について編集可能。

[階層型予算](#set-up-budgets)の場合、カスタム予測値は子レベルで編集します。親レベルには、その子レベルの合計が反映されます。

設定すると、予算ステータスページ、[Budgets] ページの予測合計、および[予算モニター][2]では、カスタム値が Bits 予測よりも優先されます。

### カスタム予測値の追加または編集 {#add-or-edit-custom-forecast-values}

{{< tabs >}}
{{% tab "予算を作成する際" %}}

1. 予算の作成を開始するには、[予算の設定](#set-up-budgets)の手順に従います。
1. {{< ui >}}Customize Bits Forecast{{< /ui >}}を切り替えて、予算列の間に予測列を表示します。各月には、{{< ui >}}Budget{{< /ui >}}列と{{< ui >}}Forecast{{< /ui >}}列が表示されます。

  {{< img src="cloud_cost/budgets/cust-fcst-during-create.png" alt="[Customize Bits Forecast](Bits 予測をカスタマイズ) の切り替えによる予測列の表示" style="width:100%;">}}

1. 各予測セルには、Bits予測がグレーのプレースホルダーとして表示されます。上書きするには、ドル建ての金額を入力します。負の値は許可されていません。

   プレビューチャートは編集に合わせて更新されるため、保存前に最終的な予測を確認できます。

  {{< img src="cloud_cost/budgets/cust-fcst-during-create-table.png" alt="[Customize Bits Forecast] の切り替えによる予測列の表示" style="width:100%;">}}

1. {{< ui >}}Save{{< /ui >}}をクリックします。

{{% /tab %}}
{{% tab "予算を編集する場合" %}}

1. [Budgets page][1] で、予算の編集アイコンをクリックします。

   `ccm_forecast_write`権限がある場合、予測列が自動的に表示されます。各予測セルには、保存済みの上書き値、または上書き値がない場合はグレーのプレースホルダーとしてBits予測が表示されます。

1. 任意の予測セルにドル建ての金額を入力するか、既存の金額を変更します。負の値は許可されていません。
1. 上書きを元の自動値と比較するには、{{< ui >}}Show Bits AI forecast{{< /ui >}}を切り替えて、各予測列の横に読み取り専用のBits AI列を表示します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

[1]: https://app.datadoghq.com/cost/plan/budgets

{{% /tab %}}
{{< /tabs >}}

編集中の各予測セルの外観は、その状態を示しています。

| セルの外観 | 意味 |
|---|---|
| 灰色のテキスト | Bits 予測のプレースホルダー: このセルには上書き値が設定されていません。|
| 黒色のテキスト | 保存済みのカスタム予測値。|
| 青い枠線付きの黒色のテキスト | 入力済みで、まだ保存されていない上書き値。|

上書き値を削除するには、セルの内容を消去します。セルは灰色のBits予測プレースホルダーに戻ります。

<div class="alert alert-info">Datadogはまず予算を保存し、次にカスタム予測を保存します。予算は保存されたもののカスタム予測が保存されなかった場合、編集ページから再試行するよう通知が表示されます。</div>

### カスタム予測の使用方法 {#how-custom-forecasts-are-used}

- **予算ステータス**: 予算ステータスページと [Budgets] ページの予測合計には、カスタム予測が含まれます。
- **予算モニター**: [予算モニター][2]が評価を行う際、カスタム予測がある場合は Bits 予測よりも優先されます。
- **CSV(カンマ区切り値) エクスポート**: 予算を CSV としてダウンロードすると、設定済みのカスタム予測値も含まれます。
- **予算の削除**: 予算を削除すると、関連付けられたカスタム予測値も削除されます。

## 権限 {#permissions}

| アクション | 必要な権限 |
|--------|---------------------|
| 予算の表示 | `cloud_cost_management_read` |
| 予算の作成、編集、削除 | `ccm_budget_write` |
| カスタム予測値の編集 | `ccm_forecast_write` |
| AI 支出上限の作成または編集 | `ccm_budget_write`、`monitors_write`、`workflows_write`、および `workflows_read` |

CCM (クラウドコスト管理) の権限の完全な一覧については、[権限ドキュメント][4]を参照します。

## 参考資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/budgets
[2]: /ja/cloud_cost_management/cost_changes/monitors/
[3]: /ja/cloud_cost_management/planning/forecasting
[4]: /ja/cloud_cost_management/setup/permissions
[5]: /ja/monitors/
[6]: /ja/actions/workflows/