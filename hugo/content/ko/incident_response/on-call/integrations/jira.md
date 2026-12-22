---
description: On-Call 페이지에서 Jira 작업 항목을 생성하고 상태, 우선순위 및 코멘트를 동기화 상태로 유지하세요.
further_reading:
- link: /integrations/jira/
  tag: 설명서
  text: Jira 통합 설치
- link: /incident_response/on-call/routing_rules/
  tag: 설명서
  text: 라우팅 규칙
- link: /incident_response/on-call/integrations/
  tag: 설명서
  text: On-Call 통합
title: Jira와 Datadog On-Call 통합
---
{{< callout url="https://www.datadoghq.com/product-preview/on-call-integrations/" btn_hidden="false" header="미리 보기에 참여하세요">}}
Datadog On-Call용 Jira 통합은 미리 보기로 제공되고 있습니다.
{{< /callout >}}

## Overview {#overview}

Datadog On-Call용 Jira 통합은 On-Call 페이지에서 Jira 작업 항목을 생성합니다. 라우팅 규칙이 페이지를 생성하면 Datadog은 Jira 작업 항목을 생성하고 이를 페이지와 동기화 상태로 유지합니다. 상태, 우선순위 및 코멘트는 구성한 매핑에 따라 동기화됩니다.

## 전제 조건 {#prerequisites}

- On-Call 설정에서 Jira 연결을 생성하는 데 필요한 [On-Call Admin (`on_call_admin`)][1] 권한이 있는지 확인합니다.
- [Jira 통합 타일][6]을 통해 통합을 설치하고 Jira 계정을 추가합니다. 자세한 내용은 [Jira 통합][2] 문서를 참조하세요.
- 양방향 동기화를 활성화하려면 Jira 웹훅을 구성합니다. [Jira 웹훅 구성][7]을 참조하세요.

## 설정 {#setup}

### Jira 연결 생성 {#create-a-jira-connection}

연결은 작업 항목을 수신할 Jira 프로젝트와 페이지 및 작업 항목이 동기화 상태를 유지하는 방법을 정의합니다. 예를 들어 각 프로젝트나 작업 유형마다 하나씩, 둘 이상의 연결을 생성할 수 있습니다.

1. Datadog에서 [**On-Call > Settings > Integrations**][3]로 이동합니다.
2. **Jira**를 선택하고 **Add Connection**을 클릭합니다.
3. Jira 계정, 프로젝트 및 **Task**와 같은 작업 유형을 선택합니다.

### 동기화 방법 및 매핑 구성 {#configure-sync-methods-and-mappings}

연결에서 페이지와 Jira 작업 항목 간에 각 필드가 동기화되는 방식을 선택하고 해당 값을 매핑합니다.

- **Status**: 각 페이지 상태(**Triggered**, **Acknowledged**, **Resolved**)를 **Open**, **In Progress**, **Done**와 같은 Jira 상태에 매핑합니다.
- **Priority**: 각 페이지의 긴급도(**High**, **Low**)를 **Highest**, **Low**와 같은 Jira 우선순위에 매핑합니다.
- **Comments**: 페이지와 Jira 작업 항목 간에 코멘트를 동기화합니다.

완료되면 연결을 저장합니다.

### 라우팅 규칙에 Jira 대상 추가 {#add-a-jira-target-to-a-routing-rule}

연결을 생성한 후 팀의 [라우팅 규칙][4]에 Jira 대상을 추가합니다.

1. [**On-Call > Teams**][5]로 이동하여 팀을 선택합니다.
2. **Page Routing** 섹션을 찾아 **Edit**을 클릭합니다.
3. 라우팅 규칙을 추가하거나 편집합니다.
4. **Configure targets**에서 **Add**를 클릭하고 **Jira work item**을 선택한 다음 사용할 연결을 선택합니다.
5. 라우팅 규칙을 저장합니다.

규칙이 경보와 일치하면 Datadog은 페이지와 Jira 작업 항목을 동시에 생성합니다. 작업 항목은 연결 설정에 따라 페이지와 동기화된 상태를 유지합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/permissions/#on-call
[2]: /ko/integrations/jira/
[3]: https://app.datadoghq.com/on-call/settings/integrations
[4]: /ko/incident_response/on-call/routing_rules/
[5]: https://app.datadoghq.com/on-call/teams
[6]: https://app.datadoghq.com/integrations/jira
[7]: /ko/integrations/jira/#configure-a-jira-webhook