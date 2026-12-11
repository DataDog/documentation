---
aliases:
- /ja/service_management/app_builder/http_request/
- /ja/service_management/workflows/connections/http/
- /ja/service_management/app_builder/connections/http_request/
description: ワークフローやアプリ向けに、認証、メソッド、ヘッダー、レスポンス処理を設定可能なカスタム HTTP リクエストをエンドポイントに対して実行します。
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: ドキュメント
  text: 接続資格情報について詳しく見る
title: HTTP リクエスト
---
{{< ui >}}Make request{{< /ui >}} アクションを使用して、HTTP エンドポイントへのカスタムリクエストを実行します。リクエストメソッドとその内容、認証や処理の方法、期限切れの証明書やリダイレクトなどのシナリオへの対応方法を制御できます。HTTP アクションを期待どおりに動作させるために Datadog の IP アドレス範囲を許可リストに追加する必要がある場合は、`webhooks` オブジェクトに記載されている IP を使用します。詳細については、[IP Ranges API][1] を参照します。

HTTP リクエストを追加するには: 

{{< tabs >}}
{{% tab "Workflow Automation" %}}
- 新しいワークフローで、{{< ui >}}Add step{{< /ui >}}をクリックし、`Make request`を検索します。{{< ui >}}Make request{{< /ui >}}アクションを選択して、ワークフローに追加します。
- 既存のワークフローで、{{< ui >}}\+{{< /ui >}}をクリックし、`Make request`を検索します。{{< ui >}}Make request{{< /ui >}}アクションを選択して、ワークフローに追加します。

リクエストメソッドと必要な[認証][1]を指定します。利用可能な設定オプションの詳細については、以下のセクションをお読みください。オプションとして、{{< ui >}}Conditional wait{{< /ui >}}セクションで指定した条件をリクエストが待機するように設定でき、条件が満たされない場合は指定した間隔で再試行できます。

[1]: /ja/actions/workflows/access_and_auth/
{{% /tab %}}

{{% tab "App Builder" %}}
1. アプリの{{< ui >}}Data{{< /ui >}}で、{{< ui >}}\+ New{{< /ui >}}をクリックし、{{< ui >}}Query{{< /ui >}}を選択します。
1. `HTTP`を検索し、{{< ui >}}Make request{{< /ui >}}アクションを選択してアプリに追加します。

リクエストメソッドと必要な[認証][1]を指定します。利用可能な設定オプションの詳細については、以下のセクションをお読みください。

[1]: /ja/actions/app_builder/access_and_auth/
{{% /tab %}}
{{< /tabs >}}

## 認証 {#authentication}

リクエストの認証が必要な場合は、アクションの{{< ui >}}Connection{{< /ui >}}を使用して認証方法を構成します。ドロップダウンから事前構成済みの接続を選択するか、接続を作成することができます。

### AWS 接続の作成 {#create-an-aws-connection}

1. {{< ui >}}Connection{{< /ui >}} セクションで、プラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックします。
1. {{< ui >}}AWS{{< /ui >}}を選択します。
1. {{< ui >}}Connection Name{{< /ui >}}、{{< ui >}}Account ID{{< /ui >}}、および{{< ui >}}AWS Role Name{{< /ui >}}を入力します。
1. {{< ui >}}Create{{< /ui >}}をクリックします。

### Azure 接続の作成 {#create-an-azure-connection}

1. {{< ui >}}Connection{{< /ui >}} セクションで、プラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックします。
1. {{< ui >}}Azure{{< /ui >}}を選択します。
1. {{< ui >}}Connection Name{{< /ui >}}、{{< ui >}}Tenant ID{{< /ui >}}、{{< ui >}}Client ID{{< /ui >}}、および{{< ui >}}Client Secret{{< /ui >}}を入力します。
1. 必要に応じて、OAuth 2.0 アクセストークンを取得する際に Microsoft に要求する {{< ui >}}Custom Scope{{< /ui >}} を入力します。リソースのスコープは、リソースの識別子 URI と `.default` をスラッシュ (`/`) で区切って構成します。例: `{identifierURI}/.default`。詳細については、[Microsoft の .default スコープに関するドキュメント][3] を参照します。
1. {{< ui >}}Create{{< /ui >}}をクリックします。

