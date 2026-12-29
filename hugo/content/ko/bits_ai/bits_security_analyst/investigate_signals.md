---
description: 평결, 증거, 조사 단계, 사용자 연락을 포함하여 Cloud SIEM 신호에 대한 Bits Security Analyst 조사를
  검토하세요.
further_reading:
- link: /bits_ai/bits_security_analyst/respond
  tag: Documentation
  text: Bits Security Analyst로 대응
- link: /bits_ai/bits_security_analyst/knowledge_sources
  tag: Documentation
  text: 지식 소스
title: Bits Security Analyst로 조사
---
## Bits의 조사 방식 {#how-bits-investigates}

Bits Security Analyst의 조사는 자율적입니다. Bits Security Analyst에 대해 탐지 규칙이 활성화되면, Bits는 해당 규칙이 생성하는 각 적격 신호를 조사합니다. 보안 신호, 로그 및 연결된 타사 소스를 쿼리하고, 결과를 추론하며, 다음 평결 중 하나를 권장합니다.

- Benign
- Suspicious
- Malicious

Bits는 조사 중에 [지식 소스][1]를 적용하므로, 그 추론은 조직의 정책 및 환경을 반영합니다. 기본적으로 Bits는 중간 심각도 이상의 신호를 조사합니다. Bits가 조사할 규칙과 심각도를 변경하려면 [Bits Security Analyst 설정][2]을 참조하세요.

## 조사 찾기 {#find-investigations}

[Cloud SIEM Signals Explorer][3]에서 **Bits Security Analyst** 탭을 클릭하여 Bits가 조사한 신호만 표시합니다. **Severity** 열에서 Bits AI 상태는 Bits가 신호를 **Benign**, **Suspicious** 또는 **Malicious**로 표시할 때까지 **Investigating**으로 표시됩니다.

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="Bits Security Analyst 탭의 Cloud SIEM 신호 탐색기" style="width:100%;" >}}

