---
description: 기본 정책과 액세스 정책을 사용하여 호출자가 사용할 수 있는 모델과 라우팅 규칙을 제어하세요.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
title: AI Gateway에서 모델 액세스 제어
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 현재 미리 보기 상태입니다.
{{< /callout >}}

시작하기 전에 [AI Gateway 사전 요구 사항](/ai_gateway/getting_started/#prerequisites)을 검토하세요.

액세스 정책은 각 모델 및 라우팅 규칙을 호출할 수 있는 사용자를 제어합니다. 정책에는 공급자, 모델, 라우팅 규칙 또는 이들의 조합과 이를 사용할 수 있는 사용자, [Datadog 팀][13] 및 서비스 계정이 나열됩니다.

공급자를 선택하면 나중에 추가되는 모델을 포함하여 해당 공급자의 모든 모델이 포함됩니다. 개별 모델이나 라우팅 규칙을 선택하면 해당 리소스만 포함됩니다. 선택 항목이 없는 정책은 액세스 권한을 부여하지 않습니다.

호출자는 기본 정책에 포함된 모델을 사용할 수 있습니다. 다른 모델의 경우, 해당 모델이 포함된 정책에 대한 **Runner** 또는 **Editor** 액세스 권한이 필요합니다. 다른 공급자의 동일한 모델은 별도의 항목입니다. OpenAI와 모델의 쌍, Amazon Bedrock과 모델의 쌍처럼 관리하려는 공급자와 모델의 각 쌍을 추가하세요.

정책에서 액세스 권한을 부여하지 않으면 AI Gateway는 액세스를 거부합니다.

## 기본 정책 {#default-policy}

{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}} 탭에서 기본 정책을 설정합니다. 이 정책은 조직의 모든 사용자에게 선택한 리소스에 대한 액세스 권한을 부여합니다.

다른 액세스 정책에 리소스를 추가해도 기본 정책에 의해 부여된 액세스 권한은 제거되지 않습니다.

## 액세스 정책 {#access-policies}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8]로 이동하여 정책을 생성합니다.
2. 포함할 공급자, 모델 및 라우팅 규칙을 선택합니다. 정책에는 모델만, 라우팅 규칙만 또는 둘 다 포함될 수 있습니다. 모델만 포함하면 `<PROVIDER_SLUG>/<MODEL_ID>`로 직접 액세스할 수 있습니다. 라우팅 규칙을 추가하여 해당 `router/<RULE_SLUG>` 별칭에 대한 액세스 권한을 부여합니다. 호출자는 별칭을 통해서만 규칙의 대상에 도달할 수 있으며, 규칙은 대상에 대한 직접적인 `<PROVIDER_SLUG>/<MODEL_ID>` 액세스 권한을 부여하지 않습니다.
3. 사용자, 팀, 서비스 계정 및 해당 액세스 수준을 선택합니다.
   - **Viewer**: 정책을 볼 수는 있지만 모델이나 라우팅 규칙을 호출할 수는 없습니다.
   - **Runner**: 정책의 모델과 라우팅 규칙을 호출할 수 있습니다.
   - **Editor**: 정책의 모델과 라우팅 규칙을 호출하고 다른 사용자의 액세스 권한을 관리할 수 있습니다.

   액세스 권한을 취소하려면 **Remove Access**를 선택합니다. 새 정책은 액세스 권한을 설정하기 전까지 조직의 모든 사용자에게 공개되므로, 정책을 저장하기 전에 액세스 권한을 설정합니다.
4. 선택 사항: {{< ui >}}Allow fast mode{{< /ui >}} 및 최대 추론 수준을 구성합니다. 공급자는 빠른 모드에 대해 다른 이름을 사용할 수 있습니다.

라우팅 규칙에 대한 액세스 권한은 해당 규칙의 대상을 따르므로, 대상을 변경하면 해당 규칙의 실행자가 액세스할 수 있는 항목도 변경됩니다. 다른 라우팅 규칙으로 라우팅하는 라우팅 규칙에는 자체적인 액세스 권한이 필요합니다. `<PROVIDER_SLUG>/<MODEL_ID>`에 대한 요청과 `router/<RULE_SLUG>`에 대한 요청은 별도로 허용하거나 거부할 수 있습니다. 요청을 보내는 사용자 또는 서비스 계정으로 둘 다 테스트하세요.