### HTTP トークン認証接続の作成 {#create-an-http-token-authentication-connection}

Token Auth 接続は、ベアラートークンを使用して HTTP リクエストを認証します。

1. {{< ui >}}Connection{{< /ui >}} セクションで、プラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックします。
1. {{< ui >}}HTTP{{< /ui >}}を選択します。
1. {{< ui >}}Connection Name{{< /ui >}}を入力します。
1. 認証用の{{< ui >}}Base URL{{< /ui >}}を入力します。
1. {{< ui >}}Authentication Type{{< /ui >}}ドロップダウンから、{{< ui >}}Token Auth{{< /ui >}}を選択します。
1. {{< ui >}}Token Name{{< /ui >}}と{{< ui >}}Token Value{{< /ui >}}を入力します。複数のトークンを入力できます。
1. 接続を使用する HTTP リクエストにトークンを含める方法を設定します。接続は、リクエストにトークンを自動的に追加しません。{{< ui >}}Request Headers{{< /ui >}}、{{< ui >}}URL parameters{{< /ui >}}、または{{< ui >}}Body{{< /ui >}}で、次の構文を使用してトークンを参照します: `{{ secretTokenName }}`, replacing `secretTokenName` with the {{< ui >}}Token Name{{< /ui >}}には、前のステップで指定したトークン名を使用します。例えば、トークン名が`apiToken`, add an `Authorization` header with the value `Bearerの場合、 {{ apiToken }}`となります。
1. 必要に応じて、他の{{< ui >}}Request Headers{{< /ui >}}、{{< ui >}}URL parameters{{< /ui >}}、または{{< ui >}}Body{{< /ui >}}をリクエストに追加します。
1. {{< ui >}}Create{{< /ui >}}をクリックします。

### HTTP 基本認証接続の作成 {#create-an-http-basic-authentication-connection}

Basic Auth 接続は、HTTP リクエストの認証にユーザー名とパスワードを含む認証ヘッダーを使用します。

1. {{< ui >}}Connection{{< /ui >}} セクションで、プラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックします。
1. {{< ui >}}HTTP{{< /ui >}}を選択します。
1. {{< ui >}}Connection Name{{< /ui >}}を入力します。
1. 認証用の{{< ui >}}Base URL{{< /ui >}}を入力します。
1. {{< ui >}}Authentication Type{{< /ui >}}ドロップダウンから、{{< ui >}}Basic Auth{{< /ui >}}を選択します。
1. {{< ui >}}Username{{< /ui >}}と{{< ui >}}Password{{< /ui >}}を入力します。必要な認証リクエストヘッダーは、ユーザー名とパスワードを使用して自動的に入力されます。
1. {{< ui >}}Create{{< /ui >}}をクリックします。

### 2 ステップ HTTP 認証接続の作成 {#create-a-2-step-http-authentication-connection}

HTTP 2 ステップ接続を使用すると、予備リクエストを行って、HTTP リクエストの認証に使用するアクセストークンを取得できます。これは、JSON Web Token (JWT) および OAuth アプリケーションの認証に役立ちます。

1. {{< ui >}}Connection{{< /ui >}} セクションで、プラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックします。
1. {{< ui >}}HTTP{{< /ui >}}を選択します。
1. {{< ui >}}Connection Name{{< /ui >}}を入力します。
1. 認証用の{{< ui >}}Base URL{{< /ui >}}を入力します。
1. {{< ui >}}Authentication Type{{< /ui >}}ドロップダウンから、{{< ui >}}2 Step Auth{{< /ui >}}を選択します。

{{< tabs >}}
{{% tab "トークン認証" %}}
アクセストークン取得用の事前クエリを設定します: 
1. {{< ui >}}Secret Type{{< /ui >}}ドロップダウンから、{{< ui >}}Token Auth{{< /ui >}}を選択します。
1. トークン名とトークン値を入力します
1. {{< ui >}}Request URL{{< /ui >}}を入力し、リクエストのタイプを{{< ui >}}GET{{< /ui >}}または{{< ui >}}POST{{< /ui >}}として指定します。
1. オプションで、追加の{{< ui >}}Request Headers{{< /ui >}}、{{< ui >}}URL parameters{{< /ui >}}、および{{< ui >}}Body{{< /ui >}}をリクエストに追加します。

