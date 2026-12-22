---
description: Datadog MCP Server를 사용할 수 있는 사용자, 에이전트가 쓰기 작업을 수행할 수 있는지 여부, 각 AI 클라이언트가
  수행할 수 있는 작업을 제어하세요.
further_reading:
- link: /mcp_server/
  tag: 설명서
  text: Datadog MCP Server
- link: /mcp_server/setup/
  tag: 설명서
  text: Datadog MCP Server 설정
- link: /account_management/rbac/permissions/
  tag: 설명서
  text: Datadog 역할 권한
- link: /account_management/org_settings/mobile_third_party_access/
  tag: 설명서
  text: 모바일 및 타사 액세스
title: MCP용 Access Control
---
[Datadog MCP Server][1]를 사용하면 Claude Code, Cursor, ChatGPT와 같은 AI 에이전트 및 클라이언트가 로그인한 사용자를 대신하여 Datadog 데이터를 읽고 이에 대해 작업을 수행할 수 있습니다. 사용자가 Datadog의 다른 위치에서 해당 작업을 수행할 수 있는 경우에도 MCP Server에 액세스할 수 있는 사용자, MCP Server를 통해 쓰기 작업을 수행할 수 있는지 여부, 각 AI 클라이언트가 수행할 수 있는 작업을 제어할 수 있습니다.

Datadog은 레이어별로 MCP 액세스를 평가합니다. MCP Server를 통한 요청은 모든 레이어에서 허용하는 경우에만 성공합니다.

