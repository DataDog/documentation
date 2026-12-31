---
aliases:
- /ja/actions/private_actions/execution_policies/
description: プライベート、Slack、AWS、Azure のアクションについて、Execution Policies を使用して、誰がどのアクションをどこで実行できるかを制御します。
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: ドキュメント
  text: プライベートアクションの概要
- link: /actions/private_actions/authorize_private_actions/
  tag: ドキュメント
  text: プライベートアクションを認可する
- link: /actions/connections/
  tag: ドキュメント
  text: 接続
- link: /actions/connections/integration/
  tag: ドキュメント
  text: 統合接続
title: Execution Policies
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Execution Policies は、<a href="/getting_started/site">Datadog サイト</a>ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## 概要 {#overview}

Execution Policies を使用すると、誰がどのアクションをどこで実行できるかを制御できます。各 Execution Policy は、一連のアクションとその適用対象を指定する、単一の許可または拒否のルールです。Execution Policies には認証情報は保存されません。これらは認証ではなく、認可を制御します。

Execution Policies は、以下の種類のアクションを認可します。

プライベートアクション
: Datadog Agent 内の[プライベートアクションランナー][1]で実行されるアクション。ポリシーは、Agent タグで選択した Agent を対象とします。Execution Policies は、*ownerless* として登録されたランナーにのみ適用されます。ownerless ランナーは、特定のユーザーに紐付けられるのではなく、Private Action Runner 権限を持つ API キーで登録されます。[登録と所有権][2]を参照してください。

Slackアクション
: Datadog クラウドで実行される Slack アクション。ポリシーは、Slack ワークスペースとプライベートチャンネルを対象とします。パブリックチャンネルにはポリシーは必要ありません。

AWSアクション
: AWS 統合接続を使用して Datadog クラウドで実行される AWS アクション (読み取りと書き込み)。ポリシーは AWS 統合アカウントを対象とし、必要に応じて AWS リージョンでフィルタリングできます。AWS は、Execution Policies に加えて、AWS 統合のデフォルト IAM ロールを適用します。[Integration Connections](統合接続) ページの [AWS integration connections][10] セクションを参照します。

Azureアクション
: Public Azure の Azure 統合接続を使用して Datadog クラウドで実行される Azure アクション (読み取りと書き込み)。ポリシーは Datadog Azure 統合で構成された Azure App Registrations を対象とし、必要に応じて Azure サブスクリプションでフィルタリングできます。Azure は、Execution Policies に加えて、App Registration の Azure RBAC ロールと Microsoft Entra ID 権限を適用します。[Integration Connections](統合接続) ページの [Azure integration connections][11] セクションを参照します。

Execution Policies には、主に 2 つの利点があります。

- **大規模なアクセス管理**: 接続をランナーに紐付ける方式では、各プライベートアクションランナーで、統合ごとに 1 つの[接続][3]を作成します。そのアプローチでは、大規模なフリート全体で管理するのが困難になります。Execution Policy を使用すると、一度に多くのターゲットへのアクセスを制御できます。単一のポリシーで複数のターゲットを指定することもできるため、同じルールを複製することなく、複数のチームや環境をカバーできます。
- **きめ細かな制御**: 特定のアクションまたはアクションセットを許可または拒否します。Kubernetes 名前空間、Slack チャンネル、AWS リージョン、Azure サブスクリプションなど、特定のターゲットにポリシーを制限します。

## 前提条件 {#prerequisites}

