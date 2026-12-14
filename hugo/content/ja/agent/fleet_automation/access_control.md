---
description: ロール権限とスコープ付き権限を使用して、Fleet Automation で Datadog Agent のアップグレードや設定を行えるユーザーと、その対象となる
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
  text: 詳細なアクセス制御
- link: /account_management/teams/
  tag: ドキュメント
  text: Datadog Teams
title: Fleet Automation へのアクセス制御
---
Fleet Automation は、2 つのレイヤーのアクセス制御を使用します。

- **ロール権限**は、Agent のアップグレードや設定など、ユーザーが Fleet Automation で実行できるアクションを制御します。ロール権限はすべての組織で利用可能です。
- **スコープ付き権限**は、それらのアクションを特定の Agent に限定します。スコープ付き権限は、プレビュー段階にある詳細なアクセス制御の一部です。

Agent をアップグレードまたは設定するには、ユーザーにはそのアクションに対するロール権限が必要です。組織でスコープ付き権限を使用している場合、その Agent に対してユーザーにそのアクションを許可するスコープ付き権限も必要です。

**注**: どちらのレイヤーも、ユーザーがどの Agent を表示できるかを制限するものではありません。Fleet Automation を開くことができるユーザーは誰でも、すべての Agent とその設定を表示できます。

## Fleet Automation のロール権限{#role-permissions-for-fleet-automation}

ユーザーが実行できる Fleet Automation のアクションを制御するには、[ロール][1]を通じて以下の権限を割り当てます。

| 権限| ユーザーに許可される操作|
|---|---|
| Hosts Read| Fleet Automation を表示します。|
| API Keys Read| Agent の API キーの詳細を表示し、API キーで Agent をフィルタリングします。|
| Agent Upgrade| Agent をアップグレードし、アップグレードスケジュールを作成します。API を通じてアップグレードを開始またはキャンセルするには、ユーザーには Agent Configuration Management 権限も必要です。|
| Agent Configuration Management| Agent の構成を作成します。構成をデプロイするには、Agent Upgrade 権限も必要です。|
| Agent Flare Collection| Fleet Automation からリモートでフレアを送信します。|
| User Access Manage| スコープ付き権限を作成、編集、削除します。|

Datadog のすべての権限の説明については、[Datadog ロール権限][2]を参照してください。

## Fleet Automation のスコープ付き権限{#scoped-permissions-for-fleet-automation}

