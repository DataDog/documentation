---
aliases:
- /ko/security/cloud_security_management/mute_issues
further_reading:
- link: security/default_rules
  tag: 설명서
  text: 기본 제공 보안 탐지 규칙 살펴보기
products:
- icon: cloud-security-management
  name: Cloud Security Misconfigurations
  url: /security/cloud_security_management/misconfigurations/
- icon: cloud-security-management
  name: Cloud Security Identity Risks
  url: /security/cloud_security_management/identity_risks/
- icon: cloud-security-management
  name: Cloud Security Vulnerabilities
  url: /security/cloud_security_management/vulnerabilities/
title: Cloud Security에서 문제 뮤트
---
{{< product-availability >}}

잘못된 구성, 문제 또는 ID 위험이 비즈니스 사용 사례와 일치하지 않거나 이를 알려진 위험으로 받아들이기로 결정하는 경우가 있을 수 있습니다. 이를 무시하려면 영향을 받는 리소스의 기본 잘못된 구성, 문제 또는 ID 위험을 뮤트할 수 있습니다.

예를 들어, Cloud Security Misconfigurations 규칙인 [S3 버킷에 'Block Public Access'가 활성화되어야 함][1]은 S3 버킷에 공개적으로 액세스할 수 있는지 여부를 평가합니다. 공개적으로 공유되어야 하는 정적 자산이 포함된 S3 버킷이 있는 경우, 해당 S3 버킷에 대해 잘못된 구성을 뮤트할 수 있습니다.

**참고**: 잘못된 구성을 뮤트하면 보안 태세 점수 계산에서 제외됩니다.

{{< img src="security/csm/mute_issue-3.png" alt="뮤트 이유와 기간을 지정하는 필드가 있는 Mute Issue 대화 상자" style="width:70%;">}}

1. 리소스의 분류 상태 드롭다운을 찾습니다.
   - 잘못된 구성, ID 위험 또는 취약성 탐색기에서 각 리소스의 **Triage** 열에 드롭다운이 있습니다. 또는 하나 이상의 리소스를 선택한 다음 표시되는 **Set State** 드롭다운을 클릭하여 모든 선택 항목을 한 번에 뮤트할 수 있습니다.
   - 사이드 패널에서 리소스를 볼 때 **Next Steps** 아래에서 드롭다운은 **Triage** 아래에 있습니다.
2. 현재 분류 상태가 포함된 드롭다운을 열고 **Muted**를 클릭합니다. **Mute issue** 창이 열립니다.
3. 뮤트 이유를 선택합니다(예: 오탐, 허용된 위험 또는 수정 대기 중).
4. 필요시 **Description**을 입력합니다.
5. 뮤트 기간을 선택합니다.
6. **Mute**를 클릭합니다. **Mute issue** 창이 닫힙니다.

특정 기준을 충족하는 문제를 자동으로 뮤트하려면 [뮤트 규칙][2]을 참조하세요.

## 문제 뮤트 해제 {#unmute-an-issue}

뮤트된 문제는 지정된 뮤트 기간이 만료되면 자동으로 뮤트 해제됩니다. 문제를 수동으로 뮤트 해제할 수도 있습니다.

1. 리소스의 분류 상태 드롭다운을 찾습니다.
   - 잘못된 구성, ID 위험 또는 취약성 탐색기에서 각 리소스의 **Triage** 열에 드롭다운이 있습니다. 또는 하나 이상의 리소스를 선택한 다음 표시되는 **Set State** 드롭다운을 클릭하여 모든 선택 항목을 한 번에 뮤트 해제할 수 있습니다.
   - 사이드 패널에서 리소스를 볼 때 **Next Steps** 아래에서 드롭다운은 **Triage** 아래에 있습니다.
2. **Muted**를 클릭하여 드롭다운을 연 다음 새 분류 상태를 선택합니다. 선택된 리소스의 분류 상태가 즉시 업데이트됩니다.

## 뮤트된 문제 감사 {#audit-your-muted-issues}

조직의 뮤트된 문제를 보려면 다음 단계를 따르세요.

1. 기본적으로 모든 문제 탐색기에서는 뮤트된 문제가 숨겨집니다. 잘못된 구성 및 ID 위험 문제 탐색기에서 뮤트된 문제를 보려면 검색창에서 `@workflow.triage.status:(open OR in-progress)` 필터를 제거합니다.
1. 사용 중인 문제 탐색기에 따라 문제를 정렬하거나 필터링합니다.
   - 잘못된 구성 문제 탐색기에서 **Muted** 열을 기준으로 정렬합니다.
   - 잘못된 구성 또는 ID 위험 문제 탐색기에서 **Muted** 패싯을 사용하여 문제를 필터링합니다.
   - 취약성 문제 탐색기에서 **Muted** 탭을 클릭합니다.

잘못된 구성에 대한 뮤트 기록을 감사하려면 다음 단계를 따르세요.

1. 잘못된 구성 사이드 패널을 엽니다.
2. 뮤트된 잘못된 구성이 있는 리소스를 선택합니다.
3. **Timeline** 탭을 클릭하여 잘못된 구성의 기록을 시간순으로 봅니다. 뮤트 또는 뮤트 해제 액션 위로 마우스를 가져가면 뮤트 이유, 뮤트 기간, 뮤트한 사람 등 추가 세부 정보를 볼 수 있습니다.

{{< img src="security/csm/muted_finding_timeline-2.png" alt="잘못된 구성이 뮤트된 시점에 대한 세부 정보를 포함하여 잘못된 구성의 기록이 시간순으로 표시된 Timeline 탭" style="width:90%;">}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/default_rules/hkp-p6b-f7w/
[2]: /ko/security/automation_pipelines/mute