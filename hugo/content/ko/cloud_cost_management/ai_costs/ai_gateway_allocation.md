---
description: 게이트웨이에서 보고된 토큰 사용량을 사용하여 요청을 보낸 팀, 사용자 또는 서비스 간에 공유 AI 게이트웨이 비용을 분할하세요.
further_reading:
- link: /cloud_cost_management/ai_costs
  tag: 설명서
  text: AI 비용
- link: /cloud_cost_management/allocation/custom_allocation_rules
  tag: 설명서
  text: 사용자 지정 할당 규칙
- link: /llm_observability/
  tag: 설명서
  text: Agent Observability
title: AI Gateway 할당
---
<div class="alert alert-info">사용자 지정 AI 게이트웨이 할당은 미리 보기 상태입니다.</div>

## 개요 {#overview}

팀이 공유 AI 게이트웨이를 통해 LLM 요청을 보내는 경우, 공급업체 청구서에는 해당 트래픽이 단일 API 키 또는 프로젝트 아래에 표시됩니다. AI 게이트웨이를 연결하여 게이트웨이에서 보고된 토큰 사용량을 사용하여 요청을 보낸 팀, 사용자 또는 서비스 간에 해당 비용을 분할하세요.

**Connect your AI Gateway** 흐름은 게이트웨이가 보고하는 토큰 사용량에 비례하여 각 공급업체 청구서의 비용을 나누는 [사용자 지정 할당 규칙][1]을 생성합니다.

## 요구 사항 {#requirements}

AI 게이트웨이를 연결하려면 다음이 필요합니다:

- Cloud Cost Management에 설정된 다음 AI 공급업체 중 하나 이상:
  - [Anthropic][2]
  - [OpenAI][3]
- 게이트웨이 토큰 사용량 소스:
  - `ml_obs.span.llm.*.tokens` 메트릭을 보고하는 [Agent Observability][4]
  - `litellm.*_tokens.metric.count` 메트릭을 보고하는 [LiteLLM 통합][5]
- `cloud_cost_management_write` 권한

공급업체 청구서가 Cloud Cost Management에 연결되어 **있고** 사용량 소스가 해당 공급업체에 대한 요청을 보고하는 경우에만 비용을 할당할 수 있습니다.

## 게이트웨이 할당 규칙 생성 {#create-gateway-allocation-rules}

1. [**Cloud Cost** > **Summarize** > **AI**][6]로 이동하여 **Connect your AI Gateway**을 클릭하세요.

   {{< img src="cloud_cost/ai_costs/ccm-ai-gateway-connect-button.png" alt="Cloud Cost Management의 AI Costs 페이지 헤더로, Connect Your AI Gateway 버튼이 강조 표시되어 있습니다." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

2. **Select usage metric**: 사용량 텔레메트리의 출처를 선택하세요.
   - **Agent Observability** 또는 **LiteLLM**을 선택하세요.
   - 사용량 메트릭을 게이트웨이 트래픽으로 필터링하세요(예: `service:ai_gateway`). LiteLLM의 경우 대신 **Allocate my costs based on the entire metric**을 선택할 수 있습니다.
   - `team`, `user` 또는 `service`와 같이 AI 지출을 분류할 태그를 최대 3개까지 선택하세요.
3. **Match to bills**: 분할할 공급업체 청구서를 선택하세요. 각 공급업체에 대해 해당 청구서에서 게이트웨이의 지출을 식별하는 청구서 필터를 추가하세요(예: Anthropic의 경우 `api_key_name:gateway_api_key`, OpenAI의 경우 `project_name:ai_gateway`). 청구서 필터는 `is` 연산자를 지원합니다.
4. **Confirm coverage**: 7일 동안 각 토큰 유형별로 공급업체가 보고한 토큰 중 사용량 소스가 보고한 토큰이 차지하는 비율을 검토하세요. 토큰 유형의 커버리지가 100%를 초과하는 경우, 사용량 필터와 청구서 필터가 동일한 API 키 또는 프로젝트를 포함하는지 확인하세요. 자세한 내용은 [How gateway costs are allocated](#how-gateway-costs-are-allocated)을 참조하세요.

   {{< img src="cloud_cost/ai_costs/ccm-ai-gateway-coverage.png" alt="Connect your AI Gateway 흐름의 Confirm coverage 단계로, 출력, 입력, 캐시 읽기 및 캐시 쓰기 토큰에 대한 Anthropic 커버리지 비율을 보여줍니다." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

이 흐름은 각 공급업체의 입력, 출력, 캐시 읽기 및 캐시 쓰기 토큰과 같은 토큰 유형마다 하나의 할당 규칙을 생성합니다.

규칙이 처리되면 선택한 태그가 공급업체 비용에 추가됩니다. 이 태그를 [Cloud Cost Explorer][7], 대시보드, [Cost Reports][8], [monitors][9] 및 [budgets][10]을 포함한 Cloud Cost Management 전반에서 사용하세요.

## How gateway costs are allocated {#how-gateway-costs-are-allocated}

게이트웨이 할당 규칙은 게이트웨이의 토큰 사용량을 동일한 청구 범위에 대해 공급자가 보고한 토큰 사용량과 비교합니다. 모델 및 일자별로 **커버리지**는 게이트웨이의 토큰을 공급자가 보고한 토큰으로 나눈 값입니다. 예를 들어 공급업체가 보고한 출력 토큰 100,000개 중 게이트웨이가 보고한 출력 토큰이 80,000개라면 커버리지는 80%입니다.

- 커버리지에 해당하는 비용은 각 태그 값의 토큰 사용량에 비례하여 선택한 태그에 분배됩니다.
- 나머지 비용은 `uninstrumented`에 귀속됩니다. 이는 게이트웨이를 우회하는 요청과 같이 게이트웨이가 보고하지 않은 청구 범위에 대한 지출을 나타냅니다.
- 커버리지는 100%로 제한됩니다. 게이트웨이가 공급업체보다 더 많은 토큰을 보고하면 모든 비용이 선택한 태그에 분배됩니다.
- 공급업체가 특정 날짜에 모델의 토큰 사용량을 보고하지 않으면 해당 비용은 할당되지 않습니다.

## 게이트웨이 할당 규칙 관리 {#manage-gateway-allocation-rules}

**Connect your AI Gateway** 흐름을 통해 생성된 규칙은 [사용자 지정 할당 규칙][1] 페이지의 **AI Gateway Rules** 섹션에 공급업체별로 그룹화되어 표시됩니다. 게이트웨이 규칙을 보거나 삭제할 수는 있지만, 편집하거나 비활성화할 수는 없습니다. 게이트웨이 구성을 변경하려면 해당 규칙을 삭제하고 **Connect your AI Gateway** 흐름을 다시 실행하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/cloud_cost_management/allocation/custom_allocation_rules/?tab=even
[2]: /ko/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[3]: /ko/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[4]: /ko/llm_observability/
[5]: /ko/integrations/litellm/
[6]: https://app.datadoghq.com/cost/summarize/ai-costs
[7]: https://app.datadoghq.com/cost/explorer
[8]: /ko/cloud_cost_management/reporting
[9]: /ko/cloud_cost_management/cost_changes/monitors
[10]: /ko/cloud_cost_management/planning/budgets