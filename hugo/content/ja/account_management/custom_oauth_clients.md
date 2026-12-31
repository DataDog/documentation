---
algolia:
  tags:
  - custom oauth clients
  - oauth
  - oauth2
  - authorization code
  - pkce
  - mcp
  - delegated auth
description: Datadog 組織内にプライベート OAuth クライアントを作成し、独自のアプリや AI エージェントが各ユーザーに代わり、有効期間が短くスコープが限定されたトークンで
  Datadog API と MCP サーバーを呼び出せるようにします。
further_reading:
- link: /extend/authorization/oauth2_endpoints/
  tag: ドキュメント
  text: OAuth2 認可エンドポイントリファレンス
- link: /extend/authorization/oauth2_in_datadog/
  tag: ドキュメント
  text: Datadog における OAuth2
- link: /account_management/personal-access-tokens/
  tag: ドキュメント
  text: パーソナルアクセストークン
- link: /account_management/service-access-tokens/
  tag: ドキュメント
  text: サービスアクセストークン
- link: /account_management/org_settings/mobile_third_party_access/
  tag: ドキュメント
  text: モバイルおよびサードパーティアクセス
- link: /account_management/audit_trail/
  tag: ドキュメント
  text: 監査証跡
title: Custom OAuth Clients
---
{{< callout url="https://www.datadoghq.com/product-preview/custom-oauth-clients/" btn_hidden="false" header="プレビューへの参加">}}
Custom OAuth Clients は、一部の組織向けにプレビューとして提供されています。アクセスをリクエストするには、サインアップフォームに記入します。
{{< /callout >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Custom OAuth Clients は、選択されたサイトでは利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## 概要 {#overview}

Custom OAuth Clients を使用すると、Datadog 組織内にプライベート OAuth 2.0 クライアントを作成できます。これらを使用して、独自のアプリ、社内ツール、AI エージェントを Datadog API と [Datadog MCP server][1] に接続します。

カスタムクライアントは、Datadog Marketplace のアプリとは異なります。カスタムクライアントは、それを作成した組織に属します。他の組織と共有されることはなく、その組織のユーザーだけがクライアントを認可できます。他の Datadog 顧客向けにアプリを構築するパートナーは、引き続き [Datadog Marketplace][6] を使用します。

各ユーザーは自身の Datadog アカウントでサインインし、クライアントが要求するアクセスを認可します。クライアントは、そのユーザーに紐付いた短期間有効なアクセストークンを取得します。API キーおよびアプリケーションキーとの比較: 

- すべての API 呼び出しは、それを認可したユーザーに帰属します。
- トークンの権限は、クライアントが要求し、ユーザーが持つ権限の範囲に限定されます。
- アクセストークンは短期間有効であり、クライアントはリフレッシュトークンを使用してそれらを更新します。
- 管理者は、すべてのカスタムクライアントを一箇所で確認および無効化できます。

### サポートされるフロー {#supported-flow}

プレビュー版の Custom OAuth Clients は以下をサポートします: 

- `S256` メソッドを使用する PKCE を伴う [認可コードグラント][2]。PKCE は必須です。
- リフレッシュトークン。
- 機密クライアントのみ。各クライアントにはクライアントシークレットがあるため、シークレットを安全に保持できるバックエンドで実行する必要があります。
- 完全一致の HTTPS リダイレクト URIHTTPS `localhost` リダイレクト URI は、`https://localhost:8443/callback` のようにポートを正確に指定すると使用できます。

プレビューでは以下はサポートされていません: 

- クライアントシークレットを持たないパブリッククライアント。
- HTTP リダイレクト URI (`http://localhost` を含む)。
- パブリック API または Terraform を通じたクライアントの管理。[Organization Settings](組織設定) を使用します。

## 前提条件 {#prerequisites}

- 組織がプレビューに登録されていること。
- 組織が Pro または Enterprise プランを利用していること。
- **Custom OAuth Clients Manage** (`org_custom_oauth_clients_manage`) 権限を持っていること。[[Permissions](#permissions)] を参照します。

### 制限 {#limits}

| プラン       | 組織あたりのアクティブなカスタムクライアント数 |
|------------|----------------------------------------|
| Pro        | 3                                      |
| Enterprise | 10                                     |

他のプランの組織は、カスタムクライアントを作成できません。無効化されたクライアントは、制限数にはカウントされません。

## クライアントの作成 {#create-a-client}

1. Datadog で [**Organization Settings**] > [**OAuth Clients**](OAuth クライアント) に移動し、[**Custom Clients**](カスタムクライアント) タブを開きます。
2. [**New Client**](新規クライアント) をクリックします。
3. [**Name**](名前) と [**Description**](説明) を入力します。ユーザーには、同意ページでその名前が表示されます。
4. [**Redirect URIs**](リダイレクト URI) を最大 10 個追加します。各 URI は、フラグメントを含まない絶対 HTTPS URI (`#`) である必要があります。Datadog は、ポート、パス、クエリ文字列も含め、リダイレクト URI が完全に一致するかどうかを確認します。
5. クライアントが要求できる [**Scopes**](スコープ) を選択します。アプリに必要なものだけを選択します。リストには、カスタムクライアントがサポートする API スコープと MCP サーバーのスコープが含まれています。
6. [**Create**](作成) をクリックします。
7. [**Client ID**](クライアント ID) と [**Client Secret**](クライアントシークレット) をコピーし、シークレットを安全な場所に保管します。

<div class="alert alert-warning">クライアントシークレットは一度しか表示されません。紛失した場合は、別のクライアントを作成してアプリを移行し、古いクライアントを無効にします。</div>

リダイレクトURIとクライアントシークレットは、クライアント作成後に変更することはできません。変更する場合は、別のクライアントを作成して古いクライアントを無効にします。

## アプリの接続 {#connect-your-app}

アプリは、クライアント ID とシークレットを使用し、PKCE を伴う標準の認可コードフローを実行します。

1. クライアント ID、完全一致のリダイレクト URI、必要なスコープ、`state` 値、および `code_challenge_method=S256` を使用する PKCE の `code_challenge` を指定して、ユーザーを認可エンドポイントに誘導します。各値を URL エンコードします。例: 

   ```text
   https://{{< region-param key="dd_full_site" >}}/oauth2/v1/authorize?response_type=code&client_id=<CLIENT_ID>&redirect_uri=https%3A%2F%2Fapp.example.com%2Foauth%2Fcallback&scope=dashboards_read%20monitors_read&state=<STATE>&code_challenge=<CODE_CHALLENGE>&code_challenge_method=S256
   ```

   Request only scopes the client has. If you leave out `scope`, or request only `mcp_all`, the consent page asks for all of the client's scopes. A scope the client doesn't have ends the flow with an `invalid_scope` error.

2. The user signs in to Datadog and reviews the consent page. It shows the client name and every scope the client requests.
3. After the user approves, Datadog redirects to your redirect URI with an authorization `code` and your `state` value. Check that `state` matches the value you sent before you continue.
4. Exchange the code for an access token and a refresh token at the token endpoint. Custom clients must use `/api/v2/oauth2/token`. Authenticate with your client ID and secret, and send the PKCE `code_verifier`. Use `--data-urlencode` so that values such as a redirect URI with a query string reach Datadog unchanged:

   ```shell
   curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/oauth2/token" \
     -u "<CLIENT_ID>:<CLIENT_SECRET>" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     --data-urlencode "grant_type=authorization_code" \
     --data-urlencode "code=<AUTHORIZATION_CODE>" \
     --data-urlencode "redirect_uri=<REDIRECT_URI>" \
     --data-urlencode "code_verifier=<CODE_VERIFIER>"
   ```

   The example uses HTTP Basic authentication (`client_secret_basic`). You can instead send `client_id` and `client_secret` in the request body (`client_secret_post`). If a request includes both, Datadog uses the HTTP Basic credentials.

5. Call the Datadog API or the MCP server with the access token in the `Authorization: Bearer <ACCESS_TOKEN>` header.
6. When the access token expires, exchange the refresh token for a new access token:

   ```shell
   curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/oauth2/token" \
     -u "<CLIENT_ID>:<CLIENT_SECRET>" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     --data-urlencode "grant_type=refresh_token" \
     --data-urlencode "refresh_token=<REFRESH_TOKEN>"
   ```

   Access tokens last 1 hour. Refresh tokens last 90 days. After a refresh token expires, the user must authorize the client again.

For the full list of request parameters and responses, see [OAuth2 authorization endpoints][4].

### Handle token errors 

If the token endpoint rejects a request, check the `error` value:

- `invalid_grant` or `invalid_scope`: The user's authorization has ended, for example because an admin removed one of its scopes or the refresh token expired. Send the user through authorization again instead of retrying the request.
- `invalid_client`: The client ID or secret is wrong, or the client is disabled. Retrying doesn't help.

## Manage clients 

The **Custom Clients** tab lists your organization's custom clients. For each client, it shows the status, client ID, number of scopes, creator, creation date, and the last time a user authorized it. Use the **Status** filter to show active or disabled clients.

{{< img src="account_management/custom_oauth_clients/custom-clients-list.png" alt="[Organization Settings] の [Custom Clients] タブに、有効なカスタムクライアント 1 件とそのクライアント ID、スコープ、作成者、作成日、最終認可が表示されています。" style="width:100%;" >}}

クライアントをクリックして詳細を開きます。ここから以下の操作ができます: 

- **スコープの変更**: クライアントが要求できるスコープを追加または削除します。クライアントは少なくとも1つのスコープを保持する必要があります。スコープを削除すると、そのスコープを含むユーザーの認可が取り消されるため、該当するユーザーはクライアントを再度認可する必要があります。追加したスコープを許可する場合も、ユーザーはクライアントを再度認可する必要があります。
- **クライアントの無効化**: [クライアントの無効化](#disable-a-client)セクションを参照してください。

### クライアントの無効化 {#disable-a-client}

クライアントの無効化は永続的な操作です。無効化すると、以下のようになります。

- ユーザーはクライアントを認可できなくなります。
- 新しいトークンの取得や既存トークンの更新ができなくなります。Datadogがすでに発行したアクセストークンは、有効期限が切れた時点、またはそれより早い時点で機能しなくなります。
- 再度有効にすることはできません。

無効化されたクライアントはリストに残るため、履歴を保持できます。アクセスを復元するには、別のクライアントを作成します。

## 権限 {#permissions}

| 表示名 | 権限名 | 説明 |
|--------------|-----------------|-------------|
| カスタム OAuth クライアントの管理 | `org_custom_oauth_clients_manage` | カスタムクライアントの作成、スコープの変更、無効化を行います |
| カスタム OAuth クライアントの読み取り | `org_custom_oauth_clients_read` | カスタムクライアントの表示 |

Datadog 管理者ロールには、デフォルトで両方の権限が付与されています。Datadog 標準ロールおよび Datadog 読み取り専用ロールには、どちらの権限も付与されていません。それらを[カスタムロール][3]に追加できます。

## クライアントを監査する {#audit-your-clients}

管理者がカスタムクライアントを作成したり、そのスコープを変更したり、無効化したりすると、Datadog は [Audit Trail][5] にイベントを記録します。また、ユーザーがクライアントを承認した際にもイベントが記録されます。カスタムクライアントのアクセストークンを使用して行われた API 呼び出しは、そのクライアントを承認したユーザーに帰属します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/mcp_server/
[2]: https://datatracker.ietf.org/doc/html/rfc6749#section-4.1
[3]: /ja/account_management/rbac/
[4]: /ja/extend/authorization/oauth2_endpoints/
[5]: /ja/account_management/audit_trail/
[6]: /ja/extend/integrations/marketplace_offering/