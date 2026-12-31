---
description: Fleet Automation을 사용하여 대규모로 Agent 태그를 원격으로 추가, 제거 및 교체하세요.
further_reading:
- link: /getting_started/tagging
  tag: 설명서
  text: 태그 시작하기
title: 태그 수정
---
[Fleet Automation][1]은 Agent의 [태그][2]를 원격으로 추가, 제거 및 교체할 수 있습니다. 호스트 또는 태그별로 대상 Agent를 선택하고, 태그 변경 사항을 지정한 다음, Fleet Automation이 전체 플릿에 변경 사항을 적용하기 전에 배포를 미리 봅니다.

## 전제 조건 {#prerequisites}

- Agent 버전 7.82 이상. Agent를 업그레이드하려면 [Agent 업그레이드][4]를 참조하세요.
- Linux VM(설치 스크립트 또는 Ansible Datadog Role을 사용하여 설치됨) 또는 Windows VM.
- 조직과 Agent가 사용하는 API 키에 대해 [Remote Configuration][3]이 활성화되어 있음. 둘 다 기본적으로 활성화되어 있습니다.

## 여러 Agent에서 태그 수정 {#modify-tags-across-multiple-agents}

각 호스트에서 Agent 구성을 수동으로 편집하지 않고도 여러 Agent의 태그를 한 번에 수정하여 전체 플릿에서 태그를 지정하는 방식을 바로잡고 표준화하세요.

배포에 여러 태그 규칙이 있는 경우 Fleet Automation은 위에서 아래로 순서대로 적용합니다. 나중에 적용되는 규칙은 이전 규칙의 결과에 따라 작동할 수 있습니다. 예를 들어, {{< ui >}}Replace Tags{{< /ui >}} 규칙은 {{< ui >}}Add Tags{{< /ui >}}가 추가한 태그를 변경하거나 이전 {{< ui >}}Replace Tags{{< /ui >}} 규칙이 변경한 태그를 변경할 수 있습니다.

1. Fleet Automation에서 [{{< ui >}}Configuration{{< /ui >}}][1] 탭을 열고 {{< ui >}}Modify Tags{{< /ui >}}를 선택합니다.
1. 구성의 범위를 대상 Agent로 지정합니다. 호스트 정보 또는 태그를 기준으로 필터링하여 특정 그룹을 대상으로 지정합니다.
1. 추가, 제거 또는 교체할 태그를 선택합니다.

    - {{< ui >}}Add Tags{{< /ui >}}: `managed_by:fleet`와 같이 추가할 태그를 입력합니다. 공백을 사용하여 여러 태그를 구분합니다.
    - {{< ui >}}Remove Tags{{< /ui >}}: 제거할 태그를 입력합니다. 입력하면 드롭다운에 제안된 태그가 나타납니다. 공백을 사용하여 여러 태그를 구분합니다.
    - {{< ui >}}Replace Tags{{< /ui >}}: {{< ui >}}Old tag{{< /ui >}} 필드에 기존 태그를 지정한 다음, 이를 대체할 {{< ui >}}New tag{{< /ui >}}를 입력합니다.

      기본적으로 기존 태그는 일반 텍스트로 비교하여 일치 여부를 확인합니다. 정규식을 사용하여 태그를 일치시키려면 {{< ui >}}.*{{< /ui >}} 버튼을 클릭하세요.

      정규식에서는 `(...)` 또는 `(?<name>...)`을 사용하여 캡처 그룹을 정의하고, {{< ui >}}New tag{{< /ui >}} 필드에서 `${index}` 또는 `${name}`를 사용하여 참조하세요. 예를 들어, `team:` 태그의 값을 유지하면서 이름을 `owner:`로 바꾸려면 이전 태그로 `team:(.*)`을, 새 태그로 `owner:${1}`를 입력하세요.

    {{< img src="agent/fleet_automation/fa_modify_tags.png" alt="추가할 태그와 env:p.*를 env:prod로 바꾸는 정규식 규칙이 포함된 Fleet Automation의 태그 수정 단계" style="width:100%;" >}}

    <div class="alert alert-tip">To check how your changes affect a specific Agent, preview its configuration diff in the <strong>Configuration Summary</strong> panel.</div>

1. 배포 계획을 검토합니다. Fleet Automation은 영향을 받는 각 Agent에 대한 구성 차이를 생성하므로 정확한 변경 사항을 확인할 수 있습니다.
1. {{< ui >}}Deploy Configuration{{< /ui >}}을 클릭하여 배포를 시작합니다. [Deployments 페이지][5]에서 진행 상황을 추적하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: /ko/getting_started/tagging/
[3]: /ko/agent/guide/setup_remote_config
[4]: /ko/agent/fleet_automation/upgrade_agents/
[5]: https://app.datadoghq.com/fleet/deployments