| 레이어 | 제어 | 범위 | 기본값 |
|-------|---------|-------|---------|
| 1 | [{{< ui >}}MCP Access{{< /ui >}} 조직 설정](#enable-or-disable-the-datadog-mcp-server) | 전체 조직 | 켜짐 |
| 2 | [{{< ui >}}MCP Write Access{{< /ui >}} 조직 설정](#enable-or-disable-mcp-write-access) | 전체 조직 | 꺼짐 |
| 3 | [IP 허용 목록](#restrict-network-access) | 전체 조직 | 꺼짐 |
| 4 | [{{< ui >}}MCP Read{{< /ui >}} 및 {{< ui >}}MCP Write{{< /ui >}} 역할 권한](#control-mcp-access-for-specific-users) | 역할별 | - Datadog Read Only 역할: MCP Read<br>- Datadog Standard 및 Datadog Admin 역할: MCP Read 및 MCP Write |
| 5 | [OAuth 애플리케이션 범위](#restrict-actions-for-a-specific-ai-client) 또는 [액세스 토큰 범위](#limit-connections-that-dont-use-oauth)(OAuth를 사용하지 않는 연결의 경우) | AI 클라이언트별(OAuth) 또는 토큰별 | - OAuth: 요청된 모든 범위 허용됨<br>- 액세스 토큰: 토큰 생성 시 선택된 범위 |
| 6 | [표준 Datadog 액세스 제어](#standard-access-controls-apply-to-mcp) | 사용자, 리소스 및 데이터 세트별 | Datadog UI 및 API와 동일 |

MCP Server는 사용자가 Datadog에서 이미 보유하고 있는 액세스 권한보다 더 많은 권한을 부여하지 않습니다. 각 레이어는 액세스 권한을 더 좁게 제한하는 것만 가능합니다.

## Datadog MCP Server 활성화 또는 비활성화 {#enable-or-disable-the-datadog-mcp-server}

{{< ui >}}MCP Access{{< /ui >}} 조직 설정은 조직 내 누구나 Datadog MCP Server를 사용할 수 있는지 여부를 제어합니다. 이 설정은 기본적으로 활성화되어 있습니다.

{{< ui >}}MCP Access{{< /ui >}} 설정이 비활성화되면 역할 권한과 관계없이 어떤 사용자도 MCP 기능을 사용할 수 없습니다.

이 설정을 변경하려면 조직 관리자여야 합니다.

1. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}MCP{{< /ui >}}][2]로 이동합니다.
2. {{< ui >}}MCP Access{{< /ui >}} 설정을 켜거나 끕니다.

## MCP 쓰기 액세스 활성화 또는 비활성화 {#enable-or-disable-mcp-write-access}

{{< ui >}}MCP Write Access{{< /ui >}} 조직 설정은 에이전트가 MCP Server를 통해 리소스를 생성, 수정 또는 삭제할 수 있는지 여부를 제어합니다. 이 옵션은 기본적으로 비활성화되어 있습니다.

{{< ui >}}MCP Write Access{{< /ui >}}가 비활성화되면 MCP Server는 역할 권한과 관계없이 모든 사용자를 대상으로 쓰기 도구를 숨깁니다. 읽기 도구는 {{< ui >}}MCP Read{{< /ui >}} 권한이 있는 사용자가 계속 이용할 수 있습니다.

이 설정을 변경하려면 조직 관리자여야 합니다.

1. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}MCP{{< /ui >}}][2]로 이동합니다.
2. {{< ui >}}MCP Write Access{{< /ui >}} 설정을 켜거나 끕니다.

<div class="alert alert-info">{{< ui >}}MCP Write Access{{< /ui >}}를 활성화하더라도 모든 사용자의 쓰기 작업이 허용되는 것은 아닙니다. 각 사용자는 {{< ui >}}MCP Write{{< /ui >}} 권한과 해당 리소스에 대한 {{< ui >}}Monitors Write{{< /ui >}} 등의 표준 쓰기 권한도 필요합니다.</div>

## 네트워크 액세스 제한 {#restrict-network-access}

Datadog MCP Server에 연결할 수 있는 네트워크를 제어하려면 [IP 허용 목록][14]을 활성화하세요. IP 허용 목록이 활성화되면 사용자는 필요한 권한을 보유한 경우에도 허용 목록에 없는 IP 주소에서는 MCP Server에 연결할 수 없습니다.

## 특정 사용자에 대한 MCP 액세스 제어{#control-mcp-access-for-specific-users}

역할 권한을 사용하여 조직의 남은 사용자와는 다른 MCP 액세스 권한을 특정 사용자에게 부여하세요. 모든 사용자의 MCP 액세스 권한 또는 MCP 쓰기 액세스 권한을 끄려면 대신 [조직 설정](#enable-or-disable-the-datadog-mcp-server)을 사용하세요.

다음의 두 가지 역할 권한은 MCP 액세스 권한을 제어합니다.

| 권한 | 내부 이름 | 부여 항목 |
|------------|---------------|--------|
| {{< ui >}}MCP Read{{< /ui >}} | `mcp_read` | 데이터를 읽는 MCP 도구를 사용합니다. |
| {{< ui >}}MCP Write{{< /ui >}} | `mcp_write` | 리소스를 생성하거나 수정하는 MCP 도구를 사용합니다. 조직에서 {{< ui >}}MCP Write Access{{< /ui >}} 설정이 활성화되어 있어야 합니다. |

기본적으로 Datadog Read Only 역할에는 {{< ui >}}MCP Read{{< /ui >}} 권한이 있고, Datadog Standard 및 Admin 역할에는 {{< ui >}}MCP Read{{< /ui >}} 및 {{< ui >}}MCP Write{{< /ui >}} 권한이 모두 있습니다.

관리형 역할과 다른 MCP 액세스 권한을 특정 사용자에게 부여하려면 [사용자 지정 역할][3]을 할당하세요. 예를 들어, 사용자 그룹이 Datadog에서 쓰기 작업을 수행하되 MCP Server를 통해 읽기만 가능하도록 허용하려면 {{< ui >}}MCP Read{{< /ui >}} 권한은 포함하고 {{< ui >}}MCP Write{{< /ui >}} 권한은 제외한 사용자 지정 역할을 만들어 해당 사용자에게 할당합니다.

1. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][4]로 이동합니다.
2. 사용자 지정 역할을 선택하거나 {{< ui >}}New Role{{< /ui >}} 버튼을 클릭해 만듭니다.
3. {{< ui >}}Edit Role{{< /ui >}}을 클릭합니다.
4. {{< ui >}}MCP{{< /ui >}}에서 {{< ui >}}MCP Read{{< /ui >}} 및 {{< ui >}}MCP Write{{< /ui >}}를 선택하거나 선택을 취소합니다.
5. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 특정 AI 클라이언트에 대한 작업 제한 {#restrict-actions-for-a-specific-ai-client}

Claude Code와 같이 OAuth를 통해 MCP Server에 연결되는 각 AI 클라이언트는 조직의 OAuth 애플리케이션으로 등록됩니다. 각 애플리케이션은 Datadog 권한에 해당하는 일련의 범위를 요청합니다.

[Application Scope Management][5]를 사용하여 AI 클라이언트의 OAuth 애플리케이션에서 범위를 제거하세요. 제거된 범위는 사용자가 Datadog의 다른 위치에서 해당 작업을 수행할 권한이 있더라도 AI 클라이언트를 통한 해당 작업을 차단합니다. 예를 들어, {{< ui >}}Dashboards Write{{< /ui >}} 권한이 있는 사용자는 계속해서 Datadog UI에서 대시보드를 편집할 수 있지만, Claude Code OAuth 애플리케이션에서 `dashboards_write` 범위를 제거하면 Claude Code를 통해 대시보드를 편집할 수 없습니다.

범위 변경 사항은 해당 AI 클라이언트를 사용하는 조직의 모든 사용자에게 적용됩니다.

### 전제 조건 {#prerequisites}

Datadog Admin 역할이나 {{< ui >}}Org Authorized Apps Read{{< /ui >}}(`org_authorized_apps_read`) 및 {{< ui >}}Org Authorized Apps Write{{< /ui >}}(`org_authorized_apps_write`) 권한이 모두 있는 역할이 필요합니다.

### 범위 관리 {#manage-scopes}

1. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Mobile and Third-Party Access{{< /ui >}}][6]로 이동합니다.
2. 제한하려는 AI 클라이언트의 OAuth 애플리케이션을 클릭합니다.
3. {{< ui >}}Scopes{{< /ui >}} 탭을 클릭합니다.
4. 차단하려는 각 범위에 대해 {{< ui >}}Allowed{{< /ui >}} 확인란의 선택을 취소합니다.
5. {{< ui >}}Automatically allow new scopes{{< /ui >}} 선택을 취소하여 관리자가 허용할 때까지 AI 클라이언트가 향후 요청하는 범위가 차단되도록 합니다.
6. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

**참고**: 범위를 제거하면 해당 범위가 포함된 기존 승인이 취소됩니다. 영향을 받는 사용자는 남은 허용 범위로 액세스 권한을 다시 확보하려면 AI 클라이언트를 다시 승인해야 합니다. 범위를 추가해도 기존 승인에는 추가되지 않으므로 이를 수신하려면 사용자가 다시 승인해야 합니다.

### 예: 에이전트가 Notebooks에만 쓰도록 허용 {#example-allow-agents-to-write-only-to-notebooks}

에이전트가 Datadog 전반의 데이터를 읽되 Notebooks에만 쓰도록 허용하려면 다음 단계를 따르세요.

1. 조직에 대해 {{< ui >}}MCP Write Access{{< /ui >}}를 활성화합니다.
2. 사용자에게 {{< ui >}}MCP Read{{< /ui >}} 및 {{< ui >}}MCP Write{{< /ui >}} 권한이 모두 있는지 확인합니다.
3. AI 클라이언트의 OAuth 애플리케이션에서 모든 읽기 범위와 `notebooks_write`를 허용 상태로 유지하고, 다른 모든 쓰기 범위에 대한 {{< ui >}}Allowed{{< /ui >}} 확인란의 선택을 해제합니다.
4. {{< ui >}}Automatically allow new scopes{{< /ui >}} 선택을 취소한 다음 {{< ui >}}Save{{< /ui >}}를 클릭합니다.

사용자는 역할 권한에 따라 Datadog UI에서 다른 쓰기 작업을 계속 수행할 수 있습니다.

### OAuth를 사용하지 않는 연결 제한 {#limit-connections-that-dont-use-oauth}

애플리케이션 범위는 OAuth를 통해 인증하는 MCP 연결을 제한합니다. 개인 또는 서비스 액세스 토큰이나 API 키 및 애플리케이션 키로 AI 클라이언트를 구성하는 사용자는 OAuth 애플리케이션의 범위를 우회합니다. 해당 연결은 대신 토큰 또는 키의 액세스 권한을 보유합니다.

서버나 CI 환경 등에서 AI 클라이언트가 OAuth를 사용할 수 없는 경우 다음과 같이 액세스 토큰으로 연결하세요.

- 개별 사용자의 경우 [개인 액세스 토큰(PAT)][7]을 사용하세요. 모든 PAT에는 범위와 만료 날짜가 필요하므로 토큰은 에이전트에 필요한 권한만 보유하며, 만료 시 작동이 중지됩니다.
- 필요한 권한만 있는 [서비스 계정][8]에는 [서비스 액세스 토큰(SAT)][17]을 사용하세요. 에이전트가 필요로 하는 범위만 선택하세요. SAT는 만료일 없이 생성될 수 있으므로, 워크플로에 장기 지속 토큰이 필요한 경우가 아니라면 만료일을 설정하세요.

<div class="alert alert-warning">Datadog은 MCP 연결에 API 키와 애플리케이션 키를 사용하는 것을 권장하지 않습니다. 애플리케이션 키는 기본적으로 범위가 지정되지 않으며 만료되지 않습니다. AI 클라이언트가 API 키와 애플리케이션 키를 사용하는 경우, 이를 PAT 또는 SAT로 교체하세요.</div>

이러한 자격 증명을 생성할 수 있는 사용자를 제한하려면 {{< ui >}}User App Keys{{< /ui >}} 및 {{< ui >}}Org App Keys Write{{< /ui >}} [권한][16]을 제한하세요. 이러한 권한은 PAT뿐만 아니라 애플리케이션 키도 제어합니다. SAT를 생성하려면 {{< ui >}}Service Account Write{{< /ui >}}도 필요합니다.

## AI 에이전트 대화에서 자격 증명 제외 {#keep-credentials-out-of-ai-agent-conversations}

토큰, API 키 또는 애플리케이션 키를 AI 에이전트와 절대 공유하지 마세요. 여기에는 자격 증명을 프롬프트에 붙여넣거나 에이전트에 이를 구성 파일에 기록하도록 요청하는 작업도 포함됩니다. 에이전트에 보낸 모든 내용은 에이전트의 컨텍스트에 포함됩니다. 에이전트는 이를 출력에 다시 표시하거나, 파일 또는 로그에 기록하거나, 모델 제공업체에 전송할 수 있습니다.

대신 다음을 따르세요.

AI 클라이언트가 지원하는 경우 - **OAuth를 사용하세요**. 클라이언트가 대신 자격 증명을 획득하고 저장하므로 시크릿을 직접 다룰 필요가 없습니다.
- **MCP 클라이언트 구성에 토큰을 직접 입력하세요**(에이전트를 통하지 않음). 클라이언트가 환경 변수에서 헤더 값을 읽을 수 있는 경우, 토큰을 환경 변수나 시크릿 관리자에 저장하고 구성에서 참조하세요.
- **CI 및 기타 자동화된 환경에서는** 토큰을 플랫폼의 시크릿 저장소에 저장하고 런타임 시 주입하세요.

자격 증명이 에이전트에 노출된 경우, 해당 자격 증명을 취소하고 새 자격 증명을 만드세요. [API 키 또는 애플리케이션 키가 노출된 경우 대처 방법][18]을 참조하세요.

## MCP에 적용되는 표준 액세스 제어 {#standard-access-controls-apply-to-mcp}

이 페이지의 MCP별 제어 기능 외에도, MCP Server는 사용자가 Datadog의 다른 모든 위치에서 사용하는 것과 동일한 액세스 제어를 따릅니다. MCP Server는 호출자의 자격 증명(로그인한 사용자의 자격 증명 또는 연결이 SAT를 사용하는 경우 서비스 계정의 자격 증명)을 사용하여 Datadog API를 호출합니다. 그 결과는 다음과 같습니다.

- **역할 권한**: 사용자는 {{< ui >}}MCP Read{{< /ui >}} 또는 {{< ui >}}MCP Write{{< /ui >}} 외에도 기본 리소스에 대한 표준 권한이 필요합니다. 예를 들어, MCP Server를 통해 모니터를 생성하려면 {{< ui >}}Monitors Write{{< /ui >}}가 필요합니다. [역할 기반 액세스 제어][9]를 참조하세요.
- **제한된 데이터 세트**: [Data Access Control][10] 및 [로그 제한 쿼리][11]는 MCP Server가 사용자에게 반환하는 로그, 스팬 및 기타 텔레메트리 데이터를 제한합니다.
- **제한된 자산**: 대시보드, 모니터, 노트북 및 기타 리소스에 대한 [세분화된 액세스 제어][12]가 MCP 요청에 적용됩니다. 사용자가 Datadog UI에서 리소스를 보거나 편집할 수 없는 경우, MCP Server를 통해서도 해당 리소스를 보거나 편집할 수 없습니다.

## MCP 활동 감사 {#audit-mcp-activity}

모든 MCP Server 도구 호출은 도구 이름, 인수, 사용자 ID 및 클라이언트와 함께 [Audit Trail][13]에 기록됩니다. [Audit Trail에서 도구 호출 추적][15]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/mcp_server/
[2]: https://app.datadoghq.com/organization-settings/mcp
[3]: /ko/account_management/rbac/?tab=datadogapplication#custom-roles
[4]: https://app.datadoghq.com/organization-settings/roles
[5]: /ko/account_management/org_settings/mobile_third_party_access/#application-scope-management
[6]: https://app.datadoghq.com/organization-settings/oauth-applications
[7]: /ko/account_management/personal-access-tokens/
[8]: /ko/account_management/org_settings/service_accounts/
[9]: /ko/account_management/rbac/
[10]: /ko/account_management/rbac/data_access/
[11]: /ko/logs/guide/logs-rbac-permissions/?tab=ui#create-a-restriction-query
[12]: /ko/account_management/rbac/granular_access/
[13]: /ko/account_management/audit_trail/
[14]: /ko/account_management/org_settings/ip_allowlist/
[15]: /ko/mcp_server/#track-tool-calls-in-audit-trail
[16]: /ko/account_management/rbac/permissions/#api-and-application-keys
[17]: /ko/account_management/service-access-tokens/
[18]: /ko/account_management/api-app-keys/#what-to-do-if-an-api-or-application-key-was-exposed