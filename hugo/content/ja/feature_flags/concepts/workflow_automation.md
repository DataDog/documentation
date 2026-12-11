---
description: Workflow Automation を使用して、機能フラグの変更を自動化し、フラグイベントに対応します。
further_reading:
- link: /actions/workflows/build/
  tag: ドキュメント
  text: ワークフローの構築
- link: /actions/workflows/test_and_debug/
  tag: ドキュメント
  text: ワークフローのテストとデバッグ
- link: /feature_flags/concepts/approvals/
  tag: ドキュメント
  text: 機能フラグの承認
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: ドキュメント
  text: 段階的なロールアウトとカナリアリリース
- link: /feature_flags/use_cases/kill_switches/
  tag: ドキュメント
  text: キルスイッチ
title: Feature Flags と Workflow Automation
---
## 概要 {#overview}

[Workflow Automation][1] と Feature Flags を併用することで、フラグの変更を自動化し、フラグイベントに対応できます。

- **トリガー**は、ワークフローがいつ開始されるかを決定します。機能フラグのトリガーは、フラグの有効化、ロールアウトの一時停止、承認の要求などのイベントに応答します。

- **アクション**は、ワークフローが実行するステップです。機能フラグのアクションでは、フラグの詳細を取得したり、フラグの設定を更新したりできます。例えば、モニターがアラートを発した際に、ワークフローが影響を受ける環境のフラグを無効にすることができます。

ワークフローの実行には、[Workflow Automation の料金][9]が適用されます。

## ワークフローの設定 {#set-up-a-workflow}

自動化を表示するには、**Feature Flag Config Read** および **Workflows Read** の権限が必要です。自動化を作成および管理するには、**Feature Flag Config Write** および **Workflows Write** の権限も必要です。既存の自動化の編集、有効化、無効化、または削除には、そのワークフローに対する編集アクセス権が必要です。

詳細については、[Feature Flags の権限][4]および[ワークフローの権限][10]を参照します。メッセージを送信するための Slack 接続など、アクションに必要な[接続][11]を構成します。

ワークフローをどこで作成するかは、何がそれをトリガーするかによって異なります。

- **機能フラグのトリガー**: [**[Feature Flags > Settings > Automations](機能フラグ > 設定 > 自動化)**][8]に移動して、イベント、フィルター、ワークフローのステップを構成します。
- **その他のトリガー**: [Workflow Automation][2]でワークフローを作成し、機能フラグのアクションを追加します。

必要なリソースと接続へのアクセス権を持つ所有者またはサービスアカウントとして実行されるようにワークフローを構成します。[ワークフローの実行 ID][3]および[Feature Flags の権限][4]を参照します。自動化のアクセス設定を使用して、ワークフローを表示または編集できるユーザーを制御します。デフォルトでは、作成者は編集アクセス権を持ち、組織は表示アクセス権を持ちます。

## 機能フラグのトリガー {#feature-flag-triggers}

以下のイベントから 1 つ以上を選択します。一致するイベントごとにワークフローの実行を開始できます。

| イベント| 実行条件|
|---------|-----------|
| [Feature Flag Created](機能フラグの作成) | 機能フラグが作成されたとき。|
| [Feature Flag Archived](機能フラグのアーカイブ) | 機能フラグがアーカイブされたとき。|
| [Feature Flag Enabled](機能フラグの有効化) | 環境内で機能フラグが有効化されたとき。|
| [Feature Flag Disabled](機能フラグの無効化) | 環境内で機能フラグが無効化されたとき。|
| [Feature Flag Rollout Scheduled](機能フラグのロールアウトのスケジュール) | ロールアウトがスケジュールされたとき。|
| [Feature Flag Rollout Started](機能フラグのロールアウトの開始) | ロールアウトが開始されたとき。|
| [Feature Flag Rollout Step](機能フラグのロールアウトステップ) | ロールアウトがステップに進んだとき。|
| [Feature Flag Rollout Paused](機能フラグのロールアウトの一時停止) | ロールアウトが一時停止されたとき。|
| [Feature Flag Rollout Resumed](機能フラグのロールアウトの再開) | ロールアウトが再開されたとき。|
| [Feature Flag Rollout Stopped](機能フラグのロールアウトの停止) | ロールアウトが停止されたとき。|
| [Feature Flag Approvals Requested](機能フラグの承認リクエスト) | 提案されたフラグ変更の承認がリクエストされたとき。|
| [Feature Flag Approval Reviewed](機能フラグの承認審査) | 提案されたフラグ変更が承認または却下されたとき。承認された変更は、まだ適用されていない可能性があります。|
| [Feature Flag Targeting Rule Created](機能フラグのターゲティングルールの作成) | 環境内にターゲティングルールが作成されたとき。|
| [Feature Flag Targeting Rule Updated](機能フラグのターゲティングルールの更新) | 環境内のターゲティングルールが更新されたとき。|
| [Feature Flag Targeting Rule Deleted](機能フラグのターゲティングルールの削除) | 環境からターゲティングルールが削除されたとき。|

