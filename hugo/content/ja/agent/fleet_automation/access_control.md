---
description: ロール権限とスコープ付き権限を使用して、Fleet Automation で Datadog Agent のアップグレードや設定を行えるユーザーと、対象となる
  Agent を制御します。
disable_toc: false
further_reading:
- link: /agent/fleet_automation/
  tag: ドキュメント
  text: Fleet Automation
- link: /account_management/rbac/
  tag: ドキュメント
  text: ロールベースのアクセス制御
- link: /account_management/rbac/granular_access/
  tag: ドキュメント
  text: きめ細かなアクセス制御
- link: /account_management/teams/
  tag: ドキュメント
  text: Datadog Teams
title: Fleet Automation へのアクセス制御
---
Fleet Automation は、2 つのレイヤーのアクセス制御を使用します。

- **ロール権限**は、Agent のアップグレードや設定など、ユーザーが Fleet Automation で実行できるアクションを制御します。ロール権限はすべての組織で利用可能です。
- **スコープ付き権限**は、それらのアクションを特定の Agent に限定します。スコープ付き権限は、プレビュー段階にあるきめ細かなアクセス制御の一部です。

Agent をアップグレードまたは設定するには、ユーザーにはそのアクションに対するロール権限が必要です。組織でスコープ付き権限を使用している場合、その Agent に対してユーザーにそのアクションを許可するスコープ付き権限も必要です。

**注**: どちらのレイヤーも、ユーザーがどの Agent を表示できるかを制限しません。Fleet Automation を開くことができるユーザーは誰でも、すべての Agent とその設定を表示できます。

## Fleet Automation のロール権限 {#role-permissions-for-fleet-automation}

ユーザーが実行できる Fleet Automation のアクションを制御するには、[ロール][1]を通じて以下の権限を割り当てます。

| 権限| ユーザーに許可される操作|
|---|---|
| Hosts Read | Fleet Automation を表示|
| API Keys Read | Agent の API キーの詳細を表示し、API キーで Agent をフィルタリング|
| Agent Upgrade | Agent をアップグレードし、アップグレードスケジュールを作成API を通じてアップグレードを開始またはキャンセルするには、ユーザーには Agent Configuration Management 権限も必要です。|
| Agent Configuration Management | Agent の構成を作成構成をデプロイするには、Agent Upgrade 権限も必要です。|
| Agent Flare Collection | Fleet Automation からリモートでフレアを送信|
| User Access Manage | スコープ付き権限を作成、編集、削除|

すべての Datadog 権限の説明については、[Datadog ロール権限][2]を参照してください。

## Fleet Automation のスコープ付き権限 {#scoped-permissions-for-fleet-automation}