- **Execution Groups Write** (`execution_groups_write`) 権限。[権限](#permissions)セクションを参照してください。
- プライベートアクションの場合: Datadog Agent 内で実行され、ownerless として登録されたプライベートアクションランナー。
- Slack アクションの場合: Slack ワークスペースにインストールされた[Slack インテグレーション][4]。
- AWS アクションの場合: [Role Delegation][13] を使用して構成された有効な[Datadog AWS インテグレーション][12] (IAM アクセスキーはサポートされていません)。
- Azure アクションの場合: Public Azure に App Registration がある有効な[Datadog Azure インテグレーション][14] (Azure Government とソブリンクラウドはサポートされていません)。

## 権限 {#permissions}

Execution Policies の作成、更新、削除には、**Execution Groups Write** (`execution_groups_write`) 権限が必要です。Execution Policies の表示には、**Execution Groups Read** (`execution_groups_read`) 権限が必要です。

- デフォルトの **Datadog Admin** ロールには **Execution Groups Write** (`execution_groups_write`) が含まれており、すべてのデフォルト管理ロールには **Execution Groups Read** (`execution_groups_read`) が含まれています。
- ほかのユーザーに **Execution Groups Write** を付与するには、[カスタムロール][5]に追加し、Execution Policies を管理するユーザーまたはチームにそのロールを割り当てます。

これらの権限は、誰が Execution Policies を管理できるかを制御します。特定の Execution Policy を使用できるユーザーを制御するには、[Access](#access) セクションを参照します。AWS と Azure のアクションでは、統合設定の権限 (**AWS Configuration Read**、**AWS Configuration Edit**、**AWS Configurations Manage**、**Azure Configuration Read**、**Azure Configuration Edit**、**Azure Configurations Manage**) は、Datadog で統合設定を表示または変更できるユーザーのみを制御し、アクションを実行できるユーザーは制御しません。

## ポリシー構造 {#policy-structure}

Execution Policy は、以下の要素で構成される単一の許可または拒否のルールです。

効果
: **[Allow]** または **[Deny]**。新しいポリシーのデフォルトは **[Allow]** です。

アクション
: 単一の統合に含まれる、ポリシーの対象となるアクション。特定のアクションを選択したり、バンドル全体を選択したり、すべてのアクションまたはすべての読み取り専用アクションをカバーするセレクターを使用したりできます。

ターゲット
: ポリシーの適用先。ターゲットはアクションのタイプによって異なります。[ターゲット](#targets) セクションを参照してください。

アクセス
: ポリシーを表示・編集できるユーザーと、ポリシーが適用されるユーザー。[アクセス](#access) セクションを参照してください。

### ターゲット {#targets}

ターゲットは、Execution Policy の適用先を指定します。ポリシーで複数のターゲットを定義できるため、ポリシーを複製することなく、同じルールで複数のリソースセットをカバーできます。

{{% collapse-content title="プライベートアクション: Agent" level="h4" id="targets-private-actions" %}}

プライベートアクションでは、ターゲットは、ポリシーが適用されるプライベートアクションランナーを実行している Agent を選択する Agent タグのセットです。たとえば、チームごと、または環境ごとに 1 つのターゲットを定義できます。

- タグは AND 条件で照合されます。Agent がターゲットと一致するには、そのターゲットに含まれるすべてのタグを持つ必要があります。
- プライベートアクションランナーが有効になっているすべての Agent を対象にするには、ワイルドカード `*` のみをターゲットとして使用します。
- `env:*` や `*:prod` のような部分的またはパターン化されたワイルドカードや、`*` とほかのタグの組み合わせはサポートされていません。
- オプションとして、ターゲットに名前を付けると、同じポリシー上の複数のターゲットを区別しやすくなります。

ターゲットのタグを編集すると、Datadog はそのターゲットに一致する Agent の数をリアルタイムで表示します。

一部のインテグレーションでは、ポリシーをさらに制限するスコープもサポートされています。たとえば、Kubernetes の場合、**[Target Namespaces](ターゲットネームスペース)** を設定して、ポリシーを特定のネームスペースに制限します。

ターゲットのない Execution Policy は有効ですが、効果はありません。Agent と一致することはないため、何も認可しません。Datadog はこれらのポリシーに [targets nothing](ターゲットなし) というラベルを付けるため、ポリシーの設定を完了するか削除する必要があることがわかります。

{{% /collapse-content %}}

{{% collapse-content title="Slack アクション: ワークスペースとチャンネル" level="h4" id="targets-slack" %}}

Slack アクションの場合、ポリシーは Slack ワークスペースとプライベートチャンネルを対象とします。

[Workspaces](ワークスペース)
: ポリシーが適用される Slack ワークスペース。1 つ以上のワークスペース、または **[All workspaces](すべてのワークスペース)** を選択します。ワークスペースが指定されていないポリシーは非アクティブです。

[Channels](チャンネル)
: ポリシーが適用されるプライベートチャンネル(チャンネル名で照合)。`incident-response` のようにチャンネル名を正確に入力するか、`*` を使用して `incident-*` のように任意の文字列に一致させます。**[Channels]** を空のままにすると、選択したワークスペース内のすべてのプライベートチャンネルに一致します。

ポリシーは、チャンネルを対象とする Slack アクションのみを対象にできます。

{{% /collapse-content %}}

{{% collapse-content title="AWS アクション: アカウントとリージョン" level="h4" id="targets-aws" %}}

AWS アクションの場合、ポリシーは AWS インテグレーションのアカウントを対象とし、必要に応じて実行範囲を特定の AWS リージョンに限定できます。

[Target Accounts](ターゲットアカウント)
: ポリシーが適用される、Datadog AWS インテグレーションで構成された AWS アカウント。アカウント名、12 桁の AWS アカウント ID、またはインテグレーション ID で検索します。アカウントを選択すると、その Datadog AWS インテグレーションの UUID (`aws_integration_id:<uuid>`) と照合されます。ポリシーには最大 100 個のターゲットを含めることができます。オプションで、同じポリシー上の複数のターゲットを区別するためにターゲット名を追加します。

[Target Regions](ターゲットリージョン)
: 任意。ポリシーを特定の AWS リージョンに限定します。AWS リージョンのリストから選択するか、`*` をワイルドカードとして使用したパターンを入力します(例: `us-east-*`)。**[Target Regions]** を空のままにすると、ポリシーはすべてのリージョンに適用されます。`region` 入力を受け取らない AWS アクションは、リージョンフィルターによる制限を受けません。

ターゲットのない Execution Policy は有効ですが、効果はなく、アクションを認可しません。

{{% /collapse-content %}}

{{% collapse-content title="Azure アクション: App Registrations とサブスクリプション" level="h4" id="targets-azure" %}}

Azure アクションの場合、ポリシーは Datadog Azure インテグレーションで構成された Azure App Registrations (Public Azure のみ) を対象とし、必要に応じて実行範囲を特定の Azure サブスクリプションに限定できます。

App Registration
: ポリシーが適用される、Datadog Azure インテグレーションで構成され、テナント ID とクライアント ID で識別される Azure App Registrations (`Tenant: <tenant_id>、Account: <client_id>`)。ポリシーには最大 100 個のターゲットを含めることができます。オプションで、同じポリシー上の複数のターゲットを区別するためにターゲット名を追加します。

[Target Subscriptions](ターゲットサブスクリプション)
: 任意。ポリシーを特定の Azure サブスクリプションに限定します。選択した App Registrations に属するサブスクリプションから選択するか、サブスクリプション ID または `*` をワイルドカードとして使用したパターンを入力します。**[Target Subscriptions]** を空のままにすると、ポリシーはすべてのサブスクリプションに適用されます。`subscriptionId` 入力を受け取らない Azure アクションは、サブスクリプションフィルターによる制限を受けません。

ターゲットのない Execution Policy は有効ですが、効果はなく、アクションを認可しません。

{{% /collapse-content %}}

### [Access](アクセス) {#access}

Execution Policies には、誰がポリシーを表示・管理できるか、また誰にポリシーが適用されるかを制御する **[Access]** 設定があります。[Access] は **[Execution Groups Write](実行グループの書き込み)** (`execution_groups_write`) 権限と連携します([[Permissions](権限)](#permissions) セクションを参照)。この権限は誰が Execution Policies を管理できるかを決め、[Access] は各ユーザーがどのポリシーを表示・編集できるか、またどのポリシーの適用対象になるかを決めます。

| [Access level](アクセスレベル) | 表示可能 | 編集可能 | ポリシーの適用対象 |
|---|:---:|:---:|:---:|
| **[Viewer](閲覧者)** | はい | いいえ | いいえ |
| **[Resolver](リゾルバー)** | はい | いいえ | はい |
| **[Editor](エディター)** | はい | はい | はい |

ポリシーがユーザーに「適用される」かどうかが、[Access] と認可を結びつけます。**[Allow](許可)** ポリシーは、適用対象のユーザーにのみアクションを許可し、**[Deny](拒否)** ポリシーは、適用対象のユーザーのみを制限します。**[Viewer]** はポリシーを表示できますが、そのポリシーによってアクションを許可されたり、制限されたりすることはありません。

Execution Policy を作成すると、そのポリシーの [Editor] になります。ポリシーを他のユーザーに適用するには、**[Edit access](アクセス権の編集)** をクリックし、ユーザー、チーム、または組織に **[Resolver]** または **[Editor]** のアクセス権を付与します。

## Execution Policy の作成 {#create-an-execution-policy}

1. [**[Actions > Execution Policies](Actions > Execution Policies)**][6] に移動し(AWS または Azure の場合は、**Amazon Web Services** または **Azure** のインテグレーションタイルを開き、アカウントまたは App Registration を選択して **[Execution Policies](実行ポリシー)** をクリックし)、**[Create Execution Policy](Execution Policy の作成)** をクリックします。
2. **[Name](名前)** を入力するか(例: `read-only-kubernetes`)、自動生成された名前を使用します。
3. **[Effect](効果)** を **[Allow]** または **[Deny]** に設定します。
4. **[Actions](アクション)** で **[Integration](インテグレーション)** を選択し、含めるアクションを選択します。
5. インテグレーションのターゲットを設定します: 
    - **[Private actions](プライベートアクション)**: 必要に応じて、Kubernetes の **[Target Namespaces]** などのスコープを設定します。**[Targets](ターゲット)** で 1 つ以上のタグを追加し、このポリシーを適用する Agent を選択します。[プライベートアクション: Agent](#targets-private-actions) セクションを参照します。
    - **Slack アクション**: **[Workspaces]** で 1 つ以上の Slack ワークスペース、または **[All workspaces]** を選択します。**[Channels]** でチャンネル名やパターンを入力するか、フィールドを空のままにします。[Slack アクション: ワークスペースとチャンネル](#targets-slack) セクションを参照します。
    - **AWS アクション**: **[Targets]** の **[Target Accounts]** でアカウントを選択します(アカウントを追加するには **[Add target](ターゲットを追加)** をクリックします)。必要に応じて、[**Target Regions**](対象リージョン) で AWS リージョンを選択するか、ワイルドカードパターンを入力するか、すべてのリージョンを対象とする場合はフィールドを空欄にします。[AWS アクション: アカウントとリージョン](#targets-aws)のセクションを参照してください。
    - **Azure アクション**: [**Targets**](ターゲット) で [**App Registration**](アプリ登録) を選択します(アプリ登録を追加するには、[**Add target**](ターゲットを追加) をクリックします)。必要に応じて、[**Target Subscriptions**](対象サブスクリプション) で Azure サブスクリプションを選択するか、ワイルドカードパターンを入力するか、すべてのサブスクリプションを対象とする場合はフィールドを空欄にします。[Azure アクション: アプリ登録とサブスクリプション](#targets-azure)のセクションを参照してください。
6. [**Access**](アクセス) で [**Edit access**](アクセスを編集) をクリックし、ポリシーを表示・編集できるユーザーと、ポリシーの適用対象を設定します。[[Access](#access)] セクションを参照してください。
7. [**Create**](作成) をクリックします。

[Execution Policies](実行ポリシー) ページで特定のインテグレーションのポリシーを表示するには、[**Integration**](インテグレーション) ファセットでそのインテグレーションを選択します。

## ワークフローでの Execution Policy の使用{#use-an-execution-policy-in-a-workflow}

ワークフローの所有者のみが、そのワークフローの Execution Policies を有効にできます。

1. 所有しているワークフローを開きます。
1. 歯車アイコン([**Settings**](設定))をクリックしてから、[**Edit permissions**](権限を編集) をクリックします。
1. [**Execution Policies**] で [**Enable actions to run using Execution Policies**](Execution Policies を使用したアクションの実行を有効にする) をオンにします。
1. [**Save**](保存) をクリックします。

<div class="alert alert-warning">ワークフローが所有者として実行される場合、そのワークフローの編集者は所有者のポリシーで許可されているすべてのアクションを実行できます。これを制限するには、ワークフローの [<a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a>](実行者) ID を [<strong>Initiator</strong>](開始者) または [<strong>Service Account</strong>](サービスアカウント) に設定します。</div>

### プライベートアクションステップからの Agent の指定{#target-an-agent-from-a-private-action-step}

ワークフローでプライベートアクションステップを設定する際は、Agent を直接指定できます: 

1. ステップの接続ピッカーで、[**Connection**](接続) ではなく [**Target**](ターゲット) を選択します。
2. Agent の識別方法を選択します: 
    [- **Hostname**](ホスト名): 特定の Datadog Agent ホスト上のプライベートアクションランナーに使用します。
    [- **Orch Cluster ID**](オーケストレーションクラスター ID): Kubernetes Cluster Agent 内のプライベートアクションランナーに使用します。
3. 対象の Agent のホスト名またはオーケストレーションクラスター ID を入力します。
4. アクションに認証が必要な場合は、[**Credentials**](認証情報) で [認証情報のみの接続][9]を選択します。

Agent をターゲットにすると、そのステップに対して、対象の Agent のみで識別される仮想接続が作成されます。仮想接続には資格情報は含まれません。資格情報のみの接続を選択した場合、その接続が資格情報を提供します。ワークフローの実行時、対象のターゲットと要求元ユーザーについて Execution Policy がアクションを許可している場合にのみ、そのアクションが実行されます。

資格情報の設定手順については、[プライベートアクションの資格情報の取り扱い][8]を参照してください。

### Slack ステップからのプライベート Slack チャンネルの指定{#target-a-private-slack-channel-from-a-slack-step}

Slack ステップでワークスペースを選択し、Execution Policy で使用が許可されているプライベートチャンネルを入力します。

ワークフローで Execution Policies が無効になっている場合、プライベートチャンネルを対象とする Slack ステップには **Enable Execution Policies to target private Slack channels** と表示されます。ワークフローの所有者であれば、[**Enable**](有効にする) をクリックします。それ以外の場合は、ワークフローの所有者に連絡してください。

### AWS ステップからの AWS アカウントの指定{#target-an-aws-account-from-an-aws-step}

AWS ステップで [**Connection**] ドロップダウンを開き、[**Existing AWS Integrations**](既存の AWS インテグレーション) までスクロールして、Execution Policy で使用が許可されている AWS アカウントを選択します。

ワークフローで Execution Policies が無効になっている場合、ワークフローエディターに **Enable Execution Policies to save this workflow** と表示されます。ワークフローの所有者であれば、[**Enable**] をクリックします。それ以外の場合は、ワークフローの所有者に連絡してください。

ワークフローの実行時、Datadog はワークフローの [**Run as**][15] ID に対する Execution Policies を確認し、AWS は AWS インテグレーションのデフォルトの IAM (Identity and Access Management) ロールに付与された権限を適用します。同じ AWS アカウントで別の IAM ロールを引き受けるには、専用の [AWS Assume Role 接続][3]を作成します。

### Azure ステップからの Azure アプリ登録の指定{#target-an-azure-app-registration-from-an-azure-step}

Azure ステップで [**Connection**] ドロップダウンを開き、[**Existing Azure Integrations**](既存の Azure インテグレーション) までスクロールして、Execution Policy で使用が許可されているアプリ登録を選択します。

ワークフローで Execution Policies が無効になっている場合、ワークフローエディターに **Enable Execution Policies to save this workflow** と表示されます。ワークフローの所有者であれば、[**Enable**] をクリックします。それ以外の場合は、ワークフローの所有者に連絡してください。

ワークフローの実行時、Datadog はワークフローの [**Run as**][15] ID に対する Execution Policies を確認し、Azure はアプリ登録に割り当てられた Azure RBAC (ロールベースのアクセス制御) ロールと Microsoft Entra ID の権限を適用します。

## サポートされている統合{#supported-integrations}

Execution Policies は、以下のインテグレーションのアクションを許可します: 

| 統合| タイプ| ターゲット|
|---|---|---|
| **Kubernetes** (`com.datadoghq.kubernetes.*`) | プライベートアクション| Agent (オプションで [Target Namespaces] (対象の名前空間) を指定可能)|
| **Remote Action** (`com.datadoghq.remoteaction.*`)、rshell バンドル(`runCommand` アクション)およびネットワークパスアクションを含む| プライベートアクション| Agent|
| **Script** (`com.datadoghq.script.*`) | プライベートアクション| Agent|
| **HTTP** (`com.datadoghq.http.*`) | プライベートアクション| Agent|
| **MongoDB** (`com.datadoghq.mongodb.*`) | プライベートアクション| Agent|
| **Slack** | Slack アクション| ワークスペースとプライベートチャンネル|
| **AWS** (`com.datadoghq.aws.*`) | AWS アクション| AWS インテグレーションアカウント(オプションで [Target Regions] を指定可能)|
| **Azure** (`com.datadoghq.azure.*`) | Azure アクション| Azure アプリ登録(Public Azure、オプションで [Target Subscriptions] を指定可能)|

[プライベートアクションランナーリファレンス][7]には、各ランナータイプがサポートするプライベートアクションが記載されています。統合を Execution Policies で認可できない場合は、代わりに [Connections][3] を使用します。

## Default Execution Policies {#default-execution-policies}

プライベートアクションについては、Datadog が組織内にデフォルトの Execution Policies をプロビジョニングするため、ランナーが登録されるとすぐに読み取り専用アクションが機能します。独自の設定は不要です。これらのポリシーは次のとおりです: 

- プライベートアクションランナーを実行するすべての Agent を対象にします(ターゲットセレクター `*`)。
- 読み取り専用の Kubernetes アクションと読み取り専用の Remote Action アクションを許可します。
- 組織内のすべてのユーザーがそれらの読み取り専用アクションを実行できるようにします。[Datadog Admin](Datadog 管理者) ロールにデフォルトで含まれる `execution_groups_write` 権限を持つユーザーは、これらのポリシーも編集できます。

デフォルトの Execution Policies が対象とするのは、読み取り専用のプライベートアクションだけです。書き込み可能なアクションを実行する場合、またはアクセスを特定の Agent、名前空間、チーム、ユーザーに限定する場合は、[Execution Policy の作成](#create-an-execution-policy)セクションを参照します。

AWS および Azure のアクションには、自動的に作成されるデフォルトの Execution Policies はありません。AWS または Azure のインテグレーション接続を使用するアクションを実行する前に、**Execution Groups Write** (`execution_groups_write`) 権限を持つユーザーが、対象のアカウントまたは App Registration に対する **Allow** Execution Policy を作成する必要があります。[Execution Policy の作成](#create-an-execution-policy)セクションを参照します。

## 認可ワークフロー {#authorization-workflow}

認可は、アクションが実行される前に Datadog で行われます。すべての評価は、次の 2 つのルールに従います: 

- **デフォルトで拒否**: アクションを明示的に許可するポリシーがない場合、そのアクションは拒否されます。
- **拒否は許可に優先**: 一致するポリシーのいずれかがアクションを拒否する場合、別のポリシーが許可していても、そのアクションは拒否されます。

### プライベートアクション {#private-actions}

承認はタスクがディスパッチされる前に行われるため、ランナーはすでに承認されたアクションのみを実行します。Datadog Agent 内のランナーに対してプライベートアクションがリクエストされた場合: 

1. Datadogは、ターゲットのAgent（ホスト名またはオーケストレーションクラスターIDによる）とそのタグを識別します。
2. Datadog は、**Targets** がこれらのタグと一致する Execution Policies を検索します。
3. Datadogは、要求されたアクションと要求元のユーザーについて、一致するポリシーを評価します。
4. ポリシーがアクションを許可し、かつ拒否するポリシーが存在しない場合、タスクはAgentにディスパッチされ、実行されます。それ以外の場合、アクションは拒否され、Agentに到達することはありません。

### Slack アクション {#slack-actions}

Slack アクションが実行されるとき: 

1. Datadogは、ターゲットのワークスペースとチャンネルを解決します。
2. チャンネルがパブリックの場合、アクションが実行されます。Datadogはポリシーをチェックしません。
3. チャンネルがプライベートの場合、Datadog はそのアクション、ワークスペース、チャンネル、およびアクションの実行主体について Execution Policies を評価します。
4. ポリシーでアクションが許可されており、かつ拒否するポリシーが存在しない場合、そのアクションは実行されます。それ以外の場合、アクションは拒否されます。

### AWS アクション {#aws-actions}

AWS インテグレーション接続を使用して AWS アクションを実行するには、Datadog と AWS の両方で認可が必要です。Execution Policies は不足している AWS IAM 権限を付与せず、AWS IAM 権限によって Datadog の認可が回避されることもありません。

AWS インテグレーション接続を使用して AWS アクションを実行する場合: 

1. DatadogはターゲットのAWSインテグレーションアカウント（`aws_integration_id:<uuid>`）を特定し、アクションに`region`入力が含まれている場合はターゲットのAWSリージョンを特定します。
2. Datadog は、アクション、対象アカウント、該当する場合はリージョンのスコープ、およびアクションの実行主体(ワークフローでは [**Run as**][15] の実行主体、それ以外では実行ユーザー)に一致する Execution Policies を評価します。
3. その実行主体(**Resolver** または **Editor** のアクセス権)に適用される一致した **Allow** ポリシーがない場合、または一致した **Deny** ポリシーが 1 つでも適用される場合、Datadog は AWS を呼び出す前にアクションを拒否します。
4. Datadog がアクションを認可すると、Datadog は AWS インテグレーションのデフォルトの IAM ロールを引き受け、AWS にリクエストを送信します。AWSはIAMロールの権限を独自にチェックし、そのロールで許可されている場合にのみ操作を実行します。

### Azure アクション {#azure-actions}

Azure インテグレーション接続を使用して Azure アクションを実行するには、Datadog と Azure の両方で認可が必要です。Execution Policies は不足している Azure RBAC または Microsoft Entra ID の権限を付与せず、Azure の権限によって Datadog の認可が回避されることもありません。

Azure インテグレーション接続を使用して Azure アクションを実行する場合: 

1. Datadog は対象の Azure App Registration (テナント ID とクライアント ID で識別)を特定し、アクションに `subscriptionId` 入力が含まれる場合は、対象の Azure サブスクリプションも特定します。
2. Datadog は、アクション、対象の App Registration、該当する場合はサブスクリプションのスコープ、およびアクションの実行主体(ワークフローでは [**Run as**][15] の実行主体、それ以外では実行ユーザー)に一致する Execution Policies を評価します。
3. その実行主体(**Resolver** または **Editor** のアクセス権)に適用される一致した **Allow** ポリシーがない場合、または一致した **Deny** ポリシーが 1 つでも適用される場合、Datadog は Azure を呼び出す前にアクションを拒否します。
4. Datadog がアクションを認可すると、Datadog は Public Azure の App Registration で認証し、Azure にリクエストを送信します。Azure は、App Registration に適用される Azure RBAC ロールと Microsoft Entra ID の権限を個別に確認します。Azureは、それらの権限が許可している場合にのみ操作を実行します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/private_actions/
[2]: /ja/actions/private_actions/enroll_runner/
[3]: /ja/actions/connections/
[4]: /ja/integrations/slack/
[5]: /ja/account_management/rbac/
[6]: https://app.datadoghq.com/actions/execution-policies
[7]: /ja/actions/private_actions/reference/
[8]: /ja/actions/connections/private_action_credentials/
[9]: /ja/actions/private_actions/authorize_private_actions/#connections
[10]: /ja/actions/connections/integration/#aws-integration-connections
[11]: /ja/actions/connections/integration/#azure-integration-connections
[12]: /ja/integrations/amazon_web_services/
[13]: /ja/integrations/guide/aws-manual-setup/?tab=roledelegation
[14]: /ja/integrations/azure/
[15]: /ja/actions/workflows/access_and_auth/#workflow-identity