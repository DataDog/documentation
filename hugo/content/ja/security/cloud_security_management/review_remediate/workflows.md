---
aliases:
- /ja/security/cloud_security_management/workflows
further_reading:
- link: /security/cloud_security_management
  tag: ドキュメント
  text: Cloud Security
- link: /actions/workflows/
  tag: ドキュメント
  text: Workflow Automation
products:
- icon: cloud-security-management
  name: Workload Protection
  url: /security/workload_protection/
- icon: cloud-security-management
  name: Cloud Security の誤構成
  url: /security/cloud_security_management/misconfigurations/
- icon: cloud-security-management
  name: Cloud Security アイデンティティリスク
  url: /security/cloud_security_management/identity_risks/
title: Workflow Automation によるセキュリティワークフローの自動化
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation は、選択した Datadog サイト ({{< region-param key=dd_site_name >}}) でのプレビュー版です。</div>
{{< /site-region >}}

{{< product-availability >}}

[Datadog Workflow Automation][1] を使用すると、インフラストラクチャーやツールに接続するアクションで構成されるワークフローを構築することで、エンドツーエンドのプロセスをオーケストレーションおよび自動化できます。

[Cloud Security][2] で Workflow Automation を使用して、セキュリティ関連のワークフローを自動化します。たとえば、[インタラクティブな Slack メッセージを介してパブリック Amazon S3 バケットへのアクセスをブロックする](#block-access-to-aws-s3-bucket-via-slack)、または [Jira の課題を自動的に作成してチームに割り当てる](#automatically-create-and-assign-a-jira-issue)といったワークフローを作成できます。

## トリガーとソースの仕組みの理解 {#understanding-how-triggers-and-sources-work}

Workflow Automation では、ワークフローを手動または自動でトリガーできます。以下の例では、サイドパネル上部にある**次のステップ**ボックスの**ワークフローを実行**ボタンをクリックして、ワークフローを手動でトリガーしています。

ワークフローをトリガーすると、トリガーで指定された[ソースオブジェクト変数][7]がワークフローに渡され、後続のステップで使用できるようになります。以下の例でのトリガーイベントは新しいセキュリティ検出結果です。

## ワークフローを構築する {#build-a-workflow}

すぐに使えるブループリントに含まれる事前設定済みのフローを使用するか、カスタムワークフローを作成することで、ワークフローを構築できます。ワークフローの作成方法の詳細については、[Workflow Automation のドキュメント][3]を参照してください。

### Slack 経由で Amazon S3 バケットへのアクセスをブロックする {#block-access-to-amazon-s3-bucket-via-slack}

この例では、パブリック Amazon S3 バケットが検出されたときにインタラクティブな Slack メッセージを送信する修復ワークフローを作成します。**承認**または**却下**をクリックすると、S3 バケットへのアクセスを自動的にブロックするか何もせずに終了するかを選択できます。

**注**: このワークフローを構築するには、[Slack インテグレーション][5]を構成する必要があります。

#### ワークフローを初期化する {#initialize-the-workflow}

1. [Workflow Automation ページ][4]で、**新規ワークフロー**をクリックします。
1. **トリガーを追加** > **Security** をクリックします。

   **注**: ワークフローを実行するには事前にセキュリティトリガーを含める必要があります。

   トリガーの[ソースオブジェクト変数][7]を使用すると、タイトル (`{{ Source.securityFinding.attributes.title }}`) のようなセキュリティ誤構成データにアクセスできます。
1. ワークフローの名前を入力し、**保存**をクリックします。

#### JS 関数を追加する {#add-js-function}

次に、JavaScript Data Transformation Function アクションをキャンバスに追加し、誤構成のタグからリージョン名を返すように構成します。

1. ワークフローキャンバスのプラス (`+`) アイコンをクリックして、別のステップを追加します。
2. **JS Function** アクションを検索して選択し、ワークフローキャンバスにステップとして追加します。
3. ワークフローキャンバスのステップをクリックし、スクリプトエディターに以下を貼り付けます。
   {{< code-block lang="javascript" >}}
    // Gets the region info from the misconfiguration tags
    // Use `$` to access Trigger or Steps data.
    // Use `_` to access Lodash.
    // See https://lodash.com/ for reference.

    let tags = $.Source.securityFinding.tags

    let region = tags.filter(t => t.includes('region:'))
    if(region.length == 1){
        return region[0].split(':')[1]
    } else {
        return '';
    }
    {{< /code-block >}}

#### Slack アクションを追加する {#add-slack-action}

1. ワークフローキャンバスのプラス (`+`) アイコンをクリックして、別のステップを追加します。
2. Slack 用の**決定する**アクションを検索して選択し、ワークフローキャンバスにステップとして追加します。
3. ワークフローキャンバスのステップをクリックし、以下の情報を入力します。
    - **ワークスペース**: Slack ワークスペースの名前。
    - **チャンネル**: Slack メッセージの送信先チャンネル。
    - **プロンプトテキスト**: Slack メッセージの選択ボタンのすぐ上に表示されるテキスト。例: "{{ Source.securityFinding.attributes.resource_name }}` in region `{{ Steps.GetRegion.data }}` のパブリックアクセスをブロックしますか"

##### ワークフローを承認する {#approve-workflow}

1. ワークフローキャンバスの**承認**の下にあるプラス (`+`) アイコンをクリックして、別のステップを追加します。
2. Amazon S3 用の**パブリックアクセスをブロックする**アクションを検索して選択し、ワークフローキャンバスにステップとして追加します。
3. ワークフローキャンバスのステップをクリックし、以下の情報を入力します。
    - **コネクション**: AWS インテグレーション用のワークフローコネクションの名前。
    - **リージョン**: `{{ Steps.GetRegion.data }}`
    - **Bucket name**: `{{ Source.securityFinding.attributes.resource_name }}`
4. Under the **Block public access** step on the workflow canvas, click the plus (`+`) アイコンで別のステップを追加します。
5. Slack 用の**メッセージを送信する**アクションを検索して選択し、ワークフローキャンバスにステップとして追加します。
3. ワークフローキャンバスのステップをクリックし、以下の情報を入力します。
    - **ワークスペース**: Slack ワークスペースの名前。
    - **チャンネル**: Slack メッセージの送信先チャンネル。
    - **メッセージテキスト**: Slack メッセージに表示されるテキスト。例:
    {{< code-block lang="text" >}}
    S3 bucket `{{ Source.securityFinding.attributes.resource_name }}` successfully blocked. AWS API response: 
    ```{{ Steps.Block_public_access }}```

    The issue will be marked as fixed the next time the resource is scanned, which can take up to one hour.
    {{< /code-block >}}

##### ワークフローを却下する {#reject-workflow}

1. ワークフローキャンバスの**却下**の下にあるプラス (`+`) アイコンをクリックして、別のステップを追加します。
2. Slack 用の**メッセージを送信する**アクションを検索して選択し、ワークフローキャンバスにステップとして追加します。
3. ワークフローキャンバスのステップをクリックし、以下の情報を入力します。
    - **ワークスペース**: Slack ワークスペースの名前。
    - **チャンネル**: Slack メッセージの送信先チャンネル。
    - **メッセージテキスト**: Slack メッセージに表示されるテキスト (例: "User declined the action")。
4. **保存**をクリックします。

### Jira の問題を自動的に作成して割り当てる {#automatically-create-and-assign-a-jira-issue}

この例では、セキュリティ検出結果が検出されたときに Jira の問題を作成して適切なチームに割り当てる、自動チケットルーティングワークフローを作成します。

**注**: このワークフローを構築するには、[Jira インテグレーション][6]を構成する必要があります。

#### ワークフローを初期化する {#initialize-the-workflow-1}

1. [Workflow Automation ページ][4]で、**新規ワークフロー**をクリックします。
1. **トリガーを追加** > **Security** をクリックします。

   **注**: ワークフローを実行するには事前にセキュリティトリガーを含める必要があります。
   
   トリガーの[ソースオブジェクト変数][7]を使用すると、タイトル `{{ Source.securityFinding.attributes.title }}` のようなセキュリティ誤構成データにアクセスできます。
1. ワークフローの名前を入力し、**保存**をクリックします。

#### Jira アクションを追加する {#add-jira-action}

1. ワークフローキャンバスのプラス (`+`) アイコンをクリックして、別のステップを追加します。
2. **問題を作成する** Jira アクションを検索して選択し、ワークフローキャンバスにステップとして追加します。
3. ワークフローキャンバスのステップをクリックし、以下の情報を入力します。
    - **Jira アカウント**: Jira アカウントの URL。
    - **プロジェクト**: `{{ Source.securityFinding.tags_value.team }}`
    - **Summary**: `{{ Source.securityFinding.attributes.title }}`
4. **保存**をクリックします。

## ワークフローをトリガーする {#trigger-a-workflow}

既存のワークフローは、誤構成や ID リスクエクスプローラーからトリガーできるほか、サイドパネルでリソースを開いているときにもトリガーできます。
- エクスプローラーでリソースにカーソルを合わせ、表示される**アクション**ドロップダウンをクリックしてから、**ワークフローを実行**をクリックします。
  {{< img src="security/cspm/run_workflow_explorer.png" alt="誤構成エクスプローラーからリソースに対してワークフローを実行する" style="width:100%;" >}}
- サイドパネルの**次のステップ**セクションで**ワークフローを実行**をクリックし、実行するワークフローを選択します。
  {{< img src="security/cspm/run_workflow_next_steps.png" alt="サイドパネルの次のステップセクションからワークフローを実行する" style="width:30%;" >}}

実行可能なワークフローのリストに表示されるためには、ワークフローにセキュリティトリガーが必要です。ワークフローによっては、インシデントの詳細や重大度、影響を受ける S3 バケットの名前、アラートを送信する Slack チャンネルなど、追加の入力パラメーターの入力が求められる場合があります。

ワークフローの実行後、サイドパネルに追加情報が表示されます。リンクをクリックすると、ワークフローを表示できます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/workflows
[2]: /ja/security/cloud_security_management/
[3]: /ja/actions/workflows/build/
[4]: https://app.datadoghq.com/workflow
[5]: /ja/integrations/slack/
[6]: /ja/integrations/jira/
[7]: /ja/actions/workflows/variables/#context-variables