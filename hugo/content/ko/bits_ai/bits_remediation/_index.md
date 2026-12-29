---
aliases:
- /ko/bits_ai/bits_ai_sre/remediate_issues/
- /ko/bits_ai/bits_investigation/remediate_issues/
- /ko/bits_ai/bits_ai_sre/take_action/
- /ko/bits_ai/bits_investigation/take_action/
description: Bits가 근본 원인 조사 후 실행 가능한 다음 수정 단계를 제공하는 방법을 알아보세요.
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: 블로그
  text: Bits AI를 통한 프로덕션 문제 자율 탐지 및 해결
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: 블로그
  text: Bits Autonomous Operations를 통한 인프라 문제 자동 해결
site_support_id: bits_remediation
title: Bits Remediation
---
## Bits Remediation 개요 {#overview-of-bits-remediation}

Bits Remediation은 온콜 엔지니어, SRE 및 플랫폼 팀이 [Bits Investigation][1]이 찾아낸 근본 원인에 따라 조치를 취할 수 있도록 돕습니다. 조사 결과에 따라 Bits는 코드 수정을 생성하고, 트리아주 작업을 실행하며, 인프라에 대한 조치를 취할 수 있습니다. 관리자는 Bits가 수행할 수 있는 작업과 이를 승인해야 하는 사람을 관리합니다. 변경 사항을 승인하고 적용한 후, Bits는 해당 문제가 해결되었는지 확인합니다.

예를 들어, Bits는 상승하는 오류율을 결함이 있는 Kubernetes 배포로 추적할 수 있습니다. 조사 결과를 바탕으로 Bits를 사용하여 인시던트를 열고, 배포를 롤백하며, 근본적인 오류를 수정하는 풀 요청을 생성할 수 있습니다. 그 후, Bits는 오류율이 정상으로 돌아왔는지 확인할 수 있습니다.

이 이미지는 제안된 다음 단계가 포함된 Bits Investigation 수정 계획을 보여줍니다.

{{< img src="bits_ai/bits_remediation/remediation_plan.png" alt="다섯 가지 제안된 다음 단계가 포함된 Bits Investigation 수정 계획: 인시던트 선언, Kubernetes 배포 업데이트, Jira 이슈 생성, 코드 수정, 그리고 완료로 표시된 해결 확인. 그 아래에는 모니터가 OK 상태로 돌아온 후 이슈 상태가 Resolved로 표시됩니다." style="width:100%;" >}}

## 자동 코드 수정 {#automatic-code-fixes}

Bits는 [Bits Code][2]와 통합되어 조사에 대한 수정 계획의 일환으로 코드 수정을 생성합니다. Bits Code는 소스 코드 공급자에 연결하여 Datadog이 탐지한 기존 문제를 기반으로 프로덕션에 사용할 수 있는 풀 요청을 생성하고 업데이트하며 반복해서 개선합니다. 이를 통해 코드 관련 근본 원인이 있는 문제를 조사 단계에서 직접 해결할 수 있습니다.

### 자동 코드 수정 활성화 {#enable-automatic-code-fixes}

코드 수정 활성화 방법:

1. [Bits Code 설정][3].
1. (선택 사항) Bits가 대신 풀 요청을 열게 하려면 [auto-push][4]를 활성화하세요. 기본적으로 제안된 수정 사항에서 풀 요청을 생성합니다.

   Bits가 문제에 대한 코드 관련 근본 원인을 파악하면, Bits는 자동으로 제안된 코드 수정을 생성합니다.

### 자동 코드 수정 비활성화 {#disable-automatic-code-fixes}

기본적으로 Bits Code가 구성되면, Bits는 코드 관련 근본 원인이 있는 조사에 대해 자동으로 코드 수정을 생성합니다.

수동 코드 수정 생성 방법:
* [{{< ui >}}Settings{{< /ui >}}][5]에서 자동 코드 수정 생성을 비활성화합니다.

### 코드 수정 검토 및 승인 {#review-and-approve-code-fixes}

조사에서 코드 수정 검토 및 승인 방법:

1. {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Investigations{{< /ui >}}로 이동하여 대상 조사를 엽니다.
1. 조사 내 {{< ui >}}Next Steps{{< /ui >}}에서 제안된 코드 수정을 검토합니다.
   {{< img src="bits_ai/bits_remediation/code_fix.png" alt="변경 사항 요약, login_controller.rb의 diff, 풀 요청 생성 또는 Bits Code에서 세션을 보기 위한 버튼이 포함된 Next Steps의 제안된 코드 수정" style="width:100%;" >}}
1. (선택 사항) 코드 세션 내에서 Bits와 채팅하여 제안된 코드 수정을 업데이트합니다.
1. [auto-push][4]가 비활성화된 경우, 제안된 수정 사항에서 풀 요청을 생성합니다.
1. 준비가 되면 풀 요청을 검토하고 병합합니다.

## 트리아주 작업 {#triage-actions}

조사 중에 Bits는 조사 및 연결된 통합에서 관련 컨텍스트를 가져와 Slack 메시지, 인시던트 설명 및 티켓 메타데이터를 미리 채웁니다. 이는 수동 작업을 줄이고 일관성을 보장하며 응답 시간을 단축합니다.

### 지원되는 트리아주 작업 {#supported-triage-actions}

지원되는 트리아주 작업은 다음과 같습니다.

- Slack 메시지 전송
- Datadog 및 PagerDuty에서 인시던트 생성
- Datadog On-Call을 사용하여 엔지니어 호출
- Datadog Work Management에서 작업 항목 생성
- Jira 티켓 생성

### 트리아주 작업 실행 {#run-triage-actions}

조사에서 트리아주 작업 실행 방법:
1. {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Investigations{{< /ui >}}로 이동하여 대상 조사를 엽니다.
1. 조사 내 {{< ui >}}Next Steps{{< /ui >}}에서 트리아주 작업을 검토하고 실행합니다.

## 인프라 작업 {#infrastructure-actions}

{{< callout url="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities/" >}}
  자율 수정 및 AWS 작업은 미리 보기 상태입니다. <strong>Request Access</strong>를 클릭하여 미리 보기 프로그램에 참여하세요.
{{< /callout >}}

조사 중에 Bits는 Kubernetes 배포 롤백, EC2 인스턴스 재부팅 또는 AWS Lambda 함수 호출과 같이 인프라에 대해 수행할 수정 작업을 권장할 수 있습니다. 인프라 작업은 인프라 관련 근본 원인을 해결하거나 장기적인 수정 작업을 수행하는 동안 문제의 영향을 줄일 수 있습니다. 사용 가능한 작업에 대한 자세한 내용은 [Action Catalog][6]를 참조하세요.

### 수정 모드 {#remediation-modes}

Bits는 인프라 작업에 대해 다음 모드를 지원합니다:

- **수동 권장 사항**: 조사의 {{< ui >}}Next Steps{{< /ui >}} 섹션에서 제안된 명령(예: `kubectl patch` 명령)을 복사하여 사용자 고유의 CLI에서 실행하세요.
- **원클릭 작업**: 조사의 {{< ui >}}Next Steps{{< /ui >}} 섹션에서 {{< ui >}}Approve{{< /ui >}}을 클릭하여 Bits가 조사 컨텍스트에서 직접 제안된 수정 작업을 실행하도록 하세요. Slack 알림을 구성하여 Slack에서 수정 작업을 승인할 수도 있습니다. 원클릭 작업은 Kubernetes 및 AWS(미리 보기) 인프라에서 사용할 수 있습니다. Bits는 [가드레일][9]이 작업 및 해당 작업의 대상인 리소스를 포함하는 경우에만 인프라 작업을 실행할 수 있습니다. 원클릭 인프라 작업을 활성화하는 방법에 대한 자세한 내용은 [Infrastructure 작업][7]을 참조하세요.

  {{< img src="bits_ai/bits_remediation/kubernetes_action_approve.png" alt="4개의 프로덕션 클러스터에서 동일한 배포를 패치하는 Kubernetes 수정 권장 단계와 각 패치의 Approve 버튼" style="width:100%;" >}}

- **자율 수정(미리 보기)**: {{< ui >}}Allow{{< /ui >}} [가드레일][9]이 작업 및 해당 작업의 대상인 리소스를 포함하는 경우, Bits는 사람의 승인을 기다리지 않고 스스로 작업을 수행합니다. 가드레일에 Slack 채널이 구성되어 있으면, Bits는 승인 없이 작업을 수행할 때마다 해당 채널에 알림을 게시합니다. 모든 자율 작업은 [Action History][8]에도 기록됩니다.

## 문제가 해결되었는지 검증{#validate-that-issues-are-resolved}

Bits는 수정 작업이 성공적으로 적용되었는지, 그리고 원래 문제가 해결되었는지 검증할 수 있습니다.

{{< img src="bits_ai/bits_remediation/verify_resolution.png" alt="이슈 상태가 Resolved인 완료된 Verify resolution 단계, 모니터가 OK 상태로 돌아왔다는 설명, 기준 수준으로 돌아온 오류율 그래프" style="width:100%;" >}}

문제 해결 여부 검증 방법:
* 대상 조사에서 {{< ui >}}Verify Resolution{{< /ui >}}을 클릭합니다.

작업 실행 직후에 검증하면 수정 전 오류가 여전히 해당 기간 내에 있어 상태가 **Not resolved yet**으로 표시될 수 있습니다. 관련 모니터가 복구될 때까지 기다린 후 {{< ui >}}Check Again{{< /ui >}}을 클릭합니다.

## 작업 기록 검토 {#review-action-history}

Bits Settings의 [{{< ui >}}Action History{{< /ui >}}][8]은 트리아주 작업과 인프라 작업을 포함해 Bits가 수행한 모든 작업을 감사할 수 있는 기록입니다. 작업, 통합 또는 조사별로 목록을 필터링하고 작업을 클릭하면 다음 항목을 확인할 수 있습니다.

- **실행 세부 정보**: 상태, 시작 및 종료 시간, 기간, 사용된 연결.
- **범위 및 정책**: 작업에 적용된 가드레일 및 작업 시작자.
- **원래 조사**: 작업으로 이어진 근본 원인 및 영향과 조사에 대한 링크.

[1]: /ko/bits_ai/bits_investigation/
[2]: /ko/bits_ai/bits_code/
[3]: /ko/bits_ai/bits_code/setup/
[4]: /ko/bits_ai/bits_code/setup/#enable-auto-push
[5]: https://app.datadoghq.com/bits/settings/integrations
[6]: /ko/actions/actions_catalog/
[7]: /ko/bits_ai/bits_remediation/infrastructure_actions/
[8]: https://app.datadoghq.com/bits/settings/action-history
[9]: /ko/bits_ai/bits_remediation/guardrails/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}