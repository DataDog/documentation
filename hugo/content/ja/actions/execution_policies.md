---
aliases:
- /ja/actions/private_actions/execution_policies/
description: プライベートアクションおよびSlackアクションの実行ポリシーを使用して、誰がどの操作をどこで実行できるかを制御します。
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: ドキュメント
  text: プライベートアクションの概要
- link: /actions/private_actions/authorize_private_actions/
  tag: ドキュメント
  text: プライベートアクションの認可
- link: /actions/connections/
  tag: ドキュメント
  text: 接続
title: 実行ポリシー
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Execution Policies は、お客様の <a href="/getting_started/site">Datadog site</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## 概要 {#overview}

Execution Policies を使用すると、誰がどのアクションをどこで実行できるかを制御できます。各 Execution Policy は、一連のアクションとその適用先となるターゲットに対する単一の許可または拒否ルールです。Execution Policies は認証情報を保存しません。これらは認証ではなく、認可を制御します。

Execution Policies は、以下の種類のアクションを認可します: 

プライベートアクション
: Datadog Agent 内の[プライベートアクションランナー][1]で実行されるアクション。ポリシーは、Agent タグで選択した Agent を対象とします。Execution Policies は、*所有者なし*として登録されたランナーにのみ適用されます。所有者なしのランナーは、特定のユーザーに紐付けられるのではなく、Private Action Runner 機能を持つ API キーで登録されます。[登録と所有権][2]を参照します。

Slackアクション
: Datadog クラウドで実行される Slack アクション。ポリシーは、Slack ワークスペースとプライベートチャンネルを対象とします。パブリックチャンネルにはポリシーは不要です。

Execution Policies には、主に 2 つの利点があります: 

- **大規模なアクセス管理**: ランナーに接続をアタッチする場合、各プライベートアクションランナーで、インテグレーションごとに 1 つの[接続][3]を作成します。そのアプローチでは、大規模なフリート全体で管理することが困難になります。1 つの Execution Policy で、複数のターゲットへのアクセスを同時に制御できます。単一のポリシーで複数のターゲットをリストすることもできるため、同じルールを複製することなく、複数のチームや環境をカバーできます。
- **きめ細かな制御**: 特定のアクションまたはアクションセットを許可または拒否します。Kubernetes名前空間やSlackチャンネルなど、特定のターゲットにポリシーを制限します。

## 前提条件{#prerequisites}

