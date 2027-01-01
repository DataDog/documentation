---
further_reading:
- link: /security/automation_pipelines
  tag: ドキュメント
  text: Automation Pipelines
- link: /security/ticketing_integrations
  tag: ドキュメント
  text: Ticketing Integrations
- link: /incident_response/work_management
  tag: ドキュメント
  text: Work Management
products:
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
- icon: security-workload-security
  name: Workload Protection
  url: /security/workload_protection/
site_support_id: case_management
title: チケット作成ルール
---
{{< product-availability >}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
新しい検出結果が見つかったときに、Jira、Linear、または Work Management でチケットを自動的に作成するようにチケット作成ルールを設定します。このアプローチにより、手動でのトリアージなしで既存のエンジニアリングワークフロー内のセキュリティ問題を追跡できるため、チームは新たな脅威に迅速かつ大規模に対応できます。セキュリティの検出結果とチケットの連携について詳しくは、[Ticketing Integrations][3] を参照します。

[3]: /ja/security/ticketing_integrations/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
新しい検出結果が見つかったときに、Jira または Work Management でチケットを自動的に作成するようにチケット作成ルールを設定します。このアプローチにより、手動でのトリアージなしで既存のエンジニアリングワークフロー内のセキュリティ問題を追跡できるため、チームは新たな脅威に迅速かつ大規模に対応できます。セキュリティの検出結果とチケットの連携について詳しくは、[Ticketing Integrations][3] を参照します。

[3]: /ja/security/ticketing_integrations/
{{< /site-region >}}

## チケット作成ルールの作成{#create-a-ticket-creation-rule}

1. Datadog で、[**Security**](セキュリティ) > [**Settings**](設定) > [Findings Automation][2](検出結果の自動化) に移動します。[**Add a New Rule**](新しいルールを追加) をクリックし、[**Create Ticket**](チケットを作成) を選択します。[Create a New Rule](新しいルールを作成) ページが開きます。
1. [**Rule name**](ルール名) に、ルールのわかりやすい名前を入力します(例: 「エンジニアリングチーム向けの重大な脆弱性」)。
1. 以下のフィールドにルール条件を追加します。
    [- **Any of these types**](次のいずれかのタイプ): ルールで確認する検出結果のタイプ。利用可能なタイプは以下のとおりです。
      [- Runtime Code Vulnerability](ランタイムコードの脆弱性)
      [- Static Code Vulnerability](静的コードの脆弱性)
      [- Library Vulnerability](ライブラリの脆弱性)
      [- Secret](シークレット)
      [- Infrastructure as Code](コードとしてのインフラストラクチャ)
      [- Container Image Vulnerability](コンテナイメージの脆弱性)
      [- Host Vulnerability](ホストの脆弱性)
      [- Misconfiguration](設定ミス)
      [- Attack Path](攻撃パス)
      [- Identity Risk](アイデンティティリスク)
      [- API Security](API セキュリティ)
      [- Workload Activity](ワークロードアクティビティ)
    [- **Any of these tags or attributes**](次のいずれかのタグまたは属性): ルールを適用するために一致する必要があるリソースのタグまたは属性。
1. ルールに重大度の条件を追加するには、[**Add Severity**](重大度を追加) をクリックします。
1. チケットシステムを選択し、チケットの送信先を設定します:
  {{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
  {{< tabs >}}
  {{% tab "Jira" %}}
  [- **Jira Account**](Jira アカウント): 使用する Atlassian インスタンスを選択します。このアカウントに [[Jira Webhook][5]](Jira Webhook) が設定されていることを確認します。
  [- **Space**](スペース): Jira プロジェクトを選択します。
  [- **Ticket Type**](チケットタイプ): 作成する Jira 課題のタイプを選択します(例: [**Task**](タスク))。
  [- **Assignee**](担当者) (任意): 自動作成されるチケットの割り当て先ユーザーを指定します。
  - Datadog が作成する Jira チケットにフィールドを追加するには、[**Add Optional Field**](任意のフィールドを追加) を使用します。
  - [**Data Sync Settings**](データ同期設定) を展開して、リンクされた Work Management プロジェクトと双方向同期の設定を確認または更新します。

  [5]: /integrations/jira/#configure-a-jira-webhook
  {{% /tab %}}
  {{% tab "Linear" %}}
  [- **Linear Account**](Linear アカウント): 使用する Linear アカウントを選択します。このアカウントに [[Linear Webhook][6]](Linear Webhook) が設定されていることを確認します。
  [- **Team**](チーム): 課題を作成する Linear チームを選択します。
  [- **Project**](プロジェクト) (任意): 自動作成される課題に関連付ける Linear プロジェクトを選択します。
  [- **Labels**](ラベル) (任意): 自動作成される課題に適用するラベルを選択します。
  [- **Assignee**] (任意): 自動作成される課題の割り当て先ユーザーを指定します。
  - [**Data Sync Settings**] を展開して、リンクされた Work Management プロジェクトと双方向同期の設定を確認または更新します。

  [6]: /integrations/linear/#configure-a-linear-webhook
  {{% /tab %}}
  {{% tab "Work Management" %}}
  [- **Work Management Project**](Work Management プロジェクト): 既存の Work Management プロジェクトを選択するか、新規作成します。
  [- **Assignee**] (任意): 自動作成されるケースの割り当て先ユーザーを指定します。
  {{% /tab %}}
  {{< /tabs >}}
  {{< /site-region >}}
  {{< site-region region="gov,gov2" >}}
  {{< tabs >}}
  {{% tab "Jira" %}}
  [- **Jira Account**]: 使用する Atlassian インスタンスを選択します。このアカウントに [[Jira Webhook][5]] が設定されていることを確認します。
  [- **Space**]: Jira プロジェクトを選択します。
  [- **Ticket Type**]: 作成する Jira 課題のタイプを選択します(例: [**Task**])。
  [- **Assignee**] (任意): 自動作成されるチケットの割り当て先ユーザーを指定します。
  - Datadog が作成する Jira チケットにフィールドを追加するには、[**Add Optional Field**] を使用します。
  - [**Data Sync Settings**] を展開して、リンクされた Work Management プロジェクトと双方向同期の設定を確認または更新します。

  [5]: /integrations/jira/#configure-a-jira-webhook
  {{% /tab %}}
  {{% tab "Work Management" %}}
  [- **Work Management Project**]: 既存の Work Management プロジェクトを選択するか、新規作成します。
  [- **Assignee**] (任意): 自動作成されるケースの割り当て先ユーザーを指定します。
  {{% /tab %}}
  {{< /tabs >}}
  {{< /site-region >}}
1. [**Rate limit**](レート制限) で、このルールが UTC の 1 日あたりに作成できる [[maximum number of tickets](#daily-ticket-limit)](チケットの最大数) を入力します。
1. 保存前にルールをテストするには、[**Test Rule**](ルールをテスト) をクリックし、一致する検出結果を選択して、[**Run Test**](テストを実行) をクリックします。テスト完了後、作成されたチケットを表示するか、テストチケットを検出結果から切り離すことができます。
1. [**Save**](保存) をクリックします。このルールは新しい検出結果にのみ適用されます。検出結果が検知されてから対応するチケットが作成されるまで、数分かかる場合があります。

**注**: チケット作成ルールは、新しい検出結果に対してのみチケットを作成します。Datadog は、ルールを作成した時点で存在する検出結果に対して、遡ってチケットを作成することはありません。

[API][7] または [`datadog_security_findings_ticket_creation_rule`][8] Terraform リソースを使用して、チケット作成ルールを作成することもできます。

## 自動作成されたチケットの識別{#identify-automatically-created-tickets}

{{< img src="security/automation_pipelines/ticket_creation_lightning_indicator.png" alt="Automation Rule によって作成されたケースが稲妻アイコンとともに表示され、同じルールでチケットが作成されたすべての検出結果へのリンクがある Work Management のチケットポップアップ" style="width:60%;" >}}

ルールによって作成されたチケットには、検出結果のサイドパネルおよびエクスプローラービューで稲妻のインジケーターが表示されます。インジケーターにカーソルを合わせると、そのチケットを作成した自動化ルールが表示され、ルールへのリンクが提供されます。

## ルールの照合順序{#rule-matching-order}

Datadog は検出結果を特定すると、その検出結果をチケット作成ルールの順序に従って評価します。最初のルールから順に評価し、一致するものがあれば、Datadog はそのルールの設定を使用してチケットを作成し、それ以降の評価を停止します。一致するものがない場合、Datadog は次のルールに進みます。このプロセスは、一致するルールが見つかるか、すべてのルールを確認しても一致するものがないと判明するまで続きます。

## 1 日のチケット上限 {#daily-ticket-limit}

各ルールには、UTC(協定世界時)の午前 0 時にリセットされる、設定可能な 1 日のチケット上限があります。上限に達すると、Datadog は同じプロジェクトに、そのルールが 1 日の上限に達したことを説明する最後のチケットを 1 つ作成し、その日の残りの時間はチケットを作成しません。上限を超えた検出結果は、上限がリセットされたときに遡ってチケットが作成されることはありませんが、手動でチケットを作成することは可能です。

## エラーのあるルール {#broken-rules}

プロジェクトの設定エラーによってチケットを作成できない場合、たとえば接続先の Jira プロジェクトが無効になった場合、Datadog は自動的にルールを無効にし、エラーのあるルールとしてマークします。

{{< img src="security/automation_pipelines/ticket_creation_broken_rule.png" alt="「チケット連携エラーによりルールが自動的に無効化されました」という警告ツールチップが表示されたチケット作成ルールを示す Automation Pipelines の一覧" style="width:100%;" >}}

チケットの自動作成を再開するには、プロジェクトの設定を修正し、ルールを再度有効にします。

## 無効化または削除されたルール {#disabled-or-deleted-rules}

チケット作成ルールを無効または削除しても、そのルールによって以前に作成されたチケットは、検出結果に紐付いたままになります。それらが切り離されたり、削除されたりすることはありません。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://app.datadoghq.com/security/configuration/findings-automation?opened-sections=create_ticket
[7]: /ja/api/latest/security-monitoring/create-a-ticket-creation-rule/
[8]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/security_findings_ticket_creation_rule