---
description: Datadog MCP Server を使用できるユーザー、エージェントによる書き込みの可否、および各 AI クライアントが実行できるアクションを制御します。
further_reading:
- link: /mcp_server/
  tag: ドキュメント
  text: Datadog MCP Server
- link: /mcp_server/setup/
  tag: ドキュメント
  text: Datadog MCP Server を設定する
- link: /account_management/rbac/permissions/
  tag: ドキュメント
  text: Datadog ロールのアクセス許可
- link: /account_management/org_settings/mobile_third_party_access/
  tag: ドキュメント
  text: モバイルおよびサードパーティアクセス
title: MCP のアクセス制御
---
[Datadog MCP Server][1] を使用すると、Claude Code、Cursor、ChatGPT などの AI エージェントやクライアントが、サインインしたユーザーに代わって Datadog データを読み取り、操作できるようになります。MCP Server にアクセスできるユーザー、MCP Server を介した書き込みの可否、および各 AI クライアントが実行できるアクションを制御できます。これは、ユーザーが Datadog の他の場所でそれらのアクションを実行できる場合でも同様です。

Datadog は、MCP アクセスを多層的に評価します。MCP Server を介したリクエストは、すべてのレイヤーで許可された場合にのみ成功します。

| レイヤー | 制御 | スコープ | デフォルト |
|-------|---------|-------|---------|
| 1 | [[{{< ui >}}MCP Access{{< /ui >}}] (MCP アクセス) 組織設定](#enable-or-disable-the-datadog-mcp-server) | 組織全体 | オン |
| 2 | [[{{< ui >}}MCP Write Access{{< /ui >}}] (MCP 書き込みアクセス) 組織設定](#enable-or-disable-mcp-write-access) | 組織全体 | オフ |
| 3 | [IP 許可リスト](#restrict-network-access) | 組織全体 | オフ |
| 4 | [[{{< ui >}}MCP Read{{< /ui >}}] (MCP 読み取り) および [{{< ui >}}MCP Write{{< /ui >}}] (MCP 書き込み) ロール権限](#control-mcp-access-for-specific-users) | ロールごと| - Datadog Read Only ロール: MCP Read<br>- Datadog Standard ロールと Datadog Admin ロール: MCP Read および MCP Write |
| 5 | [OAuth アプリケーションスコープ](#restrict-actions-for-a-specific-ai-client)、または [アクセストークンスコープ](#limit-connections-that-dont-use-oauth) (OAuth を使用しない接続の場合) | AI クライアントごと (OAuth) またはトークンごと | - OAuth: 要求されたすべてのスコープが許可される<br>- アクセストークン: トークン作成時に選択されたスコープ |
| 6 | [標準の Datadog アクセス制御](#standard-access-controls-apply-to-mcp) | ユーザー、リソース、データセットごと | Datadog UI および API と同じ |

MCP Server は、ユーザーが Datadog で既に持っている権限以上のアクセス権を付与することはありません。各レイヤーは、アクセス権の制限を厳しくすることしかできません。

## Datadog MCP Server の有効化または無効化 {#enable-or-disable-the-datadog-mcp-server}

[{{< ui >}}MCP Access{{< /ui >}}] 組織設定は、組織内のユーザーが Datadog MCP Server を使用できるかどうかを制御します。デフォルトでは、有効になっています。

[{{< ui >}}MCP Access{{< /ui >}}] が無効になっている場合、ユーザーのロール権限に関係なく、どのユーザーも MCP 機能にアクセスできません。

この設定を変更できるのは組織管理者のみです。

1. [[{{< ui >}}Organization Settings{{< /ui >}}] (組織設定) > [{{< ui >}}MCP{{< /ui >}}]][2] に移動します。
2. [{{< ui >}}MCP Access{{< /ui >}}] をオンまたはオフに切り替えます。

## MCP の書き込みアクセスを有効または無効にする {#enable-or-disable-mcp-write-access}

[{{< ui >}}MCP Write Access{{< /ui >}}] 組織設定は、エージェントが MCP Server を通じてリソースを作成、変更、または削除できるかどうかを制御します。デフォルトでは無効になっています。

[{{< ui >}}MCP Write Access{{< /ui >}}] が無効になっている場合、MCP Server はユーザーのロールの権限に関係なく、すべてのユーザーに対して書き込みツールを非表示にします。読み取りツールは、[{{< ui >}}MCP Read{{< /ui >}}] 権限を持つユーザーが引き続き利用できます。

この設定を変更できるのは組織管理者のみです。

1. [[{{< ui >}}Organization Settings{{< /ui >}}] > [{{< ui >}}MCP{{< /ui >}}]][2] に移動します。
2. [{{< ui >}}MCP Write Access{{< /ui >}}] をオンまたはオフに切り替えます。

<div class="alert alert-info">[{{< ui >}}MCP Write Access{{< /ui >}}] を有効にしても、すべてのユーザーに書き込みが許可されるわけではありません。各ユーザーには、[{{< ui >}}MCP Write{{< /ui >}}] 権限に加えて、[{{< ui >}}Monitors Write{{< /ui >}}] (モニター書き込み) などのリソースに対する標準の書き込み権限も必要です。</div>

## ネットワークアクセスを制限する {#restrict-network-access}

Datadog MCP Server への接続を許可するネットワークを制御するには、[IP 許可リスト][14]を有効にします。IP 許可リストが有効な場合、必要な権限を持っているユーザーであっても、許可リスト外の IP アドレスから MCP Server に接続することはできません。

## 特定のユーザーの MCP アクセスを制御する {#control-mcp-access-for-specific-users}

ロール権限を使用して、組織内の他のユーザーとは異なる MCP アクセスを特定のユーザーに付与します。すべてのユーザーの MCP アクセスまたは MCP 書き込みアクセスをオフにするには、代わりに [組織設定](#enable-or-disable-the-datadog-mcp-server)を使用します。

MCP アクセスは、次の 2 つのロール権限で制御されます。

| 権限 | 内部名 | 付与されるアクセス権 |
|------------|---------------|--------|
| {{< ui >}}MCP Read{{< /ui >}} | `mcp_read` | データを読み取る MCP ツールを使用します。|
| {{< ui >}}MCP Write{{< /ui >}} | `mcp_write` | リソースを作成または変更する MCP ツールを使用します。組織で [{{< ui >}}MCP Write Access{{< /ui >}}] が有効になっている必要があります。|

デフォルトでは、Datadog Read Only ロールには [{{< ui >}}MCP Read{{< /ui >}}] が付与されており、Datadog Standard ロールと Datadog Admin ロールには [{{< ui >}}MCP Read{{< /ui >}}] と [{{< ui >}}MCP Write{{< /ui >}}] の両方が付与されています。

管理ロールとは異なる MCP アクセス権を特定のユーザーに付与するには、[カスタムロール][3]を割り当てます。たとえば、ユーザーグループに Datadog での書き込みを許可しつつ、MCP Server 経由では読み取りのみを許可するには、[{{< ui >}}MCP Read{{< /ui >}}] は含まれるが [{{< ui >}}MCP Write{{< /ui >}}] は含まれないカスタムロールを作成し、そのユーザーに割り当てます。

1. [[{{< ui >}}Organization Settings{{< /ui >}}] > [{{< ui >}}Roles{{< /ui >}}] (ロール)][4] に移動します。
2. カスタムロールを選択するか、[{{< ui >}}New Role{{< /ui >}}] (新規ロール) をクリックして作成します。
3. [{{< ui >}}Edit Role{{< /ui >}}] (ロールの編集) をクリックします。
4. [{{< ui >}}MCP{{< /ui >}}] で、[{{< ui >}}MCP Read{{< /ui >}}] と [{{< ui >}}MCP Write{{< /ui >}}] を選択または選択解除します。
5. [{{< ui >}}Save{{< /ui >}}] (保存) をクリックします。

## 特定の AI クライアントの操作を制限する {#restrict-actions-for-a-specific-ai-client}

Claude Code など、OAuth を通じて MCP Server に接続する各 AI クライアントは、組織内の OAuth アプリケーションとして登録されます。各アプリケーションは、Datadog の権限に対応する一連のスコープを要求します。

[アプリケーションスコープの管理][5]を使用して、AI クライアントの OAuth アプリケーションからスコープを削除します。削除されたスコープは、ユーザーが Datadog の他の場所でその操作を実行する権限を持っている場合でも、その AI クライアントを通じた操作をブロックします。たとえば、[{{< ui >}}Dashboards Write{{< /ui >}}] (ダッシュボード書き込み) 権限を持つユーザーは Datadog UI でダッシュボードを編集できますが、Claude Code OAuth アプリケーションから `dashboards_write` スコープを削除した場合、Claude Code を使用して編集することはできません。

スコープの変更は、その AI クライアントを使用する組織内のすべてのユーザーに適用されます。

### 前提条件 {#prerequisites}

Datadog Admin ロール、または [{{< ui >}}Org Authorized Apps Read{{< /ui >}}] (組織承認済みアプリの読み込み) (`org_authorized_apps_read`) と [{{< ui >}}Org Authorized Apps Write{{< /ui >}}] (組織承認済みアプリの書き込み) (`org_authorized_apps_write`) の両方の権限を持つロールが必要です。

### スコープの管理{#manage-scopes}

1. [[{{< ui >}}Organization Settings{{< /ui >}}] > [{{< ui >}}Mobile and Third-Party Access{{< /ui >}}] (モバイルおよびサードパーティアクセス)][6] に移動します。
2. 制限する AI クライアントの OAuth アプリケーションをクリックします。
3. [{{< ui >}}Scopes{{< /ui >}}] (スコープ) タブをクリックします。
4. ブロックする各スコープの [{{< ui >}}Allowed{{< /ui >}}] (許可) チェックボックスをオフにします。
5. [{{< ui >}}Automatically allow new scopes{{< /ui >}}] (自動的に新規スコープを許可) をオフにすると、AI クライアントが今後要求するスコープは、管理者が許可するまでブロックされます。
6. [{{< ui >}}Save{{< /ui >}}] をクリックします。

**注**: スコープを削除すると、そのスコープを含む既存の承認が取り消されます。影響を受けるユーザーは、残りの許可されたスコープでアクセス権を回復するために、AI クライアントを再承認する必要があります。スコープを追加しても、既存の承認には追加されません。追加したスコープを利用するには、ユーザーによる再承認が必要です。

### 例: エージェントによる Notebooks への書き込みのみを許可{#example-allow-agents-to-write-only-to-notebooks}

エージェントに対し、読み取りは Datadog 全体に対して許可し、書き込みは Notebooks 対して許可するには、次のようにします。

1. 組織で [{{< ui >}}MCP Write Access{{< /ui >}}] を有効にします。
2. ユーザーに [{{< ui >}}MCP Read{{< /ui >}}] と [{{< ui >}}MCP Write{{< /ui >}}] の両方の権限があることを確認します。
3. AI クライアントの OAuth アプリケーションで、すべての読み取りスコープと `notebooks_write` は許可したままにし、他のすべての書き込みスコープの [{{< ui >}}Allowed{{< /ui >}}] チェックボックスをオフにします。
4. [{{< ui >}}Automatically allow new scopes{{< /ui >}}] をオフにしてから、[{{< ui >}}Save{{< /ui >}}] をクリックします。

ユーザーは、自身のロール権限に従い、Datadog UI で引き続き他の書き込み操作を実行できます。

### OAuth を使用しない接続を制限する{#limit-connections-that-dont-use-oauth}

アプリケーションスコープは、OAuth で認証される MCP 接続を制限します。個人用アクセストークン、サービスアクセストークン、または API キーとアプリケーションキーを使用して AI クライアントを設定したユーザーは、OAuth アプリケーションのスコープによる制限を受けません。その接続には、代わりにトークンまたはキーのアクセス権が適用されます。

サーバー上や CI 環境など、AI クライアントが OAuth を使用できない場合は、アクセストークンを使用して接続します。

- 個々のユーザーには [PAT (個人アクセストークン)][7] を使用します。すべての PAT にはスコープと有効期限が必要なため、トークンにはエージェントが必要とする権限のみが付与され、有効期限が切れると使用できなくなります。
- 必要な権限のみを持つ[サービスアカウント][8]には、[SAT (サービスアクセストークン)][17] を使用します。エージェントが必要とするスコープのみを選択します。SAT は有効期限なしで作成できるため、ワークフローで長期間有効なトークンが必要な場合を除き、有効期限を設定してください。

<div class="alert alert-warning">Datadog では、MCP 接続に API キーやアプリケーションキーを使用することは推奨していません。アプリケーションキーにはデフォルトでスコープが設定されておらず、有効期限もありません。AI クライアントが API キーとアプリケーションキーを使用している場合は、それらを PAT または SAT に置き換えてください。</div>

これらの資格情報を作成できるユーザーを制限するには、[{{< ui >}}User App Keys{{< /ui >}}] (ユーザーアプリケーションキー) および [{{< ui >}}Org App Keys Write{{< /ui >}}] (組織アプリケーションキー書き込み) [権限][16]を制限します。これらの権限は、アプリケーションキーだけでなく PAT も制御します。SAT の作成には [{{< ui >}}Service Account Write{{< /ui >}}] (サービスアカウント書き込み) も必要です。

## AI エージェントとの会話に資格情報を含めない{#keep-credentials-out-of-ai-agent-conversations}

トークン、API キー、またはアプリケーションキーを AI エージェントと共有しないでください。これには、プロンプトに資格情報を貼り付けることや、エージェントに資格情報を構成ファイルに書き込むよう指示することも含まれます。エージェントに送信した内容はすべて、そのコンテキストに含められます。エージェントは、受信した内容を再度出力したり、ファイルやログに書き込んだり、モデルプロバイダーに送信したりする可能性があります。

代わりに、次のようにします。

- **OAuth を使用**します (AI クライアントが対応している場合)。クライアントによって自動的に資格情報が取得され、保存されるため、ユーザーがシークレットを扱うことがありません。
- **MCP クライアントの構成に自分でトークンを入力**します。エージェントに入力させません。クライアントが環境変数からヘッダー値を読み取ることができる場合は、トークンを環境変数またはシークレットマネージャーに保存し、構成から参照します。
- **CI やその他の自動化環境では**、トークンをプラットフォームのシークレットストアに保存し、実行時に注入します。

資格情報がエージェントに漏えいした場合は、その資格情報を無効化し、新規に作成し直します。「[API キーやアプリケーションキーが漏えいした場合の対処法][18]」を参照してください。

## MCP に適用される標準のアクセス制御{#standard-access-controls-apply-to-mcp}

このページで説明する MCP 固有の制御に加え、MCP Server にも、Datadog の他の場所でユーザーに適用されるものと同じアクセス制御が適用されます。MCP Server は、呼び出し元の資格情報 (サインインしているユーザーの資格情報、または接続で SAT を使用している場合はサービスアカウントの資格情報) を使用して Datadog API を呼び出します。その結果として、以下のようになります。

- **ロールの権限**: ユーザーには、基盤となるリソースに対する標準の権限に加え、[{{< ui >}}MCP Read{{< /ui >}}] または [{{< ui >}}MCP Write{{< /ui >}}] が必要です。たとえば、MCP Server を通じてモニターを作成するには、[{{< ui >}}Monitors Write{{< /ui >}}] が必要です。「[ロールベースのアクセス制御][9]」を参照してください。
- **制限付きデータセット**: [Data Access Control][10] および[ログ制限クエリ][11]により、MCP Server がユーザーに返すログ、スパン、その他のテレメトリが制限されます。
- **制限付きアセット**: ダッシュボード、モニター、Notebooks、その他のリソースに対する[きめ細かなアクセス制御][12]が MCP リクエストに適用されます。ユーザーが Datadog UI でリソースを表示または編集できない場合、MCP Server を通じてそのリソースを表示または編集することはできません。

## MCP アクティビティを監査する{#audit-mcp-activity}

すべての MCP Server ツール呼び出しは、ツール名、引数、ユーザーのアイデンティティ、クライアントとともに [Audit Trail][13] に記録されます。「[Audit Trail でツール呼び出しを追跡する][15]」を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/mcp_server/
[2]: https://app.datadoghq.com/organization-settings/mcp
[3]: /ja/account_management/rbac/?tab=datadogapplication#custom-roles
[4]: https://app.datadoghq.com/organization-settings/roles
[5]: /ja/account_management/org_settings/mobile_third_party_access/#application-scope-management
[6]: https://app.datadoghq.com/organization-settings/oauth-applications
[7]: /ja/account_management/personal-access-tokens/
[8]: /ja/account_management/org_settings/service_accounts/
[9]: /ja/account_management/rbac/
[10]: /ja/account_management/rbac/data_access/
[11]: /ja/logs/guide/logs-rbac-permissions/?tab=ui#create-a-restriction-query
[12]: /ja/account_management/rbac/granular_access/
[13]: /ja/account_management/audit_trail/
[14]: /ja/account_management/org_settings/ip_allowlist/
[15]: /ja/mcp_server/#track-tool-calls-in-audit-trail
[16]: /ja/account_management/rbac/permissions/#api-and-application-keys
[17]: /ja/account_management/service-access-tokens/
[18]: /ja/account_management/api-app-keys/#what-to-do-if-an-api-or-application-key-was-exposed