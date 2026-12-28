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
description: Datadog 조직에 비공개 OAuth 클라이언트를 생성하여 자체 앱과 AI 에이전트가 각 사용자를 대신해 유효 기간이 짧고
  범위가 지정된 토큰으로 Datadog API와 MCP 서버를 호출할 수 있도록 합니다.
further_reading:
- link: /extend/authorization/oauth2_endpoints/
  tag: Documentation
  text: OAuth2 인가 엔드포인트 참조
- link: /extend/authorization/oauth2_in_datadog/
  tag: Documentation
  text: Datadog의 OAuth2
- link: /account_management/personal-access-tokens/
  tag: Documentation
  text: 개인 액세스 토큰
- link: /account_management/service-access-tokens/
  tag: Documentation
  text: 서비스 액세스 토큰
- link: /account_management/org_settings/mobile_third_party_access/
  tag: Documentation
  text: 모바일 및 타사 액세스
- link: /account_management/audit_trail/
  tag: 설명서
  text: Audit Trail
title: 커스텀 OAuth 클라이언트
---
{{< callout url="https://www.datadoghq.com/product-preview/custom-oauth-clients/" btn_hidden="false" header="Join the Preview!">}}
커스텀 OAuth 클라이언트는 일부 조직을 대상으로 미리 보기로 제공됩니다. 액세스를 요청하려면 가입 양식을 작성하세요.
{{< /callout >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">커스텀 OAuth 클라이언트는 선택한 사이트에서 사용할 수 없습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Overview {#overview}

커스텀 OAuth 클라이언트를 사용하면 Datadog 조직 내에 비공개 OAuth 2.0 클라이언트를 생성할 수 있습니다. 이를 사용하여 자체 앱, 내부 도구 및 AI 에이전트를 Datadog API 및 [Datadog MCP 서버][1]에 연결하십시오.

커스텀 클라이언트는 Datadog Marketplace의 앱과는 다릅니다. 커스텀 클라이언트는 이를 생성한 조직에 귀속됩니다. 커스텀 클라이언트는 다른 조직과 공유되지 않으며 해당 조직의 사용자만 사용을 인가할 수 있습니다. 다른 Datadog 고객을 위한 앱을 구축하는 파트너는 계속해서 [Datadog Marketplace][6]를 사용해야 합니다.

각 사용자는 자신의 Datadog 계정으로 로그인하고 클라이언트가 요청하는 액세스 권한을 승인합니다. 클라이언트는 해당 사용자와 연결된 단기 액세스 토큰을 받습니다. API 및 애플리케이션 키와 비교:

- 모든 API 호출은 이를 승인한 사용자에게 귀속됩니다.
- 토큰은 클라이언트가 요청하고 사용자가 보유한 권한으로 범위가 지정됩니다.
- 액세스 토큰은 단기적이며 클라이언트는 새로 고침 토큰을 사용하여 이를 갱신합니다.
- 관리자는 모든 커스텀 클라이언트를 한곳에서 확인하고 비활성화할 수 있습니다.

### 지원되는 흐름 {#supported-flow}

미리 보기로 제공되는 커스텀 OAuth 클라이언트는 다음을 지원합니다.

- `S256` 메서드를 사용하는 PKCE가 적용된 [인가 코드 부여][2] PKCE는 필수입니다.
- 새로 고침 토큰
- 기밀 클라이언트만 해당 각 클라이언트에는 클라이언트 시크릿이 있으므로 시크릿을 안전하게 보관할 수 있는 백엔드에서 실행해야 합니다.
- 정확한 HTTPS 리디렉션 URI HTTPS `localhost` 리디렉션 URI는 `https://localhost:8443/callback`와 같이 포트까지 정확히 일치해야 작동합니다.

다음은 미리 보기에서 지원되지 않습니다.

- 클라이언트 시크릿이 없는 공용 클라이언트
- `http://localhost`을 포함한 HTTP 리디렉션 URI
- 공용 API 또는 Terraform을 통한 클라이언트 관리 Organization Settings를 사용합니다.

## Prerequisites {#prerequisites}

- 귀하의 조직이 미리 보기에 등록되어 있습니다.
- 귀하의 조직이 Pro 또는 Enterprise 플랜을 사용 중입니다.
- 귀하에게는 **Custom OAuth Clients Manage** (`org_custom_oauth_clients_manage`) 권한이 있습니다. [권한](#permissions)을 참조하세요.

### 제한 {#limits}

| 플랜       | 조직당 활성 커스텀 클라이언트 수 |
|------------|----------------------------------------|
| Pro        | 3                                      |
| Enterprise | 10                                     |

다른 플랜을 사용하는 조직은 커스텀 클라이언트를 만들 수 없습니다. 비활성화된 클라이언트는 제한 수에 포함되지 않습니다.

## 클라이언트 생성 {#create-a-client}

1. Datadog에서 **Organization Settings** > **OAuth Clients**로 이동하여 **Custom Clients** 탭을 엽니다.
2. **New Client**를 클릭합니다.
3. **Name** 및 **Description**을 입력합니다. 사용자는 동의 페이지에서 이 이름을 확인합니다.
4. 최대 10개의 **Redirect URIs**를 추가합니다. 각 URI는 프래그먼트(`#`)가 없는 절대 HTTPS URI여야 합니다. Datadog은 포트, 경로 및 쿼리 문자열을 포함하여 리디렉션 URI를 정확하게 비교합니다.
5. 클라이언트가 요청할 수 있는 **Scopes**를 선택합니다. 앱에 필요한 범위만 선택합니다. 목록에는 커스텀 클라이언트가 지원하는 API 범위와 MCP 서버 범위가 포함됩니다.
6. **Create**를 클릭합니다.
7. **Client ID** 및 **Client Secret**을 복사하고, 시크릿을 안전한 곳에 저장합니다.

<div class="alert alert-warning">클라이언트 시크릿은 한 번만 표시됩니다. 분실한 경우 다른 클라이언트를 생성하고 앱을 새 클라이언트로 이전한 다음 이전 클라이언트를 비활성화합니다.</div>

리디렉션 URI와 클라이언트 시크릿은 클라이언트를 생성한 후에는 변경할 수 없습니다. 이를 변경하려면 다른 클라이언트를 생성하고 이전 클라이언트를 비활성화합니다.

## 앱 연결 {#connect-your-app}

앱은 클라이언트 ID와 시크릿을 사용하여 PKCE를 적용한 표준 인가 코드 흐름을 실행합니다.

1. 클라이언트 ID, 정확한 리디렉션 URI, 필요한 범위, `state` 값, `code_challenge_method=S256` 방식의 PKCE `code_challenge`을 포함해 사용자를 인가 엔드포인트로 보냅니다. 각 값을 URL 인코딩합니다. 예를 들면 다음과 같습니다.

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

{{< img src="account_management/custom_oauth_clients/custom-clients-list.png" alt="Organization Settings의 Custom Clients 탭에 클라이언트 ID, 범위, 생성자, 생성 날짜 및 마지막 인가 내역과 함께 활성 커스텀 클라이언트 하나가 표시됩니다." style="width:100%;" >}}

클라이언트를 클릭하여 세부 정보를 엽니다. 여기에서 다음 작업을 수행할 수 있습니다.

- **범위 변경**: 클라이언트가 요청할 수 있는 범위를 추가하거나 제거합니다. 클라이언트는 최소 하나의 범위를 유지해야 합니다. 범위를 제거하면 해당 범위가 포함된 사용자 승인이 취소되므로, 사용자는 클라이언트를 다시 승인해야 합니다. 추가한 범위를 부여하려면 사용자도 클라이언트를 다시 승인해야 합니다.
- **클라이언트 비활성화**: [클라이언트 비활성화](#disable-a-client) 섹션을 참조하세요.

### 클라이언트 비활성화 {#disable-a-client}

클라이언트 비활성화는 영구적입니다. 비활성화 후:

- 사용자는 해당 클라이언트를 인가할 수 없습니다.
- 새 토큰을 발급받거나 기존 토큰을 갱신할 수 없습니다. Datadog이 이미 발급한 액세스 토큰은 만료 시 또는 그 이전에 작동이 중지됩니다.
- 다시 활성화할 수 없습니다.

비활성화된 클라이언트는 목록에 유지되므로 기록을 보관할 수 있습니다. 액세스를 복원하려면 다른 클라이언트를 만드세요.

## Permissions {#permissions}

| 표시 이름 | 권한 이름 | 설명 |
|--------------|-----------------|-------------|
| Custom OAuth Clients Manage | `org_custom_oauth_clients_manage` | 커스텀 클라이언트 생성, 범위 변경 및 비활성화 |
| Custom OAuth Clients Read | `org_custom_oauth_clients_read` | 커스텀 클라이언트 조회 |

Datadog Admin Role에는 기본적으로 두 권한이 모두 포함되어 있습니다. Datadog Standard Role과 Datadog Read Only Role에는 두 권한 모두 포함되어 있지 않습니다. [사용자 지정 역할][3]에 해당 권한을 추가할 수 있습니다.

## 클라이언트 감사 {#audit-your-clients}

관리자가 커스텀 클라이언트를 생성하거나, 범위를 변경하거나, 비활성화하면 Datadog은 [Audit Trail][5]에 이벤트를 기록합니다. 또한 사용자가 클라이언트를 승인할 때도 이벤트를 기록합니다. 사용자 지정 클라이언트의 액세스 토큰으로 수행된 API 호출은 해당 클라이언트를 승인한 사용자에게 귀속됩니다.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/mcp_server/
[2]: https://datatracker.ietf.org/doc/html/rfc6749#section-4.1
[3]: /ko/account_management/rbac/
[4]: /ko/extend/authorization/oauth2_endpoints/
[5]: /ko/account_management/audit_trail/
[6]: /ko/extend/integrations/marketplace_offering/