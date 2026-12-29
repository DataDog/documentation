---
description: 노이즈가 많은 규칙을 조정하고, 완화 조치를 실행하며, 사용자 지정 완화 워크플로를 사용하여 Bits Security Analyst
  조사에 대응하세요.
further_reading:
- link: /bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
  tag: Documentation
  text: 완화 조치를 위한 서비스 연결
- link: /security/suppressions
  tag: Documentation
  text: 억제
title: Bits Security Analyst로 대응
---
## Overview {#overview}

Bits Security Analyst가 판정에 도달하면 조사의 **Suggested Next Steps** 섹션에서 대응 방법을 제안합니다. 신호에 따라 Bits는 다음을 제안할 수 있습니다:

- [노이즈가 많은 규칙 조정](#tune-noisy-rules): 규칙이 반복적으로 무해한 신호를 생성할 때.
- [완화 조치 실행](#run-mitigation-actions): 신호가 의심스럽거나 악성일 때.
팀에서 정의한 - [사용자 지정 완화 워크플로 실행](#use-custom-mitigation-workflows): 판정과 신호가 해당 워크플로의 트리거와 일치할 때.

## 노이즈가 많은 규칙 조정 {#tune-noisy-rules}

탐지 규칙으로 무해한 조사가 반복적으로 생성되면 Bits는 해당 규칙에 대한 억제를 권장합니다. 각 권장 사항은 일치하는 패턴, 그 이면의 추론, 그리고 억제가 다루었을 과거 신호의 수를 보여줍니다.

{{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="변경할 내용과 이유가 명시된 두 가지 억제 제안이 표시되고 각각에 Create Suppression 버튼이 있는 조사의 규칙 조정 권장 사항 섹션" style="width:100%;" >}}

### 규칙 조정 권장 사항 적용 {#apply-a-rule-tuning-recommendation}

1. 조사 내에서 **Suggested Next Steps**로 이동하세요.
1. 일치하는 패턴과 억제가 적용되었을 신호를 포함하여 권장 사항을 검토하세요.
1. **+ Create Suppression**을 클릭하세요. 권장 사항에 따라 억제 설정이 미리 입력된 창이 열립니다.
1. (선택 사항) 억제를 저장하기 전에 편집하세요.
1. 억제를 저장하세요.

### 규칙 조정 임계값 설정 {#set-the-rule-tuning-threshold}

규칙 조정 임계값은 Bits가 억제를 제안하기 전에 해당 억제가 규칙의 전체 신호 중 얼마나 많은 신호를 필터링해야 하는지 설정합니다. 기본적으로 Bits는 지난 30일 동안 규칙 신호의 최소 5%이자 최소 5개의 신호를 필터링하는 경우 규칙 억제를 제안합니다.

1. Datadog에서 **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][3]으로 이동하세요.
1. **Rule Tuning Threshold**에서 **Minimum signals filtered**를 선택하세요.
   - **Default**: 5% 이상
   - **Moderate**: 10% 이상
   - **Significant**: 25% 이상
   - **Major**: 50% 이상
   - **Custom**: 직접 백분율 설정
1. **Save**를 클릭합니다.

## 완화 조치 실행 {#run-mitigation-actions}

신호가 의심스럽거나 악성인 경우 Bits는 최종 사용자가 조사 패널에서 검토하고 실행할 수 있도록 완화 또는 문제 해결 조치를 표시합니다.

조치를 실행하려면 해당 조치가 실행되는 [서비스를 연결][1]하세요.

### 완화 조치 실행 {#run-a-mitigation-action}

1. 조사 내에서 **Suggested Next Steps**로 이동하세요.
1. 권장 조치와 대상 사용자 또는 IP 주소 등 미리 입력된 세부 정보를 검토하세요.
1. 권장 조치를 실행하려면 해당 버튼을 클릭하세요.
1. 조사에는 조치가 실행되었다는 사실과 실행한 사람 및 시점이 기록됩니다.

## 사용자 지정 완화 워크플로 사용 {#use-custom-mitigation-workflows}

완화 워크플로를 사용하면 자체 [Workflow Automation][2] 워크플로를 Bits Security Analyst로 가져올 수 있습니다. 조사의 판정과 신호가 워크플로의 트리거와 일치하면 Bits는 조사의 **Suggested Next Steps** 섹션에 해당 워크플로를 표시합니다.

완화 워크플로를 관리하려면 **Security** > **Settings** > **Bits Security Analyst** > **Mitigation Workflows**로 이동하세요.

### 완화 워크플로 생성 {#create-a-mitigation-workflow}

1. **Mitigation Workflows** 페이지에서 **New Mitigation Workflow**를 클릭하세요.
1. **Mitigation workflow name** 필드에 이름을 입력하세요.
1. **Trigger** 아래에서 Bits가 워크플로를 제공할 시점을 선택하세요.
   - **Verdict**: 워크플로가 적용되는 판정(예: **Suspicious or malicious**)입니다.
   - **Signals**: **All signals**를 선택하거나, `source:cloudtrail`과 같은 특정 태그가 있는 신호에만 워크플로를 제공하려면 **Matching tags**를 선택하세요.
1. **Workflow** 아래에서 **Clone existing workflow**를 클릭하세요. **Choose existing workflow** 창에서 Security 워크플로 중 하나를 검색하거나 선택하세요. 제안된 워크플로가 목록 상단에 나타납니다. **Copy This Workflow**를 클릭하세요.

   Bits가 Bits Security Analyst 트리거에 워크플로를 복사합니다. 원본 워크플로는 변경되지 않습니다.
1. **Create Mitigation Workflow**을 클릭하세요.

복사본은 원본 워크플로의 액세스 권한을 상속하며, 사용자가 편집자로 추가됩니다. 실행 권한을 관리하려면 [Workflow Automation][2]에서 워크플로를 여세요.

### 완화 워크플로 실행 {#run-a-mitigation-workflow}

1. 판정과 신호가 일치하는 조사를 열고 **Suggested Next Steps**로 이동하세요.
1. 제안된 워크플로를 검토한 다음 **Run**을 클릭하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
[2]: /ko/actions/workflows
[3]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration