---
further_reading:
- link: /security/security_inbox
  tag: ドキュメント
  text: Security Inbox
- link: /incident_response/work_management/
  tag: ドキュメント
  text: Work Management
- link: /bits_ai/bits_code/
  tag: ドキュメント
  text: Bits Code
- link: /security/code_security/software_composition_analysis/
  tag: ドキュメント
  text: Software Composition Analysis
- link: /security/cloud_security_management/vulnerabilities/
  tag: ドキュメント
  text: Cloud Security Vulnerabilities
products:
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
title: Remediation Inbox
---
{{< product-availability >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Remediation Inbox は、以下では利用できません {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

## 概要 {#overview}

Remediation Inbox は、[Software Composition Analysis][3] (SCA (ソフトウェア構成分析)) と [Cloud Security Vulnerabilities][20] の検出結果を、それらを解決する修正ごとにグループ化します。例えば、リポジトリ内の 1 つのパッケージのアップグレードや 1 つのコンテナイメージのアップグレードです。各グループは **修復** です。検出結果を 1 つずつトリアージする代わりに、チームは最も重大な検出結果を解決する修正を優先的に処理できます。

修復の影響を確認し、担当者を割り当て、[Work Management][2] の **修復ケース** で作業を追跡し、AI を使用してプルリクエストを生成できます。

Remediation Inbox は、[Security Inbox][1] の [**Remediations**](修復) タブです。開くには、[Security Inbox > Remediations][11] (Security Inbox > 修復) に移動します。

{{< img src="security/remediation_inbox/remediations_tab.png" alt="Security Inbox の [Remediations](修復) タブに、パッケージの更新と、それぞれで解決される検出結果、適用範囲、追跡ステータスが表示されています。" width="100%">}}

Remediation Inbox での一般的なワークフロー: 

1. インボックスをフィルタリングして、チームが担当する修復を表示します。[修復をフィルタリングする](#filter-remediations)セクションを参照します。
1. 最上位の修復を開き、その影響を確認します。[修復の優先順位付けの仕組み](#how-remediations-are-prioritized)セクションを参照します。
1. 担当者を割り当て、作業を追跡するためのケースまたはチケットを作成します。
1. AI を使用して問題を修正するか、自分で作成したプルリクエストをリンクします。
1. 検出結果が解決され、ケースがクローズされるまで修復を追跡します。

## 前提条件 {#prerequisites}

以下のいずれかが必要です。

- SCA (ソフトウェア構成分析) のライブラリの脆弱性に関する検出結果
- 本番環境で実行されているコンテナイメージに関する Cloud Security Vulnerabilities の検出結果

また、実行するアクションに対して[権限][13]が必要です。

| アクション | 必要な権限 |
|---|---|
| 修復を表示 | `security_monitoring_findings_read` または `appsec_vm_read`、および `cases_read` |
| ケースの作成、所有者の割り当て、プルリクエストのリンク | `security_monitoring_findings_read` または `appsec_vm_read`、および `cases_write` |
| Bits Code で修正を生成 | `security_monitoring_findings_read` または `appsec_vm_read`、`cases_write`、および `bits_dev_write` (Bits Code Write) |

AI による修正の生成やサードパーティのチケット発行などのオプション機能を有効にするには、[修復機能を有効にする](#enable-remediation-capabilities)セクションを参照します。

## 検出結果が修復にグループ化される仕組み {#how-findings-are-grouped-into-remediations}

修復では、1 つの変更で解決できる未解決の検出結果をグループ化します: 

| 製品 | 修復 | 例 |
|---|---|---|
| Software Composition Analysis | 1 つのリポジトリ内の 1 つのパッケージを更新 | `my-org/web-app` | 内の `lodash` を更新
| Cloud Security Vulnerabilities | 1 つのリポジトリ内の 1 つのコンテナイメージまたはパッケージをアップグレード | `my-org/web-app` | の `Dockerfile` で `alpine` を `3.20.3` にアップグレード

各修復には、それによって解決される脆弱性 (CVE とアドバイザリ)、影響を受ける検出結果とファイル、およびそれらのファイルのコード所有者が一覧表示されます。

すべての修復に利用可能な修正がありますが、AI がすべての修正を生成できるわけではありません。AI が生成できない修正については、[ケースまたはチケットを作成する](#create-a-case-or-ticket)か、自分で作成した[プルリクエストをリンク](#link-a-pull-request)します。

## 修復の優先順位付けの仕組み {#how-remediations-are-prioritized}

修復は、それぞれが解決する検出結果に基づいてランク付けされます: 

1. 重大な検出結果の数
1. 重大な検出結果の数が同じ場合、高レベルの検出結果の数
1. 両方の数が同じ場合、検出結果の合計数

例えば、重大な検出結果を 5 件解決する修復は、重大な検出結果を 2 件、高レベルの検出結果を 50 件解決する修復よりも優先順位が高くなります。

エクスプロイトの有無はランキングに影響しません。悪用可能な脆弱性に絞り込むには、[**Risk**](リスク) でフィルタリングします。

## 修復を確認 {#explore-remediations}

### 修復のステータス {#remediation-status}

修復はステータス別のタブに分かれています。インボックスを開くと、[**To Triage**](トリアージ待ち) が表示されます。

| ステータス | 意味 |
|---|---|
| [To Triage](トリアージ待ち) | まだ対応は行われていません。ケースは紐付けられていません。|
| [Open](オープン) | ケースが紐付けられていますが、作業はまだ始まっていません。|
| [In Progress](進行中) | ケースが紐付けられており、作業が進行中です。|
| [Closed](クローズ) | 修復には未解決の検出結果はありません。|

修復のステータスは、その修復ケースのステータスに従います。[修復のライフサイクル](#remediation-lifecycle)セクションを参照します。

### 修復テーブル {#remediation-table}

各行は 1 つの修復を表し、以下の列があります: 

[- **Remediation**](修復): 更新するパッケージやイメージ、更新先のバージョンなど、行うべき変更。
[- **Impact**](影響): 修正によって解決される検出結果と脆弱性 (重大度別)、および既知のエクスプロイトがあるかどうか。
[- **Scope**](スコープ): 修正が適用される場所 (リポジトリとファイル、またはイメージ) と、それを担当するコード所有者またはチーム。
[- **Tracking**](追跡): 担当者、修復ケースまたは同期されたチケット、およびリンクされたプルリクエスト。

### 修復のフィルタリング {#filter-remediations}

フィルターバーを使用して、チームが対応できる修復に絞り込みます。フィルターは各修復に関連する検出結果に適用されるため、少なくとも 1 つの検出結果が一致する場合にのみ、その修復が表示されます。以下の項目でフィルタリングできます: 

[- **Ownership**](所有権): チーム、コード所有者、リポジトリ、またはサービスでフィルタリングして、チームが担当する修復を確認します。
[- **Risk**](リスク): 重大度またはエクスプロイトの有無でフィルタリングして、最も緊急性の高い修正に絞り込みます。
[- **Finding type**](検出結果の種類): 検出結果の種類でフィルタリングします。
[- **Vulnerability**](脆弱性): CVE またはパッケージでフィルタリングして、環境全体で特定の問題を追跡します。
[- **Triage**](トリアージ): 修復ケースの担当者でフィルタリングして、自分に割り当てられた修復を確認します。

[**Edit Filters**](フィルターを編集) をクリックして、フィルターバーにフィルターを追加したり、削除したりします。

## 修復の詳細を表示 {#view-remediation-details}

修復をクリックしてサイドパネルを開きます。

- **修復前の確認事項**: 修正が重要な理由と変更内容に関する AI 生成の要約、および AI を使用して修正するためのオプションです。組織で AI 機能が利用できない場合、Datadog は代わりに影響の要約を表示します。[[Remediate with AI](#remediate-with-ai)](AI で修復) セクションを参照します。
- **チケット、担当者、PR**: 修復ケース、その担当者、およびステータス(ドラフト、オープン、マージ済み、クローズ済み)ごとにグループ化されたリンク先のプルリクエストとその作成者。
- **脆弱性**: 修正によって解消される脆弱性と、その深刻度、検出結果の数、担当者。脆弱性を展開して、影響を受けるファイルを確認します。
[- **View findings**](検出結果を表示): SCA または Cloud Security Vulnerabilities エクスプローラーで、修復に関する検出結果を開きます。

{{< img src="security/remediation_inbox/side_panel.png" alt="パッケージ更新の修復に関するサイドパネルには、概要、[Fix with Bits Code](Bits Code で修正)、[Copy fix prompt](修正プロンプトをコピー)、[Fix with Cursor](Cursor で修正) の各オプション、チケットと担当者の詳細、修正によって解消される脆弱性が表示されます。" width="100%">}}

## 修復に対応する {#act-on-a-remediation}

担当者の割り当て、チケットの追加、または修正の開始を行うと、[Work Management][2] に修復ケースが作成されます。1つの修復につき最大1つの修復ケースが作成され、そこに担当者、チケット、修正内容が保存されます。

### 担当者を割り当てる {#assign-an-owner}

[**Tracking**](追跡) 列またはサイドパネルで、担当者を選択します。修復にまだケースがない場合、Datadogがケースを作成します。

### ケースまたはチケットを作成する {#create-a-case-or-ticket}

1. [**Tracking**] 列またはサイドパネルで、[**Add Ticket**](チケットを追加) をクリックします。
1. **Work Management**、**Jira**、**ServiceNow**、または **Linear** を選択します。
1. Jira、ServiceNow、または Linear の場合は、テンプレートを選択するか、ダイアログで作成します。

   テンプレートは、Jira のスペースとチケットタイプ、ServiceNow のテーブルと割り当てグループ、Linear のチームなど、チケットの作成先を定義します。
1. 必要に応じて、リンクされた Work Management の[プロジェクト][5]と担当者を変更します。
1. [**Create**](作成) をクリックします。

Datadog は、選択したプロジェクト、またはデフォルトの **Security Remediation** プロジェクトに修復ケースを作成します。Jira、ServiceNow、Linear の場合、Datadog はチケットも作成し、ケースにリンクします。

すでにケースがある修復にチケットを追加するには: 

1. ケースの横にあるメニューを開き、[**Route to app**](アプリにルーティング) を選択します。
1. **Jira**、**ServiceNow**、または **Linear** を選択します。
1. テンプレートを選択し、[**Confirm**](確認) をクリックします。

チケットは、修復の [**Tracking**] 列とサイドパネルに表示されます。

### AI で修復 {#remediate-with-ai}

サイドパネルの [**Know before you remediate**](修復前の確認事項) セクションで、次のいずれかを選択します。

[- **Fix with Bits Code**]: [Bits Code][6] がリポジトリでコードセッションを開き、プルリクエストを準備します。Datadog は、セッションとそのプルリクエストを子ケースを通じて修復にリンクします。[Bits Codeのセットアップ][8]が必要です。
[- **Copy fix prompt**]: 修正のコンテキストを含むプロンプトをコピーして、独自のコーディングエージェントで使用します。
[- **Fix with Cursor**]: 修正プロンプトを Cursor で開きます。

**注**: Cloud Security Vulnerabilities の修復では、これらのオプションは、そのイメージをビルドする Dockerfile にリンクされているイメージでのみ利用できます。[コンテナイメージを Dockerfile にリンクする][21]を参照します。

コーディングエージェントが作業中に修復ケースを更新できるようにするには、`cases` ツールセットを使用して [Datadog MCP Server][15] をセットアップします。ツールセットはデフォルトでは有効になっていないため、`cases` を `toolsets` パラメーターに追加します(例: `toolsets=core,cases`)。

コーディングエージェントによる SCA の修正を確認するには、[Code Security MCP Server][7] をセットアップします。サーバーはローカルコードを再スキャンし、コミット前に検出結果が解決されていることを確認します。

### プルリクエストをリンクする{#link-a-pull-request}

Datadog 以外で問題を修正した場合は、サイドパネルの [**Link PR**](PR をリンク) をクリックし、GitHub のプルリクエスト URL を入力します。Datadog は、子ケースを通じてプルリクエストを修復にリンクし、そのステータスがインボックスに表示されます。GitHub のプルリクエストのみがサポートされています。

## 修復の進捗を追跡する{#track-remediation-progress}

Datadog は、Bits Code セッションとリンクされたプルリクエストのいずれの場合も、各修正を修復ケースの子ケースとして記録します。子ケースにはそれぞれ担当者を割り当てることができるため、複数の担当者が同じ修復作業を分担して進めることができます。

リンクされたプルリクエストがオープンまたはドラフトの間、サイドパネルには [**PR opened — awaiting merge**](PR はオープン — マージ待ち) と表示されます。プルリクエストがマージされた後も、次回のスキャンで修正が確認されるまでは、検出結果は開いたままになります。スキャンの頻度は製品によって異なり、スキャン後、ステータスの更新が表示されるまで最大 1 時間かかる場合があります。

修復ケースに属する検出結果には、SCA と Cloud Security Vulnerabilities のエクスプローラー、および検出結果のサイドパネルにリンク先のケースが表示されるため、検出結果を調査する人は修正がすでに進行中であることを確認できます。

### 修復のライフサイクル{#remediation-lifecycle}

Datadog は修復ケースのステータスを自動的に更新します: 

- Bits Code セッションやリンクされたプルリクエストなどによる修正が始まると、修復ケースは [**In Progress**](進行中) に移行します。
- 修復ケースは、未解決の検出結果がなくなるとクローズされます。検出結果は、修正済み、ミュート、または期限切れになると、修復対象から外れます。スキャンで検出されなくなり、かつ修正が記録されていない場合、検出結果は期限切れとなります。
- クローズされた修復ケース(手動でクローズされたものを含む)は、30 日以内に修復に再び未解決の検出結果が含まれるようになると、再オープンされます。

## 修復機能を有効にする {#enable-remediation-capabilities}

[Fix with Bits Code]、プルリクエストのステータス、およびリンクされたプルリクエストは、GitHub リポジトリでのみサポートされています。

| 機能 | 利用できること | 有効にする方法 |
|---|---|---|
| サードパーティのチケット | 修復から Jira、ServiceNow、または Linear のチケットを作成します。| [Jira][17]、[ServiceNow][18]、または [Linear][19] のインテグレーションをセットアップします。[ケースまたはチケットを作成する](#create-a-case-or-ticket)を参照します。|
| AI による要約 | [**Know before you remediate**] セクションの要約。| デフォルトで利用可能です。AI 機能をオプトアウトした組織、または HIPAA への準拠が有効になっている組織では利用できません。|
| Fix with Bits Code | 修復から生成される AI によるプルリクエスト。| [Set up Bits Code][8] でセットアップし、GitHub リポジトリを接続して、[AI Credits admin controls][16] で [**AI Products**] のトグルをオンにします。|
| プルリクエストのステータス | リンクされたプルリクエストのステータスと作成者。| [GitHubインテグレーション][9]をインストールし、Datadogにリポジトリへのアクセス権を付与します。|
| コード所有者 | 各修復の所有者とチーム。| リポジトリに `CODEOWNERS` ファイルを追加し、[Source Code Integration][10] をセットアップします。|
| コーディングエージェントによる修正の検証 | コミット前に SCA(ソフトウェアコンポジション分析) の修正を確認します。| [Code Security MCP Server][7] をセットアップします。|

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/security_inbox/
[2]: /ja/incident_response/work_management/
[3]: /ja/security/code_security/software_composition_analysis/
[5]: /ja/incident_response/work_management/projects/
[6]: /ja/bits_ai/bits_code/
[7]: /ja/security/code_security/dev_tool_int/mcp_server/
[8]: /ja/bits_ai/bits_code/setup/
[9]: /ja/integrations/github/
[10]: /ja/source_code/
[11]: https://app.datadoghq.com/security/issues?si-tab=remediation
[13]: /ja/account_management/rbac/permissions/
[15]: /ja/mcp_server/setup/
[16]: /ja/account_management/billing/ai_credits/#admin-controls
[17]: /ja/integrations/jira/
[18]: /ja/integrations/servicenow/
[19]: /ja/integrations/linear/
[20]: /ja/security/cloud_security_management/vulnerabilities/
[21]: /ja/security/cloud_security_management/setup/dockerfile_labels/