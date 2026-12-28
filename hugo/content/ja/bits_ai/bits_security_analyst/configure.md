---
description: Bits Security Analyst をセットアップし、調査対象のルールを選択し、緩和アクションのためにサードパーティのソースとサービスを接続し、ユーザーへの連絡方法を設定します。
title: Bits Security Analyst のセットアップ
---
このページの設定を使用して、以下を行います。

- Bits Security Analyst を有効にし、調査対象のシグナルを選択します。
- サードパーティのソースを接続して、Bits が Datadog にないデータをクエリできるようにします。
- Bits が緩和アクションを実行するために必要なサービスを接続します。
- ユーザーへの連絡方法を設定します。

## 前提条件 {#prerequisites}

- 組織で Cloud SIEM の非レガシーバージョンを使用している必要があります。サポートが必要な場合は、[Datadog サポート][2]までお問い合わせください。
- Bits Security Analyst をセットアップするには、**Bits Security Analyst Config Write** [権限][10]が必要です。

## Bits Security Analyst の有効化 {#enable-bits-security-analyst}

Bits Security Analyst を有効にすると、Datadog はカスタムルールを含むどのルールが調査の [対象](#rule-eligibility)となるかを確認します。デフォルトでは、Bits はすべての対象ルールから、中程度の重大度以上のシグナルを自律的に調査します。

1. Datadog で、[**Security**](セキュリティ) > [**Settings**](設定) > **Bits Security Analyst** > [**Analyst Configuration**][1](アナリスト設定)に移動します。
1. [**Enable Bits Security Analyst**](Bits Security Analyst を有効にする)トグルをオンにします。追加の設定が表示されます。
1. (任意) Bits が調査するルールと重大度を変更します。デフォルトでは、Bits は中程度の重大度以上のシグナルを調査します。これを変更するには 2 つの方法があります。
   - [**Rule Settings**](ルール設定)をクリックして、個々のルールの調査を設定します。調査対象とするシグナルの最小重大度を変更したり、調査対象とする個々のルールを有効または無効にしたりできます。
   - [**Query Filter**](クエリフィルター)をクリックしてシグナルクエリフィルターを作成すると、Bits はフィルターに一致するシグナルのみを調査します。
1. ログソースに認証情報が必要な場合は、[サードパーティソースを接続](#connect-third-party-sources)します。

## ルールの対象条件 {#rule-eligibility}

[サポートされているソース](#supported-sources)のすべての検出ルールは、デフォルトで Bits Security Analyst の対象となります。これには、標準ルールとカスタムルールの両方が含まれ、今後作成する新しいルールにも適用されます。対象となるルールとは、[**Rule Settings**]で Bits の調査対象として有効にできるルールのことです。

ルールが対象となる条件は以下の通りです。

- Cloud SIEM で有効になっており、非推奨ではないこと。
- ソースが[サポートされているソース](#supported-sources)のいずれかであること。

サポートされているソースのリストに含まれていないソースのルールは対象外です。まれに、サポートされているソースのルールであっても、調査に追加の SIEM 以外のテレメトリが必要な場合などは対象外となることがあります。対象外のルールを表示するには、[**Analyst Configuration**][1]に移動し、[**Show currently ineligible rules**](現在対象外のルールを表示)をオンにします。

対象外のルールについて質問がある場合は、[Datadog サポート][2]にお問い合わせください。

{{% collapse-content title="サポートされているソース" level="h3" expanded=false id="supported-sources" %}}

Bits Security Analystには、以下のセキュリティログソースに対する専用の調査機能があります。

- 1Password
- Abnormal Security
- Airtable (Crest Data Systems)
- Amazon ELB
- Amazon FSx
- Amazon GuardDutyでは、以下の[検出結果タイプ][3]がサポートされています。
  - 異常なIAM認証情報と侵害されたIAM認証情報
  - EC2およびリソースの認証情報の流出と悪用
  - Bedrockのログ記録の変更、異常なモデル呼び出し、コストハーベスティング、および直接的なプロンプトインジェクション
  - 侵害されたEKSおよびECSクラスターの攻撃シーケンス
  - Kubernetesの認証情報へのアクセス、異常な動作、実行、権限昇格、永続化、ポリシーの変更、および悪意のある呼び出し元
  - S3の異常な動作、データの露出、悪意のある呼び出し元、および侵入テスト活動
  - CloudTrailまたはS3の防御回避
  - IAM認証情報の侵害とS3データの侵害を関連付ける攻撃シーケンス
- Apache
- Asana
- Atlassian Event Logs
- Auth0
- AWS CloudTrail
- Azure
- Check Point Harmony Email & Collaboration
- Cisco Duo
- Cisco Umbrella DNS
- Claude Compliance Logs
- Cloudflare
- Confluence Audit Records
- CrowdStrike
- Datadog Audit Trail
- Datadog Code Security
- Datadog Supply Chain Firewall
- Delinea Privilege Manager
- DNSFilter
- メールフィッシング
- Fastly
- Forcepoint Secure Web Gateway
- Forcepoint Security Service Edge
- GCP
- GitHub
- GitLab
- Google Workspace
- GuardDog
- HashiCorp Vault
- iboss
- IIS
- Jira Audit Records
- JumpCloud
- Keeper
- Keycloak
- Kubernetes
- LastPass
- Linux監査ログ
- Microsoft 365
- Microsoft Defender for Endpoint
- Microsoft Entra ID
- MySQL
- Netskope
- NGINX
- NGINX Ingress Controller
- Okta
- OneLogin
- Oracle Cloud Infrastructure
- Oracle Fusion
- OSSEC Security
- Palo Alto Networks Firewall
- PingFederate
- PingOne
- PostgreSQL
- Salesforce
- SentinelOne
- Slack
- Snowflake
- Suricata
- Symantec VIP
- Tailscale
- Trellix Endpoint Security
- Twilio
- Twistlock
- Windows
- Workday
- Zeek
- Zendesk
- Zoom
- Zscaler

{{% /collapse-content %}}

## サードパーティのソースを接続{#connect-third-party-sources}

調査中に Datadog に含まれていないデータを Bits がクエリしたり、緩和アクションを実行したりするために、認証情報を必要とするソースがあります。すべて [**Integrations**](インテグレーション)ページで管理するため、[**Security**] > [**Settings**] > **Bits Security Analyst** > **[Integrations][5]**の順に進みます。

このページは 2 つの部分で構成されています: 

[- **Available integrations**](利用可能なインテグレーション): Microsoft Defender for Endpoint など、Bits Security Analyst 向けに構築されたインテグレーション。タイル上の [**Connect**](接続)をクリックして設定します。
[- **Integration Connections**](インテグレーション接続): Actions Catalog に保存された認証情報を使用するソース。各ソースには、認証情報の用途を示すラベルが付いています: 
  [- **Required for Investigations**](調査に必須): Bits がこのソースからのシグナルを調査するには、これらの認証情報が必要です。
  [- **Optional for Investigations**](調査では任意): Bits はこれらの認証情報がなくても調査できますが、調査内容を充実させるために使用します。
  - **緩和アクション**: Bits はこれらの認証情報を使用して[緩和アクションを実行](#connect-services-for-mitigation-actions)します。

  リスト上部のラベルをクリックして、そのラベルで絞り込みます。

### ソースの認証情報を追加{#add-credentials-for-a-source}

1. [**Integrations**](インテグレーション) ページの [**Integration Connections**](インテグレーション接続) で、対象のソースを見つけます。
1. [**Add credentials**](認証情報を追加) をクリックするか、ソースにすでに接続がある場合は [**Edit credentials**](認証情報を編集) をクリックします。
1. [**Select or Add Connection**](接続を選択または追加) ウィンドウで、Actions Catalog から[既存の接続][4]を選択するか、新しい接続を追加します。Datadog は Actions Catalog を使用して、すべての認証情報を安全に保存し、アクセスを制限します。

一部のソースでは、接続を作成するために追加の設定が必要です。ソースに応じた手順に従います。

{{% collapse-content title="CrowdStrike" level="h4" expanded=false id="crowdstrike" %}}

1. CrowdStrike で、[**Support and resources**](サポートとリソース) に移動し、[**API clients and keys**](API クライアントとキー) をクリックします。
1. [**Create API client**](API クライアントを作成) をクリックします。
1. API クライアントのスコープを選択します:
   - [**NGSIEM**] を除き、すべてのスコープを [**Read Only**](読み取り専用) に設定します。
   - [**NGSIEM**] スコープを [**Read and Write**](読み取りと書き込み) に設定します。NGSIEM のクエリには POST リクエストが必要であり、CrowdStrike ではこれを書き込みアクションとして分類しています。
1. API クライアントを作成した後、[**Client ID**](クライアント ID)、[**Secret**](シークレット)、[**Base URL**](ベース URL) を安全に保存します。シークレットは 1 回しか表示されません。また、ベース URL は CrowdStrike のリージョンと一致している必要があります。
1. Datadog の [**Select or Add Connection**] ウィンドウのドロップダウンで [**New Connection**](新しい接続) を選択し、[**HTTP**] タイルをクリックします。
1. 以下の情報を追加します。
   - [**Base URL**] フィールドに、CrowdStrike の管理 URL を入力します。
   - [**Authentication Type**](認証タイプ) で、[**2 Step Auth**](2 段階認証) を選択します。
1. [**Query your access token**](アクセストークンを照会) で、以下を設定します。
   - [**Secret Type**](シークレットタイプ) で [**Token Auth**](トークン認証) を選択し、次の 2 つのトークンを追加します。

     | トークン名 | トークン値                |
     | ---------- | -------------------------- |
     | `secret`   | Your CrowdStrike secret    |
     | `clientid` | CrowdStrike のクライアント ID |

   - [**Request URL**](リクエスト URL) フィールドに、`{your_base_url}/oauth2/token` を入力します(例: `https://api.crowdstrike.com/oauth2/token`)。
   - [**Body**](本文) フィールドに、`client_id` と `client_secret` を追加します。コンテンツタイプは `application/x-www-form-urlencoded` である必要があります。
1. [**Get Access Token from Response**](レスポンスからアクセストークンを取得) で、以下を設定します。
   - [**Variable Path to Access Token**](アクセストークンへの変数パス) を `body.access_token` に設定します。
   - [**Refresh Interval**](更新間隔) を `1700` に設定します。
   - [**Request Headers**](リクエストヘッダー) で、以下の 2 つのヘッダーを追加します。

     | 名前            | 値                    |
     | --------------- | ------------------------ |
     | `Authorization` | `Bearer {{accessToken}}` |
     | `Accept`        | `application/json`       |

1. [**Next, Confirm Access**](次へ、アクセスを確認) をクリックして、接続を確認します。

{{% /collapse-content %}}

{{% collapse-content title="SentinelOne" level="h4" expanded=false id="sentinelone" %}}

1. SentinelOne で、API (アプリケーションプログラミングインターフェース) トークンを作成する権限があることを確認します。SentinelOne API サービスユーザーを作成し、そのユーザーに [**Viewer**](閲覧者) ロールを割り当てます。
1. Datadog の [**Select or Add Connection**] ウィンドウのドロップダウンで [**New Connection**] を選択し、[**HTTP**] タイルをクリックします。
1. 以下の情報を追加します。
   - 後でトークンの有効期限を確認できるように、[**Description**](説明) フィールドに有効期限を追加することを Datadog は推奨します。
   - [**Base URL**] フィールドに、SentinelOne Management Console の URL を入力します。
   - [**Token Auth**] の下にある [**Token Name**](トークン名) フィールドにトークン名を、[**Token Value**](トークン値) フィールドに API トークンを入力します。
1. [**Headers**](ヘッダー) タブの [**Request Headers**] で、[**Add a Header**](ヘッダーを追加) をクリックします。以下の 2 つのヘッダーを追加します。

   | 名前            | 値                     |
   | --------------- | ------------------------- |
   | `Authorization` | `Bearer {{ <TOKEN_NAME> }}` |
   | `Content-Type`  | `application/json`        |

   `<TOKEN_NAME>` を [**Token Name**] フィールドに入力したトークン名に置き換え、`Bearer` の後のスペースはそのまま残します。たとえば、トークン名が `s1_token` の場合、値は `Bearer {{ s1_token }}`。
1. [**Next, Confirm Access**] をクリックして、接続を確認します。

{{% /collapse-content %}}

{{% collapse-content title="Microsoft Defender for Endpoint" level="h4" expanded=false id="microsoft-defender-for-endpoint" %}}

1. [Microsoft Entra admin center][12] で、[**Entra ID**] > [**App registrations**](アプリの登録) に移動し、[**New registration**](新規登録) を選択します。
1. [**API permissions**](API のアクセス許可) で、**Microsoft Graph** API を追加し、以下の [_application_](アプリケーション) 権限を付与します。
   - `ThreatHunting.Read.All`
   - `SecurityAlert.Read.All`
   - `SecurityIncident.Read.All`
   - `DeviceManagementManagedDevices.Read.All`
   - `Device.Read.All`
   - `User.Read.All`
1. これらの権限に対して管理者の同意を付与します。
1. [**Certificates & secrets**](証明書とシークレット) で、クライアントシークレットを作成し、その値を安全に保存します。値は一度しか表示されません。
1. アプリ登録の [**Overview**](概要) ページで、[**Directory (tenant) ID**](ディレクトリ (テナント) ID) と [**Application (client) ID**](アプリケーション (クライアント) ID) をコピーします。
1. Datadog の Bits Security Analyst [**Integrations**] ページで、**Microsoft Defender for Endpoint** タイルの [**Connect**](接続) をクリックし、[**Configure**](設定) タブに移動します。
1. 以下の情報を追加します。
   - [**Account name**](アカウント名) フィールドに、Datadog でこのアカウントを識別するための名前を入力します。
   - [**Microsoft Entra tenant ID**](Microsoft Entra テナント ID) フィールドに、Directory (tenant) ID を入力します。
   - [**Application (client) ID**] フィールドに、Application (client) ID を入力します。
   - [**Client secret**](クライアントシークレット) フィールドに、クライアントシークレットを入力します。
   - (任意) [**Description of the account scope**](アカウントスコープの説明) フィールドに、テナントや事業部門など、そのアカウントが対象とする範囲を記述します。
1. [**Create Account**](アカウントを作成) をクリックします。

{{% /collapse-content %}}

## 緩和アクション用のサービス接続 {#connect-services-for-mitigation-actions}

調査から[緩和アクションを実行][6]するには、Bits をそのアクションが実行されるサービスに接続する必要があります。Bits は Actions Catalog の [Action Connections][4] を使用するため、同じ接続を Workflow Automation で再利用できます。

1. [**Integrations**](インテグレーション)ページの [**Integration Connections**](インテグレーション接続)で、[**Mitigation Actions**](緩和アクション)ラベルをクリックし、AWS、Azure、Cloudflare、CrowdStrike など、緩和アクションをサポートするソースを表示します。
1. [**Add credentials**](認証情報を追加)をクリックするか、ソースに既に接続がある場合は [**Edit credentials**](認証情報を編集)をクリックします。
1. [**Select or Add Connection**](接続を選択または追加)ウィンドウで、既存の接続を選択するか、新しく作成します。接続の認証情報には、Bits に実行させたいアクションを実行するための権限が必要です。例えば、Bits にユーザーを一時停止させるには、その接続にユーザーのステータスを変更する権限が必要です。

## ユーザーへの連絡の設定 {#configure-user-outreach}

[User outreach][7] を使用すると、Bits は不審なアクティビティの調査対象者に対し、Slack 経由でそのアクティビティが本人によるものかどうかを尋ねることができます。すべての連絡にアナリストの承認を必要とするか、信頼できる検出については Bits が承認なしで送信できるようにするかを選択します。

### 前提条件 {#user-outreach-prerequisites}

ユーザーへの連絡は Slack のみをサポートしています。設定する前に、Slack ワークスペースに [Datadog Slack アプリ][8]をインストールします。

### ユーザーへの連絡の設定 {#set-up-user-outreach}

1. Datadog で、[**Security**](セキュリティ) > [**Settings**](設定) > [**Bits Security Analyst**] > [**User Outreach**](ユーザーへの連絡)に移動します。
1. [**Outreach Mode**](連絡モード)で、モードを選択します: 
   - **[Off**](オフ): Bits は、アナリストが開始した連絡を含め、いかなる連絡も送信しません。
   [- **Manual**](手動): アナリストがすべての連絡を確認し、送信前に承認します。クリックなしで送信されることはありません。
   [- **Automated**](自動): Bits は、調査対象のすべてのルールについて、無効にしたルールを除き、自動的に連絡を送信します。
1. [**Allowed Email Domains**](許可されたメールドメイン)で、`example.com` のようなドメインを入力し、[**Add Domain**](ドメインを追加)をクリックします。各ドメインに対して繰り返します。Bits は、メールアドレスのドメインがこれらのドメインのいずれかに該当するユーザーにのみ連絡を送信します。[**Automated**]モードには、少なくとも 1 つのドメインが必要です。
1. (自動モードのみ) [**Automated Rules**](自動ルール)で、Bits が自動的に連絡を送信するルールを選択します。デフォルトでは、Bits が調査するすべての Cloud SIEM および Workload Protection ルールがオンになっています。これを変更するには:
   - ソースを展開して、個々のルールをオンまたはオフにします。[**Rule Severity**](ルールの重大度)フィルターまたは検索フィールドを使用して、ルールやソースを検索します。
   - [**Bulk Toggle Rules**](ルールを一括切り替え)をクリックすると、複数のルールを一度にオンまたはオフにできます。

   アナリストは、ここでオフにしたルールを含め、どのルールに対しても手動で連絡を開始できます。

## Bits Security Analyst を無効にする{#disable-bits-security-analyst}

<div class="alert alert-warning">Bits Security Analyst を無効にすると、すべての構成設定が完全にリセットされます。</div>

1. Datadog で、[**Security**] > [**Settings**] > [**Bits Security Analyst**] > [**Analyst Configuration**][1](アナリストの構成)の順に移動します。
1. ページの一番下までスクロールします。[**Disable Bits Security Analyst**](Bits Security Analyst を無効化)の下にある [**Enabled**](有効)トグルをオフにします。

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration
[2]: /ja/help
[3]: https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_finding-types-active.html
[4]: /ja/actions/connections
[5]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/integrations
[6]: /ja/bits_ai/bits_security_analyst/respond#run-mitigation-actions
[7]: /ja/bits_ai/bits_security_analyst/investigate_signals#user-outreach
[8]: /ja/integrations/slack/?tab=datadogforslack
[10]: /ja/account_management/rbac/permissions#cloud-security-platform
[12]: https://entra.microsoft.com