---
description: Bits AI가 조직에 대해 아는 내용, 도구와 통합되는 방식, 팀에서 사용하는 방식을 구성하세요.
further_reading:
- link: /bits_ai/
  tag: 설명서
  text: Bits AI 개요
- link: /account_management/billing/ai_credits/
  tag: 설명서
  text: AI 크레딧
title: Bits AI 설정
---
## 개요 {#overview}

Bits AI 설정을 사용하여 Bits가 조직에 대해 아는 내용, Bits가 도구에 연결되는 방식, 팀에서 Bits를 사용하는 방식을 제어하세요.

Bits AI 설정을 열려면 [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][16]으로 이동하세요. 특정 설정을 찾으려면 검색 창을 사용하세요.

현재 청구 기간의 AI 크레딧 사용량을 확인하려면 설정 메뉴에서 {{< ui >}}My Bits Usage{{< /ui >}}를 확인하세요.

## 지식 설정 {#knowledge-settings}

지식 설정을 통해 Bits에 조직에 대한 컨텍스트를 제공하면 Bits가 조직의 용어를 사용하고, 규칙을 따르며, 과거 작업에서 학습할 수 있습니다.

### Bits.md {#bitsmd}

Bits.md는 Bits에 사용자 환경에 대한 구조화된 컨텍스트를 제공하는 마크다운 파일입니다. 태그를 지정하는 규칙, 아키텍처 패턴, 용어집 용어, 조사 모범 사례 등 팀별 지식을 추가하는 데 사용하세요. [Integrations](#integrations)에서 연결한 외부 MCP 서버를 사용할 시기를 Bits에 알릴 수도 있습니다. 이 컨텍스트는 Bits가 더 정확한 쿼리를 구성하고 팀에서 사용하는 것과 동일한 용어를 사용하도록 돕습니다.

Bits.md는 다음 두 가지 수준으로 설정할 수 있습니다:

- **사용자 수준 기본 설정**: 언어 기본 설정과 같이 Bits가 사용자에게 응답하는 방식을 조정하는 개인 지침입니다.
- **조직 수준 기본 설정**: 시스템 고유의 컨텍스트와 같이 조직 전체에 적용되는 지침입니다.

Bits.md는 [Bits Chat][9] 및 [Bits Investigation][10]에만 적용됩니다. 각 수준에 대해 지침을 조사, Chat 또는 둘 다에 적용할지 선택하세요. Bits는 Bits.md를 작성하거나 개선하는 데 도움을 줄 수도 있습니다.

자세한 내용은 [Bits.md][1]를 참조하세요.

### 스킬 {#skills}

스킬은 Bits 및 기타 AI 에이전트를 위한 재사용 가능한 도메인 지식 및 지침입니다. 스킬을 사용하면 에이전트에게 작업별 컨텍스트를 제공할 수 있으므로 각 프롬프트에서 동일한 정보를 반복할 필요가 없습니다. 예를 들어, 인시던트 대응 프로세스나 서비스 소유권 규칙을 설명하는 스킬을 만드세요.

자세한 내용은 [Skills Library][2]를 참조하세요.

### 메모리 {#memories}

Bits Investigation은 사용자의 피드백을 통해 학습하여 향후 조사를 개선합니다. Bits는 관련 메모리를 선택하여 과거의 수정 사항을 적용하고, 효과적인 쿼리를 재사용하며, 조사 단계의 우선순위를 지정합니다.

자세한 내용은 [Feedback and memories][3]을 참조하세요.

## 관리 설정 {#administration-settings}

관리 설정은 Bits가 도구에 연결되는 방식과 Bits가 수행할 수 있는 작업을 제어합니다.

### Integrations {#integrations}

Integrations는 Bits Investigation을 관찰 가능성 데이터 및 소스 코드에 연결합니다. 사용자 지정 및 기본 제공 MCP 통합을 연결할 수도 있습니다.

자세한 내용은 [Integrations and Settings][4]을 참조하세요.

### 안전 장치{#guardrails}

가드레일은 조사가 끝난 후 Bits가 인프라에서 수행할 수 있는 수정 작업을 제어하는 규칙입니다. 각 가드레일은 해당 범위와 일치하는 특정 작업 및 리소스에 적용됩니다. 예를 들어, 체크아웃 팀의 누군가가 작업을 승인한 후 Bits가 `service:checkout`에 대한 배포를 롤백하도록 허용하는 가드레일을 만들 수 있습니다.

자세한 내용은 [Bits Guardrails][5]을 참조하세요.

### 작업 기록 {#action-history}

작업 기록은 Bits가 수행한 모든 작업에 대한 감사 가능한 기록입니다. 각 작업에 대해 실행 세부 정보, 해당 작업에 적용된 가드레일, 그리고 해당 작업으로 이어진 조사를 확인할 수 있습니다.

자세한 내용은 [작업 기록 검토][15]를 참조하세요.

### 크레딧 사용량 {#credit-usage}

크레딧 사용량 설정을 사용하여 조직의 AI 크레딧 사용량을 추적하고 관리하세요. AI 크레딧은 Bits Chat, Bits Investigation, Bits Code, Bits Agent Builder 및 Bits Database Optimization에서 공유됩니다.

[크레딧 사용량 설정][17]에서 다음을 수행할 수 있습니다.

- **사용량 보기**: 사용자, 팀, 자율 에이전트 및 Bits 제품별로 현재 청구 기간의 [AI 크레딧][6] 사용 내역을 확인하세요. 사람이 아닌 주체로부터 발생하는 사용량은 {{< ui >}}Autonomous Agents{{< /ui >}}에 포함됩니다. 예를 들어 자동으로 트리거되는 조사는 자율 에이전트 사용량에 포함됩니다.
- **제한 설정**: 조직, 역할, 개별 사용자 및 서비스 계정에 대한 월간 AI 크레딧 제한을 설정하세요. 제한을 설정하려면 `billing_edit` 권한이 필요합니다. 자세한 내용은 [AI 크레딧 제한][12]을 참조하세요.
- **청구 데이터 보강**: [{{< ui >}}Billing enrichment{{< /ui >}}][18]을 사용하여 AI 크레딧 사용 데이터에 태그를 추가하세요. 예를 들어 팀 또는 비용 센터 태그를 추가하세요. 자세한 내용은 [청구 보강][13]을 참조하세요.

사용자가 제한에 도달하기 전에 알림을 받으려면 AI 크레딧 사용량 메트릭에 대한 메트릭 모니터를 만드세요. 자세한 내용은 [사용량 모니터링][14]을 참조하세요.

### 레거시 모니터 조사 {#legacy-monitor-investigations}

이전에 개별적으로 자동 조사를 활성화한 모니터를 관리할 때만 [{{< ui >}}Legacy Monitor Investigations{{< /ui >}}][19]를 사용하세요. 하나 이상의 모니터에 대해 새로운 자동 조사를 설정하려면 [Autonomous Ops 범위 만들기][20]를 참조하여 범위를 만드세요.

{{< ui >}}Open Monitor Management{{< /ui >}}을 클릭하여 기존 자동 조사를 확인하거나 끄세요. 이러한 조사는 사용자가 비활성화할 때까지 활성 상태로 유지됩니다. 이 페이지에서는 추가 모니터에 대한 자동 조사를 활성화할 수 없습니다.

이러한 모니터의 경우, 모니터가 경보 상태로 전환되면 자동 조사가 시작됩니다. 경고 또는 데이터 없음 상태로의 전환, [재알림](/monitors/notify/#renotify) 및 테스트 알림은 자동 조사를 트리거하지 않습니다.

### 고급 {#advanced}

고급 설정을 사용하여 Bits Investigation에 대한 속도 제한을 설정하세요. 자세한 내용은 [속도 제한 구성][8]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_investigation/knowledge_sources/#bitsmd
[2]: /ko/bits_ai/skills_library/
[3]: /ko/bits_ai/bits_investigation/knowledge_sources/#feedback-and-memories
[4]: /ko/bits_ai/bits_investigation/configure/
[5]: /ko/bits_ai/bits_remediation/guardrails/
[6]: /ko/account_management/billing/ai_credits/
[8]: /ko/bits_ai/bits_investigation/configure/#configure-rate-limits
[9]: /ko/bits_ai/bits_chat/
[10]: /ko/bits_ai/bits_investigation/
[12]: /ko/account_management/billing/ai_credit_limits/
[13]: /ko/account_management/billing/ai_credits/#billing-enrichment
[14]: /ko/account_management/billing/ai_credits/#monitor-usage
[15]: /ko/bits_ai/bits_remediation/#review-action-history
[16]: https://app.datadoghq.com/bits/settings
[17]: https://app.datadoghq.com/bits/settings/usage
[18]: https://app.datadoghq.com/bits/settings/usage?tab=enrichment
[19]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
[20]: /ko/bits_ai/bits_autonomous_operations/#create-a-scope