{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
Fleet Automation のきめ細かなアクセス制御はプレビュー版です。アクセスをリクエストするには、カスタマーサクセスマネージャーまたは <a href="/help/">Datadog Support</a> にお問い合わせください。
{{< /callout >}}

きめ細かなアクセス制御では、スコープ付き権限を使用して、チーム、ロール、またはユーザーがアップグレードまたは構成できる Agent を制限できます。例えば、各アプリケーションチームにはチーム名でタグ付けされた Agent のみを管理させ、中央のプラットフォームチームにはすべての Agent を管理させることができます。

スコープ付き権限は、Fleet Automation UI、API、Datadog MCP Server のいずれからアップグレードや構成のデプロイが開始された場合でもチェックされます。API リクエストの場合、Datadog はアプリケーションキーを所有するユーザーまたはサービスアカウントのアクセス権をチェックします。MCP Server リクエストの場合、サインインしているユーザーのアクセス権をチェックします。Terraform で管理されるアップグレードスケジュールは、UI で作成されたスケジュールと同じルールに従います。

スコープ付き権限は[Agent の Collector][10]にも適用されます。Agent の Collector に対する構成変更は、他の Agent 構成のデプロイと同様にチェックされます。Collector が Agent の一部としてインストールされている場合、Agent をアップグレードすると Collector もアップグレードされます。

### スコープ付き権限の仕組み {#how-scoped-permissions-work}

各スコープ付き権限には、以下の要素があります。

**説明**
: スコープ付き権限の名前。

**スコープ**
: `team:checkout` や `env:prod` など、Agent のグループを選択するタグフィルター。スコープは、[ホストマップ][11]および[インフラストラクチャリスト][12]に表示されるホストタグと一致します。フィルターのないスコープは、すべての Agent と一致します。{{< ui >}}Access Controls{{< /ui >}}ページでは、{{< ui >}}Scope{{< /ui >}}列に{{< ui >}}Any Agent{{< /ui >}}として表示されます。ホストタグの変更は、新しいタグがホストに表示された後の次のデプロイに適用されます。

**機能**
: スコープ付き権限が対象とするアクション: {{< ui >}}Configurations{{< /ui >}}、{{< ui >}}Upgrades{{< /ui >}}、またはその両方。

**アクセス権あり**
: スコープ内の Agent に対する [Edit](編集) アクセス権が付与される Datadog Teams、ロール、ユーザー、サービスアカウント。チームにアクセス権を付与すると、その[サブチーム][9]も含まれます。

{{< img src="/agent/fleet_automation/access_controls_list.png" alt="[Description](説明)、[Scope](スコープ)、[Features](機能)、[Has Access](アクセス権あり) の列に 6 つのスコープ付き権限が一覧表示された [Access Controls](アクセス制御) ページ。1 つのスコープ付き権限の [Scope] は [Any Agent](任意の Agent) で、別の権限の [Has Access] には [Unrestricted](制限なし) と表示されています。" style="width:100%;" >}}

### スコープ付き権限の組み合わせ方 {#how-scoped-permissions-combine}

- **デフォルトではアクセスが拒否されます**: ユーザーは、スコープ付き権限によってその Agent に対する機能へのアクセス権が付与されている場合にのみ、その Agent をアップグレードまたは構成できます。
- **スコープ付き権限はアクセス権を追加するだけです**: スコープ付き権限が重複する場合、ユーザーにはそれらすべてのアクセス権が合算して付与されます。スコープ付き権限からユーザーやチームを除外することはできません。
- **制限なしのスコープ付き権限は全員にアクセス権を付与します**: {{< ui >}}Has access{{< /ui >}}の下に誰も表示されていないスコープ付き権限は、{{< ui >}}Unrestricted{{< /ui >}}として表示されます。[対応するロール権限](#role-permissions-for-fleet-automation)を持つユーザーは、その Agent を操作できます。制限なしのスコープ付き権限のスコープが{{< ui >}}Any Agent{{< /ui >}}である場合、他のスコープ付き権限によってその対象機能が制限されることはありません。{{< ui >}}Organization access{{< /ui >}}が{{< ui >}}Editor{{< /ui >}}に設定されているスコープ付き権限も同様に機能しますが、{{< ui >}}Has access{{< /ui >}}の下に組織がリストされて表示されます。

スコープ付き権限がどのように組み合わされるかの例については、[設定例](#example-setups)を参照してください。

### 始める前に{#before-you-begin}

- スコープ付き権限を作成、編集、または削除するには、User Access Manage 権限が必要です。それを持たないユーザーには、{{< ui >}}Access Controls{{< /ui >}}ページが読み取り専用モードで表示されます。
- グループ化する Agent が、`team`や`env`などのホストタグを共有していることを確認します。

### Default スコープ付き権限の置き換え {#replace-the-default-scoped-permission}

Datadogが組織でスコープ付き権限を有効にすると、{{< ui >}}Default{{< /ui >}}という初期設定用のスコープ付き権限が作成されます。Default スコープ付き権限はすべての Agent を対象とし、すでに Agent Upgrade または Agent Configuration Management 権限を持つすべてのユーザーにアクセス権を付与します。その結果、プレビューが有効になっても、アクセス権を得たり失ったりするユーザーはいません。

Default スコープ付き権限から独自の権限に移行するには: 

Agent の各グループとそれらを管理するチームごとに、1. [スコープ付き権限を作成します](#create-a-scoped-permission)。
1. Agent のアップグレードや構成が必要なすべてのチームが、新しいスコープ付き権限のいずれかを通じてアクセスできることを確認します。
1. Default スコープ付き権限を削除します。削除するまで、他のスコープ付き権限によってアクセスが制限されることはありません。

<div class="alert alert-warning">すべてのスコープ付き権限を削除すると、Datadog は Default スコープ付き権限を復元します。Default スコープ付き権限により、対応するロール権限を持つすべてのユーザーに、すべての Agent に対する Upgrades と Configurations のアクセス権が付与されます。</div>

### スコープ付き権限を作成{#create-a-scoped-permission}

1. [Fleet Automation][3]で、{{< ui >}}Permissions{{< /ui >}}をクリックして[{{< ui >}}Access Controls{{< /ui >}}ページ][4]を開きます。
1. {{< ui >}}Add Permission{{< /ui >}}をクリックします。
1. 説明を入力します。
1. {{< ui >}}Grant access to{{< /ui >}}で、{{< ui >}}Configurations{{< /ui >}}、{{< ui >}}Upgrades{{< /ui >}}、またはその両方を選択します。
1. {{< ui >}}Select the Agents this permission applies to{{< /ui >}}で、{{< ui >}}env{{< /ui >}}ドロップダウンを使用するか、{{< ui >}}Filter{{< /ui >}}をクリックして`team`などの別のタグのフィルターを追加します。テーブルには、一致するAgentが一覧表示されます。

   {{< img src="/agent/fleet_automation/create_scoped_permission.png" alt="説明が Checkout で、[Configurations](構成) と [Upgrades](アップグレード) の両方が選択され、214 台の Agent に一致する `team:checkout` フィルターが設定された [Create Scoped Permission](スコープ付き権限の作成) ダイアログ" style="width:100%;" >}}

1. {{< ui >}}Save & Define Access{{< /ui >}}をクリックします。スコープ付き権限は [Unrestricted](制限なし) として作成されます。
1. {{< ui >}}Who has access?{{< /ui >}}ダイアログで、{{< ui >}}Restrict Access{{< /ui >}}をクリックします。
1. チーム、ロール、ユーザー、またはサービスアカウントを選択し、{{< ui >}}Add{{< /ui >}}をクリックします。デフォルトで、あなたがエディターとして追加されます。自分自身を削除するには、名前の横にあるドロップダウンから{{< ui >}}Remove Access{{< /ui >}}を選択します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

<div class="alert alert-warning">アクセスを制限せずに <strong>[Do It Later](後で行う)</strong> をクリックした場合、スコープ付き権限は [Unrestricted](制限なし) になります。<strong>[Organization access](組織のアクセス権)</strong> を <strong>[Editor](編集者)</strong> に設定しても、同じ結果になります。どちらの場合も、該当するロール権限を持つユーザーは、そのスコープ付き権限の対象 Agent を操作できます。アクセスを制限するには、<strong>[Organization access]</strong> を <strong>[Viewer](閲覧者)</strong> に設定したままにします。</div>

### スコープ付き権限の編集または削除 {#edit-or-delete-a-scoped-permission}

[{{< ui >}}Access Controls{{< /ui >}} ページ][4]で、スコープ付き権限にカーソルを合わせ、次のいずれかをクリックします。

- {{< ui >}}Edit Definition{{< /ui >}} (鉛筆アイコン): 説明、機能、またはスコープを変更します。
- {{< ui >}}Modify who has access{{< /ui >}}(人物アイコン): チーム、ロール、ユーザー、またはサービスアカウントを追加または削除します。
- {{< ui >}}Delete{{< /ui >}}(ゴミ箱アイコン): スコープ付き権限を削除します。

### 設定例 {#example-setups}

以下の例は、一般的な目的に合わせてスコープ付き権限を組み合わせる方法を示しています。タグ、チーム、ロールを実際に使用するものに置き換えます。

#### 例: 中央プラットフォームチームとアプリケーションチーム {#example-central-platform-team-and-application-teams}

この例では、プラットフォームチームがすべての Agent を管理し、各アプリケーションチームは自チームの Agent のみを管理します。

| 説明 | スコープ | 機能 | アクセス権 |
|---|---|---|---|
| プラットフォーム | 任意のエージェント | 構成、アップグレード | プラットフォームチーム |
| チェックアウト | `team:checkout` | 構成、アップグレード | チェックアウトチーム |
| 決済 | `team:payments` | 構成、アップグレード | 決済チーム |

[Defaultスコープ権限を削除](#replace-the-default-scoped-permission)すると、プラットフォームチームのメンバーはすべてのエージェントをアップグレードおよび構成できるようになります。チェックアウトチームと決済チームのメンバーは、自チームのタグが付いたエージェントのみをアップグレードおよび構成できます。他のユーザーは、どのエージェントもアップグレードまたは構成できません。

#### 例: 本番環境のアップグレードとステージング環境の構成を分離する {#example-separate-production-upgrades-from-staging-configuration}

この例では、サイト信頼性エンジニア（SRE）のみが本番環境のエージェントをアップグレードでき、開発者はステージング環境で構成を変更できます。

| 説明 | スコープ | 機能 | アクセス権 |
|---|---|---|---|
| 本番環境のアップグレード | `env:prod` | アップグレード | SREロール |
| ステージング環境の構成 | `env:staging` | 構成 | 開発者ロール |

構成のデプロイには Agent Upgrade 権限が必要なため、開発者のロールには Agent Upgrade と Agent Configuration Management の両方の権限が必要です。それでも、[Default スコープ付き権限を削除](#replace-the-default-scoped-permission)すると、開発者に [Upgrades] へのアクセス権を付与するスコープ付き権限がないため、開発者はどの Agent もアップグレードできません。

### トラブルシューティング {#troubleshooting}

#### ユーザーがAgentをアップグレードまたは構成できない場合 {#a-user-cant-upgrade-or-configure-an-agent}

- ユーザーのロールに必要な権限があることを確認します:
  - UI でのアップグレード: Agent Upgrade
  - API 経由のアップグレード: Agent Upgrade と Agent Configuration Management
  - 構成のデプロイ: Agent Upgrade と Agent Configuration Management
- スコープ付き権限によって、その機能へのアクセス権がユーザーに付与され、そのスコープに該当の Agent が含まれていることを確認します。
- ユーザーがアップグレードまたは構成変更を開始したら、{{< ui >}}Excluded from deployment{{< /ui >}} タブを開き、各 Agent が除外された理由を確認します。ユーザーがアクセス権を持たないAgentは、{{< ui >}}Outside your access{{< /ui >}}の下に一覧表示されます。Agentは、[Remote Agent Management][5]が有効になっていないなど、他の理由で除外されることもあります。
- Agent がデプロイフィルターに一致しているにもかかわらず {{< ui >}}Outside your access{{< /ui >}} の下に表示される場合は、[Host Map][11] でそのホストタグとフィルター内のタグを比較します。スコープはホストタグと照合されますが、デプロイフィルターはAgentが報告するタグと照合されるため、両者が異なる場合があります。

#### 制限したAgentをユーザーがアップグレードまたは構成できてしまう場合 {#a-user-can-still-upgrade-or-configure-an-agent-you-restricted}

スコープ付き権限はアクセス権を追加するだけであるため、別のスコープ付き権限によってアクセス権が付与されている可能性があります。その Agent を含む以下のいずれかのスコープ付き権限がないか確認します:

- {{< ui >}}Any Agent{{< /ui >}} というスコープを持つものを含む、[Unrestricted] のスコープ付き権限
- {{< ui >}}Has access{{< /ui >}} の下に組織が [Editor] として記載されているスコープ付き権限
- ユーザーが所属するチームまたはロールに付与されたスコープ付き権限
- Default スコープ付き権限

#### アップグレードスケジュールによる一部の Agent のスキップ {#an-upgrade-schedule-skipped-some-agents}

[アップグレードスケジュール][6] は、それを作成したユーザーのアクセス権限で実行されます。スケジュールが実行されるたびに、そのユーザーのアップグレードアクセス権限の範囲外にあるエージェントは、警告なしにスキップされます。デフォルトのアップグレードスケジュールは影響を受けません。

これを解決するには、スケジュールの作成者にスキップされた Agent へのアクセス権を付与するか、アクセス権を持つユーザーにスケジュールの再作成を依頼します。スケジュールを編集しても、誰のアクセス権限で実行されるかは変わりません。

### 制限 {#limitations}

- スコープ付き権限は、表示を制限しません。機密性の高い値を Agent の構成に含めないようにするには、[シークレット管理][7] を使用します。
- スコープ付き権限は、fl​​are、フェイルオーバーポリシー、Kubernetes デプロイ、Agent のインストールには適用されません。
- スコープ付き権限は、Datadog UI でのみ管理できます。API および Terraform は、スコープ付き権限の作成や編集をサポートしていません。
- スコープ付き権限は、[データアクセス制御][8] とは別個のものです。データアクセス制御は Fleet Automation 内の Agent を非表示にせず、スコープ付き権限は Datadog 内の他のデータへのアクセスを制限しません。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/
[2]: /ja/account_management/rbac/permissions/
[3]: https://app.datadoghq.com/fleet
[4]: https://app.datadoghq.com/fleet/access-scopes
[5]: /ja/agent/guide/setup_remote_config/#enable-remote-agent-management
[6]: /ja/agent/fleet_automation/upgrade_agents/#schedule-agent-upgrades
[7]: /ja/agent/configuration/secrets-management/
[8]: /ja/account_management/rbac/data_access/
[9]: /ja/account_management/teams/manage/#team-hierarchies
[10]: /ja/opentelemetry/setup/agent/collector/
[11]: /ja/infrastructure/hostmap/
[12]: /ja/infrastructure/list/