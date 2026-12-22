---
aliases:
- /ko/bits_ai/ai_credits/
description: AI 크레딧의 작동 방식, 이를 사용하는 제품, 가격 모델, 그리고 조직의 사용량을 관리하는 방법을 이해하세요.
further_reading:
- link: /account_management/billing/ai_credit_limits/
  tag: 설명서
  text: AI 크레딧 한도
- link: /bits_ai/bits_chat/
  tag: 설명서
  text: Bits Chat
- link: /bits_ai/bits_code/
  tag: 설명서
  text: Bits Code
- link: /bits_ai/bits_investigation/
  tag: 설명서
  text: Bits Investigation
- link: /actions/agents/
  tag: 설명서
  text: Bits Agent Builder
- link: /bits_ai/bits_remediation/
  tag: 설명서
  text: Bits Remediation
- link: /synthetics/bits_testing/
  tag: 설명서
  text: Bits Testing
title: AI 크레딧
---
## 개요 {#overview}

AI 크레딧은 Datadog이 AI 제품의 사용량을 측정하고 청구하는 방식입니다. AI 크레딧 1개는 Datadog AI 제품이 수행하는 지능형 작업 단위를 나타냅니다.

이 페이지를 사용하여 어떤 제품이 AI 크레딧을 소비하는지, 가격 책정 방식, 사용량 추적 방법, 그리고 조직의 액세스 제어 방법을 이해하세요.

## AI 크레딧으로 청구되는 AI 제품 {#ai-products-billed-in-ai-credits}

다음 제품은 AI 크레딧을 소비합니다.

| 제품 | 기능 |
|---|---|
| [Bits Chat][1] | 자연어로 텔레메트리를 검색·분석하고, 대시보드와 노트북을 생성하며, 모니터를 검사합니다. |
| [Bits Investigation][3] | 알림을 자동으로 조사하고, 텔레메트리를 상관 분석하며, 근본 원인을 파악하고, 영향을 요약하며, 수정 조치를 적용합니다. |
| [Bits Code][2] | AI 지원 코드 생성, 검토 및 디버깅을 통해 Datadog의 컨텍스트를 활용하여 문제를 더 빠르게 해결합니다. |
| [Bits Agent Builder][4] | 인시던트 대응 및 맞춤형 보고와 같은 고가치 워크플로를 자동화하는 맞춤형 AI 에이전트를 구축합니다. |
| [Bits Database Optimization][11] | Bits AI가 식별한 데이터베이스 쿼리 최적화 방안을 검토하고 구현합니다. |
| [Bits Remediation][12] | 가드레일의 통제하에 자동화된 해결 조치를 사용하여 Datadog에서 직접 문제를 해결합니다. |
| [Bits Testing][13] | 애플리케이션을 탐색하여 중요한 사용자 여정을 매핑하고 테스트 적용 범위의 공백을 메우는 Synthetic 테스트를 생성합니다. |

## 가격 {#pricing}

현재 요금은 [Datadog 가격 페이지][5]를 참조하세요. AI 크레딧은 세 가지 가격 등급으로 제공되며, 어떤 조합으로든 사용할 수 있습니다.

| 가격 등급 | 작동 방식 |
|---|---|
| 연간 약정 | 12개월 약정, 매월 청구 크레딧은 월 500개 단위로 구매합니다. |
| 월간 약정 | 월 단위, 연간 약정 없음 크레딧은 월 500개 단위로 구매합니다. |
| 온디맨드 | 약정 없음 실제 사용량을 기준으로 매월 청구됩니다. |

### 결제 주기 {#billing-cycle}

AI 크레딧은 매월 1일 00:00 UTC에 초기화됩니다. 사용하지 않은 약정 크레딧은 다음 달로 이월되지 않습니다.

### 초과 사용량 {#overages}

사용량이 월간 약정을 초과하면 추가 크레딧이 온디맨드 요율로 자동 청구됩니다.

## 관리자 제어 {#admin-controls}

사용량 추적 및 제품 액세스는 [**Plan & Usage > AI Credits**][6]에서 관리됩니다. 여기에서 관리자는 다음을 수행할 수 있습니다.

- **사용량 조회**: AI 제품별로 분류된 당월 크레딧 사용량을 확인합니다.
- **AI 크레딧 기반 AI 제품 활성화 또는 비활성화**: 조직 수준의 단일 토글로 AI 크레딧 기반의 모든 AI 제품을 제어합니다. 비활성화된 경우, 사용자는 제품 화면을 보고 과거 결과를 조회할 수는 있지만 새로운 요청은 차단됩니다.

{{< img src="account_management/billing/view-ai-credit-usage.png" alt="AI Products 토글이 활성화되어 있고 Cost Overview 섹션과 Bits Agent Builder, Bits Chat, Bits Code, Bits Investigations AI 크레딧별 막대 차트가 있는 Usage Overview 섹션이 표시된 AI Credits 페이지" >}}

조직, 역할, 사용자별 또는 서비스 계정 수준에서 AI 크레딧 사용량을 제한하려면 [AI 크레딧 한도][8]를 참조하세요.

