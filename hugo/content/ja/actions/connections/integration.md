---
aliases:
- /ja/actions/connections/aws_integration/
- /ja/actions/connections/integration_connections/
description: 既存の Datadog インテグレーションの認証情報を使用して、ワークフローやアプリでのアクションを認証します。
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: ドキュメント
  text: 接続の認証情報の詳細
- link: /actions/execution_policies/
  tag: ドキュメント
  text: Execution Policies によるアクションへのアクセス制御
title: インテグレーション接続
---
## 概要 {#overview}

インテグレーション接続を使用すると、Datadog Workflow Automation、Actions、[Bits Guardrails][11] (サポートされている修復アクションの場合) は、別の接続を作成せずに、Datadog インテグレーションで既に構成されている認証情報を使用できます。インテグレーションに応じて、Datadog は、[Execution Policies][1] (AWS と Azure の場合) またはインテグレーションインスタンスの {{< ui >}}Executor{{< /ui >}} 権限 (ServiceNow の場合) によってアクション実行権限を制御します。

## サポートされているユースケース {#supported-use-cases}

インテグレーション接続は以下でサポートされています。

- **ServiceNow**: 既存の ServiceNow インテグレーションインスタンスの認証情報を使用して、ServiceNow アクションを実行します。権限は、インテグレーションインスタンスの {{< ui >}}Executor{{< /ui >}} 権限によって制御されます。[構成](#configuration) セクションを参照します。
- **AWS**: 既存の AWS インテグレーションアカウントの認証情報を使用して、[Execution Policies][1] によって承認された AWS アクション (読み取りと書き込み) を実行します。[AWS と Azure のインテグレーション接続](#aws-and-azure-integration-connections) セクションを参照します。
- **Azure**: 既存の Azure インテグレーションの App Registration の認証情報を使用して、[Execution Policies][1] によって承認された Azure アクション (読み取りと書き込み) を実行します。[AWS と Azure のインテグレーション接続](#aws-and-azure-integration-connections) セクションを参照します。

その他のインテグレーションや操作については、[接続を作成][2] します。

## 構成 {#configuration}

セットアップ方法は、インテグレーションによるアクションの承認方法によって異なります。

- **ServiceNow**: 以下の説明に従って、インテグレーションインスタンスに {{< ui >}}Executor{{< /ui >}} 権限を付与します。
- **AWS** と **Azure**: 対象の AWS アカウントまたは Azure App Registration 用に {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] を作成します。[AWS と Azure のインテグレーション接続](#aws-and-azure-integration-connections) セクションを参照します。

開始する前に、インテグレーションが有効であり、そのアクセス権を管理する権限があることを確認します。

### 1. ServiceNow インテグレーションの権限設定 {#1-configure-servicenow-integration-permissions}

ServiceNow インテグレーションインスタンスの {{< ui >}}Executor{{< /ui >}} 権限を設定するには:

1. Datadog で、[[**Integrations**]][3] に移動します。
1. {{< ui >}}ServiceNow{{< /ui >}} インテグレーションをクリックします。
1. アクションの実行に使用する ServiceNow インスタンスを選択します。
1. [{{< ui >}}Set Permissions{{< /ui >}}] をクリックします。
    - [{{< ui >}}Set Permissions{{< /ui >}}] ボタンの代わりに [{{< ui >}}Request Edit Access{{< /ui >}}] ボタンが表示される場合は、Datadog 組織の管理者に、インスタンスの Editor として追加するよう依頼してください。
1. ユーザー、チーム、または組織を選択し、[{{< ui >}}Add{{< /ui >}}] をクリックします。
1. [{{< ui >}}People with access{{< /ui >}}] で [{{< ui >}}Executor{{< /ui >}}] 権限を選択します。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。

### 2. ServiceNow インテグレーションのアクションへの追加 {#2-add-the-servicenow-integration-to-an-action}

1. [Workflow Automation][4] で、編集するワークフローをクリックします。
1. ServiceNow アクションを追加します。
1. 設定ペインで [{{< ui >}}Connection{{< /ui >}}] ドロップダウンをクリックし、[{{< ui >}}Existing ServiceNow Integrations{{< /ui >}}] までスクロールします。
1. 前のステップで設定した ServiceNow インスタンスを選択します。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。

<a id="aws-integration-connections"></a>
<a id="azure-integration-connections"></a>

## AWS と Azure のインテグレーション接続 {#aws-and-azure-integration-connections}

AWS と Azure のインテグレーション接続では、既存の Datadog AWS または Azure インテグレーションの認証情報を使用して、ワークフローと Action Catalog で読み取りおよび書き込みアクションを実行します:

- **AWS**: Datadog AWS インテグレーションのデフォルト IAM ロールを引き受けます。
- **Azure**: Datadog Azure インテグレーションで構成された App Registration を使用して認証します。

Datadog は、インテグレーションレベルの権限ではなく、[Execution Policies][1] を通じて AWS と Azure のインテグレーション接続のアクションを承認します。インテグレーションレベルの表示・編集権限 (AWS アカウントや Azure の構成に対する {{< ui >}}Viewer{{< /ui >}} および {{< ui >}}Editor{{< /ui >}} アクセス、AWS と Azure の構成に関する RBAC 権限など) は、アクションを実行できるユーザーではなく、インテグレーションの設定を表示・変更できるユーザーのみを制御します。

<a id="aws-requirements"></a>

### 要件 {#requirements}

AWS または Azure のインテグレーション接続でアクションを実行するには、Datadog とクラウドプロバイダーの両方がその操作を承認する必要があります。Execution Policies は不足しているクラウド権限を付与せず、クラウド権限によって Datadog の承認が回避されることもありません。Execution Policy の要件と、クラウドプロバイダーの認証および権限の要件を満たします:

- **Execution Policy による承認**: {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] は、実行するユーザーまたはワークフローの ID ({{< ui >}}Resolver{{< /ui >}} または {{< ui >}}Editor{{< /ui >}} アクセス) に、対象の AWS アカウントとリージョン、または Azure App Registration とサブスクリプションに対してアクションを実行する権限を付与します。ただし、一致する {{< ui >}}Deny{{< /ui >}} ポリシーがない場合に限ります。
- **AWS の認証と権限**:
    - 対象の AWS アカウントで Datadog AWS インテグレーションが有効で、[Role Delegation][5] を使用して構成されています。IAM アクセスキーで構成された AWS インテグレーションはサポートされていません。AWS インテグレーションをまだ設定していない場合は、[AWS インテグレーションのドキュメント][6] を参照します。
    - AWS インテグレーションのデフォルト IAM ロールには、アクションに必要な AWS IAM 権限 (たとえば `ecs:ListClusters` や `ec2:RebootInstances`) があります。アクションの実行時、AWS はそれらの IAM 権限を個別に適用します。
- **Azure の認証と権限**:
    - Datadog Azure インテグレーションが **Public Azure** の App Registration で有効になっています。Azure Government とその他のソブリン Azure クラウドはサポートされていません。Azure インテグレーションをまだ設定していない場合は、[Azure インテグレーションのドキュメント][9] を参照します。
    - App Registration に、アクションに必要な Azure RBAC ロールと Microsoft Entra ID 権限が付与されています。アクションの実行時、Azure はそれらのロールと権限を個別に適用します。

### ワークフローでの AWS または Azure のインテグレーション接続の使用 {#use-an-aws-or-azure-integration-connection-in-a-workflow}

ワークフローに AWS または Azure のインテグレーション接続を追加する前に、[**Actions > Execution Policies** for AWS][7] または [**Actions > Execution Policies** for Azure][10] から {{< ui >}}Allow{{< /ui >}} Execution Policy を作成します。[[**Integrations**]][3] を開き、[{{< ui >}}Amazon Web Services{{< /ui >}}] または [{{< ui >}}Azure{{< /ui >}}] を選択して、AWS アカウントまたは Azure App Registration を選択し、[{{< ui >}}Execution Policies{{< /ui >}}] をクリックすることもできます。Execution Policies ページの [Create an Execution Policy][8] セクションを参照します。

ワークフローの所有者のみが、そのワークフローの Execution Policies を有効にできます。

1. [Workflow Automation][4] で、編集するワークフローをクリックします。
1. ワークフローで Execution Policies が無効になっている場合は、歯車 ({{< ui >}}Settings{{< /ui >}}) アイコンをクリックし、[{{< ui >}}Edit permissions{{< /ui >}}] をクリックして [{{< ui >}}Enable actions to run using Execution Policies{{< /ui >}}] をオンにし、[{{< ui >}}Save{{< /ui >}}] をクリックします。
1. AWS または Azure のアクション (例: {{< ui >}}List ECS Clusters{{< /ui >}} または {{< ui >}}List VMs for subscription{{< /ui >}}) を追加します。
1. 構成ペインで、[{{< ui >}}Connection{{< /ui >}}] ドロップダウンをクリックし、[{{< ui >}}Existing AWS Integrations{{< /ui >}}] または [{{< ui >}}Existing Azure Integrations{{< /ui >}}] までスクロールします。
1. 対象とする AWS アカウントまたは Azure アプリ登録を選択します。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/execution_policies/
[2]: /ja/actions/connections/#create-a-connection
[3]: https://app.datadoghq.com/integrations
[4]: https://app.datadoghq.com/workflow
[5]: /ja/integrations/guide/aws-manual-setup/?tab=roledelegation
[6]: /ja/integrations/amazon_web_services/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=aws
[8]: /ja/actions/execution_policies/#create-an-execution-policy
[9]: /ja/integrations/azure/
[10]: https://app.datadoghq.com/actions/execution-policies?integration=azure
[11]: /ja/bits_ai/bits_remediation/guardrails/