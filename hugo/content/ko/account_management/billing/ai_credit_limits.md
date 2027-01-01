---
description: 조직, 역할, 사용자별 또는 서비스 계정 수준에서 월간 AI 크레딧 한도를 설정합니다.
further_reading:
- link: /account_management/billing/ai_credits/
  tag: 설명서
  text: AI 크레딧
title: AI 크레딧 한도
---
## 개요 {#overview}

조직 관리자는 조직, 역할 및 개별 사용자에 대한 AI 크레딧 사용량의 월간 한도를 설정할 수 있습니다. 기본 사용자별 한도가 모든 사용자에게 적용되며, 관리자는 개별 사용자에 대해 이를 재정의할 수 있습니다. 관리자는 개별 서비스 계정에 대한 한도도 설정할 수 있습니다. AI 크레딧은 [Bits Chat][1], [Bits Investigation][2], [Bits Code][3], [Bits Agent Builder][4] 및 [Bits Database Optimization][13]에서 공유됩니다.

## Permissions {#permissions}

AI 크레딧 한도를 조회하고 설정하려면 사용자에게 [`billing_edit` 권한][6]이 필요합니다.

## 한도 설정 위치 {#where-to-set-limits}

AI 크레딧 한도는 [**Bits AI > AI 크레딧 관리**][5]에서 구성됩니다.

## 한도 유형 {#types-of-limits}

다음 유형의 월간 한도를 구성할 수 있습니다.

| 한도 유형 | 설명 |
|---|---|
| 조직 전체 한도 | 해당 월의 조직 전체 AI 크레딧 사용량을 제한합니다. 기본적으로 설정된 조직 전체 한도는 없습니다. |
| 기본 사용자별 한도 | 역할 기반 한도나 재정의가 적용되지 않는 각 사용자의 월간 AI 크레딧 사용량을 제한합니다. |
| 역할 기반 한도 | 지정된 [역할][11]을 가진 각 사용자의 월간 AI 크레딧 사용량을 제한합니다. |
| 사용자별 재정의 | 개별 사용자에 대한 사용자 지정 월간 한도를 설정하여 해당 사용자의 역할 기반 또는 기본 사용자별 한도를 대체합니다. |
| 서비스 계정 재정의 | 개별 [서비스 계정][12]에 대한 사용자 지정 월간 한도를 설정합니다. |

## 한도 적용 방식 {#how-limits-are-applied}

둘 이상의 한도가 적용되는 경우, Datadog은 다음 순서로 확인합니다.

| 확인 | 사용자 | 서비스 계정 |
|---|---|---|
| 항상 적용 | 조직 한도 | 조직 한도 |
| 우선순위 | 1. 사용자별 재정의<br>2. 가장 높은 역할 기반 한도<br>3. 기본 사용자별 한도 | 1. 서비스 계정 재정의 |

조직 한도 내에서 Datadog은 우선순위에 따라 설정된 첫 번째 한도를 적용하고 나머지는 건너뜁니다.

- 한도를 높이면 이전 한도에 도달했던 사용자의 차단이 해제됩니다. 한도를 낮추면 사용량이 이미 새 값을 초과한 사용자가 차단됩니다.
- 사용자 또는 조직이 한도에 도달하면 영향을 받는 사용자는 Bits Chat, Bits Investigation, Bits Code, Bits Agent Builder 또는 Bits Database Optimization을 사용할 수 없습니다. 배너에 재설정 날짜가 표시됩니다.
- 한도에 도달하면 [Bits AI API][7]를 통해 조사를 시작하려는 요청은 오류 코드 `AI_CREDITS_EXHAUSTED`와 함께 HTTP `429`을 반환합니다. 반면 오류 코드 `INVESTIGATION_RATE_LIMIT_EXCEEDED`가 표시된 `429`은 [조사 속도 제한][8]에 도달했음을 의미합니다.

### 서비스 계정 {#service-accounts}

Datadog은 [서비스 계정][12] 사용량을 사용자 사용량과 별도로 보고합니다. 서비스 계정에는 기본 한도가 없습니다. 서비스 계정에 한도가 설정된 역할이 있더라도 역할 기반 한도와 기본 사용자별 한도는 해당 서비스 계정에 적용되지 않습니다.

### 예시 {#examples}

#### 조직 한도가 총 사용량을 제한하는 방식 {#how-the-organization-limit-caps-total-usage}

이 예시들은 20명의 사용자로 구성된 조직에서 조직 한도와 사용자별 한도가 결합하여 총 청구 가능 사용량을 제한하는 방법을 보여줍니다. 두 번째 행에서는 사용자별 한도의 합계가 조직 한도보다 크므로 조직 한도가 실제 상한선이 됩니다.

| 조직 한도 | 사용자별 한도 | 사용자 | 최대 가상 사용량 | 최대 청구 가능 AI 크레딧 | 결과 |
|---|---|---|---|---|---|
| 2,000 AI 크레딧 | 사용자당 50 AI 크레딧 | 20 | 50 × 20 = 1,000 AI 크레딧 | 1,000 AI 크레딧 | 각 사용자는 다른 제한 없이 최대 50 AI 크레딧을 사용할 수 있습니다. |
| 2,000 AI 크레딧 | 사용자당 200 AI 크레딧 | 20 | 200 × 20 = 4,000 AI 크레딧<sup>*</sup> | 2,000 AI 크레딧 | 각 사용자는 조직 전체 한도인 2,000 AI 크레딧에 도달할 때까지 최대 200 AI 크레딧을 사용할 수 있습니다. |
| 설정되지 않음 | 사용자당 200 AI 크레딧 | 20 | 200 × 20 = 4,000 AI 크레딧 | 4,000 AI 크레딧 | 각 사용자는 다른 제한 없이 최대 200 AI 크레딧을 사용할 수 있습니다. |