{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
Fleet Automation の詳細なアクセス制御はプレビュー段階です。アクセスをリクエストするには、カスタマーサクセスマネージャーまたは <a href="/help/">Datadog Support</a> にお問い合わせください。
{{< /callout >}}

詳細なアクセス制御を使用すると、スコープ付き権限を使用して、チーム、ロール、またはユーザーがアップグレードまたは設定できる Agent を制限できます。たとえば、各アプリケーションチームにはチーム名でタグ付けされた Agent のみを管理させ、中央のプラットフォームチームにはすべての Agent を管理させることができます。

スコープ付き権限は、Fleet Automation UI、API、Datadog MCP Server のいずれからアップグレードや構成のデプロイが開始される場合でも、その都度チェックされます。API リクエストの場合、Datadog はアプリケーションキーを所有するユーザーまたはサービスアカウントのアクセス権をチェックします。MCP Server リクエストの場合、サインインしているユーザーのアクセス権をチェックします。Terraform で管理されるアップグレードスケジュールは、UI で作成されたスケジュールと同じルールに従います。

スコープ付き権限は[Agent の Collector][10]にも適用されます。Agent の Collector に対する構成変更は、他の Agent 構成のデプロイと同様にチェックされます。Collector が Agent の一部としてインストールされている場合、Agent をアップグレードすると Collector もアップグレードされます。

### スコープ付き権限の仕組み {#how-scoped-permissions-work}

各スコープ付き権限には、以下の要素があります。

**説明**
: スコープ付き権限の名前。

**スコープ**
: `team:checkout` や `env:prod` のような、Agent のグループを選択するタグフィルター。スコープは、[Host Map](ホストマップ)[11]および[Infrastructure List](インフラストラクチャリスト)[12]に表示されるホストタグと一致します。フィルターがないスコープは、すべての Agent と一致します。{{< ui >}}Access Controls{{< /ui >}} ページでは、{{< ui >}}Scope{{< /ui >}} 列に {{< ui >}}Any Agent{{< /ui >}} として表示されます。ホストタグの変更は、新しいタグがホストに表示された後の次のデプロイに適用されます。

**機能**
: スコープ付き権限が対象とするアクション: {{< ui >}}Configurations{{< /ui >}}、{{< ui >}}Upgrades{{< /ui >}}、またはその両方。

**アクセス権あり**
: スコープ内の Agent に対する編集アクセス権を取得する Datadog Teams、ロール、ユーザー、およびサービスアカウント。チームにアクセス権を付与すると、その[サブチーム][9]も含まれます。

{{< img src="/agent/fleet_automation/access_controls_list.png" alt="[Description]、[Scope]、[Features]、[Has Access] の列に 6 つのスコープ付き権限が一覧表示されている [Access Controls](アクセス制御) ページ。スコープ付き権限の 1 つではスコープが [Any Agent](すべての Agent) で、別の権限では [Has Access] 列に [Unrestricted](制限なし) と表示されています。" style="width:100%;" >}}

### スコープ付き権限の組み合わせ方 {#how-scoped-permissions-combine}

- **デフォルトではアクセスが拒否されます**: ユーザーは、スコープ付き権限によってその Agent に対する機能が付与されている場合にのみ、Agent をアップグレードまたは設定できます。
- **スコープ付き権限はアクセス権を追加するのみです**: スコープ付き権限が重複する場合、ユーザーにはそれらすべてを合わせたアクセス権が付与されます。スコープ付き権限からユーザーやチームを除外することはできません。
- **制限のないスコープ付き権限は全員にアクセス権を付与します**: {{< ui >}}Has access{{< /ui >}} の下に誰も表示されていないスコープ付き権限は、{{< ui >}}Unrestricted{{< /ui >}} として表示されます。[一致するロール権限](#role-permissions-for-fleet-automation)を持つユーザーは、その Agent に対して操作を実行できます。制限のないスコープ付き権限のスコープが {{< ui >}}Any Agent{{< /ui >}} である場合、他のスコープ付き権限がその対象機能を制限することはありません。{{< ui >}}Organization access{{< /ui >}} が {{< ui >}}Editor{{< /ui >}} に設定されているスコープ付き権限も同様に機能しますが、{{< ui >}}Has access{{< /ui >}} の下にお客様の組織が表示されます。

スコープ付き権限がどのように組み合わされるかの例については、[設定例](#example-setups)を参照してください。

### 始める前に{#before-you-begin}

- スコープ付き権限を作成、編集、または削除するには、User Access Manage 権限が必要です。それを持たないユーザーには、{{< ui >}}Access Controls{{< /ui >}}ページが読み取り専用モードで表示されます。
- `team` や `env` などのホストタグを、グループ化したい Agent が共有していることを確認します。

### デフォルトのスコープ付き権限を置き換える{#replace-the-default-scoped-permission}

Datadogがお客様の組織でスコープ付き権限を有効にすると、{{< ui >}}Default{{< /ui >}}という初期設定用のスコープ付き権限が作成されます。デフォルトのスコープ付き権限はすべての Agent を対象とし、すでに Agent Upgrade 権限または Agent Configuration Management 権限を持っているすべてのユーザーにアクセス権を付与します。その結果、プレビューが有効になっても、アクセス権を得たり失ったりするユーザーはいません。

デフォルトのスコープ付き権限から独自の権限に移行するには、次の手順に従います。

Agent の各グループとそれらを管理するチームに対して、1. [スコープ付き権限を作成](#create-a-scoped-permission)します。
1. Agent のアップグレードや設定が必要なすべてのチームが、新しいスコープ付き権限のいずれかを通じてアクセスできることを確認します。
1. デフォルトのスコープ付き権限を削除します。削除するまで、他のスコープ付き権限はアクセスを制限しません。

<div class="alert alert-warning">スコープ付き権限をすべて削除すると、Datadog はデフォルトのスコープ付き権限を復元します。デフォルトのスコープ付き権限により、対応するロール権限を持つすべてのユーザーに、すべての Agent に対するアップグレードと設定のアクセス権が付与されます。</div>

### スコープ付き権限の作成 {#create-a-scoped-permission}

1. [Fleet Automation][3]で、{{< ui >}}Permissions{{< /ui >}}をクリックして[{{< ui >}}Access Controls{{< /ui >}}ページ][4]を開きます。
1. {{< ui >}}Add Permission{{< /ui >}}をクリックします。
1. 説明を入力します。
1. {{< ui >}}Grant access to{{< /ui >}}で、{{< ui >}}Configurations{{< /ui >}}、{{< ui >}}Upgrades{{< /ui >}}、またはその両方を選択します。
1. {{< ui >}}Select the Agents this permission applies to{{< /ui >}}で、{{< ui >}}env{{< /ui >}}ドロップダウンを使用するか、{{< ui >}}Filter{{< /ui >}}をクリックして`team`などの別のタグのフィルターを追加します。テーブルには、一致する Agent が一覧表示されます。

   {{< img src="/agent/fleet_automation/create_scoped_permission.png" alt="[Create Scoped Permission] ダイアログには、説明として Checkout、[Configurations] と [Upgrades] の両方が選択され、214 個の Agent に一致する team:checkout フィルターが表示されています。" style="width:100%;" >}}

1. {{< ui >}}Save & Define Access{{< /ui >}}をクリックします。スコープ付き権限は [Unrestricted](制限なし) として作成されます。
1. {{< ui >}}Who has access?{{< /ui >}}ダイアログで、{{< ui >}}Restrict Access{{< /ui >}}をクリックします。
1. チーム、ロール、ユーザー、またはサービスアカウントを選択し、{{< ui >}}Add{{< /ui >}}をクリックします。デフォルトでは、自分自身が [Editor](編集者) として追加されます。自分自身を削除するには、名前の横にあるドロップダウンから{{< ui >}}Remove Access{{< /ui >}}を選択します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

<div class="alert alert-warning">アクセスを制限せずに [<strong>Do It Later</strong>] をクリックした場合、スコープ付き権限は [Unrestricted] になります。[<strong>Organization access</strong>] を [<strong>Editor</strong>] に設定しても、同じ効果が得られます。いずれの場合も、該当するロール権限を持つユーザーは、対象の Agent を操作できます。アクセスを制限するには、[<strong>Organization access</strong>] を [<strong>Viewer</strong>] に設定したままにします。</div>

### スコープ付き権限の編集または削除 {#edit-or-delete-a-scoped-permission}

[{{< ui >}}Access Controls{{< /ui >}} ページ][4]で、スコープ付き権限にカーソルを合わせ、次のいずれかをクリックします。

- {{< ui >}}Edit Definition{{< /ui >}} (鉛筆アイコン): 説明、機能、またはスコープを変更します。
- {{< ui >}}Modify who has access{{< /ui >}}(人型アイコン): チーム、ロール、ユーザー、またはサービスアカウントを追加または削除します。
- {{< ui >}}Delete{{< /ui >}}(ゴミ箱アイコン): スコープ付き権限を削除します。

### 設定例 {#example-setups}

以下の例は、一般的な目的のためにスコープ付き権限を組み合わせる方法を示しています。タグ、チーム、およびロールを独自のものに置き換えてください。

#### 例: 中央プラットフォームチームとアプリケーションチーム {#example-central-platform-team-and-application-teams}

この例では、プラットフォームチームがすべての Agent を管理し、各アプリケーションチームは自身のチームの Agent のみを管理します。

| 説明 | スコープ | 機能 | アクセス権 |
|---|---|---|---|
| Platform | すべての Agent | Configurations、Upgrades | プラットフォームチーム |
| Checkout | `team:checkout` | Configurations、Upgrades | チェックアウトチーム |
| Payments | `team:payments` | Configurations、Upgrades | 支払いチーム |

[Default スコープ付き権限を削除](#replace-the-default-scoped-permission)すると、プラットフォームチームのメンバーはすべての Agent をアップグレードおよび構成できるようになります。チェックアウトチームおよび支払いチームのメンバーは、それぞれのチームのタグが付いた Agent のみをアップグレードおよび構成できます。他のユーザーは、どの Agent もアップグレードまたは構成できません。

#### 例: 本番環境のアップグレードとステージング環境の構成の分離 {#example-separate-production-upgrades-from-staging-configuration}

この例では、サイト信頼性エンジニア (SREs) のみが本番環境の Agent をアップグレードでき、開発者はステージング環境で構成を変更できます。

| 説明 | スコープ | 機能 | アクセス権 |
|---|---|---|---|
| 本番環境のアップグレード | `env:prod` | Upgrades | SRE ロール |
| ステージング環境の構成 | `env:staging` | Configurations | 開発者ロール |

構成のデプロイには Agent Upgrade 権限が必要なため、開発者のロールには Agent Upgrade と Agent Configuration Management の両方が必要です。それでも、[Default スコープ付き権限を削除](#replace-the-default-scoped-permission)すると、Upgrades を許可するスコープ付き権限がなくなるため、開発者はどの Agent もアップグレードできなくなります。

### トラブルシューティング {#troubleshooting}

#### ユーザーがAgentをアップグレードまたは構成できない {#a-user-cant-upgrade-or-configure-an-agent}

- ユーザーのロールに必要な権限があることを確認します。
  - UI でのアップグレード: Agent Upgrade
  - API 経由のアップグレード: Agent Upgrade および Agent Configuration Management
  - 構成のデプロイ: Agent Upgrade および Agent Configuration Management
- スコープ付き権限によって、その機能へのアクセス権がユーザーに付与され、そのスコープに Agent が含まれていることを確認します。
- ユーザーがアップグレードや構成変更を開始したときに、{{< ui >}}Excluded from deployment{{< /ui >}} タブを開き、各 Agent が除外された理由を確認します。ユーザーがアクセス権を持たない Agent は、{{< ui >}}Outside your access{{< /ui >}} の下に一覧表示されます。Agent は、[Remote Agent Management][5] が有効になっていないなど、他の理由で除外されることもあります。
- Agent がデプロイフィルターに一致しているにもかかわらず {{< ui >}}Outside your access{{< /ui >}} の下に表示される場合は、[Host Map][11] でそのホストのタグと、デプロイフィルター内のタグを比較します。スコープはホストタグと一致しますが、デプロイフィルターは Agent が報告するタグと一致するため、両者が異なる場合があります。

#### 制限した Agent をユーザーがアップグレードまたは構成できてしまう場合 {#a-user-can-still-upgrade-or-configure-an-agent-you-restricted}

スコープ付き権限はアクセス権を追加するだけであるため、別のスコープ付き権限によってアクセス権が付与されている可能性があります。その Agent を含む以下のスコープ付き権限がないか確認します。

- スコープが {{< ui >}}Any Agent{{< /ui >}} のものを含む、[Unrestricted] のスコープ付き権限
- 組織が {{< ui >}}Has access{{< /ui >}} の下に [Editor] として表示されているスコープ付き権限
- ユーザーが所属するチームまたはロールに付与されたスコープ付き権限
- Default スコープ付き権限

#### アップグレードスケジュールで一部の Agent がスキップされる場合 {#an-upgrade-schedule-skipped-some-agents}

[アップグレードスケジュール][6]は、それを作成したユーザーのアクセス権限で実行されます。スケジュールが実行されるたびに、そのユーザーのアップグレードアクセス権限の範囲外にある Agent は、警告なしにスキップされます。デフォルトのアップグレードスケジュールは影響を受けません。

これを修正するには、スケジュールの作成者にスキップされた Agent へのアクセス権限を付与するか、アクセス権限を持つユーザーにスケジュールを再作成してもらいます。スケジュールを編集しても、誰のアクセス権限で実行されるかは変わりません。

### 制限事項{#limitations}

- スコープ付き権限は、表示を制限しません。機密性の高い値を Agent の構成に含めないようにするには、[シークレット管理][7] を使用します。
- スコープ付き権限は、フレア、フェイルオーバーポリシー、Kubernetes デプロイメント、または Agent のインストールには適用されません。
- スコープ付き権限は、Datadog UIでのみ管理できます。APIおよびTerraformは、スコープ付き権限の作成や編集をサポートしていません。
- スコープ付き権限は、[Data Access Control][8] とは別のものです。Data Access Control は Fleet Automation 内の Agent を非表示にせず、スコープ付き権限は Datadog の他の場所にあるデータへのアクセスを制限しません。

## 関連資料 {#further-reading}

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
[10]: /ja/opentelemetry/setup/ddot_collector/install/
[11]: /ja/infrastructure/hostmap/
[12]: /ja/infrastructure/list/