レスポンスからアクセストークンを取得します: 
1. {{< ui >}}Variable Path to Access Token{{< /ui >}}の下に、レスポンス内のアクセストークンへのパスを入力します。これは、認証呼び出しを行った後にアクセストークンが返されるパスです。例えば、アクセストークンがアクセスリクエストの本文として返される場合は、`body`を使用します。アクセストークンがレスポンス`body`の`token`というプロパティで返される場合は、`body.token`を使用します。パスは、大文字と小文字を区別します。
1. 必要に応じて、{{< ui >}}Refresh Interval{{< /ui >}}を入力します。これは、アクセストークンの有効期限が切れるまでの期間であり、秒単位で指定します。トークンの有効期限が切れると、接続は自動的に新しいアクセストークンを要求します。間隔を`0`に設定すると、トークンの更新が無効になります。

取得したトークンを使用して接続を認証します: 
1. {{< ui >}}Request Detail{{< /ui >}}で、{{< ui >}}Request Headers{{< /ui >}}、{{< ui >}}URL parameters{{< /ui >}}、および{{< ui >}}Body{{< /ui >}}を入力し、取得したアクセストークンを使用してリクエストを完了します。
1. {{< ui >}}Create{{< /ui >}}をクリックします。
{{% /tab %}}

{{% tab "基本認証" %}}
予備認証クエリを設定します: 
1. {{< ui >}}Secret Type{{< /ui >}}ドロップダウンから、{{< ui >}}Basic Auth{{< /ui >}}を選択します。
1. {{< ui >}}Username{{< /ui >}}と{{< ui >}}Password{{< /ui >}}を入力します。{{< ui >}}Request Headers{{< /ui >}}セクションは、ユーザー名とパスワードを使用して自動的に入力されます。

認証リクエストの設定
1. {{< ui >}}Request URL{{< /ui >}}を入力し、リクエストのタイプを{{< ui >}}GET{{< /ui >}}または{{< ui >}}POST{{< /ui >}}のいずれかに指定します。
1. 必要に応じて、追加の{{< ui >}}Request Headers{{< /ui >}}、{{< ui >}}URL parameters{{< /ui >}}、および{{< ui >}}Body{{< /ui >}}をリクエストに追加します。

レスポンスからアクセストークンを取得
1. {{< ui >}}Variable Path to Access Token{{< /ui >}}で、レスポンス内のアクセストークンへのパスを入力します。これは、認証呼び出しを行った後にアクセストークンが返されるパスです。例えば、アクセストークンがアクセスリクエストの本文として返される場合は、`body`を使用します。アクセストークンがレスポンス`body`の`token`というプロパティで返される場合は、`body.token`を使用します。パスは、大文字と小文字を区別します。
1. 必要に応じて、{{< ui >}}Refresh Interval{{< /ui >}}を入力します。これは、アクセストークンの有効期限が切れるまでの期間であり、秒単位で指定します。トークンの有効期限が切れると、接続は自動的に新しいアクセストークンを要求します。間隔を`0`に設定すると、トークンの更新が無効になります。

取得したトークンを使用した接続の認証
1. {{< ui >}}Request Detail{{< /ui >}}で、{{< ui >}}Request Headers{{< /ui >}}、{{< ui >}}URL parameters{{< /ui >}}、および{{< ui >}}Body{{< /ui >}}を入力し、取得したアクセストークンを使用してリクエストを完了します。
1. {{< ui >}}Create{{< /ui >}}をクリックします。
{{% /tab %}}
{{< /tabs >}}

### HTTP mTLS(相互 TLS) 接続の作成 {#create-an-http-mtls-connection}

Mutual TLS (mTLS) 認証接続を使用すると、秘密鍵と TLS 証明書を使用して HTTP リクエストを認証できます。

<div class="alert alert-info">クライアント証明書(<code>.crt</code>,<code>.pem</code>) および秘密鍵(<code>.key</code>,<code>.pem</code>) は PEM 形式である必要があります。</div>

