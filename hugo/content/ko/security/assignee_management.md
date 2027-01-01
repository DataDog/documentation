---
description: Cloud Security, Code Security, App and API Protection, Workload Protection
  전반에서 트리아지 담당자를 관리할 수 있도록 Datadog 사용자를 보안 발견 항목에 할당합니다.
further_reading:
- link: /security/ticketing_integrations/
  tag: Documentation
  text: 타사 티켓팅 도구로 보안 발견 항목 관리
- link: /incident_response/case_management/
  tag: Documentation
  text: Case Management
products:
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
- icon: cloud-security-management
  name: Workload Protection
  url: /security/workload_protection/
site_support_id: case_management
title: 담당자 관리
---
{{< product-availability >}}

담당자 관리를 통해 Datadog 사용자를 보안 발견 항목에 직접 할당하여 트리아지 중 담당자를 지정할 수 있습니다. [Case][1]이나 타사 티켓을 먼저 생성하지 않고도 사용자를 할당할 수 있습니다.

발견 항목이 Case 또는 티켓에 연결된 경우, 발견 항목의 담당자와 연결된 Case 또는 티켓의 담당자는 동기화된 상태를 유지합니다. Case와 티켓은 선택 사항입니다.

## 지원되는 제품 {#supported-products}

다음 제품의 발견 항목에 사용자를 할당할 수 있습니다.

- [Cloud Security][2]
- [Code Security][3]
- [App and API Protection][4]
- [Workload Protection][5]

## 발견 항목에 사용자 할당 {#assign-a-user-to-a-finding}

발견 항목 탐색기, 발견 항목 측면 패널 또는 발견 항목 세부 정보 페이지에서 사용자를 할당할 수 있습니다.

1. 발견 항목을 열거나 탐색기에서 발견 항목 위로 마우스를 가져갑니다.
2. {{< ui >}}Assignee{{< /ui >}} 컨트롤에서 Datadog 사용자를 선택합니다.

{{< img src="security/assignee_management/assign_finding.png" alt="Datadog 사용자가 선택된 발견 항목의 Assignee 컨트롤" responsive="true" style="width:100%;">}}

발견 항목의 할당을 해제하려면 {{< ui >}}Assignee{{< /ui >}} 컨트롤을 열고 선택된 사용자를 지웁니다.

{{< img src="security/assignee_management/unassign_finding.png" alt="발견 항목의 할당을 해제하기 위해 Assignee 컨트롤에서 선택된 사용자 지우기" responsive="true" style="width:100%;">}}

## 여러 발견 항목을 한 번에 할당 {#assign-multiple-findings-at-once}

한 번의 작업으로 여러 발견 항목에 한 명의 사용자를 할당하려면 다음을 수행합니다.

1. 발견 항목 탐색기에서 최대 100개의 발견 항목을 선택합니다.
2. {{< ui >}}Assign{{< /ui >}}를 클릭하고 Datadog 사용자를 선택합니다.
3. 선택한 일부 발견 항목에 이미 담당자가 있는 경우 처리 방법을 선택합니다.
   - {{< ui >}}Exclude Vulnerabilities with Existing Assignees{{< /ui >}}: 이미 담당자가 있는 발견 항목은 건너뜁니다.
   - {{< ui >}}Override Existing Assignees{{< /ui >}}: 선택한 모든 발견 항목을 새 사용자에게 재할당합니다.

   {{< img src="security/assignee_management/bulk_assign_options.png" alt="기존 담당자가 있는 취약점을 제외하거나 기존 담당자를 덮어쓰는 옵션이 포함된 일괄 할당 대화 상자" responsive="true" style="width:100%;">}}
