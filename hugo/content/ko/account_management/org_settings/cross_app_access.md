---
algolia:
  tags:
  - cross-app access
  - XAA
  - Okta
  - Claude
  - Anthropic
  - ChatGPT
  - OpenAI
  - OIDC
  - AI agent
  - MCP
  - ID-JAG
  - Identity Assertion JWT Authorization Grant
  - Enterprise-Managed Authorization
  - managed authorization
  - managed authentication
  - SAML
description: 조직이 Okta, Claude, OpenAI 또는 기타 신뢰할 수 있는 발급자에서 승인한 사용자를 대신하여 AI 에이전트가
  Datadog API를 호출할 수 있도록 Cross-App Access를 구성합니다.
further_reading:
- link: /mcp_server/setup/
  tag: 설명서
  text: Datadog MCP Server 설정
- link: /account_management/org_settings/mobile_third_party_access/
  tag: 설명서
  text: 모바일 및 타사 액세스
- link: /account_management/saml/
  tag: 설명서
  text: SAML 싱글 사인온 구성
- link: https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/
  tag: 외부 사이트
  text: Identity Assertion JWT Authorization Grant
- link: https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization
  tag: 외부 사이트
  text: MCP 엔터프라이즈 관리형 권한 부여
title: Cross-App Access
---
## 개요 {#overview}

Cross-App Access(XAA)를 사용하면 AI 에이전트가 조직 내 사용자를 대신하여 Datadog API를 호출할 수 있습니다. 이 기능을 사용하지 않으면 모든 사용자가 브라우저 동의 화면을 통해 개별적으로 Agent를 승인해야 합니다. 이를 통해 관리자는 신뢰할 수 있는 발급자를 통해 중앙에서 한 번만 해당 액세스 권한을 부여합니다. 사용자는 여전히 본인으로 활동하므로 Datadog은 평소와 같이 사용자의 권한을 적용하고 Audit Trail에 해당 작업을 기록합니다.

### How it works {#how-it-works}

XAA 흐름에는 세 가지 역할이 있습니다:

- **에이전트**는 Datadog API를 호출하는 OAuth 클라이언트입니다. Cross-App Access 페이지의 {{< ui >}}Supported agents{{< /ui >}} 표에는 Datadog이 지원하는 에이전트가 나열되어 있습니다. 이 중 어떤 것이든 Okta 또는 사용자 지정 발급자와 함께 작동합니다. Claude 발급자는 Claude 에이전트에만 적용됩니다. OpenAI 발급자는 ChatGPT 에이전트에만 적용됩니다.
- **신뢰할 수 있는 발급자**는 사용자를 보증하는 시스템입니다. 이는 조직의 SAML ID 공급자, Claude Auto-Connect를 통한 Claude 또는 ChatGPT의 managed authorization을 통한 OpenAI입니다.
- **Datadog**은 데이터를 소유하고, 사용자의 액세스를 확인하며, 에이전트가 사용하는 액세스 토큰을 발급합니다.

XAA 흐름의 단계:

1. 사용자가 에이전트에게 Datadog에서 정보를 검색하도록 요청합니다.
2. 에이전트는 발급자에 Datadog을 대상으로 지정하여 ID-JAG(Identity Assertion JWT Authorization Grant)라는 단기 토큰을 요청합니다.
3. 발급자는 사용자의 신원을 확인하고 ID-JAG를 반환합니다.
4. 에이전트는 ID-JAG를 Datadog에 제시합니다.
5. Datadog은 발급자의 서명을 확인하고, 사용자가 조직 내에 존재하는지 확인한 다음, 사용자의 권한과 에이전트의 허용 범위에 맞춰진 액세스 토큰을 반환합니다.
6. 에이전트는 해당 액세스 토큰으로 Datadog API를 호출합니다.

각 제품은 이 기능을 다르게 명명합니다. Okta는 이를 Cross App Access라고 부르며, Claude와 ChatGPT는 모두 managed authorization이라고 부릅니다. MCP 사양에서는 이를 Enterprise-Managed Authorization이라고 부릅니다. 이 모든 이름은 동일한 교환 과정을 설명합니다.

### 권한 및 감사 {#permissions-and-auditing}

Cross-App Access는 에이전트가 토큰을 얻는 방식을 변경할 뿐, 사용자가 할 수 있는 작업이나 Datadog이 이를 기록하는 방식을 변경하지는 않습니다.