## 모델 액세스 검사 {#inspect-model-access}

{{< ui >}}Access inspector{{< /ui >}}을 사용하여 사용자, 서비스 계정 또는 팀이 호출할 수 있는 모델을 확인합니다. 모델, 공급자 또는 공급자 계정별로 검색하여 액세스 권한이 있는 사용자를 확인합니다. 권한 부여 목록 및 정책 세부 정보에는 사용자가 볼 수 있는 정책만 포함됩니다.

인스펙터를 사용하려면 조직에서 인스펙터에 액세스할 수 있어야 하며, `ai_gateway_config_read`, `user_access_read`, `teams_read` 권한이 필요합니다. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8]을 열고 {{< ui >}}Access inspector{{< /ui >}}을 선택합니다.

### 사용자, 서비스 계정 또는 팀이 사용할 수 있는 모델 {#which-models-can-a-user-service-account-or-team-use}

1. 사용자, 서비스 계정 또는 팀을 검색하고 일치하는 결과를 선택합니다.
2. 선택적으로 모델 또는 공급자 계정별로 표를 필터링합니다.

   사용자 또는 서비스 계정의 경우, 표에는 팀 및 역할을 통한 액세스를 포함하여 해당 사용자 또는 서비스 계정이 호출할 수 있는 모델이 표시됩니다. 팀의 경우, 팀에 부여된 권한과 조직의 모든 구성원에게 부여된 권한이 표시됩니다. 개별 팀 구성원은 추가 액세스 권한을 가질 수 있습니다.

3. 행을 선택하여 권한 부여 정책이 포함된 측면 패널을 엽니다. 패널을 닫고 결과로 돌아갑니다.

### 모델이나 공급자를 사용할 수 있는 사람은 누구입니까? {#who-can-use-a-model-or-provider}

1. 모델, 공급자 또는 공급자 계정을 검색합니다.
2. 검사할 결과를 선택하세요.
   - **모델**의 경우, 표에는 해당 모델에 대한 권한 부여와 해당 공급자 계정 전체에 대한 권한 부여가 포함됩니다. {{< ui >}}Provider account{{< /ui >}} 열을 사용하여 서로 다른 계정에서 동일한 모델을 구분합니다.
   - **공급자 또는 공급자 계정**의 경우, 표에는 나열된 계정의 모든 모델에 적용되는 권한 부여가 표시됩니다. 개별 모델에 대한 권한 부여를 보려면 해당 모델을 검색합니다.
3. 행을 선택하여 해당 권한 부여 정책을 확인합니다. 조직 전체에 대한 권한 부여는 {{< ui >}}Everyone{{< /ui >}}로 표시됩니다. 팀에 대한 권한 부여는 팀당 하나의 행으로 표시됩니다.

## 권장 설정 {#recommended-setup}

모델을 호출할 수 있는 대상을 더 엄격하게 제어하려면 다음을 수행하세요.

- 기본 정책에 모든 사용자에게 승인된 리소스만 포함하세요.
- 승인된 각 모델 세트에 대한 액세스 정책을 만드세요.
- **Runner** 권한을 필요한 사용자, 팀 및 서비스 계정에만 부여하세요.
- 정책 멤버십 및 라우팅 규칙 대상을 정기적으로 검토하세요.
- `ai_gateway_config_write` 권한을 관리자에게만 부여하세요. 이 권한이 있는 사용자는 자신이 볼 수 있는 모든 공급자에 대해 액세스 정책을 만들 수 있습니다.

## 게이트웨이 리소스의 조회 및 편집 권한 제한 {#restrict-who-can-view-and-edit-gateway-resources}

액세스 정책은 누가 모델을 호출할 수 있는지 결정합니다. 별도로 각 액세스 정책, 라우팅 규칙, 공급자 및 데이터 캡처 재정의에는 자체 액세스 설정이 있으며, 이를 통해 누가 해당 항목을 보고 편집할 수 있는지 결정합니다. 이러한 설정은 [세분화된 액세스 제어][14]를 사용합니다.