4. 선택한 발견 항목 중 공유 티켓에 연결된 항목이 있으면, 재할당 시 티켓 담당자가 업데이트되고 해당 티켓에 연결된 모든 발견 항목에 영향을 미친다는 경고가 Datadog에 표시됩니다.

   {{< img src="security/assignee_management/bulk_assign_shared_ticket_warning.png" alt="공유 티켓에 연결된 발견 항목을 재할당하면 티켓 담당자와 연결된 모든 발견 항목이 업데이트된다는 경고" responsive="true" style="width:100%;">}}
5. 할당을 적용하려면 확인합니다.

## 담당자, Case 및 티켓 {#assignees-cases-and-tickets}

할당은 Case와 독립적으로 작동하며, 발견 항목의 담당자와 연결된 Case 또는 티켓의 담당자는 동기화된 상태를 유지합니다.

### 양방향 동기화 {#bidirectional-sync}

[양방향 동기화][6]가 설정된 경우, Case 또는 티켓에 연결된 발견 항목을 할당하거나 할당 해제하면 연결된 Case 또는 티켓의 담당자도 업데이트됩니다. 외부 도구에서 변경된 담당자 정보는 발견 항목에 다시 반영됩니다.

담당자 동기화는 Jira 및 Linear에서 지원됩니다. ServiceNow 티켓 담당자는 동기화되지 않습니다.

### Case 생성 시 담당자 승계 {#case-creation-carryover}

이미 담당자가 지정된 발견 항목에 대해 Case를 생성하면, 해당 담당자가 새 Case로 승계됩니다.

### 담당자 우선순위 {#assignee-precedence}

발견 항목의 담당자는 다음과 같이 결정됩니다.

| 작업 | 발견 항목의 담당자 지정 결과 |
|--------|--------------------------|
| 발견 항목에 대한 Case 생성 | 발견 항목의 담당자가 Case로 승계됩니다. |
| 담당자가 있는 Case 연결 | Case의 담당자가 우선합니다. |
| 담당자가 없는 Case 연결 | 발견 항목의 담당자가 유지됩니다. |
| Case 분리 또는 삭제 | 발견 항목의 담당자는 유지됩니다. |

### 연결된 Case 및 티켓에 대한 권한 {#permissions-for-linked-cases-and-tickets}

연결된 케이스 또는 티켓 담당자를 업데이트하려면 [Case Management 프로젝트][7] 권한이 필요합니다. 사용자 또는 대상 담당자에게 Case의 프로젝트에 대한 권한이 없으면 Datadog은 발견 항목을 할당하되, Case의 담당자는 변경하지 않고 Case가 업데이트되지 않았음을 알립니다.

### 공유 티켓 {#shared-tickets}

여러 발견 항목이 하나의 티켓에 연결된 경우, 한 발견 항목의 담당자를 할당하거나 할당 해제하면 티켓과 해당 티켓에 연결된 다른 모든 발견 항목이 업데이트됩니다.

## 담당자 패싯 {#assignee-facet}

다음 패싯을 사용하여 담당자별로 발견 항목을 필터링할 수 있습니다.

- {{< ui >}}Assignee{{< /ui >}}: 할당된 사용자의 이름입니다.

이 패싯을 쿼리로 조회하고 이를 사용하여 대시보드를 구축할 수 있습니다.

## Permissions {#permissions}

발견 항목을 할당하거나 할당 해제하려면 `security_monitoring_findings_write` 또는 `appsec_vm_write` 권한이 있어야 합니다. Datadog의 기본 역할과 세분화된 역할 기반 Access Control 권한에 대한 자세한 내용은 [역할 기반 Access Control][8]을 참조하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/incident_response/case_management/
[2]: https://app.datadoghq.com/security/compliance
[3]: https://app.datadoghq.com/security/code-security
[4]: https://app.datadoghq.com/security/appsec/inventory/finding
[5]: https://app.datadoghq.com/security/workload-protection/findings
[6]: /ko/security/ticketing_integrations/#bidirectional-ticket-syncing
[7]: /ko/incident_response/case_management/projects/
[8]: /ko/account_management/rbac/permissions/#cloud-security-platform