- **권한**: 액세스 토큰은 사용자 자신의 권한을 포함합니다. 에이전트는 사용자가 읽거나 변경할 수 없는 것은 읽거나 변경할 수 없습니다.
- **범위**: 토큰은 또한 귀하가 에이전트에 허용하는 범위로 제한됩니다. 실질적인 액세스 권한은 두 가지의 교집합입니다. [Datadog의 범위 제어](#control-scopes-in-datadog) 섹션을 참조하세요.
- **감사 이벤트**: Datadog은 [Audit Trail][4]에 Cross-App Access 승인을 기록합니다. 그 이후 에이전트가 수행하는 작업은 사용자에게 귀속됩니다.

### 발급자 선택 {#choose-your-issuer}

발급자 선택에 따라 나머지 설정이 결정되므로 시작하기 전에 선택하세요.

| 조직에서                                                  | 사용                               | 설정 항목                                                                       |
| --------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------- |
| Datadog에 대한 SAML 싱글 사인온(SSO)에 Okta를 사용하는 경우                          | **Okta**                         | Okta가 사용자를 보증하며, 귀하는 Okta에 에이전트를 AI 에이전트로 등록합니다             |
| ID 공급자 작업 없이 Claude가 연결을 관리하기를 원하는 경우 | **Claude** (Claude Auto-Connect) | Claude가 발급자이자 에이전트 역할을 하며, Datadog은 이메일 주소를 기준으로 사용자를 일치시킵니다   |
| ID 공급자 작업 없이 ChatGPT가 연결을 관리하기를 원하는 경우 | **OpenAI**                       | OpenAI가 ChatGPT 에이전트 사용자를 보증하며, Datadog은 확인된 이메일 주소를 기준으로 사용자를 일치시킵니다 |
| ID-JAG를 발급할 수 있는 다른 SAML ID 공급자를 사용하는 경우            | **사용자 지정 발급자**                | 귀하의 ID 공급자가 사용자를 보증하며, 귀하가 직접 토큰 클레임을 구성합니다 |

둘 이상의 발급자를 신뢰할 수 있습니다. 그렇다면 각 발급자에 대한 설정을 완료합니다.

## 전제 조건 {#prerequisites}

XAA를 설정하려면 Datadog에서 `org_management` 권한이 필요하며, 에이전트의 각 사용자는 귀하의 조직 내에 Datadog 사용자 계정을 가지고 있어야 합니다.

에이전트에 대한 요구 사항은 사용하는 에이전트에 따라 다릅니다. Claude의 경우 조직은 Team 또는 Enterprise 플랜을 사용 중이어야 하며, managed authorization을 설정하려면 관리자 액세스 권한이 필요합니다. ChatGPT의 경우 워크스페이스는 ChatGPT Business 또는 ChatGPT Enterprise를 사용 중이어야 하며, 해당 플랜에서 managed authorization은 베타 버전으로 제공됩니다. 또한 귀하는 워크스페이스 소유자 또는 관리자여야 합니다.

나머지 사전 요구 사항은 발급자에 따라 다릅니다.

{{< tabs >}}
{{% tab "Okta" %}}

- 귀하의 조직은 Datadog에 대한 SAML 싱글 사인온에 Okta를 사용합니다. Okta 발급자는 기존 SAML 연결을 통해 사용자를 확인하므로 SAML 연결 없이는 작동하지 않습니다. [SAML 싱글 사인온 구성][1]을 참조하세요.
- Okta에서 각 사용자는 에이전트용 Okta 애플리케이션과 Datadog용 Okta 애플리케이션 모두에 할당됩니다.
- 귀하는 Okta 슈퍼 관리자 액세스 권한을 가지고 있습니다.

[1]: /ko/account_management/saml/

{{% /tab %}}

{{% tab "Claude" %}}

- Claude의 각 사용자 이메일 주소는 Datadog 사용자 핸들과 일치합니다. Datadog은 이 값을 기준으로 사용자를 일치시키므로 주소가 다른 사용자는 연결할 수 없습니다.

{{% /tab %}}

{{% tab "OpenAI" %}}

- ChatGPT의 각 사용자 이메일 주소는 Datadog 사용자 핸들과 일치합니다. Datadog은 이 값을 기준으로 사용자를 일치시키므로 주소가 다른 사용자는 연결할 수 없습니다.
- 각 사용자의 이메일 주소는 ChatGPT에서 확인되었습니다. Datadog은 확인되지 않은 이메일 주소가 포함된 ID-JAG를 거부하므로 주소가 확인되지 않은 사용자는 연결할 수 없습니다.
- 귀하는 ChatGPT 워크스페이스의 소유자 또는 관리자이며, 해당 워크스페이스에서 Datadog 플러그인을 사용할 수 있습니다.

{{% /tab %}}

{{% tab "사용자 지정 발급자" %}}

- 귀하의 조직은 Datadog에 SAML 싱글 사인온을 사용하며, 발급자는 귀하의 SAML ID 공급자입니다. Datadog은 토큰 내의 SAML ID를 통해 사용자를 확인하므로, 사용자 지정 발급자는 이 ID 없이는 작동하지 않습니다. [SAML 싱글 사인온 구성][1]을 참조하세요.
- 귀하의 발급자는 [발급자 설정](#set-up-your-issuer) 섹션의 **사용자 지정 발급자** 탭에 있는 토큰 요구 사항을 충족하는 ID-JAG를 반환합니다.

[1]: /ko/account_management/saml/

{{% /tab %}}
{{< /tabs >}}

## Datadog에서 Cross-App Access 구성 {#configure-cross-app-access-in-datadog}

발급자를 구성하기 전에 여기서 시작합니다. Datadog은 Cross-App Access를 활성화하지 않은 조직의 토큰을 거부합니다.

[{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Cross-App Access{{< /ui >}}][1]로 이동합니다.

{{< img src="account_management/cross_app_access/cross-app-access-settings-2.png" alt="활성화 상태, 허용된 발급자 URL 목록, 조직 UUID 및 지원되는 에이전트 표가 표시된 Cross-App Access 설정 페이지입니다." style="width:100%;">}}

### Cross-App Access 활성화 {#enable-cross-app-access}

{{< ui >}}Enable{{< /ui >}}를 클릭합니다. 이는 조직 전체에 적용됩니다. 나중에 Cross-App Access를 끄려면 {{< ui >}}Disable{{< /ui >}} 버튼을 클릭합니다.

### 신뢰할 수 있는 발급자 추가 {#add-trusted-issuers}

Datadog은 {{< ui >}}Allowed issuer URLs{{< /ui >}} 목록에 있는 발급자의 ID-JAG만 허용합니다. 사용하는 발급자마다 항목을 하나씩 추가합니다. [발급자 설정](#set-up-your-issuer) 섹션에 입력할 URL이 표시됩니다.

모든 발급자 URL은 `https`과 완전한 형식의 소문자 도메인 이름을 사용해야 하며, IP 주소, 포트, 사용자 이름, 쿼리 또는 프래그먼트를 포함해서는 안 됩니다. Datadog은 `iss` 클레임이 발급자 URL과 정확히 일치하는 경우에만 토큰을 허용합니다.

### 신뢰할 수 있는 발급자 제거 {#remove-trusted-issuers}

발급자를 더 이상 신뢰하지 않으려면 {{< ui >}}Allowed issuer URLs{{< /ui >}} 목록에서 해당 발급자를 제거합니다. Datadog은 즉시 해당 발급자의 새 ID-JAG를 허용하지 않습니다. Datadog이 이미 발급한 액세스 토큰은 만료될 때까지 유효합니다. 해당 토큰이 만료되기 전에 액세스를 취소하려면 [Mobile and Third-Party Access][2]에서 애플리케이션에 대한 사용자의 액세스 권한을 취소하세요.

### 조직 UUID 복사 {#copy-your-organization-uuid}

{{< ui >}}Org UUID{{< /ui >}} 필드의 값을 복사합니다. 발급자는 이 값을 `aud_tenant` 클레임으로 전송하며, 이는 여러 조직이 하나의 발급자를 공유할 때 토큰이 어떤 조직을 대상으로 하는지 Datadog에 알려줍니다.

### 에이전트 클라이언트 ID 복사 {#copy-the-agent-client-id}

{{< ui >}}Supported agents{{< /ui >}} 표에는 Datadog이 Cross-App Access를 위해 지원하는 모든 에이전트와 각 에이전트가 사용하는 OAuth 클라이언트 ID가 나열되어 있습니다. 일부 발급자에는 이 클라이언트 ID가 필요하며, [발급자 설정](#set-up-your-issuer) 섹션의 해당 발급자 탭에서 사용 중인 발급자에 필요한지 확인할 수 있습니다. Datadog은 지원하는 모든 에이전트를 이 표에 추가하므로, 다른 소스의 클라이언트 ID를 재사용하지 말고 표를 확인하세요.

### Datadog에서 범위 제어 {#control-scopes-in-datadog}

어떤 발급자를 사용하든 범위를 적용하는 곳은 Datadog입니다. Datadog에서 허용되지 않는 범위는 토큰이 무엇을 요청하든 절대 부여되지 않습니다.

Datadog에서 에이전트가 허용되는 범위를 설정하려면:

1. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Mobile and Third-Party Access{{< /ui >}}][2]로 이동합니다. Cross-App Access 페이지의 {{< ui >}}Supported agents{{< /ui >}} 표에서 에이전트 옆에 있는 {{< ui >}}Manage App{{< /ui >}} 항목을 클릭할 수도 있습니다.
2. 에이전트의 애플리케이션을 선택한 다음 {{< ui >}}Scopes{{< /ui >}} 탭을 선택합니다.
3. 각 범위에 대한 {{< ui >}}Allowed{{< /ui >}} 확인란을 사용하여 에이전트가 요청할 수 있는 항목을 제어합니다. 에이전트가 새 범위를 요청할 때마다 부여하려면 {{< ui >}}Automatically allow new scopes{{< /ui >}} 항목을 선택합니다.
4. {{< ui >}}Enable{{< /ui >}}을 클릭하여 저장합니다.

**참고**: 범위를 추가하거나 제거하면 조직의 모든 사용자에게 영향을 미치며, 범위를 제거하면 해당 범위에 의존하는 기존 승인이 취소됩니다. [애플리케이션 범위 관리][3]를 참조하세요.

## 발급자 설정{#set-up-your-issuer}

[발급자 선택](#choose-your-issuer) 섹션에서 선택한 발급자 탭을 엽니다.

{{< tabs >}}
{{% tab "Okta" %}}

조직이 이미 Okta를 통해 Datadog에 로그인하는 경우 Okta를 발급자로 사용하세요. Okta 측 설정은 [Okta의 Cross-App Access 문서][1]를 참조하세요.

#### 교환하는 값{#values-you-exchange}

| 값| 방향| 입력 위치|
| ------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| Datadog 조직 UUID| Datadog에서 Okta로| Datadog용 Okta 애플리케이션, {{< ui >}}Machine Assignments{{< /ui >}} 탭 > {{< ui >}}Audience/tenant ID{{< /ui >}} |
| 에이전트 클라이언트 ID| Datadog에서 Okta로| AI 에이전트, {{< ui >}}Resource connections{{< /ui >}} 탭, Datadog용 Okta 애플리케이션의 클라이언트 ID 필드|
| Okta 발급자 URL| Okta에서 Datadog으로| [신뢰할 수 있는 발급자 추가](#add-trusted-issuers) 섹션 참조|

Datadog 조직 UUID는 Okta가 다른 곳에서 요구하는 회사 ID와 다릅니다.

Okta 발급자 URL은 해당 Okta 테넌트의 발급자 URL(예: `https://<YOUR_OKTA_SUBDOMAIN>.okta.com`)입니다.

- URL에는 스킴과 호스트만 포함되어야 하며, 경로나 끝의 슬래시는 포함되지 않아야 합니다.
- 호스트는 `.okta.com`, `.oktapreview.com` 또는 `.okta-emea.com`의 하위 도메인이어야 합니다. Datadog은 apex 도메인을 거부하므로 `example.okta.com`은 작동하지만 `okta.com`는 작동하지 않습니다.
- 발급자 URL에 `/oauth2/default`와 같은 경로가 포함된 Okta 사용자 지정 권한 부여 서버는 지원되지 않습니다.
- Okta 조직이 사용자 지정 도메인에서 토큰을 발급하는 경우, 대신 **사용자 지정 발급자** 탭의 안내를 따릅니다.

#### Okta 구성{#configure-okta}

Super Administrator로서 Okta 관리 콘솔에서 다음 단계를 완료합니다. Okta AI Agent 관리자 역할은 이 구성에 액세스할 수 없습니다.

1. **Datadog용 Okta 애플리케이션을 리소스 서버로 구성합니다.** 해당 애플리케이션에서 {{< ui >}}Machine Assignments{{< /ui >}} 탭을 열고 {{< ui >}}Callers{{< /ui >}} 타일을 선택한 다음 {{< ui >}}Cross App Access (XAA){{< /ui >}} 옆의 {{< ui >}}Edit{{< /ui >}}를 클릭합니다. XAA를 활성화합니다. {{< ui >}}Audience/tenant ID{{< /ui >}}의 값을 [조직 UUID 복사](#copy-your-organization-uuid) 섹션의 값으로 설정합니다.

1. **에이전트를 AI 에이전트로 등록합니다.** {{< ui >}}Directory{{< /ui >}} > {{< ui >}}AI agents{{< /ui >}}로 이동하고 {{< ui >}}Register AI agent{{< /ui >}} 버튼을 클릭합니다. 이름 및 설명을 입력합니다. {{< ui >}}User access and authentication{{< /ui >}} > {{< ui >}}App assigned to users to access this AI Agent{{< /ui >}}에서 에이전트의 기존 SAML 애플리케이션을 선택합니다. 그러면 에이전트가 준비됨 상태로 {{< ui >}}AI agents{{< /ui >}} 목록에 나타납니다.

1. **에이전트 자격 증명을 추가합니다.** AI 에이전트의 {{< ui >}}Client registration{{< /ui >}} 탭에서 에이전트가 사용할 등록 방법을 구성합니다. 사용 가능한 방법과 각 방법에 필요한 값은 [Okta의 Cross-App Access 문서][1]를 참조하세요.

1. **에이전트를 Datadog용 Okta 애플리케이션에 연결합니다.** AI 에이전트의 {{< ui >}}Resource connections{{< /ui >}} 탭에서 {{< ui >}}Add resource connection{{< /ui >}} 버튼을 클릭하고 Datadog용 Okta 애플리케이션을 {{< ui >}}Application instance{{< /ui >}} 항목으로 선택합니다.

    1. 클라이언트 ID 필드에 [에이전트 클라이언트 ID 복사](#copy-the-agent-client-id) 섹션의 값을 입력합니다. Okta는 에이전트 이름과 Datadog용 Okta 애플리케이션 이름을 사용하여 이 필드의 레이블을 생성합니다.
    1. {{< ui >}}Scopes{{< /ui >}} 항목을 {{< ui >}}Allow any scope{{< /ui >}} 값으로 설정합니다. 이 설정을 사용하면 Okta는 에이전트가 요청하는 모든 범위를 토큰에 복사하고, Datadog은 부여할 범위를 결정합니다. [Datadog에서 범위 제어](#control-scopes-in-datadog) 섹션을 참조하세요.
    1. {{< ui >}}Add{{< /ui >}}를 클릭합니다.

    <div class="alert alert-warning">{{< ui >}}Allow specific scopes{{< /ui >}} 항목은 사용하지 마세요. Okta는 목록에 없는 범위가 포함된 모든 토큰 요청을 거부합니다. 그러면 더 제한적인 액세스로 전환하는 대신 통합에서 오류가 발생합니다.</div>

1. **에이전트를 활성화합니다.** AI 에이전트 페이지의 {{< ui >}}Actions{{< /ui >}} 메뉴에서 {{< ui >}}Activate{{< /ui >}} 항목을 선택하고 Okta의 확인을 기다립니다.

1. **Datadog에 Okta 발급자 URL을 추가합니다.** [신뢰할 수 있는 발급자 추가](#add-trusted-issuers) 섹션을 참조하세요.

1. **에이전트의 커넥터로 Datadog을 추가합니다.** 단계는 에이전트에 따라 다릅니다. Claude에서 아무 프롬프트 하단의 {{< ui >}}\+{{< /ui >}} 아이콘을 클릭한 후 {{< ui >}}Add Connector{{< /ui >}}를 클릭합니다. 디렉터리에서 **Datadog**을 찾아 커넥터를 활성화하고 로그인 흐름을 완료합니다. 사용자 지정 커넥터가 아닌 디렉터리의 Datadog 커넥터를 사용하세요. ChatGPT에서 Datadog 플러그인에 대한 관리형 권한 부여를 설정하고 {{< ui >}}Okta{{< /ui >}}을 ID 소스로 선택합니다. 이 옵션을 사용하려면 구성원이 Okta SAML 싱글 사인온을 통해 ChatGPT에 로그인해야 합니다.

#### 문제 해결 {#troubleshooting}

- 모든 값이 올바르게 보이는데도 토큰 교환이 실패하면 에이전트의 자격 증명이 {{< ui >}}Client registration{{< /ui >}} 탭에서 활성 상태인지 확인하세요. Okta는 자격 증명이 활성화될 때까지 토큰을 발급하지 않으며, 이는 초기 설정 실패의 가장 일반적인 원인입니다.
- Okta가 범위 오류로 토큰 요청을 거부하면 {{< ui >}}Scopes{{< /ui >}} 항목이 범위 목록이 아닌 {{< ui >}}Allow any scope{{< /ui >}}로 설정되어 있는지 확인하세요.
- Okta에서 에이전트가 사용자 로그온에 오래된 방법을 사용한다고 경고하는 경우 [XAA를 사용한 AI 에이전트-앱 구성에 관한 Okta 가이드][2]를 참조하세요. 단일 SAML 링크가 있는 에이전트는 변경 없이 계속 작동합니다.
- Okta는 Single Sign-On 내에서 XAA에 대해 발급하는 ID-JAG 토큰 수를 제한합니다. 현재 제한 사항은 [XAA를 사용한 AI 에이전트-앱 구성에 관한 Okta 가이드][2]를 참조하세요. 사용량이 이 제한을 초과하면 Okta 계정 팀에 문의하세요.
- Cross-App Access를 활성화하기 전에 사용자가 로그인했다면, 에이전트에서 로그아웃한 후 다시 로그인하도록 하세요. 이전에 설정된 세션에는 에이전트에 필요한 ID 토큰이 없습니다.

[1]: https://help.okta.com/oie/en-us/content/topics/apps/apps-cross-app-access.htm
[2]: https://developer.okta.com/docs/guides/xaa-agent-to-app/main/

{{% /tab %}}

{{% tab "Claude" %}}

Claude에서 Datadog 커넥터를 중앙에서 관리할 때는 Claude를 발급자(Claude Auto-Connect)로 사용하세요. Claude 측 설정에 대해서는 Claude Help Center의 [조직 전체에 대한 MCP 커넥터 승인][1]을 참조하세요.

#### 교환하는 값 {#values-you-exchange-1}

| 값                     | 방향         | 입력 위치                                                                                                                  |
| ------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Datadog 조직 UUID | Datadog에서 Claude로 | Datadog 커넥터, {{< ui >}}Managed authorization{{< /ui >}} > {{< ui >}}Claude-issued{{< /ui >}} > {{< ui >}}Tenant ID{{< /ui >}} |
| Claude 발급자 URL         | Claude에서 Datadog으로 | [신뢰할 수 있는 발급자 추가](#add-trusted-issuers) 섹션 참조                                                                         |

Claude는 에이전트 클라이언트 ID가 필요하지 않습니다.

Claude 발급자 URL을 찾으려면 Claude에서 Datadog 커넥터를 열고 {{< ui >}}Managed authorization{{< /ui >}} > {{< ui >}}Claude-issued{{< /ui >}}로 이동합니다. 거기에 표시된 {{< ui >}}Issuer URL{{< /ui >}}에는 호스트 `claude.ai` 또는 `identity.anthropic.com`가 사용되며, 그 뒤에 귀하의 Claude 조직 경로가 옵니다. Datadog은 이러한 호스트의 하위 도메인을 거부합니다. Claude에 표시된 대로 URL을 정확하게 복사합니다.

#### Configure Claude {#configure-claude}

관리자로서 Claude에서 다음 단계를 완료합니다.

1. Claude에서 [{{< ui >}}Organization settings{{< /ui >}} > {{< ui >}}Connectors{{< /ui >}}][2]로 이동하여 **Datadog**을 선택합니다.
1. {{< ui >}}Configuration{{< /ui >}} 탭에서 {{< ui >}}Managed authorization{{< /ui >}} 옆의 {{< ui >}}Set up{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Connect{{< /ui >}} 단계의 {{< ui >}}Identity source{{< /ui >}} 아래에서 {{< ui >}}Claude-issued{{< /ui >}}을 선택합니다.
1. {{< ui >}}Tenant ID{{< /ui >}} 필드에 [조직 UUID 복사](#copy-your-organization-uuid) 섹션의 값을 입력합니다.
1. {{< ui >}}Claude-issued{{< /ui >}} 아래에 표시된 {{< ui >}}Issuer URL{{< /ui >}}을 복사한 다음 Datadog의 {{< ui >}}Allowed issuer URLs{{< /ui >}} 목록에 추가합니다. [신뢰할 수 있는 발급자 추가](#add-trusted-issuers) 섹션을 참조하세요.
1. {{< ui >}}Run test{{< /ui >}}를 클릭하고 모든 단계가 통과하는지 확인합니다.
1. {{< ui >}}Roles{{< /ui >}} 단계에서 Datadog 커넥터를 받을 대상을 선택합니다. 한 팀으로 파일럿을 진행하려면 해당 팀의 사용자 지정 역할만 선택하고 기본 제공 역할은 선택 해제 상태로 둡니다.
1. {{< ui >}}Scopes{{< /ui >}} 단계에서 Claude가 요청할 수 있는 Datadog 범위를 선택합니다.
1. {{< ui >}}Save & turn on{{< /ui >}}를 클릭합니다.

선택한 역할의 사용자는 Claude에 처음 로그인할 때 Datadog 커넥터를 받습니다.

{{< ui >}}Scopes{{< /ui >}} 단계에서 선택한 범위는 Claude가 요청하는 내용을 제한합니다. 그러면 Datadog은 Datadog에서도 허용되는 요청된 범위만 부여하고, 요청 실패 없이 다른 요청된 범위는 삭제합니다. [Datadog에서 범위 제어](#control-scopes-in-datadog) 섹션을 참조하십시오.

#### 문제 해결 {#troubleshooting-1}

- 요청이 실패하고 Audit Trail에 `user_not_resolved`이라는 이유로 `Cross-app access authorization denied`가 표시되면, Claude의 사용자 이메일 주소가 귀하 조직의 Datadog 사용자 핸들과 일치하지 않는 것입니다. 이메일 주소를 업데이트하여 사용자 핸들과 일치시키세요.
- 사용자가 Cross-App Access를 활성화하기 전에 로그인한 경우, Claude에서 로그아웃한 후 다시 로그인하도록 하세요. 이전에 설정된 세션에는 에이전트에 필요한 ID 토큰이 없습니다.

[1]: https://support.claude.com/en/articles/15537633-authorize-mcp-connectors-for-your-entire-organization
[2]: https://claude.ai/admin-settings/connectors

{{% /tab %}}

{{% tab "OpenAI" %}}

ChatGPT가 에이전트이고 ChatGPT 워크스페이스에서 Datadog 플러그인을 중앙에서 관리하는 경우 OpenAI를 발급자로 사용하세요. OpenAI가 ID-JAG를 발급하고 ChatGPT가 이를 제시하므로 사용자가 개별적으로 Datadog을 승인할 필요가 없습니다. Datadog은 ID-JAG에 있는 확인된 이메일 주소를 기준으로 각 사용자를 식별합니다.

#### 교환하는 값 {#values-you-exchange-2}

| 값                     | 방향          | 입력 위치                                                                                                                 |
| ------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Datadog 조직 UUID | Datadog에서 ChatGPT로 | Datadog 플러그인, {{< ui >}}Managed authorization{{< /ui >}} > {{< ui >}}OpenAI{{< /ui >}} > {{< ui >}}Tenant ID{{< /ui >}} |
| OpenAI 발급자 URL         | ChatGPT에서 Datadog으로 | [신뢰할 수 있는 발급자 추가](#add-trusted-issuers) 섹션을 참조하세요.                                                                           |

ChatGPT에는 에이전트 클라이언트 ID가 필요하지 않습니다. ChatGPT는 Datadog에 자체 클라이언트를 등록하고 `client_id` 클레임을 직접 설정합니다.

OpenAI 발급자 URL은 단일 ChatGPT 워크스페이스로 범위가 지정됩니다. 이 URL은 `https://auth.openai.com/issuers/<WORKSPACE_ID>` 형식을 취하며, 여기서 `<WORKSPACE_ID>`은 구성 중인 워크스페이스의 UUID입니다. ChatGPT는 설정 중에 이 URL을 표시합니다. 직접 만드는 대신 거기서 복사합니다. Datadog은 URL에 다음 규칙을 적용합니다:

- 경로는 `/issuers/` 뒤에 워크스페이스 ID가 와야 하며, 끝에 슬래시를 붙이거나 추가 경로 세그먼트를 포함해서는 안 됩니다.
- 모든 ChatGPT 워크스페이스가 공유하므로 Datadog은 호스트 `https://auth.openai.com` 자체를 거부합니다.
- Datadog은 `auth.openai.com`의 하위 도메인을 거부합니다.

#### Configure ChatGPT {#configure-chatgpt}

워크스페이스 소유자 또는 관리자로서 ChatGPT에서 다음 단계를 완료합니다.

1. ChatGPT에서 프로필 메뉴를 열고 {{< ui >}}Workspace settings{{< /ui >}} > {{< ui >}}Plugins{{< /ui >}}로 이동합니다.
1. {{< ui >}}Plugins{{< /ui >}} 페이지 상단에서 {{< ui >}}Set up{{< /ui >}}를 클릭합니다. 목록에서 {{< ui >}}Set up{{< /ui >}}를 **Datadog** 옆에서 클릭합니다.
1. Datadog 플러그인 페이지에서 {{< ui >}}Set up{{< /ui >}}를 {{< ui >}}Managed authorization{{< /ui >}} 아래에서 클릭합니다.
1. {{< ui >}}Choose an identity source{{< /ui >}}에서 {{< ui >}}OpenAI{{< /ui >}}를 선택한 후 {{< ui >}}Continue{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Issuer URL{{< /ui >}}를 복사하여 Datadog의 {{< ui >}}Allowed issuer URLs{{< /ui >}} 목록에 추가합니다. [신뢰할 수 있는 발급자 추가](#add-trusted-issuers) 섹션을 참조하세요.
1. {{< ui >}}Tenant ID{{< /ui >}} 필드에 [조직 UUID 복사](#copy-your-organization-uuid) 섹션의 값을 입력합니다.
1. {{< ui >}}Run test{{< /ui >}}를 클릭합니다. 테스트가 통과되고 메시지가 표시되면 {{< ui >}}Continue{{< /ui >}}를 클릭합니다.
1. ChatGPT Enterprise에서 {{< ui >}}Everyone with plugin access{{< /ui >}} 또는 {{< ui >}}Specific roles{{< /ui >}}를 선택합니다. ChatGPT Business에서는 플러그인 액세스 권한이 있는 모든 사용자에게 자동 로그인이 적용됩니다.
1. ChatGPT에 {{< ui >}}Installation{{< /ui >}}가 표시되면 {{< ui >}}Available to install{{< /ui >}} 또는 {{< ui >}}Installed by default{{< /ui >}}을 선택합니다.
1. {{< ui >}}Enable{{< /ui >}} 또는 {{< ui >}}Enable and install{{< /ui >}}을 클릭합니다.

연결할 사용자를 변경하거나 기능을 끄려면 **Datadog**을 {{< ui >}}Workspace settings{{< /ui >}} > {{< ui >}}Plugins{{< /ui >}}에서 선택합니다. 그런 다음 {{< ui >}}Manage{{< /ui >}}을 {{< ui >}}Managed authorization{{< /ui >}} 아래에서 클릭합니다.

개별 권한 부여를 통해 ChatGPT에서 이미 Datadog을 연결한 사용자는 다음에 다시 인증할 때 관리형 권한 부여로 전환됩니다.

#### 문제 해결 {#troubleshooting-2}

- 발급자 URL을 추가할 때 Datadog이 이를 거부하면 URL이 워크스페이스 ID로 끝나는지 확인하세요. 호스트 `https://auth.openai.com`만으로는 유효한 발급자 URL이 아닙니다.
- 요청이 실패하고 Audit Trail에 이유가 `user_not_resolved`인 `Cross-app access authorization denied`이 표시되면 ChatGPT의 사용자 이메일 주소가 조직의 Datadog 사용자 핸들과 일치하지 않는 것입니다. 이메일 주소를 업데이트하여 두 값이 일치하도록 하세요.
- 요청이 `invalid_grant` 및 `The assertion's email is not verified.` 메시지와 함께 실패하면 ChatGPT에서 사용자 이메일 주소가 확인되지 않은 것입니다. 사용자가 이메일 주소를 확인하도록 하고 요청을 다시 시도하세요.
- 사용자가 Cross-App Access를 활성화하기 전에 로그인했다면 ChatGPT에서 로그아웃한 후 다시 로그인하도록 하세요. 이전에 설정된 세션에는 Agent에 필요한 ID 토큰이 없습니다.

{{% /tab %}}

{{% tab "사용자 지정 발급자" %}}

사용자 지정 발급자는 SAML을 통해 조직에 로그인하는 사용자를 위해 ID-JAG를 발급하는 Okta, Claude 또는 OpenAI 이외의 모든 ID 공급자를 의미합니다. 사용자 지정 발급자는 단순한 OIDC 통합이 아닙니다. Datadog은 발급자의 OpenID 구성을 서명 키를 찾는 데만 사용하고, 토큰 내 SAML ID를 통해 각 사용자를 식별합니다. 사용자 지정 도메인에서 토큰을 발급하는 Okta 조직은 사용자 지정 발급자입니다.

#### 교환하는 값 {#values-you-exchange-3}

| 값                     | 방향         | 입력 위치                                          |
| ------------------------- | ----------------- | ----------------------------------------------------------- |
| Datadog 조직 UUID | Datadog에서 발급자로 | ID-JAG의 `aud_tenant` 클레임                        |
| Agent 클라이언트 ID           | Datadog에서 발급자로 | ID-JAG의 `client_id` 클레임                         |
| 사용자 지정 발급자 URL         | 발급자에서 Datadog으로 | [신뢰할 수 있는 발급자 추가](#add-trusted-issuers) 섹션 참조 |

사용자 지정 발급자 URL은 `issuer` 값으로, 발급자의 `/.well-known/openid-configuration` 문서에서 가져와 경로나 끝의 슬래시를 포함해 문자 그대로 입력합니다. Datadog은 Datadog에 속한 호스트 이름, `.internal` 또는 `.local`과 같은 내부 전용 이름, 그리고 `https://accounts.google.com`과 같이 관련 없는 많은 테넌트가 서명하는 공유 발급자를 거부합니다.

#### 토큰 요구 사항 {#token-requirements}

Agent는 OAuth 2.0 토큰 교환([RFC 8693][2])을 사용하여 발급자에게 토큰 유형이 `urn:ietf:params:oauth:token-type:id-jag`인 ID-JAG를 요청합니다. 그런 다음 Agent는 JWT 베어러 권한 부여([RFC 7523][3])를 사용하여 Datadog에 ID-JAG를 제시합니다. 해당 문서에 설명된 대로 이 교환을 위해 발급자와 Agent를 구성합니다.

발급자가 다음 요구 사항을 충족하는 Datadog용 ID-JAG를 발급하도록 구성합니다.

- **검색**: 발급자는 발급자 URL 아래에 `/.well-known/openid-configuration`을 게시합니다. `issuer` 값은 Datadog에 추가한 발급자 URL과 일치하며, `jwks_uri`도 발급자와 동일한 호스트에 있습니다. Datadog은 공용 인터넷을 통해 둘 다에 도달할 수 있어야 합니다. 토큰에 서명하기 전에 `jwks_uri`에 서명 키를 게시합니다.
- **서명**: 토큰의 `typ` 헤더는 `oauth-id-jag+jwt`입니다. 발급자는 `jwks_uri`에 게시된 키를 사용하여 비대칭 알고리즘(2048비트~4096비트 키를 사용하는 RSA, ECDSA 또는 EdDSA)으로 토큰에 서명합니다. 키와 일치하는 `kid` 헤더를 포함합니다.
- **대상**: `aud` 클레임은 Datadog 사이트의 Datadog 인가 서버 URL이며, {{< region-param key="mcp_xaa_issuer_url" code="true" >}}. `aud_tenant` 클레임은 [조직 UUID 복사](#copy-your-organization-uuid) 섹션의 값입니다.
- **클라이언트**: `client_id` 클레임은 [Agent 클라이언트 ID 복사](#copy-the-agent-client-id) 섹션의 Agent 클라이언트 ID입니다.
- **사용자**: `sub_id` 클레임은 SAML 어설션을 통해 사용자를 식별하며, `format` 값은 `saml-nameid`, `nameid` 값은 사용자의 Datadog 핸들, `nameid_format` 값은 `urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress`, `issuer` 값은 Datadog 조직에 구성된 SAML ID 공급자의 엔터티 ID로 설정합니다. Datadog은 SAML에 `emailAddress` NameID 형식을 요구합니다. SAML 문서의 [지원되는 속성][1]을 참조하세요.
- **수명**: 토큰에는 `exp`, `iat` 및 고유한 `jti` 값이 포함됩니다. `exp` 클레임의 시각은 `iat`로부터 24시간 이내입니다. Datadog은 만료된 토큰과 이전에 확인한 `jti` 값을 거부합니다.

다음 예시는 이러한 요구 사항을 충족하는 ID-JAG의 디코딩된 헤더와 페이로드를 보여줍니다. 각 플레이스홀더를 자신의 값으로 바꾸고 `<DATADOG_AUTHORIZATION_SERVER_URL>`을 다음으로 바꿉니다. {{< region-param key="mcp_xaa_issuer_url" code="true" >}}.

헤더:

```json
{
    "typ": "oauth-id-jag+jwt",
    "alg": "RS256",
    "kid": "<YOUR_SIGNING_KEY_ID>"
}
```

페이로드:

```json
{
    "iss": "<YOUR_ISSUER_URL>",
    "aud": "<DATADOG_AUTHORIZATION_SERVER_URL>",
    "aud_tenant": "<YOUR_DATADOG_ORG_UUID>",
    "client_id": "<AGENT_CLIENT_ID>",
    "sub_id": {
        "format": "saml-nameid",
        "nameid": "<USER_DATADOG_HANDLE>",
        "nameid_format": "urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress",
        "issuer": "<YOUR_SAML_IDP_ENTITY_ID>"
    },
    "jti": "<UNIQUE_TOKEN_ID>",
    "iat": 1762300000,
    "exp": 1762300300
}
```

#### 문제 해결 {#troubleshooting-3}

- Datadog이 토큰의 SAML `issuer` 값을 거부하면 해당 값이 Datadog 조직의 SAML 설정에 구성된 ID 공급자와 정확히 일치하는지 확인하세요. 하나의 ID 공급자 테넌트는 Datadog을 위한 여러 애플리케이션을 호스팅할 수 있으며, 각 애플리케이션은 고유한 엔터티 ID를 가집니다.
- 사용자를 찾을 수 없는 경우, `nameid` 값이 사용자의 Datadog 핸들과 정확히 일치하는지 확인합니다.

[1]: /ko/account_management/saml/#supported-attributes
[2]: https://datatracker.ietf.org/doc/html/rfc8693
[3]: https://datatracker.ietf.org/doc/html/rfc7523

{{% /tab %}}
{{< /tabs >}}

## 구성 검증 {#verify-the-configuration}

Datadog에 발급자 URL을 저장한다고 해서 연결이 작동하는 것은 아닙니다. 발급자를 설정한 후, 필수 조건을 충족하는 사용자로 에이전트에 로그인하고 Datadog을 호출하는 요청을 실행합니다. 호출이 성공하면 발급자가 토큰을 생성하고 Datadog이 이를 수락해 사용자를 식별하는 전체 경로가 정상적으로 작동함을 확인할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/cross-app-access
[2]: https://app.datadoghq.com/organization-settings/oauth-applications
[3]: /ko/account_management/org_settings/mobile_third_party_access/#application-scope-management
[4]: /ko/account_management/audit_trail/