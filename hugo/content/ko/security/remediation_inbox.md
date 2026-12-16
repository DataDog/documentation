---
further_reading:
- link: /security/security_inbox
  tag: 설명서
  text: Security Inbox
- link: /incident_response/work_management/
  tag: 설명서
  text: Work Management
- link: /bits_ai/bits_code/
  tag: 설명서
  text: Bits Code
- link: /security/code_security/software_composition_analysis/
  tag: 설명서
  text: Software Composition Analysis
- link: /security/cloud_security_management/vulnerabilities/
  tag: 설명서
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
<div class="alert alert-danger">Remediation Inbox는 다음에서 사용할 수 없습니다. {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

## 개요 {#overview}

Remediation Inbox는 [Software Composition Analysis][3](SCA) 및 [Cloud Security Vulnerabilities][20] 결과를 리포지토리의 패키지 하나를 업그레이드하거나 컨테이너 이미지 하나를 업그레이드하는 등 해당 결과를 해결하는 수정 사항별로 그룹화합니다. 각 그룹은 **수정 사항**입니다. 팀은 결과를 하나씩 분류하는 대신 가장 많은 치명적 결과를 해결하는 수정 사항에 우선순위를 둘 수 있습니다.

수정 사항에서 영향을 검토하고, 담당자를 지정하고, [작업 관리][2]의 **수정 케이스**에서 작업을 추적하고, AI로 풀 요청을 생성할 수 있습니다.

Remediation Inbox는 [Security Inbox][1]의 **Remediations** 탭입니다. 열려면 [Security Inbox > Remediations][11]으로 이동하세요.

{{< img src="security/remediation_inbox/remediations_tab.png" alt="각 패키지 업데이트가 해결하는 결과, 범위 및 추적 상태를 나열하는 Security Inbox의 Remediations 탭" width="100%">}}

Remediation Inbox의 일반적인 워크플로:

1. 팀이 담당하는 수정 사항으로 Remediation Inbox를 필터링합니다. [수정 사항 필터링](#filter-remediations) 섹션을 참조하세요.
1. 가장 높은 순위의 수정 사항을 열어 영향을 검토합니다. [수정 사항 우선순위 지정 방법](#how-remediations-are-prioritized) 섹션을 참조하세요.
1. 담당자를 지정하고 작업을 추적할 케이스 또는 티켓을 생성합니다.
1. AI로 문제를 해결하거나 직접 생성한 풀 요청을 연결합니다.
1. 결과가 해결되고 케이스가 닫힐 때까지 수정 사항을 추적합니다.

## 전제 조건 {#prerequisites}

다음 중 하나가 필요합니다.

- SCA 라이브러리 취약점 결과
- 프로덕션 환경에서 실행 중인 컨테이너 이미지에 대한 Cloud Security Vulnerabilities 결과

수행하는 작업에 필요한 [권한][13]도 있어야 합니다.

| 액션 | 필수 권한 |
|---|---|
| 수정 사항 보기 | `security_monitoring_findings_read` 또는 `appsec_vm_read`, 및 `cases_read` |
| 케이스 생성, 담당자 지정 및 풀 요청 연결 | `security_monitoring_findings_read` 또는 `appsec_vm_read`, 및 `cases_write` |
| Bits Code로 수정 사항 생성 | `security_monitoring_findings_read` 또는 `appsec_vm_read`, `cases_write`, 및 `bits_dev_write` (Bits Code Write) |

AI가 생성한 수정 사항 및 타사 티켓팅과 같은 선택적 기능을 활성화하려면 [수정 기능 활성화](#enable-remediation-capabilities) 섹션을 참조하세요.

## 결과를 수정 사항으로 그룹화하는 방식 {#how-findings-are-grouped-into-remediations}

수정 사항은 하나의 변경으로 해결할 수 있는 미해결 결과를 그룹화합니다.

| 제품 | 수정 사항 | 예시 |
|---|---|---|
| Software Composition Analysis | 한 리포지토리의 패키지 하나 업데이트 | `my-org/web-app` |에서 `lodash` 업데이트
| Cloud Security Vulnerabilities | 한 리포지토리의 컨테이너 이미지 또는 패키지 하나 업그레이드 | `my-org/web-app` |의 `Dockerfile`에서 `alpine`을 `3.20.3`로 업그레이드

각 수정 사항에는 해결되는 취약점(CVE 및 권고 사항), 영향을 받는 결과와 파일, 해당 파일의 코드 소유자가 나열됩니다.

모든 수정 사항에는 적용 가능한 해결 방법이 있지만, AI가 모든 해결 방법을 생성할 수는 없습니다. AI가 생성할 수 없는 수정 사항의 경우, [케이스 또는 티켓을 생성](#create-a-case-or-ticket)하거나 직접 연 [풀 요청을 연결](#link-a-pull-request)하세요.

## 수정 사항 우선순위 지정 방법 {#how-remediations-are-prioritized}

수정 사항은 해결하는 결과에 따라 순위가 매겨집니다.

1. 치명적 결과 수
1. 치명적 결과 수가 동일할 경우 높음 등급 결과 수
1. 두 수치가 모두 동일할 경우 전체 결과 수

예를 들어, 치명적 결과 5개를 해결하는 수정 사항은 치명적 결과 2개와 높음 등급 결과 50개를 해결하는 수정 사항보다 순위가 높습니다.

익스플로잇 가용성은 순위에 영향을 주지 않습니다. 악용 가능한 취약점에 집중하려면 **Risk** 기준으로 필터링하세요.

## 수정 사항 탐색 {#explore-remediations}

### 수정 사항 상태 {#remediation-status}

수정 사항은 상태 탭으로 구분됩니다. Remediation Inbox를 열면 **To Triage** 탭이 표시됩니다.

| 상태 | 의미 |
|---|---|
| To Triage | 아직 조치가 취해지지 않았습니다. 첨부된 케이스가 없습니다. |
| Open | 케이스가 연결되었지만 작업이 시작되지 않았습니다. |
| In Progress | 케이스가 연결되었으며 작업이 진행 중입니다. |
| Closed | 해당 수정 사항에 미해결 결과가 없습니다. |

수정 사항의 상태는 해당 수정 케이스의 상태를 따릅니다. [수정 사항 수명 주기](#remediation-lifecycle) 섹션을 참조하세요.

### 수정 사항 표 {#remediation-table}

각 행은 하나의 수정 사항을 나타내며 다음 열로 구성됩니다.

- **Remediation**: 업데이트할 패키지나 이미지 및 대상 버전 등 수행할 변경 사항입니다.
- **Impact**: 수정 사항으로 해결되는 결과와 취약점을 심각도별로 표시하고, 알려진 익스플로잇이 있는지도 표시합니다.
- **Scope**: 수정 사항이 적용되는 범위(리포지토리와 파일 또는 이미지) 및 이를 담당하는 코드 소유자나 팀입니다.
- **Tracking**: 담당자, 수정 케이스 또는 동기화된 티켓, 연결된 풀 요청입니다.

### 수정 사항 필터링 {#filter-remediations}

필터 표시줄을 사용하여 팀이 조치를 취할 수 있는 수정 사항에 집중하세요. 필터는 각 수정 사항에 포함된 결과에 적용되므로 결과 중 하나 이상이 필터 조건과 일치하는 수정 사항만 표시됩니다. 다음 기준으로 필터링할 수 있습니다.

- **Ownership**: 팀, 코드 소유자, 리포지토리 또는 서비스별로 필터링하여 팀이 담당하는 수정 사항을 확인하세요.
- **Risk**: 심각도 또는 익스플로잇 사용 가능 여부별로 필터링하여 가장 긴급한 수정 사항에 집중하세요.
- **Finding type**: 결과 유형별로 필터링하세요.
- **Vulnerability**: CVE 또는 패키지별로 필터링하여 환경 전반에서 특정 문제를 추적하세요.
- **Triage**: 수정 케이스의 담당자별로 필터링하여 본인에게 할당된 수정 사항을 확인하세요.

**Edit Filters**를 클릭하여 필터 표시줄에 필터를 추가하거나 제거하세요.

## 수정 사항 세부 정보 보기 {#view-remediation-details}

수정 사항을 클릭하여 측면 패널을 엽니다.

- **Know before you remediate**: 수정 사항이 중요한 이유와 변경 내용에 대한 AI 생성 요약 및 AI를 사용해 수정하는 옵션입니다. 조직에서 AI 기능을 사용할 수 없는 경우, Datadog은 대신 영향 요약을 표시합니다. [AI로 수정](#remediate-with-ai) 섹션을 참조하세요.
- **Ticketing, Assignee, and PRs**: 수정 케이스와 담당자, 상태(Draft, Open, Merged, Closed)별로 그룹화된 연결된 풀 요청 및 작성자입니다.
- **Vulnerabilities**: 수정 사항으로 해결되는 취약점과 각 취약점의 심각도, 결과 수 및 담당자입니다. 취약점을 펼쳐 영향을 받는 파일을 확인하세요.
- **View findings**: SCA 또는 Cloud Security Vulnerabilities 탐색기에서 수정 사항의 결과를 엽니다.

{{< img src="security/remediation_inbox/side_panel.png" alt="패키지 업데이트 수정의 사이드 패널로, 요약, Fix with Bits Code, Copy fix prompt, Fix with Cursor 옵션, 티켓 및 담당자 세부 정보, 수정으로 해결되는 취약점이 표시됩니다." width="100%">}}

## 수정에 대한 조치 {#act-on-a-remediation}

소유자를 할당하거나, 티켓을 추가하거나, 수정을 시작하면 [Work Management][2]에 수정 케이스가 생성됩니다. 수정에는 소유자, 티켓 및 수정 사항을 저장하는 수정 케이스가 최대 하나까지 존재합니다.

### 소유자 할당 {#assign-an-owner}

**Tracking** 열 또는 사이드 패널에서 담당자를 선택합니다. 수정에 아직 케이스가 없는 경우 Datadog이 케이스를 생성합니다.

### 케이스 또는 티켓 생성 {#create-a-case-or-ticket}

1. **Tracking** 열 또는 사이드 패널에서 **Add Ticket**을 클릭합니다.
1. **Work Management**, **Jira**, **ServiceNow** 또는 **Linear**를 선택합니다.
1. Jira, ServiceNow 또는 Linear의 경우 템플릿을 선택하거나 대화 상자에서 템플릿을 생성합니다.

   템플릿은 Jira 공간 및 티켓 유형, ServiceNow 표 및 할당 그룹, Linear 팀과 같이 티켓이 생성되는 위치를 정의합니다.
1. 선택적으로 연결된 Work Management [프로젝트][5] 및 담당자를 변경합니다.
1. **Create**를 클릭합니다.

Datadog은 선택한 프로젝트 또는 기본 **Security Remediation** 프로젝트에 수정 케이스를 생성합니다. Jira, ServiceNow 및 Linear의 경우 Datadog은 티켓을 생성하고 이를 케이스에 연결합니다.

이미 케이스가 있는 수정에 티켓을 추가하려면:

1. 케이스 옆의 메뉴를 열고 **Route to app**을 선택합니다.
1. **Jira**, **ServiceNow** 또는 **Linear**를 선택합니다.
1. 템플릿을 선택한 다음 **Confirm**을 클릭합니다.

티켓이 **Tracking** 열과 수정 사이드 패널에 나타납니다.

### AI를 사용한 수정 {#remediate-with-ai}

사이드 패널의 **Know before you remediate** 섹션에서 다음 중 하나를 선택합니다.

- **Fix with Bits Code**: [Bits Code][6]는 저장소에서 코드 세션을 열고 풀 요청을 준비합니다. Datadog은 하위 케이스를 통해 세션과 해당 풀 요청을 수정 사항에 연결합니다. [Bits Code 설정][8]이 필요합니다.
- **Copy fix prompt**: 자체 코딩 에이전트에서 사용할 수 있도록 수정 컨텍스트가 포함된 프롬프트를 복사합니다.
- **Fix with Cursor**: Cursor에서 수정 프롬프트를 엽니다.

**참고**: Cloud Security Vulnerabilities 수정의 경우, 이 옵션은 해당 이미지를 빌드하는 Dockerfile에 연결된 이미지에 대해서만 사용할 수 있습니다. [컨테이너 이미지를 Dockerfile에 연결][21]을 참조하세요.

코딩 에이전트가 작업하면서 수정 케이스를 업데이트하도록 하려면 `cases` 툴셋으로 [Datadog MCP Server][15]를 설정하세요. 툴셋은 기본적으로 활성화되어 있지 않으므로 `toolsets` 매개변수에 `cases`을 추가하세요(예: `toolsets=core,cases`).

코딩 에이전트에서 SCA 수정을 확인하려면 [Code Security MCP Server][7]를 설정하세요. 서버는 로컬 코드를 다시 스캔하고 커밋하기 전에 문제가 해결되었는지 확인합니다.

### 풀 요청 연결 {#link-a-pull-request}

Datadog 외부에서 문제를 해결한 경우 사이드 패널에서 **Link PR**을 클릭하고 GitHub 풀 요청 URL을 입력합니다. Datadog은 하위 케이스를 통해 풀 요청을 수정 사항에 연결하며, 해당 상태가 받은 편지함에 표시됩니다. GitHub 풀 요청만 지원됩니다.

## 수정 진행 상황 추적 {#track-remediation-progress}

Datadog은 Bits Code 세션이든 연결된 풀 요청이든 각 수정 사항을 수정 케이스의 하위 케이스로 기록합니다. 하위 케이스에는 담당자를 별도로 지정할 수 있으므로 여러 사람이 동일한 수정 작업의 일부를 나누어 수행할 수 있습니다.

연결된 풀 요청이 열려 있거나 초안 상태인 동안에는 사이드 패널에 **PR opened — awaiting merge**가 표시됩니다. 풀 요청이 병합된 후에도 다음 스캔에서 수정이 확인될 때까지 결과는 열린 상태로 유지됩니다. 스캔 빈도는 제품에 따라 다르며, 스캔 후 상태 업데이트가 표시되기까지 최대 1시간이 소요될 수 있습니다.

수정 케이스에 속한 결과에 연결된 케이스가 SCA 및 Cloud Security Vulnerabilities 탐색기와 결과 측면 패널에 표시되므로, 결과를 조사하는 사람은 누구나 수정이 이미 진행 중임을 확인할 수 있습니다.

### 수정 수명 주기 {#remediation-lifecycle}

Datadog은 수정 케이스의 상태를 자동으로 업데이트합니다.

- Bits Code 세션이나 연결된 풀 요청과 같이 수정이 시작되면 수정 케이스가 **In Progress**로 전환됩니다.
- 수정에 열려 있는 결과가 없으면 수정 케이스가 닫힙니다. 결과가 수정, 음소거 또는 만료되면 수정에서 제외됩니다. 스캔에서 더 이상 결과가 감지되지 않고 수정 사항이 기록되지 않으면 결과가 만료됩니다.
- 수동으로 닫은 케이스를 포함해 닫힌 수정 케이스는 30일 이내에 해당 수정 작업에 열린 결과가 다시 생기면 다시 열립니다.

## 수정 기능 활성화 {#enable-remediation-capabilities}

Bits Code를 통한 수정, 풀 요청 상태 및 연결된 풀 요청은 GitHub 저장소에 대해서만 지원됩니다.

| 기능 | 사용 가능한 기능 | 활성화 방법 |
|---|---|---|
| 타사 티켓 | 수정 사항에서 Jira, ServiceNow 또는 Linear 티켓을 생성합니다. | [Jira][17], [ServiceNow][18] 또는 [Linear][19] 통합을 설정합니다. [케이스 또는 티켓 생성](#create-a-case-or-ticket)을 참조하세요. |
| AI 요약 | **Know before you remediate** 요약 | 기본적으로 제공됩니다. AI 기능을 선택 해제했거나 HIPAA 규정 준수가 활성화된 조직에서는 사용할 수 없습니다. |
| Fix with Bits Code | 수정에서 AI가 생성한 풀 요청 | [Bits Code를 설정][8]하고 GitHub 저장소를 연결한 다음, [AI Credits 관리자 제어][16]에서 **AI Products** 토글을 켭니다. |
| 풀 요청 상태 | 연결된 풀 요청의 상태 및 작성자입니다. | [GitHub 통합][9]을 설치하고 Datadog에 저장소 액세스 권한을 부여합니다. |
| 코드 소유자 | 각 수정 작업의 소유자 및 팀입니다. | 저장소에 `CODEOWNERS` 파일을 추가하고 [Source Code Integration][10]을 설정합니다. |
| 코딩 에이전트를 통한 수정 확인 | 커밋하기 전에 SCA 수정 사항을 확인합니다. | [Code Security MCP Server][7]를 설정합니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/security_inbox/
[2]: /ko/incident_response/work_management/
[3]: /ko/security/code_security/software_composition_analysis/
[5]: /ko/incident_response/work_management/projects/
[6]: /ko/bits_ai/bits_code/
[7]: /ko/security/code_security/dev_tool_int/mcp_server/
[8]: /ko/bits_ai/bits_code/setup/
[9]: /ko/integrations/github/
[10]: /ko/source_code/
[11]: https://app.datadoghq.com/security/issues?si-tab=remediation
[13]: /ko/account_management/rbac/permissions/
[15]: /ko/mcp_server/setup/
[16]: /ko/account_management/billing/ai_credits/#admin-controls
[17]: /ko/integrations/jira/
[18]: /ko/integrations/servicenow/
[19]: /ko/integrations/linear/
[20]: /ko/security/cloud_security_management/vulnerabilities/
[21]: /ko/security/cloud_security_management/setup/dockerfile_labels/