<sup>*</sup> 구성된 조직 한도는 가상의 사용자별 한도 합계와 관계없이 조직의 상한선 역할을 합니다.

#### 사용자에게 적용되는 한도 {#which-limit-applies-to-a-user}

이 조직에서 Standard 역할 한도는 200 AI 크레딧이고 Admin 역할 한도는 400 AI 크레딧입니다. 각 행은 서로 다른 사용자와 [한도 적용 방식](#how-limits-are-applied) 섹션의 우선순위에 따라 해당 사용자에게 적용되는 한도를 보여줍니다.

| 사용자별 재정의 | 사용자의 역할 | 기본 사용자별 한도 | 적용된 한도 | 이유 |
|---|---|---|---|---|
| 50 AI 크레딧 | Standard 및 Admin | 100 AI 크레딧 | 50 AI 크레딧 | 재정의가 가장 먼저 확인되므로 두 역할 한도보다 낮더라도 재정의가 적용됩니다. |
| 없음 | Standard 및 Admin | 100 AI 크레딧 | 400 AI 크레딧 | 재정의가 없으면 사용자의 역할 한도 중 가장 높은 한도가 적용됩니다. |
| 없음 | Standard | 100 AI 크레딧 | 200 AI 크레딧 | 재정의가 없으면 Standard 역할 한도가 적용됩니다. |
| 없음 | 한도가 설정된 역할 없음 | 100 AI 크레딧 | 100 AI 크레딧 | 재정의와 역할 한도가 없으면 기본 사용자별 한도가 적용됩니다. |
| 없음 | 한도가 설정된 역할 없음 | 설정되지 않음 | 조직 한도 | 사용자 수준 한도가 설정되지 않은 경우, 사용자에게는 조직 한도만 적용됩니다. |

## 사용량 속성 {#usage-attribution}

어트리뷰션은 특정 AI 사용량 단위에 누구의 한도가 적용되는지, 그리고 AI 크레딧 사용액이 누구에게 귀속되는지를 결정합니다. 사람이 아닌 주체에서 발생한 사용량은 **Autonomous Agents**에 귀속됩니다. 해당 총계 내에서 각 서비스 계정의 사용량도 개별적으로 분류됩니다.

| 제품 | 어트리뷰션 |
|---|---|
| [Bits Chat][1] | 조사 내 채팅을 포함한 모든 Bits Chat 사용량은 Bits Chat과 상호작용하는 사용자의 이메일 주소로 합산됩니다. |
| [Bits Investigation][2] | 수동으로 시작된 조사는 해당 작업을 시작한 사용자의 이메일 주소로 합산됩니다.<br>API를 통해 시작된 조사는 API 키를 소유한 사용자 또는 서비스 계정으로 합산되며 해당 계정의 한도에 포함됩니다.<br>자동으로 트리거된 조사(예: 모니터 알림 발생)는 **Autonomous Agents**에 합산됩니다. |
| [Bits Code][3] | 모든 Bits Code 사용량은 Bits Code와 상호 작용하는 사용자의 이메일 주소로 합산됩니다. |
| [Bits Agent Builder][4] | 워크플로에 대한 Agent 실행은 워크플로의 [{{< ui >}}Run as{{< /ui >}}][14] 설정에 지정된 주체인 {{< ui >}}Owner{{< /ui >}}, {{< ui >}}Initiator{{< /ui >}} (실행을 트리거한 사용자) 또는 {{< ui >}}Service Account{{< /ui >}}에 합산됩니다.<br>서비스 계정을 사용하는 Agent 실행은 **Autonomous Agents**에 합산되며 해당 서비스 계정의 한도에 포함됩니다. 해당 사용량은 개별 서비스 계정별로도 분류됩니다. |

## 한도 도달 전 알림 {#get-alerted-before-reaching-a-limit}

사용자가 한도에 도달하기 전에 알림을 받으려면 `user_handle`별로 그룹화된 AI 크레딧 [사용량 메트릭][10]을 [메트릭 모니터][9]에서 사용하세요.

## 임시 크레딧 부여 {#temporary-credit-grants}

월간 AI 크레딧 한도에 가까워지는 사용자는 개인 AI 크레딧 사용량 보기에서 임시 증액을 요청할 수 있습니다. 각 요청에는 사유가 필요합니다.

관리자는 새 요청에 대한 알림을 활성화하고 알림을 받을 이메일 수신자와 Slack 채널을 지정할 수 있습니다.

Datadog은 승인된 임시 크레딧 부여로 한도가 늘어나면 요청자에게 알립니다. 부여된 임시 크레딧은 다음 사용 월이 시작될 때 만료되며, 사용자의 표준 월간 한도가 적용됩니다. 요청을 프로그래밍 방식으로 제출하거나 관리하려면 [사용량 측정 API][15]의 미리 보기 엔드포인트를 사용하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_chat/
[2]: /ko/bits_ai/bits_investigation/
[3]: /ko/bits_ai/bits_code/
[4]: /ko/actions/agents/
[5]: https://app.datadoghq.com/bits-ai/ai-credits-management
[6]: /ko/account_management/rbac/permissions/#billing-and-usage
[7]: /ko/api/latest/bits-ai/
[8]: /ko/bits_ai/bits_investigation/configure/#configure-rate-limits
[9]: /ko/monitors/types/metric/
[10]: /ko/account_management/billing/ai_credits/#monitor-usage
[11]: /ko/account_management/rbac/
[12]: /ko/account_management/org_settings/service_accounts/
[13]: /ko/database_monitoring/bits_database_optimization/
[14]: /ko/actions/workflows/access_and_auth/#workflow-identity
[15]: /ko/api/latest/usage-metering/