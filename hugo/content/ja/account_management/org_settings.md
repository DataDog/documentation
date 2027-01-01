---
description: Datadog 組織のユーザー、チーム、認証、API キー、ロール、セキュリティ設定を、[Organization Settings](組織設定)
  セクションから管理します。
further_reading:
- link: /account_management/api-app-keys/
  tag: ドキュメント
  text: APIキーおよびアプリケーションキー
- link: /account_management/users/
  tag: ドキュメント
  text: ユーザー管理
title: Organization Settings
---
## 概要 {#overview}
Organization Settings にアクセスするには、Datadog の右上隅にあるユーザー名にカーソルを合わせ、{{< ui >}}Organization Settings{{< /ui >}} をクリックします。

Organization Settings で表示および変更できる内容は、ロールの権限によって異なります。[Datadog Admin role][1] を持つユーザーは、すべての設定を管理できます。すべてのロールで {{< ui >}}Roles{{< /ui >}} タブを表示できますが、ロールを作成または編集できるのは User Access Manage 権限を持つユーザーのみです。

{{< img src="account_management/org_settings/nav.png" alt="Datadog の Organization Settings への移動" style="width:80%;" >}}

Organization Settings では、ユーザー、グループ、RBAC(ロールベースアクセス制御)、キー、トークンを管理できます。このページでは、各セクションの概要と、{{< ui >}}Organization Settings{{< /ui >}} で行う特定のタスクについて説明したドキュメントの参照先を示します。

## Identity & Accounts {#identity-accounts}

### Users {#users}

ユーザーの追加、編集、無効化については、[user management][2] のドキュメントを参照します。

### Teams {#teams}

Datadog 内のアセットを整理するためのチーム管理については、[Teams][3] のドキュメントを参照します。

### Service accounts {#service-accounts}


[Service accounts][4] は、アプリケーションキーやチーム間で共有するその他のリソースを所有するために使用できる、非対話型のアカウントです。サービスアカウントのアプリケーションキーは、キーを作成した個人が一度だけ表示できます。サービスアカウントを使用すると、アプリケーションやスクリプトを特定の個人に関連付けずに Datadog API にアクセスできます。

## 認証 {#authentication}

### ログイン方法 {#login-methods}


{{< ui >}}Login Methods{{< /ui >}} タブには、パスワード、Google、SAML の認証設定が表示されます。{{< ui >}}Enabled by Default{{< /ui >}} ドロップダウンを使用して、それぞれを切り替えることができます。「SAML Strict」にする場合や、その他のログイン方法のみに制限する場合は、ほかのログイン方法を無効にします。[User Management](ユーザー管理) タブでユーザーごとのオーバーライドを許可すると、必要に応じて別の方法でログインできるようになります。

Datadog 組織にログインするユーザーの認証については、[Configuring Login Methods][5] のドキュメントを参照します。

#### SAML 設定 {#saml-settings}

SAML の設定方法については、[SAML によるシングルサインオンのドキュメント][6] を参照します。

### SAML グループマッピング {#saml-group-mappings}

有効にすると、SAML を使用して Datadog アカウントにログインするユーザーは、現在のロールを恒久的に解除され、新しいロールを割り当てられます。ID プロバイダーから渡される SAML アサーションと作成したマッピングによって、各ユーザーの新しいロールが決まります。

SAML でログインし、Datadog のロールにマッピングされる値を持たないユーザーは、すべてのロールを恒久的に解除されます。そのユーザーはログインできなくなる可能性があります。
マッピングの作成と設定方法については、[SAML 属性のマッピングに関するドキュメント][7] を参照します。

### モバイルおよびサードパーティアクセス {#mobile-and-third-party-access}

[**Mobile and Third-Party Access**][15] ページでは、組織内のモバイルアプリケーションとサードパーティアプリケーションを表示、管理できます。

## アクセス {#access}

### API キー {#api-keys}

このセクションでは、リスト内の API キーを表示、コピー、取り消しできます。API キーは組織固有のものです。Datadog Agent がメトリクスやイベントを Datadog に送信するには、API キーが必要です。キーの作成、編集、取り消しの詳細については、[API キーのドキュメント][8] を参照します。

### アプリケーションキー {#application-keys}

アプリケーションキーは名前、ID、所有者でフィルタリングできます。また、{{< ui >}}Only My Keys{{< /ui >}} トグルをクリックすると、自分が所有するアプリケーションキーのみを表示できます。キーの追加と削除の詳細については、[アプリケーションキーのドキュメント][8] を参照します。

### ロール {#roles}

Datadog のデフォルトロールとカスタムロールについては、[ロールベースのアクセス制御のドキュメント][9] を参照します。

### Remote Configuration {#remote-configuration}

インフラストラクチャにデプロイされた Datadog コンポーネントの動作をリモートで構成する方法については、[リモート構成の仕組み][10] を参照します。

### クライアントトークン {#client-tokens}

クライアントトークンは、ユーザーの Web アプリケーションやモバイルアプリケーションからイベントやログを送信するために使用されます。これらは組織固有のものです。RUM Application にリンクされたクライアントトークンを削除すると、その RUM Application はデータの報告を停止します。[クライアントトークンを作成するプロセス][11] は、API キーやアプリケーションキーを作成するプロセスと同様です。

### イベント API メール {#events-api-emails}

アプリケーションに既存の Datadog インテグレーションがなく、カスタム Agent チェックを作成したくない場合は、メールでイベントを送信できます。イベント API メールの設定方法については、[メールによるイベントのガイド][12] を参照します。

### シンセティックテスト {#synthetic-tests}

[シンセティックモニタリングの設定][13] にアクセスして管理する方法を確認します。

### MCP Server {#mcp-server}

