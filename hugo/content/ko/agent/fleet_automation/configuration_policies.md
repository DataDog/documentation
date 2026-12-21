---
description: 원하는 Agent 구성을 한 번 정의하고 Fleet Automation 구성 정책을 사용하여 전체 플릿을 해당 구성에 맞게
  유지하세요.
further_reading:
- link: /agent/fleet_automation/
  tag: 설명서
  text: Fleet Automation
- link: /agent/fleet_automation/configure_agents/
  tag: 설명서
  text: Agent 구성
- link: /agent/fleet_automation/modify_tags/
  tag: 설명서
  text: 태그 수정
title: 구성 정책
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
구성 정책은 프리뷰 단계입니다. 액세스를 요청하려면 고객 성공 매니저 또는 <a href="/help/">Datadog 지원팀</a>에 문의하세요.
{{< /callout >}}

원하는 Agent 구성을 한 번 정의하고 모든 Agent 또는 호스트 정보나 태그로 필터링한 하위 집합에 적용하세요. Fleet Automation은 일정에 따라 정책을 다시 적용하고 정책에서 벗어난 Agent를 보고합니다.

## 구성 정책이란 무엇인가요? {#what-is-a-configuration-policy}

Fleet Automation {{< ui >}}Configuration{{< /ui >}} 탭에서 변경하면 Fleet Automation은 해당 변경 사항을 일회성 배포로 한 번 적용하며, 이후 호스트에서 이루어진 변경 사항은 바로잡지 않습니다. _구성 정책_을 사용하여 원하는 구성을 정의하고 이를 유지하세요. Fleet Automation은 나중에 범위에 포함되는 Agent를 포함하여 일치하는 Agent에 매시간 정책을 다시 적용합니다.

정책은 각 Agent의 기존 로컬 구성에 추가됩니다. 정책 설정이 로컬 설정과 충돌하는 경우 정책 설정이 우선합니다.

## 전제 조건 {#prerequisites}

- 조직과 Agent가 사용하는 API 키에 대해 [Remote Configuration][6]이 활성화되어 있음. 둘 다 기본적으로 활성화되어 있습니다.
- Agent 버전 7.86.0 이상. Agent를 업그레이드하려면 [Agent 업그레이드][8]를 참조하세요.
- Linux VM(설치 스크립트 또는 Ansible Datadog Role을 사용하여 설치됨) 또는 Windows VM.
- `Agent Configuration Management` 권한.

구성 정책은 Kubernetes의 Agent를 지원하지 않습니다.

## 구성 정책 만들기{#create-a-configuration-policy}

1. Fleet Automation에서 [{{< ui >}}Configuration{{< /ui >}}][1] 탭으로 이동한 다음 {{< ui >}}Configuration Policies{{< /ui >}} 섹션에서 {{< ui >}}Create Policy{{< /ui >}}을 클릭합니다.
1. 정책 이름을 입력하고 필요한 경우 설명을 추가합니다.
1. 구성의 범위를 대상 Agent로 지정합니다. 호스트 정보 또는 태그를 기준으로 필터링하여 특정 그룹을 대상으로 지정합니다. 범위를 추가하지 않으면 정책이 모든 적격 Agent에 적용됩니다.
1. 하나 이상의 구성 유형을 선택합니다. 선택하는 각 유형은 워크플로에 자체 단계를 추가합니다. 각 유형에 대한 지침은 다음을 참조하세요.

    - {{< ui >}}Datadog Products{{< /ui >}}: [Agent 구성][2]
    - {{< ui >}}Agent Integrations{{< /ui >}}: [Agent Integrations 구성][3]
    - {{< ui >}}Custom Logs{{< /ui >}}: [사용자 지정 로그 설정][4]
    - {{< ui >}}Modify Tags{{< /ui >}}: [태그 수정][5]

1. 모든 구성을 설정한 후 정책을 검토합니다. {{< ui >}}Policy status{{< /ui >}}을 선택합니다.

    - {{< ui >}}Enabled{{< /ui >}}: 일치하는 Agent에 즉시 배포한 다음, 매시간 새로운 Agent나 구성이 원래 상태에서 벗어난 Agent가 있는지 확인합니다. {{< ui >}}Save and Enable{{< /ui >}}를 클릭합니다.
    - {{< ui >}}Disabled{{< /ui >}}: 정책을 배포하지 않고 저장합니다. {{< ui >}}Save as Disabled{{< /ui >}}를 클릭합니다. 나중에 정책을 활성화하려면 정책 목록에서 {{< ui >}}Enable Policy{{< /ui >}}을 사용합니다.

## 정책 보기 {#view-policies}

Fleet Automation의 [{{< ui >}}Configuration{{< /ui >}}][1] 탭에서 모든 구성 정책을 확인합니다.

{{< img src="agent/fleet_automation/configuration_policies_list.png" alt="5개의 정책이 표시되는 Fleet Automation의 구성 정책 목록입니다. 각 정책에는 상태, 이름, 마지막 실행 시간, 구성 내용 요약, 그리고 Agent 수와 해당 Agent를 타겟팅하는 태그를 보여주는 범위가 있습니다. 4개의 정책은 활성화되어 있고 1개는 비활성화되어 있습니다." style="width:100%;" >}}

정책 이름 오른쪽에 있는 점 3개 메뉴를 클릭하여 정책을 활성화 또는 비활성화하거나 편집, 복제 또는 삭제합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: /ko/agent/fleet_automation/configure_agents/
[3]: /ko/agent/fleet_automation/configure_integrations/
[4]: /ko/agent/fleet_automation/configure_logs/
[5]: /ko/agent/fleet_automation/modify_tags/
[6]: /ko/agent/guide/setup_remote_config
[8]: /ko/agent/fleet_automation/upgrade_agents/