Cloud SIEM 알림을 사용하여 [알림 플랫폼][8]으로 새 신호 경고를 보낼 때, Bits는 해당 알림을 결론 및 전체 조사에 대한 링크로 자동 업데이트합니다. 조사가 완료될 때 알림을 받으려면 [완료된 조사에 대한 알림 받기](#get-notifications-for-completed-investigations)를 참조하십시오.

## 조사 검토 {#review-an-investigation}

Bits 조사가 포함된 행을 클릭하면 **Bits AI Investigation** 사이드 패널이 열립니다. 사이드 패널에는 다음이 표시됩니다.

- **Conclusion**: 평결과 Bits가 평결을 도출하는 데 사용한 주요 증거입니다.
  {{< img src="bits_ai/bits_security_analyst_example_conclusion.png" alt="'AWS IAM AdministratorAccess 정책이 사용자에게 적용됨'이라는 제목의 Bits Security Analyst 예시 탐지. 정상으로 평가되었습니다." style="width:100%;" >}}
- **Suggested next steps**: 규칙 조정이나 완화 조치 등 신호에 대응하기 위한 권장 사항입니다. 자세한 내용은 [Bits Security Analyst로 대응][5]을 참조하십시오.
  {{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="조사의 Rule Tuning Recommendations 섹션에는 변경할 내용과 이유가 명시된 억제 제안 두 가지가 있으며, 각 제안에는 Create Suppression 버튼이 있습니다." style="width:100%;" >}}
- **Investigative steps**: Bits가 실행한 각 데이터 쿼리와 그 결과, 전체 쿼리로 연결되는 링크, 각 단계의 분석입니다. Bits가 상황별 컨텍스트나 기술을 적용한 경우, 상단의 **Organization context** 섹션에 해당 항목이 나열됩니다. 자세한 내용은 [Bits가 조사에서 지식을 사용하는 경우 조회][7]를 참조하십시오.
  {{< img src="bits_ai/bits_security_analyst_example_investigative_steps_01.png" alt="조사의 Investigative Steps 섹션에는 사용자의 GitHub 복제 활동에 대해 Bits가 답변한 질문과 각 결과의 요약 및 근거가 된 쿼리가 표시됩니다." style="width:100%;" >}}

### 사이드 패널에서 작업 수행 {#take-action-from-the-side-panel}

사이드 패널에서 수행할 수 있는 추가 작업:

- Bits 조사 결과가 미리 채워진 케이스 생성
- SOAR Blueprint로 워크플로 실행
- 인시던트 선언
- 규칙 차단 추가
- 신호 보관, 또는 평소 사용하는 Cloud SIEM 인터페이스로 신호 조회
- Bits에 분석에 대한 피드백 제공

## 사용자 연락 {#user-outreach}

적절한 다음 단계가 관련자에게 문의하는 것일 때, Bits는 신호와 관련된 사용자에게 Slack으로 직접 연락하여 해당 활동을 수행했는지 물어볼 수 있습니다. 예를 들어, 사용자가 평소와 다른 위치에서 로그인하면 Bits는 해당 사용자에게 로그인을 확인하도록 요청할 수 있습니다. Bits는 이 답변을 쿼리한 로그 및 텔레메트리와 함께 조사 증거로 처리합니다.

사용자 연락 기능은 Slack에서 사용할 수 있습니다. Bits는 Datadog 앱을 통해 Slack에서 사용자에게 메시지를 보냅니다.

조사에 표시되는 사용자 연락 내용:

- Bits가 보낸 메시지, 수신자 및 발송 시간.
- 사용자의 회신과 회신이 평결에 미친 영향.
- Bits가 메시지를 보내지 않았거나 사용자가 회신하지 않은 경우, 조사에는 사용자 연락이 완료되지 않은 사실과 그 이유가 표시됩니다.

[사용자 연락 모드][6]에 따라 Bits가 사용자에게 연락하는 두 가지 방식:

- **Manual**: Bits가 사용자 연락을 준비하고, 분석가가 이를 검토하고 승인한 후 메시지를 보냅니다.
- **Automated**: Bits는 허용된 규칙에 대해 자동으로 사용자에게 연락합니다. 분석가는 여전히 모든 규칙에 대해 수동으로 사용자 연락을 시작할 수 있습니다.

사용자 연락 모드를 선택하고 허용된 도메인을 설정하려면 [사용자 연락 구성][6]을 참조하세요.

## 조사가 완료되었을 때 알림 받기 {#get-notifications-for-completed-investigations}

Bits Security Analyst가 조사를 완료했을 때 알림을 받을 수 있도록 보안 알림 규칙을 생성할 수 있습니다. [알림 규칙 생성][4]의 지침을 따르세요. 알림 규칙이 트리거되기 위해 필요한 태그와 속성을 지정할 때 `@workflow.bits_investigator.state:*` 태그를 추가합니다.

## 피드백 제공 {#give-feedback}

조사가 끝나면 사이드 패널의 피드백 컨트롤을 사용하여 Bits의 결론과 증거가 정확했는지 Bits에 알리세요. Bits가 잘못 판단한 경우, 올바른 평결이 무엇이었는지와 그 이유를 알려주세요. 구체적인 피드백이 단순히 등급을 매기는 것보다 더 유용합니다.

피드백은 검토되며 향후 조사에 반영됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_security_analyst/knowledge_sources
[2]: /ko/bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[3]: https://app.datadoghq.com/security/siem/signals
[4]: /ko/security/notifications/rules#create-notification-rules
[5]: /ko/bits_ai/bits_security_analyst/respond
[6]: /ko/bits_ai/bits_security_analyst/configure#configure-user-outreach
[7]: /ko/bits_ai/bits_security_analyst/knowledge_sources#view-when-bits-uses-knowledge-in-an-investigation
[8]: /ko/security/notifications/