---
algolia:
  tags:
  - workflow
  - workflows
  - workflow automation
aliases:
- /ja/workflows/trigger
- /ja/service_management/workflows/trigger
description: ダッシュボード、モニター、セキュリティシグナル、その他のソースから、ワークフローを手動または自動でトリガーする方法を学びます。
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/datadog-automation-rules
  tag: ブログ
  text: Datadog の自動化ルールによるデータの変更への即時対応
- link: /getting_started/workflow_automation/
  tag: ドキュメント
  text: Workflow Automation の開始方法
- link: /actions/workflows/access_and_auth/#workflow-identity
  tag: ドキュメント
  text: ワークフローの実行主体の詳細
- link: dashboards
  tag: ドキュメント
  text: ダッシュボードの設定の詳細
- link: /security
  tag: ドキュメント
  text: セキュリティシグナルの詳細
- link: monitors
  tag: ドキュメント
  text: モニターの詳細
- link: /security/cloud_security_management/workflows
  tag: ドキュメント
  text: Workflow Automation でセキュリティワークフローを自動化
title: ワークフローをトリガーする
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation は、選択した Datadog サイトでプレビュー版として提供されています({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

ワークフローは手動または自動でトリガーでき、1つのワークフローに複数のトリガーを設定することも可能です。これにより、Datadog モニターや Datadog ダッシュボードなど、さまざまなソースからワークフローをトリガーできます。

ワークフローは、その所有者、実行をトリガーしたユーザー、または関連付けられたサービスアカウントを実行主体として実行されます。スケジュールや Webhook など、ユーザーを介さずに起動するトリガーには、所有者またはサービスアカウントが必要です。詳細については、[Workflow identity][1] を参照してください。

{{< img src="actions/workflows/trigger/multiple-triggers.png" alt="複数のトリガーを持つワークフロー" style="width:100%;" >}}

## 手動トリガー {#manual-triggers}

ワークフローを手動でトリガーするには: 
1. ワークフローページで {{< ui >}}Run{{< /ui >}} をクリックします。
1. 既存のトリガー変数の値を入力します。
1. ワークフローを実行する準備ができたら、{{< ui >}}Save & Run{{< /ui >}} をクリックします。

## ダッシュボードのトリガー {#dashboard-triggers}

ダッシュボードからワークフローをトリガーするには、{{< ui >}}Run Workflow{{< /ui >}} ウィジェットを追加します: 
1. ダッシュボードで {{< ui >}}Add Widget{{< /ui >}} をクリックします。
1. `workflows` を検索し、{{< ui >}}Run Workflow{{< /ui >}} ウィジェットを追加します。
1. {{< ui >}}Select the workflow{{< /ui >}} の下にあるドロップダウンメニューでワークフローを探します。ダッシュボードトリガーを持つ公開済みのワークフローのみがリストに表示されます。
1. ダッシュボードテンプレート変数をワークフロー入力パラメーターにマッピングします。これにより、ワークフローを実行する際、ダッシュボードテンプレート変数の値を入力パラメーターに直接マッピングできるようになります。
1. ウィジェットのタイトルを入力し、{{< ui >}}Save{{< /ui >}} をクリックします。

ワークフローを実行するには: 
1. ダッシュボードウィジェットの {{< ui >}}Run Workflow{{< /ui >}} をクリックします。
1. {{< ui >}}Run parameters{{< /ui >}} では、ワークフロー入力にマッピングしたテンプレート変数の値が自動的に入力されます。マッピングされていない実行パラメーターの値を入力するか、必要に応じて既存の値を編集します。
1. {{< ui >}}Run{{< /ui >}} をクリックしてワークフローを実行します。

## モニタートリガー{#monitor-triggers}

### ワークフローへのモニタートリガーの追加 {#add-a-monitor-trigger-to-your-workflow}

1. ワークフローにモニタートリガーを追加するには: 
   - ワークフローにトリガーがない場合は、{{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Monitor{{< /ui >}} をクリックします。
   - ワークフローにすでに 1 つ以上のトリガーがあり、モニターを追加のトリガーとして設定する場合は、{{< ui >}}Add Trigger{{< /ui >}} (稲妻) アイコンをクリックして {{< ui >}}Monitor{{< /ui >}} を選択します。
1. トリガーがワークフロー内のステップに接続されていることを確認します。トリガーの下にあるプラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックしてドラッグすると、トリガーをステップに接続できます。
1. トリガーをクリックし、{{< ui >}}Mention handle{{< /ui >}} を控えます。
1. モニタートリガーは、デフォルトで自動的にトリガーされるように設定されています。ワークフローを自動的にトリガーしたくない場合は、{{< ui >}}Automatic triggering{{< /ui >}} オプションを切り替えます。
1. ワークフローを保存します。
1. {{< ui >}}Publish{{< /ui >}} をクリックしてワークフローを公開します。ワークフローは、公開するまで自動的には実行されません。公開されたワークフローには、ワークフローの実行に基づいたコストが発生します。詳細については、[Datadog の料金ページ][11] を参照してください。

### モニターへのワークフローの追加 {#add-the-workflow-to-your-monitor}

1. Datadog の [**Monitors** ページ][2] に移動します。
1. ワークフローのトリガーに使用するモニターを見つけて編集するか、新しいモニターを作成します。
1. {{< ui >}}Configure notifications & automations{{< /ui >}}セクションで、{{< ui >}}\+ Add Workflow{{< /ui >}}をクリックします。
1. ワークフローのメンション名を使用してワークフローを検索し、ドロップダウンから選択します。モニタートリガーを持つワークフローのみがリストに表示されます。<br>入力パラメーターがない場合は`@workflow-name`、入力パラメーターがある場合は`@workflow-name(param="")`の形式で、通知メッセージフィールドにワークフローのメンションが表示されます。
1. ワークフローが入力パラメーターを受け取る場合：
    1. モニター名と ID の横にある {{< ui >}}Configure Inputs{{< /ui >}} をクリックします。
        {{< img src="actions/workflows/trigger/monitor-configure-inputs-arrow.png" alt="[Configure Inputs](入力を設定) リンクを使用できる、添付されたワークフロー" style="width:100%;" >}}
    1. Enter values for the input parameters.<br>**Note**: Values can include monitor message template variables. To see a list of available variables, click {{< ui >}}Use Message Template Variables{{< /ui >}} in the upper-right of the {{< ui >}}Configure notifications & automations{{< /ui >}} section.
    <br>The parameters populate in the mention within the notification message field.<br>For example, if you configure a workflow named `@workflow-test-inputs` to have the following parameters:
        {{< img src="actions/workflows/trigger/monitor-configure-inputs-modal.png" alt="im_a_string に 'abc'、im_a_number に 123、im_a_boolean に true、i_have_a_default_value に 'override this' が設定された [Configure Inputs] パネル" style="width:70%;" >}}
        the mention changes to `@workflow-test-inputs(im_a_string="abc", im_a_number=123, im_a_boolean=true, i_have_a_default_value="override this")`.
1. モニターを保存します。

モニターのしきい値に達するたびに、モニターはワークフローの実行をトリガーします。

### モニタートリガーのテスト {#test-a-monitor-trigger}

[モニターのトリガーをテストする方法][12]については、テストおよびデバッグのページを参照してください。

## インシデントトリガー {#incident-triggers}

インシデントトリガーは、インシデントイベントに基づいて自動的に、またはインシデント内から手動でワークフローを実行できます。

<div class="alert alert-info">Incident Management 内で、インシデントのコンテキストを組み込んだ追加料金なしの自動化を設定するには、<a href="/incident_response/incident_management/setup_and_configuration/automations">Incident Automations</a> を参照してください。インシデントイベントが複数のトリガーの 1 つである場合や、ワークフローを Incident Management の外部で管理する場合は、インシデントトリガー付きのワークフローを使用します。</div>

ワークフローにインシデントトリガーを追加するには: 
1. [ワークフロー作成ページ][6] で [Trigger options](トリガーオプション) までスクロールし、{{< ui >}}Incident{{< /ui >}} をクリックします。
1. インシデントが宣言または更新された時や、定期的なスケジュールなど、ワークフローをトリガーするインシデントイベントタイプを選択します。
   手動トリガーの場合、Workflows はモニターや [インシデント通知ルール][16] で使用できるハンドルを作成します。
1. {{< ui >}}Create{{< /ui >}}をクリックします。
1. {{< ui >}}Publish{{< /ui >}} をクリックしてワークフローを公開します。ワークフローは公開されるまで実行されません。公開されたワークフローには、ワークフローの実行に基づいたコストが発生します。詳細については、[Datadog の料金ページ][11] を参照してください。

## フィーチャーフラグトリガー {#feature-flags-triggers}

Datadog Feature Flags のトリガーは、フラグイベントが発生したときにワークフローを自動的に開始します。イベントには、フラグの作成、構成の変更、ロールアウトの進捗、承認リクエストやレビューが含まれます。例えば、ロールアウトが一時停止したときやフラグが無効になったときに、Slack チャンネルに通知します。

Feature Flags の設定画面からのセットアップ、対応するイベントや条件、例については、[Feature Flags and Workflow Automation][18] を参照してください。

ワークフローに Feature Flags トリガーを追加するには: 

1. [ワークフロー作成ページ][6] で、ワークフローをトリガーする Feature Flag イベントを選択します。例えば、{{< ui >}}Feature Flag Enabled{{< /ui >}} または {{< ui >}}Feature Flag Rollout Paused{{< /ui >}} を選択します。
1. {{< ui >}}Create{{< /ui >}}をクリックします。
1. トリガーをクリックして、その条件を設定します。{{< ui >}}Feature flags{{< /ui >}}を選択し、環境に関連付けられたイベントについては、一致させる{{< ui >}}Environments{{< /ui >}}を選択します。フィールドを空のままにすると、すべての値に一致します。{{< ui >}}Feature Flag Created{{< /ui >}}トリガーは、新しく作成されたすべてのフラグに適用され、フラグや環境のフィルターはありません。
1. 実行するアクションを追加し、トリガーを最初のステップに接続します。
1. ワークフローを保存し、{{< ui >}}Publish{{< /ui >}}をクリックします。ワークフローは、公開されるまで自動的には実行されません。公開されたワークフローには、ワークフローの実行数に基づいたコストが発生します。詳細については、[Datadog の料金ページ][11]を参照してください。

既存のワークフローに Feature Flags トリガーを追加するには、{{< ui >}}Add Trigger{{< /ui >}} をクリックしてイベントタイプを選択します。

## セキュリティトリガー{#security-triggers}

セキュリティシグナルまたはセキュリティ検出結果に対して、ワークフローを自動的にトリガーできます。また、Cloud SIEM のセキュリティシグナルパネル、設定ミスパネル、ID リスクパネル、またはエンティティリスクパネルから、手動でワークフローをトリガーすることもできます。

**注**: セキュリティシグナル、セキュリティ検出結果、またはエンティティリスクにワークフローを追加する前に、そのワークフローにセキュリティトリガーが必要です。

### セキュリティ通知ルールトリガー{#security-notification-rule-triggers}

セキュリティ通知ルールがセキュリティシグナルまたはセキュリティ検出結果について通知を送信するたびにトリガーされるワークフローを設定できます。

通知ルールからワークフローをトリガーするには、まずワークフローにセキュリティトリガーを追加する必要があります。
1. ワークフローにセキュリティトリガーを追加します。
   - ワークフローにトリガーがない場合は、{{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Security{{< /ui >}}をクリックします。
   - ワークフローにすでに 1 つ以上のトリガーがあり、追加のトリガーとしてセキュリティトリガーを追加する場合は、{{< ui >}}Add Trigger{{< /ui >}} (稲妻) アイコンをクリックして {{< ui >}}Security{{< /ui >}} を選択します。
1. トリガーがワークフロー内のステップに接続されていることを確認してください。トリガーの下にあるプラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックしてドラッグすることで、トリガーをステップに接続できます。
1. トリガーをクリックし、{{< ui >}}Mention handle{{< /ui >}}を控えておきます。
1. セキュリティトリガーは、デフォルトで自動的にトリガーされるように設定されています。ワークフローを自動的にトリガーしたくない場合は、{{< ui >}}Automatic triggering{{< /ui >}} オプションを切り替えます。
1. ワークフローを保存します。
1. {{< ui >}}Publish{{< /ui >}}をクリックして、ワークフローを公開します。ワークフローは、公開するまで自動的には実行されません。公開されたワークフローには、ワークフローの実行回数に応じて料金が発生します。詳細については、[Datadog の料金ページ][11]を参照してください。

通知ルールにワークフローを追加します。
1. [Configuration][3] ページで、ワークフローのトリガーに使用する通知ルールを見つけるか、新しいルールを作成します。
1. {{< ui >}}Recipient{{< /ui >}}セクションで、ワークフローのメンション名を使用してワークフローを検索します。例：`@workflow-my-workflow`。
1. ドロップダウンからワークフローを選択します。セキュリティトリガーを持つワークフローのみがリストに表示されます。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

{{< img src="actions/workflows/trigger/notification-rule-trigger2.png" alt="通知ルールの受信者セクションへのワークフロー名の追加" >}}

通知ルールが発火するたびに、ワークフローの実行がトリガーされます。

### 手動トリガー {#manual-triggers-1}

Cloud SIEM のセキュリティシグナルパネル、設定ミスパネル、または ID リスクパネルから、手動でワークフローを開始できます。

1. サイドパネル上部の{{< ui >}}Next Steps{{< /ui >}}ボックスにある{{< ui >}}Run Workflow{{< /ui >}}をクリックします。
1. 検索モーダルで、実行するワークフローの名前を入力して選択します。セキュリティトリガーを持つワークフローのみがリストに表示されます。
1. ワークフローに入力パラメーターが必要な場合は、必要な値を入力します。入力パラメーターの横に表示されているオブジェクト JSON から値をコピーし、パラメーターフィールドに貼り付けることができます。
1. {{< ui >}}Run{{< /ui >}}をクリックします。

ワークフローの実行ステータスは、サイドパネルの{{< ui >}}Workflows{{< /ui >}}セクションで確認できます。

エンティティリスクパネルからエンティティに対してワークフローを実行する方法については、[エンティティでワークフローを実行する][19]を参照してください。

自動化できるセキュリティワークフローのその他の例については、[Workflow Automation でセキュリティワークフローを自動化する][4]を参照してください。

## カタログトリガー{#catalog-triggers}

ソフトウェアカタログエンティティからワークフローを実行するには、まずワークフローにソフトウェアカタログトリガーを追加する必要があります。

1. ワークフローにソフトウェアカタログトリガーを追加します。
   - ワークフローにトリガーがない場合は、{{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}}をクリックします。
   - ワークフローにすでに 1 つ以上のトリガーがあり、追加のトリガーとしてソフトウェアカタログを追加する場合は、{{< ui >}}Add Trigger{{< /ui >}} (稲妻) アイコンをクリックして {{< ui >}}Catalog{{< /ui >}} を選択します。
2. トリガーがワークフロー内のステップに接続されていることを確認してください。トリガーの下にあるプラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックしてドラッグすることで、トリガーをステップに接続できます。
3. ワークフローを保存します。
4. {{< ui >}}Publish{{< /ui >}}をクリックしてワークフローを公開します。公開されたワークフローには、ワークフローの実行回数に応じて料金が発生します。詳細については、[Datadog の料金ページ][11]を参照してください。

カタログエンティティからワークフローを実行します。

1. [Catalog page][14]で、リストからエンティティを選択します。
1. サイドパネル上部の{{< ui >}}Run Workflow{{< /ui >}}をクリックします。
1. 検索モーダルで、実行するワークフローの名前を入力して選択します。カタログトリガーを持つワークフローのみがリストに表示されます。
1. ワークフローに入力パラメーターが必要な場合は、必要に応じて値を入力します。
1. ワークフローを実行するには、{{< ui >}}Run{{< /ui >}}をクリックします。

## GitHub triggers {#github-triggers}

<div class="alert alert-info">この機能を使用するには、GitHub アカウントに Webhook を作成する権限が必要です。</div>

以下の手順で、GitHub からワークフローをトリガーできます。

1. ワークフローに GitHub トリガーを追加します。
   - ワークフローにトリガーがない場合は、{{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}GitHub{{< /ui >}}をクリックします。
   - ワークフローにすでに 1 つ以上のトリガーがあり、追加のトリガーとして GitHub を追加する場合は、{{< ui >}}Add Trigger{{< /ui >}} (稲妻) アイコンをクリックして {{< ui >}}GitHub{{< /ui >}} を選択します。
1. ワークフローのトリガーに使用する GitHub リポジトリに移動します。
1. GitHub で、{{< ui >}}Settings{{< /ui >}} をクリックし、{{< ui >}}Webhooks{{< /ui >}} をクリックしてから、{{< ui >}}Add webhook{{< /ui >}} をクリックします。
1. ワークフローの{{< ui >}}Configure{{< /ui >}}タブで、{{< ui >}}Payload URL{{< /ui >}}をコピーします。GitHub の Webhook 作成ページの {{< ui >}}Payload URL{{< /ui >}} フィールドに貼り付けます。
1. GitHub で、Webhook の {{< ui >}}Content type{{< /ui >}} を `application/json` に設定します。
1. GitHub で、16 文字以上のシークレットを作成し、そのシークレットをワークフローのトリガーの {{< ui >}}Secret{{< /ui >}} フィールドにコピーします。
1. GitHub で、Webhook をトリガーするイベントを選択し、{{< ui >}}Add webhook{{< /ui >}} をクリックします。
1. _必要に応じて_、ワークフローで{{< ui >}}\+{{< /ui >}}をクリックして{{< ui >}}Rate Limit{{< /ui >}}を追加します。
1. ワークフローの{{< ui >}}Save{{< /ui >}}をクリックします。
1. ワークフローを公開するには{{< ui >}}Publish{{< /ui >}}をクリックします。GitHub からワークフローをトリガーするには、事前に公開しておく必要があります。公開されたワークフローには、実行回数に応じて料金が発生します。詳細については、[Datadog の料金ページ][11]を参照してください。

## Slack トリガー {#slack-triggers}

<div class="alert alert-info">この機能を使用するには、Slack ワークスペースに Datadog App をインストールする必要があります。詳細については、<a href="/integrations/slack/?tab=datadogforslack#setup">Slack のセットアップ</a>を参照してください。</div>

<div class="alert alert-info"><strong>クイックスタート</strong>: クリックして、Slack トリガー付きの<a href="https://app.datadoghq.com/workflow/create?source=slack">ワークフロー</a>を作成します。</div>

Slack から`/datadog workflow`コマンドを使用して手動でワークフローをトリガーすることも、メッセージに絵文字リアクションが追加されたときやチャンネルにメッセージが投稿されたときに自動的にトリガーすることもできます。

### 手動 Slack トリガー {#manual-slack-trigger}

1. ワークフローに Slack トリガーを追加: 
   - ワークフローにトリガーがない場合は、{{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}をクリックします。
   - ワークフローにすでに 1 つ以上のトリガーがあり、追加のトリガーとして Slack トリガーを追加する場合は、{{< ui >}}Add Trigger{{< /ui >}} (稲妻) アイコンをクリックして{{< ui >}}Slack{{< /ui >}}を選択します。
1. トリガーがワークフロー内のステップに接続されていることを確認してください。トリガーの下にあるプラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックしてドラッグすることで、トリガーをステップに接続できます。
1. ワークフローの{{< ui >}}Save{{< /ui >}}をクリックします。
1. ワークフローを公開するには{{< ui >}}Publish{{< /ui >}}をクリックします。Slack からワークフローをトリガーするには、事前に公開しておく必要があります。公開されたワークフローには、実行回数に応じて料金が発生します。詳細については、[Datadog の料金ページ][11]を参照してください。
1. Datadog App が追加されている Slack チャンネルで`/datadog workflow`を実行し、ワークフローを選択して実行します。`/dd`エイリアスを使用して /datadog コマンドを実行することもできます。

### 絵文字リアクション Slack トリガー {#emoji-reaction-slack-trigger}

ユーザーが Slack のメッセージに特定の絵文字リアクションを追加したときに、ワークフローが自動的にトリガーされるように設定できます。

1. ワークフローに Slack トリガーを追加: 
   - ワークフローにトリガーがない場合は、{{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}をクリックします。
   - ワークフローにすでに 1 つ以上のトリガーがあり、追加のトリガーとして Slack トリガーを追加する場合は、{{< ui >}}Add Trigger{{< /ui >}} (稲妻) アイコンをクリックして{{< ui >}}Slack{{< /ui >}}を選択します。
1. {{< ui >}}Configure{{< /ui >}}タブで、リアクションを検知する Slack ワークスペースを選択します。
1. ワークスペースで`emoji:read`権限が必要な場合は、{{< ui >}}Enable Permission{{< /ui >}}をクリックして、必要なスコープで Slack アプリを再インストールします。
1. ワークフローをトリガーする絵文字リアクションを 1 つ以上選択します。
1. {{< ui >}}Save{{< /ui >}}をクリックし、次に{{< ui >}}Publish{{< /ui >}}をクリックします。

### Slack メッセージトリガー{#message-slack-trigger}

ルールに一致するメッセージが 1 つ以上の Slack チャンネルに投稿されたときに、ワークフローが自動的にトリガーされるように設定できます。

<div class="alert alert-info">Datadog Slack App は、選択した各チャンネルのメンバーである必要があります。Datadog Slack App 自体によって投稿されたメッセージは、ワークフローをトリガーしません。</div>

1. ワークフローに Slack トリガーを追加: 
   - ワークフローにトリガーがない場合は、{{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}をクリックします。
   - ワークフローにすでに 1 つ以上のトリガーがあり、追加のトリガーとして Slack トリガーを追加する場合は、{{< ui >}}Add Trigger{{< /ui >}} (稲妻) アイコンをクリックして{{< ui >}}Slack{{< /ui >}}を選択します。
1. {{< ui >}}Configure{{< /ui >}}タブの{{< ui >}}Message triggers{{< /ui >}}で、Slack {{< ui >}}Workspace{{< /ui >}}を選択します。
1. 監視する{{< ui >}}Channels{{< /ui >}}を1つ以上選択します。
1. {{< ui >}}Match type{{< /ui >}}を選択します: 
   - {{< ui >}}Any message{{< /ui >}}: 選択したチャンネル内のすべてのメッセージがワークフローをトリガーします。
   - {{< ui >}}Contains text{{< /ui >}}: メッセージには、{{< ui >}}Message pattern{{< /ui >}}に入力したテキストが含まれている必要があります。一致判定では大文字と小文字は区別されません。
   - {{< ui >}}Matches regular expression{{< /ui >}}: メッセージは、{{< ui >}}Message pattern{{< /ui >}}に入力する正規表現と一致する必要があります。一致判定では大文字と小文字が区別され、パターンはメッセージ内のどの位置でも一致します。メッセージ全体と一致させるには、例えば`^deploy\s+production$`のように、`^`と`$`を使用します。大文字と小文字を区別しないようにするには、パターンの先頭に`(?i)`を追加します。
1. 必要に応じて、対象とするメッセージをフィルタリングします: 
   - {{< ui >}}Thread replies{{< /ui >}}: {{< ui >}}Include all messages{{< /ui >}}、{{< ui >}}Only thread replies{{< /ui >}}、または{{< ui >}}Exclude thread replies{{< /ui >}}。
   - {{< ui >}}App messages{{< /ui >}}: {{< ui >}}Include all messages{{< /ui >}}、{{< ui >}}Only app messages{{< /ui >}}、または{{< ui >}}Exclude app messages{{< /ui >}}。
1. 別のパターンやチャンネルを監視するには、{{< ui >}}Add message rule{{< /ui >}}をクリックします。メッセージが複数のルールに一致する場合、ワークフローは 1 回だけ実行されます。
1. {{< ui >}}Save{{< /ui >}}をクリックし、{{< ui >}}Publish{{< /ui >}}をクリックします。

#### Slack メッセージへのアクセス{#access-the-slack-message}

ワークフローの後のステップで、`Source.slack_message`を使用してワークフローをトリガーしたメッセージを参照します: 

| 変数| 説明|
|---|---|
| `Source.slack_message.text` | メッセージのテキスト。|
| `Source.slack_message.user_id` | メッセージを投稿したユーザーの Slack ID (存在する場合)。|
| `Source.slack_message.channel_id` | メッセージが投稿されたチャンネルの Slack ID。|
| `Source.slack_message.team_id` | ワークスペースの Slack ID。|
| `Source.slack_message.message_ts` | メッセージの Slack タイムスタンプ。|
| `Source.slack_message.thread_ts` | メッセージがスレッド返信である場合の、親メッセージの Slack タイムスタンプ。|
| `Source.slack_message.app_id` | メッセージがアプリによって投稿された場合の、そのアプリの Slack ID。|
| `Source.slack_message.bot_id` | ボットによってメッセージが投稿された場合に、そのメッセージを投稿したボットの Slack ID。|

## API トリガー{#api-triggers}

API 呼び出しを使用してワークフローをトリガーするには、[API キー][8]と、`workflows_run`スコープを持つ[アプリケーションキー][9]が必要です。アプリケーションキーにスコープを追加する方法については、[スコープ][10]を参照してください。

<div class="alert alert-info">スコープなしのキーには、 <code>workflows_run</code> デフォルトではスコープが含まれません。セキュリティのベストプラクティスに従い、目的のタスクを実行するために必要な最小限のスコープを持つアプリケーションキーを使用するようにしてください。</div>

ワークフロー ID を含む POST リクエストをエンドポイント`https://api.datadoghq.com/api/v2/workflows/WORKFLOW-ID/instances`に送信することで、ワークフローをトリガーできます。ワークフローに API トリガーを追加すると、トリガーインターフェースに、ワークフローのトリガーに使用できる cURL リクエストの例が表示されます。

### ワークフローへの API トリガーの追加{#add-an-api-trigger-to-your-workflow}

ワークフローに API トリガーを追加するには: 
1. {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}API{{< /ui >}}をクリックします。
1. ワークフローキャンバスで [{{< ui >}}API{{< /ui >}}] をクリックし、ワークフローをトリガーするために必要なヘッダーとデータを含む、ワークフローの cURL リクエスト例を確認します。

   ワークフローをトリガーするための cURL リクエストは、次のような形式です: 
   {{< code-block lang="shell" >}}
curl -X POST \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{}' \
  https://api.datadoghq.com/api/v2/workflows/32866005-d275-4553-be86-9f1b13066d84/instances
{{< /code-block >}}

1. [{{< ui >}}Save{{< /ui >}}] をクリックします。
1. [{{< ui >}}Publish{{< /ui >}}] をクリックして、ワークフローを公開します。ワークフローを POST リクエストでトリガーするには、事前に公開する必要があります。公開されたワークフローには、ワークフローの実行に基づいたコストが発生します。詳細については、[Datadog の料金ページ][11]を参照してください。

### API リクエスト本文でデータを渡す{#pass-data-in-the-api-request-body}

リクエスト本文は JSON オブジェクトである必要があります。プレーンテキスト、XML、フォームエンコードされたデータなど、その他のリクエスト本文は `400` エラーで拒否され、ワークフローは実行されません。

JSON オブジェクトの構成方法は、ワークフローでデータをどのように使用するかによって異なります: 

- **入力パラメータを渡す**: ワークフローに[入力パラメータ][5]が含まれている場合は、リクエスト本文の `meta.payload` オブジェクトにその値を渡します。Datadog は、`meta.payload` 内のフィールドをワークフローの入力パラメータにマッピングします。次の例では、`example_input1` と `example_input2` の 2 つの入力パラメータを使用します: 

  {{< code-block lang="shell" >}}
curl -X POST \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{ "meta": { "payload": {
    "example_input1": "...",
    "example_input2": "..."
  } } }' \
  https://api.datadoghq.com/api/v2/workflows/32866005-d275-4553-be86-9f1b13066d84/instances
  {{< /code-block >}}

- **異なる構造の JSON オブジェクトを送信する**: リクエスト本文で `meta.payload` を使用しない場合(別のツールがリクエストを送信する場合など)、Datadog はそのフィールドを入力パラメータにマッピングしません。代わりに、ワークフロー内でリクエスト本文を解析します。

トリガーの後に実行されるワークフローのステップでは、`Source.api.requestBody` を使用して受信した API リクエストの本文を参照します。`Source.api.requestBody` には、`meta.payload` を使用するリクエストも含め、JSON リクエスト本文の生データが文字列として格納されます。個々のフィールドにアクセスする前に、`JSON.parse()` を使用して解析します。たとえば、`Source.api.requestBody.my_field` の代わりに `${JSON.parse(Source.api.requestBody).my_field}` を使用します。

## スケジュールトリガー{#scheduled-triggers}

ワークフローの実行をスケジュールするには、次の手順に従います。
1. ワークフローキャンバスで [{{< ui >}}Add an Automated Trigger{{< /ui >}}] をクリックし、[{{< ui >}}Schedule{{< /ui >}}] を選択します。
1. [{{< ui >}}Create{{< /ui >}}] をクリックして、サービスアカウントを作成します。詳細については、[サービスアカウントとして実行][17]を参照してください。
1. 実行時刻と頻度を入力します。
1. (任意) [{{< ui >}}Memo{{< /ui >}}] フィールドにワークフローの説明を入力します。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。
1. [{{< ui >}}Publish{{< /ui >}}] をクリックします。スケジュールされたワークフローは、公開するまで実行されません。公開されたワークフローには、ワークフローの実行に基づいたコストが発生します。詳細については、[Datadog の料金ページ][11]を参照してください。

## ワークフローからワークフローをトリガーする{#trigger-a-workflow-from-a-workflow}

{{< ui >}}Trigger Workflow{{< /ui >}}アクションを使用して、別のワークフローから子ワークフローをトリガーできます。例えば、複数のワークフローで再利用する必要がある複雑な一連のステップがある場合、すべてのワークフローでそれらのステップを再作成する必要はありません。代わりに、それらのステップを新しいワークフローに追加し、[Trigger Workflow](ワークフローをトリガー) アクションを使用して他のワークフローからトリガーします。

<div class="alert alert-info">課金上、子ワークフローをトリガーすると、新たなワークフローの実行として計上されます。</div>

子ワークフローに[入力パラメータ][5]がある場合、それらは [Trigger Workflow] アクションの必須フィールドとして表示されます。次の例では、`service_name` が子ワークフローの入力パラメータとして設定されているため、`service_name` 入力パラメータが必須です。

{{< img src="actions/workflows/trigger/trigger-workflow-step.png" alt="service_name 入力パラメータは子ワークフローで必須です" style="width:100%;" >}}

### 子ワークフローの結果にアクセスする{#access-the-result-of-a-child-workflow}

子ワークフローで {{< ui >}}Output parameters{{< /ui >}} を定義すると、子ワークフローの結果を親ワークフローに渡せます。親ワークフローで `WorkflowOutputs` コンテキスト変数を使用して、子ワークフローの出力パラメータを取得します。たとえば、`Example_workflow` という名前の子ワークフローに `exampleList` という名前の出力パラメータがある場合、`Steps.Example_workflow.workflowOutputs.exampleList` を使用して子ワークフローの結果にアクセスします。

## 実行履歴{#run-history}

ワークフローをトリガーすると、ワークフローページがそのワークフローの [{{< ui >}}Run History{{< /ui >}}] に切り替わります。左上の [{{< ui >}}Configuration{{< /ui >}}] または [{{< ui >}}Run History{{< /ui >}}] をクリックして、構成ビューと実行履歴ビューを切り替えます。実行履歴を使用して、トリガーされたワークフローの進行状況を確認したり、[失敗したステップをデバッグ][13]したりします。

## 関連記事{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>ご質問やご意見はありますか？[Datadog Community Slack][7]の{{< ui >}}#workflows{{< /ui >}}チャンネルにご参加ください。

[1]: /ja/actions/workflows/access_and_auth/#workflow-identity
[2]: https://app.datadoghq.com/monitors/manage
[3]: https://app.datadoghq.com/security/configuration/notification-rules
[4]: /ja/security/cloud_security_management/workflows
[5]: /ja/actions/workflows/build/#input-parameters
[6]: https://app.datadoghq.com/workflow/create
[7]: https://chat.datadoghq.com/
[8]: /ja/account_management/api-app-keys/#api-keys
[9]: /ja/account_management/api-app-keys/#application-keys
[10]: /ja/account_management/api-app-keys/#scopes
[11]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[12]: /ja/actions/workflows/test_and_debug/#test-a-monitor-trigger
[13]: /ja/actions/workflows/test_and_debug/#debug-a-failed-step
[14]: https://app.datadoghq.com/software
[15]: /ja/incident_response/incident_management/setup_and_configuration/automations
[16]: /ja/incident_response/incident_management/setup_and_configuration/notification_rules/
[17]: /ja/actions/workflows/access_and_auth/#run-as-a-service-account
[18]: /ja/feature_flags/concepts/workflow_automation/
[19]: /ja/security/cloud_siem/triage_and_investigate/entities_and_risk_scoring/#run-workflows-on-an-entity