Bits Chat에서 {{< ui >}}Turbo{{< /ui >}} 모드 응답은 {{< ui >}}Standard{{< /ui >}} 모드 응답보다 최대 2배 많은 AI 크레딧을 소비할 수 있습니다. Turbo 사용량은 다른 Bits Chat 사용량과 동일한 AI 크레딧 한도에 포함됩니다. Bits Chat 페이지의 [Turbo 모드][14] 섹션을 참조하세요.

### 특정 제품 비활성화 {#disable-specific-products}

모든 AI 크레딧 제품은 Datadog Standard Role에서 기본적으로 활성화되어 있습니다. 특정 제품을 비활성화하려면 사용자 또는 역할별로 다음 권한을 제거하세요.

| 제품 | 권한 |
|---|---|
| [Bits Chat][1] | Bits Chat Access |
| [Bits Investigation][3] | Bits Investigations Write |
| [Bits Code][2] | Bits Code Write |
| [Bits Agent Builder][4] | Bits Agent Builder Write, Bits Agent Builder Run |
| [Bits Testing][13] | Synthetics Write\* |

\***참고**: Synthetics Write 권한을 제거하면 사용자가 Synthetic 테스트를 생성, 편집 또는 삭제할 수 없습니다.

권한을 관리하려면 [**Organization Settings > Roles**][7]로 이동하여 역할을 선택하고 관련 권한을 켜거나 끄세요.

## 청구 데이터 보강 {#billing-enrichment}

청구 데이터 보강은 사용자 이메일 주소를 조인 키로 사용하여 [참조 표][9]에서 사용자의 AI 크레딧 사용량에 태그를 추가합니다. 예를 들어 `vp_name` 또는 `director_name`과 같은 태그를 추가하여 조직 구조별 AI 크레딧 사용량을 분석할 수 있습니다.

청구 데이터 보강을 설정하려면 다음 단계를 따르세요.

1. 사용자 이메일 주소 열과 태그로 노출하려는 다른 열이 포함된 [참조 표][9]를 만듭니다.
2. [**Bits AI > AI Credits Management > Billing Enrichment**][10]에서 **Enable billing enrichment**를 켭니다.
3. **Reference table**, Datadog이 조인에 사용할 **Email matching column**, 태그로 노출할 **Enrichment columns**를 선택합니다. 모든 열을 포함하려면 보강 열을 비워 둡니다.

청구 데이터 보강을 활성화한 후 Datadog이 처리하는 사용량에 참조 표의 태그가 추가됩니다. 그 전에 기록된 사용량에는 보강 데이터가 추가되지 않습니다.

## 사용량 모니터링 {#monitor-usage}

| 제품 | 메트릭 | 설명 |
|---|---|---|
| [Bits Chat][1] | `datadog.estimated_usage.bits_chat.ai_credits` | Bits Chat에서 소비한 AI 크레딧 |
| [Bits Investigation][3] | `datadog.estimated_usage.bits_investigation.ai_credits` | Bits Investigation에서 소비한 AI 크레딧 |
| [Bits Code][2] | `datadog.estimated_usage.bits_code.ai_credits` | Bits Code에서 소비한 AI 크레딧 |
| [Bits Agent Builder][4] | `datadog.estimated_usage.bits_agent_builder.ai_credits` | Bits Agent Builder에서 소비한 AI 크레딧 |
| [Bits Testing][13] | `datadog.estimated_usage.bits_testing.ai_credits` | Bits Testing에서 소비한 AI 크레딧 |

각 메트릭은 하나의 제품을 다루며, [**AI Credits Management**][10] 페이지에는 모든 제품의 합계가 표시됩니다. 이 메트릭은 추정치입니다. 청구된 사용량은 [**Plan & Usage > AI Credits**][6]에서 확인하세요.

**참고:** AI Credits Management 페이지에는 현재 로그인한 조직의 사용량만 표시됩니다. 상위 조직에서는 `datadog.estimated_usage.*.ai_credits` 메트릭에 하위 조직의 사용량도 포함되며, 해당 사용량에는 `child_org_name` 태그가 지정됩니다. 현재 조직의 메트릭 사용량만 확인하려면 `child_org_name:self` 조건으로 메트릭을 필터링하세요.

## 이용 가능 여부 {#availability}

AI 크레딧은 다음을 제외한 모든 Datadog 고객이 사용할 수 있습니다.

- **FedRAMP** 고객(AI 크레딧 제품이 지원되지 않음)
- 계정 팀을 통해 AI 기능을 명시적으로 거부한 고객

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_chat/
[2]: /ko/bits_ai/bits_code/
[3]: /ko/bits_ai/bits_investigation/
[4]: /ko/actions/agents/
[5]: https://www.datadoghq.com/pricing/?site=us&product=ai-credits#products
[6]: https://app.datadoghq.com/billing/ai-credits
[7]: https://app.datadoghq.com/account/login?next=%2Forganization-settings%2Froles
[8]: /ko/account_management/billing/ai_credit_limits/
[9]: /ko/reference_tables/
[10]: https://app.datadoghq.com/bits-ai/ai-credits-management
[11]: /ko/database_monitoring/bits_database_optimization/
[12]: /ko/bits_ai/bits_remediation/
[13]: /ko/synthetics/bits_testing/
[14]: /ko/bits_ai/bits_chat/#turbo-mode