[Datadog MCP Server][18] を通じて、AI エージェントやツールが組織の Datadog データにアクセスする方法を管理します: 

- MCP Server とそのツールへの[組織全体のアクセス][19]、およびリソースを作成または変更するツールの書き込みアクセスを個別に有効または無効にします。
- MCP Server による OAuth 認証用の[リダイレクト URL][20] を設定します。

## セキュリティ {#security}

### セーフティセンター {#safety-center}

[**Safety Center**][14] ページには、組織内で確認すべきセキュリティアラート、警告、推奨事項が含まれています。

### パブリック共有 {#public-sharing}

{{< ui >}}Public Sharing{{< /ui >}} タブには、共有に関する組織全体の設定と、共有されているダッシュボードやグラフのリストが含まれています。共有機能を個別に有効にしたり、招待の最大有効期間の設定など、追加のセキュリティオプションを構成したりできます。

すべての組織に共有設定を適用するには、[Datadog Support][16] までお問い合わせください。

**注**: 共有設定およびリソースを表示・管理するには、OrgAdmin 権限が必要です。

## コンプライアンス {#compliance}

### 監査証跡 {#audit-trail}

Organization Settings ページの {{< ui >}}Audit Trail{{< /ui >}} タブをクリックすると、Audit Events Explorer が新しいタブで開きます。

### 監査証跡設定 {#audit-trail-settings}

{{< ui >}}Audit Trail Settings{{< /ui >}} タブでは、監査証跡の保持期間を設定したり、他のクラウドストレージサービスへのアーカイブを有効にしたりできます。

### SMTP 設定 {#smtp-configuration}

[**SMTP Configuration**][17] ページでは、独自の SMTP サーバーを接続し、ステータスページのサブスクリプションメールを独自のドメインから送信できます。

## 全般{#general}

### 基本設定{#preferences}

#### 組織名{#organization-name}

組織名を変更するには、{{< ui >}}Organization Settings{{< /ui >}} の {{< ui >}}Preferences{{< /ui >}} タブにある {{< ui >}}Edit{{< /ui >}} ボタンをクリックし、新しい名前を入力してから、{{< ui >}}Save{{< /ui >}} ボタンをクリックします。

**注**: 組織名は 32 文字以内にします。

#### Datadog ホームページ {#datadog-homepage}

組織のホームページを [Dashboard List](ダッシュボードリスト) または個別のダッシュボードに設定できます。

#### ログインデックスの契約外保持期間 {#out-of-contract-retention-periods-for-log-indexes}

`Org Management` 権限を持つユーザーは、ログインデックスの契約外保持期間機能を有効にできます。この機能は組織ごとに有効になります。つまり、親組織でユーザーがこの機能を有効にしても、すべての子組織で自動的に有効になるわけではありません。

{{< img src="account_management/out-of-contract-retention.png" alt="ログインデックスの契約外保持期間の設定が有効になっている状態" style="width:70%;" >}}

有効にすると、`Modify Index` 権限を持つユーザーは、契約に含まれていない場合でも、3 日、7 日、15 日、30 日、45 日、60 日の保持期間を選択できます。これは、長期にわたる潜在的な問題をトラブルシューティングする場合や、現在の契約に含まれていないより長い保持期間を顧客が必要とするコンプライアンス要件を満たす場合に役立ちます。

**注**: 契約外の保持期間を使用すると、オンデマンド料金が発生します。契約外の保持期間を頻繁に使用する場合は、アカウントマネージャーに連絡し、その保持期間を契約に追加することを Datadog は推奨しています。

#### 最大セッション期間の設定 {#max-session-duration-configuration}

`Org Management` 権限を持つユーザーは、組織の最大セッション期間を設定できます。この期間は、変更後に作成されたすべての新しい Web セッションに適用され、組織内の役割に関係なく、すべてのユーザーに適用されます。Datadog モバイルアプリケーションのセッションには適用されません。

セッション期間は、以下の制限内で設定できます。
- **最小期間:** 1 時間
- **最大期間:** {{< region-param key=org_management_max_session_duration >}}

{{< img src="account_management/org_settings/max_session_duration.png" alt="最大セッション期間の設定" style="width:70%;" >}}

#### アイドル時のセッション期間の設定 {#idle-time-session-duration-configuration}

`Org Management` 権限を持つユーザーは、組織のアイドル時のセッションタイムアウトを有効または無効にできます。有効にすると、30 分間操作が行われない場合、ユーザーは自動的にサインアウトされます。この設定は、変更後に作成されたすべての新しい Web セッションに適用され、組織内の役割に関係なくすべてのユーザーに適用されます。Datadog モバイルアプリケーションのセッションには適用されません。

{{< img src="account_management/org_settings/idle_session_timeout.png" alt="アイドルセッションタイムアウトの設定" style="width:70%;" >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/users/default_roles/
[2]: /ja/account_management/users/
[3]: /ja/account_management/teams/?s=login%20methods
[4]: /ja/account_management/org_settings/service_accounts
[5]: /ja/account_management/login_methods/
[6]: /ja/account_management/saml/
[7]: /ja/account_management/saml/mapping
[8]: /ja/account_management/api-app-keys/
[9]: /ja/account_management/rbac/
[10]: /ja/remote_configuration#how-it-works
[11]: /ja/account_management/api-app-keys/#client-tokens
[12]: /ja/events/guides/email/
[13]: /ja/synthetics/settings/?tab=specifyvalue#overview
[14]: /ja/account_management/safety_center
[15]: /ja/account_management/org_settings/mobile_third_party_access
[16]: /ja/help/
[17]: /ja/account_management/org_settings/smtp_configuration
[18]: /ja/mcp_server/
[19]: /ja/mcp_server/setup/#required-permissions
[20]: /ja/mcp_server/setup/#adding-oauth-clients