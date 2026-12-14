---
aliases:
- /ja/incident_response/incident_management/incident_settings/automations/
description: Datadog Workflow Automation を使用して、重大度の変更や状態の遷移などのインシデントイベントに基づいて、アクションを自動的にトリガーします。
further_reading:
- link: /actions/workflows/
  tag: ドキュメント
  text: Workflow Automation
- link: /incident_response/incident_management/setup_and_configuration/notification_rules
  tag: ドキュメント
  text: 通知ルール
title: オートメーション
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation は、選択した Datadog サイトでプレビュー版として提供されています ({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

## 概要 {#overview}

{{< img src="/incident_response/incident_automations_workflow.png" alt="オートメーションアクションを示すインシデントオートメーションワークフロー図。" style="width:100%;" >}}

オートメーションを使用すると、組織の特定のプロセスに合わせてインシデント管理をカスタマイズおよび拡張できます。重大度の変更や状態の遷移などのインシデントイベントに基づいて、アクションを自動的にトリガーします。

オートメーションには [Datadog Workflow Automation][1] が使用され、Incident Management の料金に追加費用なしで含まれます。

## 前提条件 {#prerequisites}

オートメーションを作成および管理するには、以下の権限が必要です。

- `Workflows Write` 権限
- `Incident Settings Write` **または** `Incident Notification Settings Write` 権限

**プライベートインシデント**でオートメーションを実行するには、`Private Incidents Global Access` 権限を持つユーザーまたはサービスアカウントを使用します。この権限がない場合、オートメーションはインシデントデータにアクセスできません。

権限の詳細については、[Datadog ロール権限][2] を参照してください。

## オートメーションへのアクセス {#accessing-automations}

オートメーションは [インシデントタイプ][3] ごとに構成されます。オートメーションを管理するには:

1. [**[Incidents > Settings](インシデント > 設定)**][4] に移動します。
2. リストからインシデントタイプを選択します。
3. **[Automations](オートメーション)** タブをクリックします。

このページから、オートメーションの表示、作成、有効化、無効化、管理を行うことができます。

<div class="alert alert-info">以下の権限を持つユーザーは、 <code>Incident Settings Write</code> または <code>Incident Notification Settings Write</code> オートメーションのオン/オフを切り替えることができます。これは、オートメーション自体への編集アクセス権がない場合でも同様です。管理者は、必要に応じて問題のあるオートメーションをすぐに無効にできます。</div>

## オートメーションの作成 {#creating-an-automation}

インシデント管理の設定画面だけでオートメーションを構築できます。より高度なワークフローでは、[Workflow Automation][1] エディターでオートメーションを開き、追加のアクションやロジック機能にアクセスします。

**[New Automation](新規オートメーション)** をクリックすると、ワークフローを構築するための 2 つのオプションが表示されます。

### ブループリントから開始 {#start-with-a-blueprint}

ブループリントは、インシデントチャネルへの Slack メッセージの送信など、一般的なユースケース向けの事前構成されたオートメーションテンプレートを提供します。ブループリントを使用するのが、最も手早く始める方法です。

### アクションを選択 {#choose-an-action}

カスタムプロセスの場合、個々のアクションから始めて、オートメーションをゼロから構築できます。インシデント固有のアクションから選択するか、数千のインテグレーションを含む Datadog の [Action Catalog][5] 全体を参照できます。

## トリガーと条件の設定 {#configuring-triggers-and-conditions}

### トリガータイプ {#trigger-types}

オートメーションを実行するタイミングを選択します。

| トリガータイプ | 説明 |
|--------------|-------------|
| **インシデントが宣言されたとき** | インシデントが最初に宣言され、定義された条件を満たしたときに1回実行されます。|
| **インシデントが宣言または更新されたとき** | インシデントが宣言されたとき、またはフィールドの変更によってインシデントが条件を満たすようになったときに実行されます。|
| **スケジュールに従って** | インシデントごとに繰り返し実行されます(例: 条件を満たすアクティブなインシデントごとに 10 分間隔)。定期的なリマインダーやステータスチェックに役立ちます。|

### 条件 {#conditions}

どのインシデントがオートメーションをトリガーするかを指定する条件を定義します。条件は、[Severity](重大度)、[State](状態)、[Teams](チーム)、その他のカスタムプロパティフィールドなどのインシデント属性に基づいています。

*   **行内のロジック**: 1 つのプロパティに対して複数の値(`SEV-1` や `SEV-2` など)を選択すると、`OR` ロジックが使用されます。
*   **行間のロジック**: 複数のプロパティフィルターを追加すると、`AND` ロジックが使用されます。

**例**: `severity:SEV-1`、`severity:SEV-2`、`summary:is empty` の条件を設定します。インシデントが (SEV-1 **OR** SEV-2) **AND** 概要が空である場合に、オートメーションが実行されます。

{{< img src="/incident_response/incident_automations_conditions.png" alt="Datadog でのインシデントオートメーションの条件設定を示すスクリーンショット。トリガー、重大度、および概要の条件を設定するためのUIを表示します。" style="width:90%;" >}}

## オートメーションワークフローの構築 {#building-automation-workflows}

オートメーションには Datadog Workflow Automation エンジンが使用されます。各オートメーションは、複数のアクションとロジックステップを含められるワークフローです。

### インシデントデータの使用 {#using-incident-data}

オートメーションは、`incident` コンテキスト変数を介してすべてのインシデントデータにアクセスできます。この変数には以下が含まれます。

- `incident.id`: インシデントの一意の識別子
- `incident.attributes`: すべてのインシデント属性(重大度、状態、タイトル、カスタムフィールドなど)
- `incident.fieldDiffs`: 変更されたフィールドのリスト(更新トリガー用)

これらの変数は、波括弧で参照することで、オートメーションのアクション内で使用できます。例えば `{{ incident.id }}`。

### アクションの設定 {#configuring-actions}

オートメーションの各アクションには設定が必要です。例えば、インシデントの Slack チャンネルにメッセージを送信するには:

1. **[Get incident Slack channel](インシデントの Slack チャンネルを取得)** アクションを追加します。
2. 入力パラメータを`{{ incident.id }}`。
3. **[Send Slack message](Slack メッセージを送信)** アクションを追加します。
4. インシデント変数を使用してメッセージの内容を設定します。

ワークフローエディタは、利用可能な変数のオートコンプリート機能を提供し、設定を検証します。

## オートメーションのテスト {#testing-automations}

オートメーションをテストするには、2 つの方法があります。

### オプション 1: テストインシデントの宣言 {#option-1-declare-a-test-incident}

1. インシデント設定で[テストインシデント][6]を有効にします。
2. オートメーションの条件に一致するテストインシデントを宣言します。
3. インシデントタイムラインでオートメーションの実行を表示します。

### オプション 2: 既存のインシデントからのテスト {#option-2-test-from-an-existing-incident}

1. ワークフローエディターでオートメーションを開きます。
2. **[Run](実行)** ボタンをクリックします。
3. **[Test from incident](インシデントからテスト)** を選択します。
4. トリガーをシミュレートするために既存のインシデントを選択します。

これにより、そのインシデントに対して実際にオートメーションをトリガーすることなく、選択したインシデントのデータで `incident` コンテキスト変数が設定されます。

## オートメーションの実行の表示 {#viewing-automation-executions}

### インシデントタイムラインから {#from-the-incident-timeline}

すべてのオートメーションの実行は [インシデントタイムライン][7] に表示されます。タイムラインのエントリには以下が含まれます。

- オートメーション名
- 実行のタイムスタンプ
- 詳細な実行ビューへのリンク
- 実行ステータス(成功または失敗)

タイムラインをフィルタリングして、オートメーションの実行のみを表示したり、完全に除外したりできます。

### 実行履歴から {#from-execution-history}

自動化のすべての実行を表示するには、次の操作を行います。

1. 自動化を開きます。
2. ワークフローエディタで [**Run History**](実行履歴) をクリックします。

実行履歴には以下が表示されます。
- すべての入力パラメータとその値
- `incident`コンテキストデータ
- 変更内容を示す`fieldDiffs`
- ステップバイステップの実行結果
- エラーまたは失敗

## 権限とアクセス制御{#permissions-and-access-control}

### 編集アクセス権{#edit-access}

デフォルトでは、自動化の作成者のみが自動化を編集できます。他のユーザーに編集アクセス権を付与するには、次の操作を行います。

1. 自動化を開きます。
2. [**Edit Access**](編集アクセス権) をクリックします。
3. ユーザーまたはサービスアカウントを追加します。

<div class="alert alert-tip">編集アクセス権を付与すると、他のユーザーがあなた自身またはサービスアカウントとして Datadog API を使用できるようになります。ユーザーが組織を離れた際の問題を回避するため、共有する自動化にはサービスアカウントを使用してください。</div>


### サービスアカウント{#service-accounts}

サービスアカウントを使用して自動化を実行すると、以下の利点があります。

- 作成者が組織を離れても自動化が実行され続ける
- 職務分掌とアクセス制御の向上
- より明確な監査証跡

サービスアカウントを使用するには、次の操作を行います。

1. 自動化を開きます。
2. [**Run as Service Account**](サービスアカウントとして実行) をクリックします。
3. 適切なロールを持つ新しいサービスアカウントを作成するか、既存のサービスアカウントを選択します。

自動化のサービスアカウントを構成するには、`Service Account Write`権限が必要です。

## プライベートインシデント{#private-incidents}

プライベートインシデントで自動化を実行する際は、以下の点を考慮してください。

### 必要な権限{#required-permissions}

プライベートインシデントで自動化を実行するには、`Private Incidents Global Access` 権限を持つユーザーまたはサービスアカウントを使用します。この権限がない場合、自動化はインシデントデータにアクセスできません。

### セキュリティ上の考慮事項{#security-considerations}

デフォルトでは、実行履歴 (プライベートインシデントのデータを含む) は組織内の誰でも閲覧できます。プライベートインシデントで自動化を安全に実行するには、次の操作を行います。

1. `Private Incidents Global Access` 権限を持つサービスアカウントを使用します。
1. 閲覧者のアクセス権を、プライベートインシデントのデータを閲覧する必要があるユーザーのみに制限します。

## 通知ルールとの違い{#differences-from-notification-rules}

自動化と[通知ルール][8]はどちらもインシデントイベントに対応できますが、目的が異なります。

| 機能| 自動化| 通知ルール|
|---------|-------------|-------------------|
| **目的** | 複雑なワークフローや連携の実行| 関係者への通知の送信|
| **トリガー** | 宣言、更新、またはスケジュール設定| 宣言または更新|
| **アクション** | Datadog Action Catalog へのフルアクセス| 通知チャネルに限定|
| **複雑さ** | ロジックを伴うマルチステップワークフロー| ルールごとに1つの通知|
| **コスト** | Incident Management に含まれる| Incident Management に含まれる|

単純な通知には通知ルールを使用し、複雑なマルチステップの処理には自動化を使用します。


## ユースケースと例{#use-cases-and-examples}

独自のインシデント自動化を構築する際は、以下の例を参考にします。

{{% collapse-content title="インシデントチャンネルにチームを追加する" level="h3" expanded=false %}}

**トリガー**: 宣言または更新されたとき<br>
**条件**: 重大度が `SEV-1` または `SEV-2`<br>
**アクション**: 
1. チームフィールドの変更を検知する
2. インシデントチームリストに新しいチームを追加する
3. チーム内の全ユーザーをインシデント Slack チャンネルに招待する

[Datadog のブループリント][9]にアクセスします。
{{% /collapse-content %}}

{{% collapse-content title="定期的なステータスリマインダー" level="h3" expanded=false %}}

**トリガー**: 定期実行 (30 min ごと)<br>
**条件**: 重大度が `SEV-1` または `SEV-2`、状態が `Active` または `Stable`<br>
**アクション**: 
1. 前回の更新からの経過時間を確認する
2. 30 min を超えている場合に Slack リマインダーを送信する
3. インシデントステータスを更新するようコマンダーに促す

[Datadog のブループリント][10]にアクセスします。

{{% /collapse-content %}}


## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/workflows/
[2]: /ja/account_management/rbac/permissions/#case-and-incident-management
[3]: /ja/incident_response/incident_management/setup_and_configuration/#incident-types
[4]: https://app.datadoghq.com/incidents/settings
[5]: https://app.datadoghq.com/actions/action-catalog
[6]: /ja/incident_response/incident_management/setup_and_configuration/information#test-incidents
[7]: /ja/incident_response/incident_management/investigate/timeline
[8]: /ja/incident_response/incident_management/setup_and_configuration/notification_rules
[9]: https://app.datadoghq.com/workflow/blueprints/add-datadog-team-to-incident-channel
[10]: https://app.datadoghq.com/workflow/blueprints/nudge-incident-commander-old-incident