| 리소스 | 액세스 설정 위치 | 액세스 수준 |
|---|---|---|
| 액세스 정책 | [액세스 정책](#access-policies) | 의 3단계 |
| 라우팅 규칙 | 라우팅 규칙 편집기의 {{< ui >}}Access{{< /ui >}} 단계 | Viewer, Editor |
| 공급자 | 공급자 설정의 {{< ui >}}Access{{< /ui >}} 단계 | Viewer, Editor |
| 데이터 캡처 재정의 | 재정의의 {{< ui >}}Permissions{{< /ui >}} 작업 | Viewer, Editor |

액세스 설정이 없는 리소스는 조직 내 모든 사용자에게 공개됩니다. 액세스 설정은 액세스만 제한하므로 사용자가 게이트웨이 구성을 보려면 `ai_gateway_config_read`이 필요하고 변경하려면 `ai_gateway_config_write`이 필요합니다.

리소스 제한 시:

- 액세스 권한이 없는 사용자는 목록에서 해당 리소스를 볼 수 없으며, ID로 요청하면 HTTP `404`이 반환됩니다.
- 사용자가 볼 수 없는 공급자, 모델 또는 라우팅 규칙이 포함된 액세스 정책은 해당 항목을 제한된 항목으로 표시합니다. 정책을 저장해도 해당 항목은 제거되지 않습니다.
- 제한된 데이터 캡처 재정의는 일치하는 트래픽에 계속 적용됩니다.

### 관리자 및 자동화를 위한 액세스 권한 유지 {#keep-access-for-administrators-and-automation}

제한 사항은 관리자를 포함한 모든 사람에게 적용됩니다. 리소스의 액세스 설정에서 Terraform이 사용하는 서비스 계정과 같은 자동화가 제외되면 자동화는 더 이상 리소스를 읽을 수 없습니다. 그러면 Terraform은 리소스를 다시 생성하려고 계획하며, 계획 또는 적용 단계에서 실패합니다.

모든 게이트웨이 리소스에 대한 액세스 권한을 유지하려면 팀이나 역할에 [제한 없는 액세스 권한][15]을 부여하세요. {{< ui >}}Choose Content Scope{{< /ui >}}에서 {{< ui >}}Assets{{< /ui >}}를 선택한 다음 AI Gateway 리소스 유형을 선택합니다. 멤버는 해당 유형의 모든 기존 및 향후 리소스에 대해 **Editor** 액세스 권한을 얻습니다. 개별 리소스의 액세스 설정을 변경해도 이 액세스 권한은 제거되지 않습니다.

- 액세스 정책의 경우 **Editor**에는 **Runner**가 포함되므로, 액세스 정책에 대한 제한 없는 액세스 권한이 있으면 멤버는 해당 정책에 포함된 모든 모델을 호출할 수 있습니다. 필요한 팀과 역할에만 이 권한을 부여하세요.
- 자동화의 경우 서비스 계정을 전용 역할에 추가하고 해당 역할에 제한 없는 액세스 권한을 부여하세요.

`user_access_manage` 권한이 있는 사용자는 볼 수 있는 제한된 리소스에 대한 [액세스 권한을 높일][16] 수 있습니다. 볼 수 없는 리소스는 게이트웨이에 나타나지 않으므로 대신 [제한 정책 API][17]를 사용하여 해당 제한 정책을 업데이트하세요.

## 추론 강도 및 빠른 모드 {#reasoning-effort-and-fast-mode}

액세스 정책을 사용하여 더 높은 추론 강도나 프리미엄 빠른 모드를 요청할 수 있는 호출자를 제어하세요. 모델 액세스, 추론 제한 및 빠른 모드 권한은 별도의 확인 사항입니다. 모델에 대한 액세스 권한이 있다고 해서 해당 모델이 제공하는 모든 옵션이 부여되는 것은 아닙니다.

### 시작하기 전에 {#before-you-begin}

- [AI Gateway 설정][reasoning-1]을 완료합니다.
- 정책을 구성하려면 `ai_gateway_config_read` 및 `ai_gateway_config_write` 모두 필요합니다.
- 주체와 범위가 `ai_gateway_usage`에 대한 액세스를 허용하는 호출자 자격 증명을 사용합니다.
- 테스트하려는 추론 수준 또는 빠른 모드를 지원하는 모델을 선택합니다. AI Gateway 정책은 권한을 부여하며, 공급자 기능을 추가하지는 않습니다.

### 정책 구성 {#configure-the-policy}

1. [AI Gateway > 정책 > 모델 액세스][reasoning-2]를 여세요.
2. 정책을 생성하거나 편집하세요.
3. 정책이 적용되는 모델 또는 라우팅 규칙을 선택하세요.
4. 의도한 사용자, 팀 또는 서비스 계정에 {{< ui >}}Runner{{< /ui >}} 또는 {{< ui >}}Editor{{< /ui >}} 액세스 권한을 부여하세요.
5. 상한을 설정하려면 {{< ui >}}Limit maximum reasoning level{{< /ui >}}을(를) 선택하고 {{< ui >}}Maximum reasoning level{{< /ui >}} 아래에서 값을 선택하세요. 사용 가능한 값은 Off(`none`), Minimal, Low, Medium, High, X-High(`xhigh`) 및 Max입니다.
6. 호출자가 공급자의 프리미엄 실행 계층을 요청해서는 안 되는 경우 {{< ui >}}Allow fast mode{{< /ui >}}을(를) 선택 취소하세요.
7. 정책을 저장하세요.
8. 의도한 호출자에 속한 자격 증명으로 테스트하세요.

새 액세스 정책에는 추론 상한이 없으며 빠른 모드가 허용됩니다. {{< ui >}}Limit maximum reasoning level{{< /ui >}}을(를) 선택하면 처음에 상한이 {{< ui >}}Medium{{< /ui >}}로 설정되며, 선택을 취소하면 상한이 제거됩니다. 기존 정책은 저장된 값을 유지합니다.

조직 전체 설정의 경우 {{< ui >}}Policies > Org defaults{{< /ui >}} 아래에서 동일한 옵션을 구성하세요. 모든 사용자가 호출할 수 있는 모델을 변경하기 전에 [기본 정책](#default-policy) 섹션을 검토하세요.

### 추론 상한 설정 {#set-a-reasoning-ceiling}

AI Gateway는 인식된 수준을 다음 순서로 비교합니다.

```text
none < minimal < low < medium < high < xhigh < max
```

최댓값이 `medium`인 경우 허용되는 값은 `none`, `minimal`, `low`, `medium`이며, 거부되는 값은 `high`, `xhigh`, `max`입니다. AI Gateway는 과도한 직접 요청을 구성된 최댓값으로 낮추지 않습니다.

모든 모델이나 API가 이 순서의 모든 수준을 지원하는 것은 아닙니다. 선택한 모델에서 지원하는 값을 사용하고, 요청 형식에 맞는 필드로 해당 값을 보내세요.

| 요청 형식 | 추론 필드 |
|---|---|
| OpenAI Responses | `reasoning.effort` |
| OpenAI Chat Completions | `reasoning_effort` |
| Anthropic Messages | `output_config.effort` |
| 네이티브 Gemini `generateContent` | `generationConfig.thinkingConfig.thinkingLevel` 또는 `generationConfig.thinkingConfig.thinkingBudget` |

Anthropic Messages의 경우 대화 기록에서 재정의하지 않는 한 AI Gateway는 생략된 추론 강도를 `high`로 간주합니다. 따라서 상한이 `high` 미만이면 추론 강도를 생략하고 재정의 값도 없는 Messages 요청은 거부됩니다. 더 낮은 상한을 사용하려면 추론 강도를 명시적으로 설정하세요.

OpenAI 요청과 사고 제어 기능이 없는 네이티브 Gemini 요청에서는 추론 강도를 생략해도 상한이 `none`인 경우를 포함해 추론 검사를 통과합니다. 제공업체는 자체 기본값을 적용하며, AI Gateway는 해당 기본값을 추론하거나 다시 작성하지 않습니다. 실제 추론 강도를 제한하고 확인하려면 명시적 값을 보내세요.

네이티브 Gemini의 경우 AI Gateway는 `thinkingBudget`를 다음 수준으로 매핑합니다.

| 사고 예산 | 추론 수준 |
|---|---|
| `0` | `none` |
| 음수(동적 사고) | `max` |
| `1`에서 `1024` | `low` |까지
| `1025`에서 `8192` | `medium` |까지
| `8193`에서 `24576` | `high` |까지
| `24576` | `max` | 초과

`thinkingLevel`와 `thinkingBudget`가 모두 존재할 경우, 더 까다로운 수준이 적용됩니다. 인식되지 않는 수준은 거부됩니다.

예를 들어 이 Responses 요청과 함께 `medium`를 지원하는 모델을 사용하세요. Datadog 토큰을 비밀 관리자에서 `DD_AI_GATEWAY_TOKEN`로 로드하세요.

```shell
curl -i -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Explain why retries need a limit.",
    "reasoning": {"effort": "medium"}
  }'
```

모델별 요청 옵션은 [OpenAI 추론 가이드][reasoning-4] 및 [Anthropic 노력 가이드][reasoning-5]를 참조하세요.

대화 기록에서 요청 수준의 추론 강도를 재정의할 수 있습니다. Responses의 경우, `reasoning.effort`를 포함하는 마지막 `configuration_update` 입력 항목이 우선합니다. Messages의 경우, `output_config.effort`를 포함하는 마지막 시스템 역할 메시지가 우선합니다. AI Gateway는 재정의 값을 상한선과 비교하여 확인합니다. 테스트에서 예상과 다른 추론 강도가 적용될 경우 클라이언트가 제공한 기록을 검토하세요.

### 빠른 모드 제어 {#control-fast-mode}

AI Gateway는 다음 프리미엄 모드 요청 필드를 인식합니다.

| 요청 형식 | 빠른 모드 요청 |
|---|---|
| OpenAI Responses 및 Chat Completions | `"service_tier": "fast"` 또는 `"service_tier": "priority"` |
| Anthropic Messages | `"speed": "fast"` |

선택한 제공업체와 모델은 전송하는 값을 지원해야 합니다. 제공업체의 요금과 이용 가능 여부가 적용됩니다. 제공업체는 프리미엄 등급에 다른 제품명을 사용할 수 있습니다.

네이티브 Gemini `generateContent` 요청에는 이 검사에서 평가되는 빠른 모드 필드가 없습니다. Anthropic Messages를 사용하는 Gemini `rawPredict` 요청에는 Anthropic의 추론 강도 및 속도 필드가 사용됩니다.

{{< ui >}}Allow fast mode{{< /ui >}} 기능을 비활성화하면 추론 상한 내에서도 빠른 모드 요청이 거부됩니다. 빠른 모드를 활성화해도 추론 상한이 제거되지는 않습니다.

### 서로 겹치는 정책의 이해 {#understand-overlapping-policies}

AI Gateway는 요청된 리소스를 포함하고 호출자가 사용 권한을 가진 액세스 정책을 평가합니다. 그러한 액세스 정책이 하나 이상 적용될 때, 해당 정책들이 요청의 옵션을 결정합니다. 더 허용적인 기본 정책이 거부를 무효화하지는 않습니다.

적용 가능한 액세스 정책 중:

- 정책이 적격하려면 요청된 추론 수준을 허용하고, 빠른 모드가 요청된 경우에는 빠른 모드도 허용해야 합니다.
- 명시적인 추론 상한이 있는 적격 정책은 요청을 허용할 수 있습니다.
- 적용 가능한 액세스 정책 중 상한을 설정한 정책이 없는 경우, 상한이 없는 적격 정책은 `max`까지의 인식 가능한 수준을 허용합니다.
- 추론 상한이 없는 정책은 다른 적용 가능한 액세스 정책이 거부하는 명시적 상한을 우회할 수 없습니다.

예를 들어, 적용 가능한 정책 하나가 추론 강도를 `medium` 수준으로 제한하고 다른 정책이 명시적으로 `high` 수준으로 제한하는 경우, 고속 모드가 아닌 `high` 요청은 두 번째 정책에 따라 허용될 수 있습니다. 두 번째 상한을 설정하지 않더라도 첫 번째 정책의 명시적 제한을 우회할 수는 없습니다.

여러 정책이 동일한 모델을 다룰 때는 정책 구성원 자격과 제한을 일관되게 유지하세요.

### 라우팅 규칙 재정의 확인 {#check-routing-rule-overrides}

라우팅 규칙은 대상에 대한 선호 추론 수준을 구성할 수 있습니다. 라우팅 선호 설정은 액세스 정책의 최대값과는 별개입니다.

- 라우팅 선호 설정은 해당 대상에 대한 호출자의 추론 설정을 대체할 수 있습니다.
- 실제 적용되는 요청에도 해당 액세스 정책 검사가 적용됩니다.
- 모델이나 요청에 선호 설정을 적용할 수 없는 경우, AI Gateway는 호출자의 설정을 유지합니다. 선호 설정이 추론 상한을 초과하면 AI Gateway는 호출자의 설정을 복원하고 모든 정책 조건을 다시 확인합니다. 원래 요청은 여전히 허용되어야 합니다.
- 각 대체 대상은 별도로 평가됩니다.

대체 대상을 사용한 후 AI Gateway가 호출자에게 반환하는 응답에서 `X-Ai-Gateway-Reasoning-Override`을 확인하세요. `applied` 값은 선호 설정이 적용되었음을 의미하며, `not_applied`은 호출자의 설정이 유지되었음을 의미합니다. `X-Ai-Gateway-Reasoning-Override-Reason`이 있는 경우 선호 설정이 적용되지 않은 이유를 설명합니다. 이유는 다음과 같습니다.

| 이유 | 의미 |
|---|---|
| `catalog_unsupported` | 모델 카탈로그가 요청된 선호 설정을 지원하지 않습니다. |
| `translator_unavailable` | 요청된 선호 설정에 대해 번역을 사용할 수 없습니다. |
| `request_incompatible` | 요청에 해당 선호 설정을 사용할 수 없습니다. |
| `policy_denied` | 선호 설정이 적용 가능한 추론 상한을 초과합니다. |
| `forced_tool_choice` | 강제 도구 선택이 선호되는 추론 구성과 충돌합니다. |
| `sampling_parameters` | 샘플링 매개변수가 선호되는 추론 구성과 충돌합니다. |
| `manual_thinking_translation` | 이 선호 설정을 사용하면 번역 과정에서 수동 사고 구성을 유지할 수 없습니다. |

이 헤더는 시도된 모든 대상이 아닌 반환된 응답을 설명합니다.

### 정책 {#verify-the-policy} 확인

위의 Responses 예시와 적용되는 정책을 검토한 테스트 호출자를 사용합니다.

1. `medium` 상한이 있는 경우, 이를 지원하는 모델에 `medium`에 대한 직접 요청을 보냅니다. 성공을 확인합니다.
2. 요청된 추론 강도만 `medium`을 초과하는 지원 수준으로 변경합니다. JSON 응답에서 HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` 및 `error.reason: reasoning_level_not_allowed`를 확인합니다.
3. {{< ui >}}Allow fast mode{{< /ui >}}을 비활성화하고 다른 조건에서는 허용되는 지원 대상 프리미엄 고속 모드 요청을 보냅니다. HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` 및 `error.reason: fast_mode_not_allowed`을 확인합니다.
4. 테스트 호출자에게 적용되는 정책에서 {{< ui >}}Allow fast mode{{< /ui >}}을 활성화합니다.
5. 요청을 반복하고 제공자가 수락하면 성공을 확인합니다.
6. [AI Gateway 개요][reasoning-6]의 요청을 Agent Observability까지 추적합니다. 대상 및 오류 세부 정보를 확인합니다. 라우팅 선호 설정의 경우 응답 헤더도 검사합니다.

요청이 예기치 않게 성공하면 적용 가능한 모든 액세스 정책과 실제 호출자 ID를 검토하세요. 제공자가 허용된 요청을 거부하는 경우, 해당 모델이 요청한 추론 강도 또는 프리미엄 등급을 지원하는지 확인하세요. 정책 거부와 제공자 오류를 구별하려면 [AI Gateway 오류 코드][reasoning-7]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: https://app.datadoghq.com/llm/gateway/access
[13]: /ko/account_management/teams/manage/
[14]: /ko/account_management/rbac/granular_access/
[15]: /ko/account_management/rbac/data_access/#unrestricted-user-groups
[16]: /ko/account_management/rbac/granular_access/#elevate-access-to-individual-resources
[17]: /ko/api/latest/restriction-policies/

[reasoning-1]: /ai_gateway/getting_started/
[reasoning-2]: https://app.datadoghq.com/llm/gateway/access
[reasoning-4]: https://developers.openai.com/api/docs/guides/reasoning
[reasoning-5]: https://platform.claude.com/docs/en/build-with-claude/effort
[reasoning-6]: https://app.datadoghq.com/llm/gateway
[reasoning-7]: /ai_gateway/troubleshooting/#error-codes