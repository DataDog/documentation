---
aliases:
- /ja/bits_ai/bits_ai_sre/configure/
title: 統合と設定
---
統合を設定して、Bits Investigation の機能を拡張します: 
- [サードパーティの可観測性プラットフォームや SCM(ソースコード管理) プラットフォームと統合し](#integrate-with-third-party-observability-and-scm-platforms)、外部テレメトリ、コードコンテキスト、ServiceNow レコードで調査を強化します。
- [調査結果を ITSM(IT サービス管理) プラットフォームやコラボレーションプラットフォームに送信し](#send-investigation-findings-to-itsm-and-collaboration-platforms)、インシデント対応を効率化します。
- [ナレッジベースからコンテキストを取得し](#pull-context-from-knowledge-bases)、調査にランブックやドキュメントを組み込みます。

## サードパーティの可観測性プラットフォームや SCM プラットフォームとの統合 {#integrate-with-third-party-observability-and-scm-platforms}

Bits Investigation は、ソースコードプラットフォーム、サードパーティの可観測性プラットフォーム、ITSM プラットフォームと統合し、外部データやコードコンテキストを調査に組み込みます。

<div class="alert alert-info">Bits Investigation を任意の MCP(モデルコンテキストプロトコル) サーバーに接続すると、より多くのデータにアクセスできるようになります。この機能はプレビュー版です。<a href="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities/">こちらからアクセスをリクエストします</a>。</div>

### ソースコード {#source-code}

Bits Investigation は、以下のソースコードプラットフォームと統合します。
- GitHub
- GitLab
- Azure DevOps
- Bitbucket Cloud

Bits Investigation がコードで解決可能な問題を特定した際に Bits Code がコード修正を生成するためにも、ソースコードへのアクセスが必要です。

GitHub を設定するには: 
1. [GitHub 統合][13]をインストールします。
1. [APM(アプリケーションパフォーマンス監視) テレメトリに Git 情報をタグ付けして][14]、実行中のアプリケーションバージョンを特定のリポジトリやコミットにリンクさせます。

### サードパーティの可観測性 {#third-party-observability}

Bits Investigation は、調査中に外部テレメトリをクエリするために、以下の可観測性プラットフォームと統合します。
- Dynatrace
- Elastic
- Grafana
- New Relic
- Sentry
- Splunk

プラットフォームを接続するには、[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4]に移動します。

### ServiceNow {#servicenow}

Bits Investigation は ServiceNow と統合されており、調査中にインシデント、ナレッジベース記事、変更要求、CMDB(構成管理データベース) の構成アイテムの依存関係を検索できます。

ServiceNow を接続するには、[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4]に移動します。

## 調査結果を ITSM およびコラボレーションプラットフォームに送信する {#send-investigation-findings-to-itsm-and-collaboration-platforms}

[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][1]で調査を確認します。自動調査を設定するには、[Autonomous Ops スコープを作成][21]します。

モニターアラート調査の場合、調査結果の概要はモニターのステータスページで確認できます。モニターにすでに`@slack`、`@case`、または`@oncall`の[通知][2]が設定されている場合、Bits は自動的にその宛先に調査結果を投稿します。設定されていない場合は、以下の手順に従ってそれらの統合を設定できます。


### Slack {#slack}

1. Slack ワークスペースに[Datadog Slack アプリ][3]がインストールされていることを確認してください。
1. モニターで{{< ui >}}Configure notifications and automations{{< /ui >}}に移動し、`@slack-{channel-name}`ハンドルを追加します。これにより、選択した Slack チャンネルにモニター通知が送信されます。
1. 最後に、[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4]に移動し、Slack ワークスペースを接続します。これにより、Bits は Slack のモニター通知の直下に調査結果を書き込めるようになります。

<div class="alert alert-info">各 Slack ワークスペースは、1 つの Datadog 組織にのみ接続できます。</div>

### Microsoft Teams {#microsoft-teams}

Bits に Microsoft テナントへのアクセス権を付与するには、Integrations Manage (`manage_integrations`) 権限が必要です。

1. [Microsoft テナントを Datadog に接続][12]します。
1. モニターで、{{< ui >}}Configure notifications and automations{{< /ui >}}に移動し、`@teams-{handle-name}`ハンドルを追加します。これにより、選択した MS Teams チャンネルにモニター通知が送信されます。
1. [{{< ui >}}Bits Investigation{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4]に移動します。Microsoft Teams インテグレーションで、{{< ui >}}Grant Access{{< /ui >}}をクリックします。開いたダイアログで、Microsoft テナントを選択し、{{< ui >}}Grant Access{{< /ui >}}をクリックします。これにより、Bits は Microsoft Teams の各モニター通知のスレッドに、調査結果を返信として投稿できるようになります。

### Datadog Work Management {#datadog-work-management}

Datadog Work Management は、Datadog およびサードパーティの統合によって検出された問題をトリアージ、追跡、修復するための一元的なワークスペースを提供します。Bits Investigation は、Work Management を通じて、調査結果を Jira および ServiceNow に自動的に配信します。

Work Management と Jira および ServiceNow の統合を設定するには: 
1. チーム用の[Work Management プロジェクト][5]を作成します。
1. Datadog で、[{{< ui >}}Work Management{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][6]に移動します。プロジェクトのリストで、対象のプロジェクトを展開し、{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog Monitors{{< /ui >}}に移動して、{{< ui >}}Enable Datadog Monitors integration for this project{{< /ui >}}トグルをオンにします。これにより、プロジェクト固有のハンドル: `@case-{project_name}`が生成されます。
1. 同じページの{{< ui >}}Integrations{{< /ui >}}で、Work Management の Jira や ServiceNow との統合を設定します。新しい作業項目が作成されると、Work Management は対応する Jira チケットまたは ServiceNow インシデントを自動的に作成できます。
1. モニターで、{{< ui >}}Configure notifications and automations{{< /ui >}}に移動し、`@case-{project_name}`ハンドルを追加します。モニターがトリガーされると、以下のようになります。
   - Datadog が自動的に新しい作業項目を作成します
   - 作業項目にリンクされた Jira チケットまたは ServiceNow インシデントが作成されます
   - Bits が調査結果を作業項目に直接書き込み、その結果が Jira にはタイムラインコメントとして、ServiceNow には作業メモとして追加されます

### Datadog On-Call {#datadog-on-call}

Datadog On-Call は、監視、ページング、インシデント対応を単一のプラットフォームに統合するページングソリューションです。

On-Call を設定するには、モニターで{{< ui >}}Configure notifications and automations{{< /ui >}}に移動し、`@oncall-{team}`ハンドルを追加します。Bits の調査結果は Datadog モバイルアプリの On-Call ページに表示されるため、外出先でもチームが問題をトリアージできます。

## ナレッジベースからコンテキストを取得する {#pull-context-from-knowledge-bases}

### Confluence {#confluence}
Bits Investigation は Confluence と統合して、以下のことを行います。
- モニターアラートの調査をサポートする関連ドキュメントやランブックを見つける
- チャットを通じて Confluence コンテンツを直接操作できるようにする

Bits Investigation で Confluence を使用するように設定するには: 

1. [Confluence 統合タイル][7]の手順に従って、Confluence Cloud アカウントを接続します。
1. オプションでアカウントクロールを有効にすると、Bits のチャットインターフェース内で Confluence をデータソースとして使用できます。アカウントのクロールを有効にしなくても、Bits は Confluence を使用して調査計画を作成できます。
1. モニターのメッセージに Confluence ページへのリンクを追加します。Bits はページを読み取り、調査計画を作成する際に Datadog のテレメトリリンクやその他のコンテキストを抽出します。
1. 接続されているすべての Confluence アカウントは、[Bits Settings ページ][4]で確認できます。

## 権限の構成 {#configure-permissions}

Bits Investigation に適用される RBAC(ロールベースアクセス制御) 権限には、次の 2 つがあります。

| 名前                                                    | 説明                            | デフォルトロール           |
|:--------------------------------------------------------|:---------------------------------------|:-----------------------|
| Bits Investigations Read (`bits_investigations_read`)   | Bits の調査を閲覧できます。             | Datadog Read Only Role |
| Bits Investigations Write (`bits_investigations_write`) | Bits の調査を実行および構成できます。| Datadog Standard Role  |

これらの権限は、Bits Detection へのアクセスも制御します。詳細については、[Bits Detection permissions][20] を参照してください。

これらの権限は、デフォルトで Managed Roles に追加されます。組織で Custom Roles を使用している場合、またはデフォルトのロールを以前に変更している場合は、User Access Manage 権限を持つ管理者が、これらの権限を適切なロールに手動で追加する必要があります。詳細については、[Access Control][8] を参照してください。

### Bits Investigation を無効にする {#disable-bits-investigation}

ユーザーが調査を表示、実行、または構成できないようにするには、User Access Manage 権限を持つ管理者が、すべてのロールから `bits_investigations_read` および `bits_investigations_write` 権限を削除する必要があります。詳細については、[Access Control][8] を参照してください。

これらの権限を削除しても、すでに構成されている自動調査は停止されません。自動調査を停止するには、以下の操作を行います。
- スコープベースの調査については、[Autonomous Ops スコープを管理][22]し、調査をトリガーするスコープを更新または削除します。
- Autonomous Ops の外部で個別に登録されたモニターについては、[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Legacy Monitor Investigations{{< /ui >}}][19] で自動調査をオフにします。

AI Credits で請求されるすべての AI 製品を無効にするには、{{< ui >}}Plan & Usage{{< /ui >}} > [{{< ui >}}AI Credits{{< /ui >}}][16] にある組織レベルのトグルを使用します。詳細については、[AI Credits の管理コントロール][17] を参照してください。

## レート制限を構成する {#configure-rate-limits}

Autonomous Ops スコープでは、[クレジットクォータ][23] を使用して AI Credits の使用量を制御できます。レート制限は、Bits が 24 時間のスライディングウィンドウ内で実行できる自動調査の最大数を定義します。レート制限に達した後も、[手動調査][9]をトリガーし続けることができます。

### レート制限の種類 {#types-of-rate-limits}

モニターごとの制限
: 24時間のスライディングウィンドウ内で、単一のモニターから調査が自動的にトリガーされる頻度を制御します。
: **デフォルト:** 各モニターは、24 時間ごとに 1 回の自動調査をトリガーできます。

組織の制限
: Bits が組織全体で 24 時間以内に実行できる自動調査の合計数を定義します。
: **デフォルト:** 組織の制限がオフの場合でも、Bits は組織ごとに 15 分間で最大 20 回の自動調査を実行します。

マルチアラートモニターの場合、各アラートグループが独自の調査をトリガーします。すべてのグループが、モニターごとの制限、組織の制限、および 15 分間の制限の対象としてカウントされます。たとえば、モニターが一度に 12 のグループでアラートを出し、モニターごとの制限が 5 である場合、Bits は 5 つのグループを自動的に調査します。残りのグループについては、[手動調査][9] を開始できます。

### レート制限を設定する {#set-a-rate-limit}

レート制限を設定するには: 
1. [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Advanced{{< /ui >}}][10] に移動し、{{< ui >}}Investigation rate limits{{< /ui >}} セクションを見つけます。
2. 有効にするレート制限をオンに切り替えます。
3. 24時間のスライディングウィンドウ内で実行する調査の最大数を設定します。
4. {{< ui >}}Save{{< /ui >}} をクリックします。

## Audit Trail {#audit-trail}

[Audit Trail][11] を使用して、ユーザーが開始したアクションを監視できます。イベントは次の場合に送信されます: 
- ユーザーが手動で調査を開始したとき、および調査が完了したとき
- 手動調査でツール呼び出しが実行されたとき
- ユーザーがモニターの自動調査を有効または無効にしたとき
- ユーザーがモニターのレート制限を変更したとき

## Actions {#actions}

Bits Investigation には、3 つの [Actions][15] が用意されています: 
- 調査のトリガー
- 調査の取得
- 調査の一覧表示

これらの Actions を使用して、ユースケースに合わせて Workflows、Agents、Apps を構築できます。

## API {#api}

[API 経由][18] でプログラムから調査をトリガーおよび取得できます。

[1]: https://app.datadoghq.com/bits/autonomous-ops/activity
[2]: /ja/monitors/notify
[3]: https://docs.datadoghq.com/ja/integrations/slack/?tab=datadogforslack
[4]: https://app.datadoghq.com/bits/settings/integrations
[5]: /ja/incident_response/work_management/projects
[6]: https://app.datadoghq.com/work/settings
[7]: https://app.datadoghq.com/integrations/confluence
[8]: /ja/account_management/rbac
[9]: /ja/bits_ai/bits_investigation/investigate_issues/#manual-monitor-alerts
[10]: https://app.datadoghq.com/bits/settings/advanced
[11]: /ja/account_management/audit_trail/events/#bits-ai-sre
[12]: /ja/integrations/microsoft-teams/?tab=datadogapprecommended
[13]: /ja/integrations/github/
[14]: /ja/source_code/service-mapping
[15]: /ja/actions/workflows/actions/
[16]: https://app.datadoghq.com/billing/bill-overview?detail_bd=ai_credits
[17]: /ja/account_management/billing/ai_credits/#admin-controls
[18]: /ja/api/latest/bits-ai/
[19]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
[20]: /ja/bits_ai/bits_detection/#permissions
[21]: /ja/bits_ai/bits_autonomous_operations/#create-a-scope
[22]: /ja/bits_ai/bits_autonomous_operations/#view-and-manage-scopes
[23]: /ja/bits_ai/bits_autonomous_operations/#manage-credit-usage