1. {{< ui >}}Connection{{< /ui >}}セクションで、プラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックします。
1. {{< ui >}}HTTP{{< /ui >}}を選択します。
1. {{< ui >}}Connection Name{{< /ui >}}を入力します。
1. 認証用の{{< ui >}}Base URL{{< /ui >}}を入力します。
1. {{< ui >}}Authentication Type{{< /ui >}}ドロップダウンから、{{< ui >}}mTLS Auth{{< /ui >}}を選択します。
1. {{< ui >}}Upload File{{< /ui >}}をクリックして、{{< ui >}}Private Key{{< /ui >}}をアップロードします。
1. {{< ui >}}Upload File{{< /ui >}}をクリックして、{{< ui >}}Certificate{{< /ui >}}をアップロードします。
1. {{< ui >}}Create{{< /ui >}}をクリックします。

## 入力 {#inputs}

リクエストには、URL とリクエストメソッドが必要です。オプションで、以下を入力できます。
- URL パラメータ
- headers
- コンテンツタイプ
- リクエストボディ
- クッキー

有効期限が切れた証明書を許可するかどうか、リダイレクトをたどるかどうかも選択できます。

### レスポンスオプション {#response-options}

{{< ui >}}Error on Status{{< /ui >}}に、エラーを返す対象となるステータスコードをカンマ区切りで入力します。{{< ui >}}Response Parsing{{< /ui >}}ドロップダウンを使用して、ヘッダーから推測されるデフォルトのレスポンス解析方法を上書きし、ターゲットサーバーがレスポンスヘッダーで誤ったエンコーディングを指定している場合は、{{< ui >}}Response Encoding{{< /ui >}}を使用します。

## プライベートアクション {#private-actions}

{{< callout url="https://www.datadoghq.com/product-preview/private-actions/" btn_hidden="false" header="プレビューへの参加">}}
Private Actions はプレビュー段階です。このフォームを使用して、今すぐアクセスをリクエストしてください。
{{< /callout >}}

プライベートHTTPアクションを使用すると、サービスをパブリックインターネットに公開することなく、プライベートネットワーク上でホストされているサービスとやり取りできます。Datadog Agent内、またはスタンドアロンコンテナとしてプライベートアクションランナーをデプロイします。詳細については、[Private Actions][5]を参照してください。

プライベートHTTPリクエストを設定するには、以下の手順に従います。
1. アプリにHTTPアクションを追加します。
1. {{< ui >}}Connection{{< /ui >}}セクションで、プラスアイコン（{{< ui >}}\+{{< /ui >}}）をクリックします。
1. {{< ui >}}HTTP{{< /ui >}}を選択します。
1. {{< ui >}}Connection Name{{< /ui >}}を入力します。
1. プライベートネットワーク内のホストの{{< ui >}}Base URL{{< /ui >}}を入力します。
1. {{< ui >}}Execution{{< /ui >}}については、{{< ui >}}Use a Private Action Runner{{< /ui >}}が選択されていることを確認します。
1. 必要に応じて、{{< ui >}}Private Action Runner{{< /ui >}}ドロップダウンから[private action runner][5]を選択します。
1. {{< ui >}}Authentication Type{{< /ui >}}ドロップダウンから認証タイプを選択し、必要なフィールドに入力します。プライベートHTTPリクエストは、以下の認証タイプをサポートしています。
   - 認証なし
   - [基本認証](#create-an-http-basic-authentication-connection)
   - [トークン認証](#create-an-http-token-authentication-connection)

   トークン認証の資格情報を設定する方法については、[Handling Private Action Credentials][6] を参照してください。
1. {{< ui >}}Next, Confirm Access{{< /ui >}}をクリックし、クエリへのアクセスを設定します。
1. {{< ui >}}Create{{< /ui >}}をクリックします。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>ご質問やフィードバックはありますか？[Datadog Community Slack][4]の**#workflows**または**#app-builder**チャンネルにご参加ください。

[1]: https://docs.datadoghq.com/ja/api/latest/ip-ranges/#list-ip-ranges
[3]: https://learn.microsoft.com/en-us/azure/active-directory/develop/scopes-oidc#the-default-scope
[4]: https://chat.datadoghq.com/
[5]: /ja/actions/private_actions
[6]: /ja/actions/connections/private_action_credentials/?tab=httpsaction#credential-files
[7]: /ja/actions/connections/private_action_credentials/#runner-credentials-in-the-datadog-agent