### トリガーの設定 {#configure-a-trigger}

Feature Flags の設定からトリガーを設定するか、[Workflow Automation で Feature Flags のトリガーを追加][15]できます。Feature Flags の設定からトリガーを設定するには、次の手順に従います。

1. [**[Feature Flags > Settings > Automations]**][8]に移動します。
1. [**Create Automation**](自動化を作成)をクリックし、[**Automation name**](自動化名)を入力します。
1. [**Event**](イベント)で、1 つ以上のイベントを選択します。
1. 選択したイベントに適用されるフラグと環境の[[conditions](#conditions)](条件)を設定します。
1. [**Choose an action**](アクションを選択)を選択してワークフローのステップを設定するか、[**Clone existing workflow**](既存のワークフローを複製)を選択して既存のワークフローの設定をコピーします。
1. アクションの入力を完了し、ワークフローのアクセス設定を確認して、[**Create**](作成)をクリックします。
1. 自動化を実行する準備ができたら、ページ上部のトグルをクリックして有効にします。

{{< img src="/feature_flags/workflow_automation_trigger.png" alt="ロールアウト一時停止トリガー、フラグおよび環境フィルター、Slack 通知アクションを備えた機能フラグの自動化" style="width:100%;" >}}

新しい自動化は、初期状態では無効になっています。ワークフローエディターで変更した場合は、自動化を有効にする前に未公開の変更をすべて公開してください。

[アクションカタログ][13]からアクションを選択する前に、少なくとも 1 つのトリガーイベントを選択します。ワークフロープレビューの[**Edit**](編集)を使用して、アクションの入力を構成し、ステップを追加し、ロジックブランチを接続します。

ワークフローを複製するには、[**Clone existing workflow**]をクリックし、ワークフローを選択して、[**Copy into form**](フォームにコピー)をクリックします。自動化を作成する前に、コピーされたイベント、条件、アクション、実行 ID を確認します。

[**View in Workflow Editor**](ワークフローエディターで表示)を使用して、保存された自動化を Workflow Automation で開き、追加のアクションやロジックを設定します。

### 条件{#conditions}

フラグフィルターをサポートするイベントについては、{{< ui >}}All flags{{< /ui >}}または{{< ui >}}Specific flags{{< /ui >}}を選択します。特定のフラグを選択する場合は、少なくとも 1 つのフラグを選択します。環境に関連付けられたイベントについては、{{< ui >}}Environments{{< /ui >}}を選択するか、フィールドを空のままにしてすべての環境に一致させます。

- 複数のフラグを選択した場合は **OR** ロジックが使用され、選択したフラグのいずれかが一致すれば対象になります。
- 複数の環境を選択した場合は **OR** ロジックが使用され、選択した環境のいずれかが一致すれば対象になります。
- フラグと環境のフィルターには **AND** ロジックが使用され、両方が設定されている場合、イベントは両方のフィールドに一致する必要があります。

例として、{{< ui >}}Feature Flag Disabled{{< /ui >}}、特定のフラグ 2 つ、および本番環境を選択します。このワークフローは、いずれかのフラグが本番環境で無効になったときに実行されます。

一部のイベントでは、複数のイベントタイプを選択した場合も含め、使用できるフィルターが一部に限られます: 

| イベント | サポートされている条件 |
|-------|----------------------|
| [Feature Flag Created](フィーチャーフラグの作成) | なしこのイベントは、新しく作成されたすべてのフラグについて発生します。|
| [Feature Flag Archived](フィーチャーフラグのアーカイブ) | フラグフィルターのみアーカイブはフラグ全体に適用されます。|
| その他すべての Feature Flags イベント | フラグおよび環境フィルター|

個々のイベントに異なるフィルターがある場合は、ワークフローエディターで編集します。[Automations](自動化) フォームはそれらのフィルターを保持し、エディターに移動します。

### フィーチャーフラグデータの使用 {#use-feature-flag-data}

アクションの入力で [ソースオブジェクト変数][12] を使用して、トリガーとなるフラグにアクセスします: 

| 変数 | 説明 |
|----------|-------------|
| `{{Source.featureFlag.id}}` | Flag ID. |
| `{{Source.featureFlag.key}}` | Flag key. |
| `{{Source.featureFlag.name}}` | Flag name. |
| `{{Source.featureFlag.environmentId}}` | Environment ID, when applicable. |
| `{{Source.featureFlag.environmentName}}` | Environment name, when applicable. |
| `{{Source.featureFlag.changedBy.id}}` | ID of the user responsible for the event. |
| `{{Source.featureFlag.changedBy.name}}` | Name of the user responsible for the event. |
| `{{Source.featureFlag.changedBy.email}}` | イベントを発生させたユーザーのメールアドレス。|

承認リクエストの場合、`changedBy` はリクエストしたユーザーを示します。取得できないユーザーの識別情報フィールドには空の文字列が入ります。

一部のイベントには追加のコンテキストが含まれます。例えば、{{< ui >}}Feature Flag Approval Reviewed{{< /ui >}} イベントでは ` が提供されます。{{Source.approvalReview.decision}}`, with a value of `approved` or `rejected`.ワークフローエディターは、利用可能な変数のオートコンプリートを提供します。

### 例: ロールアウトの一時停止時にチームへ通知 {#example-notify-your-team-when-a-rollout-pauses}

[**Feature Flag Rollout Paused**](フィーチャーフラグのロールアウトの一時停止) イベントを選択し、監視するフラグと環境を選択します。Slack の [**Send message**](メッセージを送信) アクションを追加し、メッセージ、チャンネル、ワークスペースを設定します。

メッセージ内でソース変数を使用します。例: 

```text
Feature flag {{Source.featureFlag.key}} rollout paused in {{Source.featureFlag.environmentName}}.
```

選択したフラグと環境でロールアウトが一時停止されると、ワークフローは Slack 通知を送信します。ワークフローは一時停止に応答するものであり、ロールアウト自体を一時停止するものではありません。

### 例: 承認リクエストをレビュアーに通知 {#example-notify-reviewers-of-an-approval-request}

- **イベント:**  [Feature Flag Approvals Requested](フィーチャーフラグの承認リクエスト)
- **条件:**  レビューが必要なフラグと環境を選択します。
- **アクション:**  フラグ名と `{{Source.featureFlag.changedBy.name}}` を含むメッセージを送信し、誰が変更をリクエストしたかをレビュアーに知らせます。

<!-- vale Datadog.headings = NO -->
### 例: 承認の決定を報告 {#example-report-approval-decisions}
<!-- vale Datadog.headings = YES -->

- **イベント:**  [Feature Flag Approval Reviewed](フィーチャーフラグの承認レビュー)
- **条件:**  監視するフラグと環境を選択します。
- **アクション:**  `{{Source.approvalReview.decision}}` に基づいて分岐し、承認または却下の通知を送信します。

## フィーチャーフラグのアクション{#feature-flag-actions}

**Datadog Feature Flags** インテグレーションのアクションを追加して、フラグ設定を読み取るか更新します: 

| アクションカテゴリ| 利用可能なアクション|
| --- | --- |
| 設定の読み取り| {{< ui >}}List feature flags{{< /ui >}}<br>{{< ui >}}Get feature flag{{< /ui >}}<br>{{< ui >}}List environments{{< /ui >}} |
| フラグの作成と編集| {{< ui >}}Create feature flag{{< /ui >}}<br>{{< ui >}}Update feature flag metadata{{< /ui >}} |
| フラグの制御| {{< ui >}}Enable feature flag{{< /ui >}}<br>{{< ui >}}Disable feature flag{{< /ui >}}<br>{{< ui >}}Archive feature flag{{< /ui >}} |
| 評価の設定| {{< ui >}}Update default variant{{< /ui >}}<br>{{< ui >}}Set feature flag targeting rules{{< /ui >}} |

ワークフロービルダーでステップを追加し、アクションを検索して、その入力を設定します。フラグや環境の入力に変数を使用する場合は、キーや名前ではなく ID を指定します。

**注**: [**Set feature flag targeting rules**](フィーチャーフラグのターゲティングルールを設定) アクションは、選択した環境のターゲティング設定全体を置き換えます。入力から省略された既存の割り当ては削除されます。

### 例: モニターのアラート時にフラグを無効化 {#example-disable-a-flag-when-a-monitor-alerts}

サービスメトリクスがしきい値を超えたときに、モニターを使用して自動的にフラグを無効にします。例えば、チェックアウトサービスのエラー率がモニターのアラートしきい値を超えた場合に、新しいチェックアウト機能のフラグを無効にします。

<div class="alert alert-info">フラグの無効化に承認が必要な場合、このアクションは変更案を作成し、レビュー用リンクを含むエラーを返します。このアクションはフラグを無効にせず、承認後にワークフローが自動的に再開されることもありません。</div>

1. [Workflow Automation][2] でワークフローを作成します。
1. [**Monitor**](モニター) トリガーを追加し、[**Automatic triggering**](自動トリガー) を有効のままにします。
1. [**Disable feature flag**](フィーチャーフラグを無効化) アクションを追加し、トリガーに接続します。
1. テストに使用する [**Feature flag**](フィーチャーフラグ) と [**Environment**](環境) を選択します。
1. [ワークフローをテスト][5] し、[**Run History**](実行履歴) で結果を確認します。テストでは無効化アクションが実行されるため、テスト環境のフラグを使用します。
1. [**Feature flag**] と [**Environment**] を、ワークフローで無効にするフラグと環境に変更します。ワークフローを保存し、[**Publish**](公開) をクリックします。
1. モニターを編集します。[**Configure notifications & automations**](通知と自動化の設定) で [**+ Add Workflow**](+ ワークフローを追加) をクリックし、ワークフローを選択します。
1. 生成されたワークフローのメンションをアラート条件内に配置し、モニターを保存します: 

   ```text
   {{#is_alert}}
   @workflow-<WORKFLOW_HANDLE>
   {{/is_alert}}
   ```

See [Monitor triggers][6] for configuration details.

{{< img src="/feature_flags/workflow_automation_monitor_rollback.png" alt="prod の New Checkout Flow に対して [Disable feature flag] アクションが設定され、その後に Slack 通知が続く、モニターをトリガーとするワークフロー" style="width:100%;" >}}

フラグが無効になったときに、アプリケーションが意図した通りに動作することを確認してください。その結果生じる動作は、アプリケーションコードで設定されたデフォルト値に依存します。[フラグ評価結果][7]を参照してください。

無効化アクションの後に通知アクションを追加して、フラグが無効になったときにチームに通知します。他のワークフローでは、承認が要求されたときにレビュアーに通知したり、フラグが有効になったときにチームに通知したりできます。

## 自動化のテストと実行結果の確認 {#test-automations-and-view-executions}

1. テスト用のフラグと環境を対象とする自動化を作成します。{{< ui >}}Feature Flag Enabled{{< /ui >}}など、フラグと環境の両方のフィルターをサポートするイベントを使用します。
1. 自動化を有効にします。
1. テストフラグに対して、有効化や無効化などの選択した操作を実行します。
1. 自動化を開き、{{< ui >}}View in Workflow Editor{{< /ui >}}をクリックします。
1. {{< ui >}}Run History{{< /ui >}}を開いて、トリガーコンテキスト、ステップの入力と出力、およびエラーを調査します。

詳細については、[ワークフローのテストとデバッグ][14] を参照してください。

## 自動化の管理 {#manage-automations}

[Automations page][8] には、Feature Flags トリガーを持つワークフローが一覧表示されます。名前で検索したり、自動化を開いて編集したり、トグルを使用して有効または無効にしたりできます。

### 編集、有効化、または無効化 {#edit-enable-or-disable}

リストから自動化を開いて、名前、イベント、条件、またはワークフローを変更します。保存された自動化の名前、イベント、およびフィルターへの変更は自動的に保存されます。{{< ui >}}All changes saved{{< /ui >}} を待ってからページを離れます。

自動化ページまたはリストにあるトグルを使用して、有効または無効にします。[Automations](自動化) ページからイベントやフィルターを編集する前に、ワークフローエディターで未公開のドラフトを公開するか破棄します。

### 自動化の削除 {#delete-an-automation}

自動化のリスト項目にある削除アイコンをクリックし、{{< ui >}}Delete Workflow{{< /ui >}} で確定します。これにより、トリガーやアクションを含むワークフロー全体が、Feature Flags の自動化と Workflow Automation の両方から完全に削除されます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/workflows/
[2]: https://app.datadoghq.com/workflow
[3]: /ja/actions/workflows/access_and_auth/#workflow-identity
[4]: /ja/feature_flags/concepts/permissions/
[5]: /ja/actions/workflows/test_and_debug/#test-a-monitor-trigger
[6]: /ja/actions/workflows/trigger/#monitor-triggers
[7]: /ja/feature_flags/concepts/evaluation_results/
[8]: https://app.datadoghq.com/feature-flags/settings/automations
[9]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[10]: /ja/actions/workflows/access_and_auth/#workflow-permissions
[11]: /ja/actions/connections/
[12]: /ja/actions/workflows/variables/#source-object-variables
[13]: /ja/actions/actions_catalog/
[14]: /ja/actions/workflows/test_and_debug/
[15]: /ja/actions/workflows/trigger/#feature-flags-triggers