- **Execution Groups Write** (`ExecutionGroupWrite`) 権限。[権限](#permissions)セクションを参照してください。
- プライベートアクションの場合: 、Datadog Agent 内で実行され、所有者なしとして登録されたプライベートアクションランナー。
- Slack アクションの場合: 、Slack ワークスペースにインストールされた[Slack インテグレーション][4]。

## 権限 {#permissions}

Execution Policies の作成、更新、削除には、**Execution Groups Write** (`ExecutionGroupWrite`) 権限が必要です。

- デフォルトの **Datadog Admin** ロールには、この権限が含まれています。
- 他のユーザーにこの権限を付与するには、[カスタムロール][5]に追加し、Execution Policies を管理するユーザーまたはチームにそのロールを割り当てます。

この権限は、Execution Policies を管理できるユーザーを制御します。特定の Execution Policy を使用できるユーザーを制御するには、そのポリシーの[[Access](#access)](アクセス)設定を参照します。

## ポリシー構造 {#policy-structure}

Execution Policy は、以下の要素で構成される単一の許可または拒否ルールです: 

効果
: [**Allow**](許可)または[**Deny**](拒否)。新しいポリシーはデフォルトで[**Allow**]に設定されます。

アクション
: 単一のインテグレーションに属する、ポリシーの対象となるアクション。特定のアクションを選択したり、バンドル全体を選択したり、すべてのアクションまたはすべての読み取り専用アクションをカバーするセレクターを使用したりできます。

ターゲット
: ポリシーの適用先。ターゲットはアクションのタイプによって異なります。[ターゲット](#targets)セクションを参照します。

アクセス
: ポリシーを表示および編集できるユーザー、およびポリシーが適用される対象。[Access](#access) セクションを参照します。

### ターゲット {#targets}

ターゲットで Execution Policy の適用先を指定します。ポリシーは複数のターゲットを定義できるため、ポリシーを複製することなく、同じルールで複数のリソースセットをカバーできます。

{{% collapse-content title="プライベートアクション: Agent" level="h4" id="targets-private-actions" %}}

プライベートアクションの場合、ターゲットは、ポリシーを適用する Agent (プライベートアクションランナーを実行している Agent) を選択する Agent タグのセットです。例えば、チームごと、または環境ごとに 1 つのターゲットを定義できます。

- タグは AND 条件で照合されます。Agent がターゲットと一致するには、ターゲット内のすべてのタグを持っている必要があります。
- プライベートアクションランナーが有効になっているすべての Agent に一致させるには、ターゲットとしてワイルドカード `*` を単独で使用します。
- `env:*` や `*:prod` などの部分的なワイルドカードやパターン化されたワイルドカード、および `*` と他のタグの組み合わせはサポートされていません。
- オプションで、同じポリシー上の複数のターゲットを区別しやすくするために、ターゲットに名前を付けます。

ターゲットのタグを編集すると、Datadog は一致する Agent の数をリアルタイムで表示します。

一部のインテグレーションでは、ポリシーをさらに制限するスコープもサポートされています。例えば、Kubernetes の場合は、[**Target Namespaces**](ターゲット名前空間)を設定して、ポリシーを特定の名前空間に限定します。

ターゲットのない Execution Policy も有効ですが、効果はありません。Agent と一致することがないため、何も認可しません。Datadog はこれらのポリシーに [targets nothing](対象なし) というラベルを付けるため、設定を完了するかポリシーを削除する必要があることがわかります。

{{% /collapse-content %}}

{{% collapse-content title="Slack アクション: ワークスペースとチャンネル" level="h4" id="targets-slack" %}}

Slack アクションの場合、ポリシーは Slack ワークスペースとプライベートチャンネルを対象とします: 

ワークスペース
: ポリシーが適用される Slack ワークスペース。1 つ以上のワークスペース、または[**All workspaces**](すべてのワークスペース)を選択します。ワークスペースが指定されていないポリシーはアクティブになりません。

チャンネル
: このポリシーが適用されるプライベートチャンネル。チャンネル名で一致します。`incident-response`のような正確なチャンネル名を入力するか、`incident-*`のように`*`を使用して任意の文字列に一致させます。選択したワークスペース内のすべてのプライベートチャンネルに一致させるには、[**Channels**](チャンネル)を空のままにします。

ポリシーは、チャンネルを対象とするSlackアクションのみをカバーできます。

{{% /collapse-content %}}

### Access {#access}

Execution Policies には、誰がポリシーを表示・管理できるか、また誰にポリシーが適用されるかを制御する[**Access**]設定があります。Access は、[`ExecutionGroupWrite`権限](#permissions)と併用されます。権限によって Execution Policies を管理できるユーザーが決まり、Access によって各ユーザーが表示・編集できるポリシーや、各ユーザーに適用されるポリシーが決まります。

| アクセスレベル | 表示可能 | 編集可能 | 適用対象 |
|---|:---:|:---:|:---:|
| **[Viewer](閲覧者)** | はい | いいえ | いいえ |
| **Resolver** | はい | いいえ | はい |
| **Editor** | はい | はい | はい |

ポリシーがユーザーに「適用される」かどうかによって、Access と認可が結び付けられます。[**Allow**](許可)ポリシーは、適用対象のユーザーにのみそのアクションを許可し、[**Deny**](拒否)ポリシーは、適用対象のユーザーのみを制限します。**Viewer**はポリシーを表示できますが、そのポリシーによってアクションを許可されたり制限されたりすることはありません。

Execution Policy を作成すると、その Editor になります。他のユーザーにポリシーを適用するには、[**Edit access**](アクセス権の編集)をクリックし、ユーザー、チーム、または組織に **Resolver** または **Editor** のアクセス権を付与します。

## Execution Policy の作成 {#create-an-execution-policy}

1. [**Actions > Execution Policies**][6](アクション > 実行ポリシー)に移動し、[**Create Execution Policy**](実行ポリシーを作成)をクリックします。
2. [**Name**](名前)を入力するか(例: `read-only-kubernetes`)、自動生成された名前を使用します。
3. [**Effect**](効果)を [**Allow**] または [**Deny**] に設定します。
4. [**Actions**](アクション)で [**Integration**](インテグレーション)を選択し、含めるアクションを選択します。
5. インテグレーションのターゲットを設定します: 
    [- **Private actions**](プライベートアクション): 必要に応じて、Kubernetes の [**Target Namespaces**](ターゲット名前空間)などのスコープを設定します。[**Targets**](ターゲット)で 1 つ以上のタグを追加し、このポリシーの適用対象となる Agents を選択します。[Private actions: Agents](#targets-private-actions) セクションを参照してください。
    [- **Slack actions**](Slack アクション): [**Workspaces**](ワークスペース)で 1 つ以上の Slack ワークスペース、または [**All workspaces**](すべてのワークスペース)を選択します。[**Channels**](チャンネル)で、チャンネル名またはパターンを入力するか、フィールドを空のままにします。[Slack actions: Workspaces and channels](#targets-slack) セクションを参照してください。
6. [**Access**](アクセス)で [**Edit access**] をクリックし、ポリシーを表示・編集できるユーザーと、その適用対象を設定します。[Access](#access) セクションを参照してください。
7. [**Create**](作成)をクリックします。

[Execution Policies](実行ポリシー)ページで特定のインテグレーションのポリシーを表示するには、[**Integration**] ファセットでそのインテグレーションを選択します。

## ワークフローでの Execution Policy の使用 {#use-an-execution-policy-in-a-workflow}

ワークフローの所有者のみが、そのワークフローで Execution Policies を有効にできます。

1. 所有するワークフローを開きます。
1. 歯車([**Settings**](設定))アイコンをクリックし、[**Edit permissions**](権限の編集)をクリックします。
1. [**Execution Policies**] で [**Enable actions to run using Execution Policies**](Execution Policies を使用したアクションの実行を有効にする)をオンにします。
1. [**Save**](保存)をクリックします。

<div class="alert alert-warning">ワークフローが所有者として実行される場合、その編集者は所有者のポリシーで許可されているすべてのアクションを実行できます。これを制限するには、ワークフローの [<a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a>](実行ユーザー) ID を [<strong>Initiator</strong>](開始者)または [<strong>Service Account</strong>](サービスアカウント)に設定します。</div>

### プライベートアクションステップからの Agent の指定 {#target-an-agent-from-a-private-action-step}

ワークフローでプライベートアクションステップを設定する際は、Agent を直接指定できます。

1. ステップの接続ピッカーで [**Connection**](接続)ではなく [**Target**](ターゲット)を選択します。
2. Agent の識別方法を選択します: 
    [- **Hostname**](ホスト名): 特定の Datadog Agent ホスト上のプライベートアクションランナーに使用します。
    [- **Orch Cluster ID**](オーケストレーションクラスター ID): Kubernetes Cluster Agent 内のプライベートアクションランナーに使用します。
3. 対象の Agent のホスト名またはオーケストレーションクラスター ID を入力します。
4. アクションに認証が必要な場合は、[**Credentials**](認証情報)で[認証情報のみの接続][9]を選択します。

Agent を指定すると、その Agent のみで識別される、ステップ用の仮想接続が作成されます。仮想接続には認証情報は含まれません。認証情報のみの接続を選択すると、その接続が認証情報を提供します。ワークフローの実行時、そのターゲットと要求元ユーザーに対して Execution Policy がアクションを認可している場合にのみ、アクションが実行されます。

認証情報の設定手順については、[プライベートアクションの認証情報の取り扱い][8]を参照してください。

### Slack ステップからのプライベート Slack チャンネルの指定 {#target-a-private-slack-channel-from-a-slack-step}

Slack ステップでワークスペースを選択し、Execution Policy で使用が許可されているプライベートチャンネルを入力します。

ワークフローで Execution Policies が無効の場合、プライベートチャンネルを指定した Slack ステップには [**Enable Execution Policies to target private Slack channels**](プライベート Slack チャンネルを指定するには Execution Policies を有効にする)と表示されます。ワークフローの所有者の場合は、[**Enable**](有効にする)をクリックします。それ以外の場合は、ワークフローの所有者に連絡してください。

## サポートされているインテグレーション {#supported-integrations}

実行ポリシーは、以下のインテグレーションに対するアクションを承認します。

| インテグレーション | 種類 | ターゲット |
|---|---|---|
| **Kubernetes** (`com.datadoghq.kubernetes.*`) | プライベートアクション | Agents、オプションで Target Namespaces を指定可能 |
| **Remote Action** (`com.datadoghq.remoteaction.*`)、rshell バンドル(`runCommand` アクション)とネットワークパスアクションを含む | プライベートアクション | Agents |
| **Script** (`com.datadoghq.script.*`) | プライベートアクション | Agents |
| **HTTP** (`com.datadoghq.http.*`) | プライベートアクション | Agents |
| **MongoDB** (`com.datadoghq.mongodb.*`) | プライベートアクション | Agents |
| **Slack** | Slack アクション | ワークスペースとプライベートチャンネル |

[プライベートアクションランナーのリファレンス][7]には、各ランナーの種類がサポートするプライベートアクションが記載されています。インテグレーションを Execution Policies で認可できない場合は、代わりに[接続][3]を使用します。

## デフォルトの Execution Policies {#default-execution-policies}

プライベートアクション向けには、Datadog が組織にデフォルトの Execution Policies をプロビジョニングします。これにより、ランナーが登録されるとすぐに読み取り専用アクションを使用できます。独自の設定は不要です。これらは次のとおりです: 

- プライベートアクションランナーを実行するすべての Agent を対象にします(ターゲットセレクター `*`)。
- 読み取り専用の Kubernetes アクションと読み取り専用の Remote Action アクションを許可します。
- 組織内のすべてのユーザーが、それらの読み取り専用アクションを実行できるようにします。Datadog Admin ロールにデフォルトで含まれる `ExecutionGroupWrite` 権限を持つユーザーは、それらを編集することもできます。

デフォルトの Execution Policies は、読み取り専用のプライベートアクションのみを対象とします。書き込み可能なアクションを実行する場合、またはアクセスを特定の Agent、名前空間、チーム、ユーザーに限定する場合は、[Execution Policy の作成](#create-an-execution-policy)セクションを参照します。

## 認可ワークフロー {#authorization-workflow}

認可は、アクションが実行される前に Datadog で行われます。すべての評価は、次の 2 つのルールに従います: 

- **デフォルト拒否**: アクションを明示的に許可するポリシーがない場合、そのアクションは拒否されます。
- **拒否は許可に優先する**: 一致するポリシーのいずれかがアクションを拒否する場合、別のポリシーが許可していても、そのアクションは拒否されます。

### プライベートアクション {#private-actions}

タスクがディスパッチされる前に認可が行われるため、ランナーは認可済みのアクションのみを実行します。Datadog Agent 内のランナーに対してプライベートアクションが要求された場合: 

1. Datadog は、対象の Agent(ホスト名またはオーケストレーションクラスター ID(識別子) で特定)とそのタグを識別します。
2. Datadog は、[**Targets**](ターゲット)がそれらのタグと一致する Execution Policies を検索します。
3. Datadog は、要求されたアクションと要求元のユーザーについて、一致するポリシーを評価します。
4. ポリシーがアクションを許可し、拒否するポリシーが存在しない場合、タスクは Agent にディスパッチされ、実行されます。それ以外の場合、アクションは拒否され、Agent には到達しません。

### Slack アクション {#slack-actions}

Slack アクションが実行されるとき: 

1. Datadog は、対象のワークスペースとチャンネルを特定します。
2. チャンネルがパブリックの場合、アクションが実行されます。Datadog はポリシーをチェックしません。
3. チャンネルがプライベートの場合、Datadog はそのアクション、ワークスペース、チャンネル、およびアクションを実行する主体について Execution Policies を評価します。
4. ポリシーがアクションを許可し、かつ拒否するポリシーが存在しない場合、アクションが実行されます。そうでなければ、そのアクションは拒否されます。

## 関連情報 {#further-reading}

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