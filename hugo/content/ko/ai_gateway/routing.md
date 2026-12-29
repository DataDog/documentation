---
description: AI Gateway 라우팅 규칙을 사용하여 안정적인 모델 별칭을 생성하고, 세션별로 트래픽을 분할하며, 의사결정 모델이 대상을
  선택하도록 하고, 대체 대상을 구성합니다.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
- link: /llm_observability/instrument/sdk/#tracking-user-sessions
  tag: 설명서
  text: Agent Observability에서 사용자 세션 추적
title: AI Gateway로 요청 라우팅
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 미리 보기 상태입니다.
{{< /callout >}}

시작하기 전에 [AI Gateway 필수 구성 요소](/ai_gateway/getting_started/#prerequisites)를 검토합니다.

라우팅 규칙은 규칙이 대상을 선택하는 동안 호출자에게 안정적인 `router/<RULE_SLUG>` 모델 값을 제공합니다. 라우팅 규칙을 사용하여 애플리케이션 코드를 변경하지 않고 모델이나 공급자를 변경하고 대체 대상을 추가합니다.

## 라우팅 규칙 생성 {#create-a-routing-rule}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Routing{{< /ui >}}][7]로 이동하여 {{< ui >}}New routing rule{{< /ui >}}를 클릭합니다.
2. 소문자, 숫자, 하이픈을 사용하여 최대 128자까지 슬러그를 입력합니다. 규칙을 생성한 후에는 슬러그를 변경할 수 없습니다. 페이지에 결과 `router/<RULE_SLUG>` 식별자가 표시됩니다.
3. 첫 번째 라우팅 단계를 구성합니다. 모델 하나를 선택하거나, {{< ui >}}Weighted{{< /ui >}}을 사용하여 [세션](#sessions) 간에 트래픽 점유율을 할당하거나, {{< ui >}}Smart{{< /ui >}}을 사용하여 의사결정 모델이 각 세션의 대상을 선택하도록 하거나([Smart 라우팅 단계](#smart-routing-steps) 참조), {{< ui >}}Another route{{< /ui >}}를 선택하여 라우팅 규칙을 연결합니다. 모델 대상은 특정 공급자 계정이나 해당 모델을 제공하는 구성된 공급자를 사용할 수 있습니다.
4. 선택 사항: 우선순위에 따라 대체 단계를 추가합니다.
5. {{< ui >}}Access{{< /ui >}} 스테이지를 검토하고 라우팅 규칙을 호출할 수 있는 사용자를 선택합니다. 기본값인 {{< ui >}}Decide later{{< /ui >}}은 액세스 권한을 부여하지 않습니다. 액세스 정책에 규칙이 포함될 때까지 규칙에 대한 요청은 `no_permitted_target`와 함께 HTTP `403`를 반환합니다. [모델 액세스 제어](/ai_gateway/access_control/)를 참조하세요.
6. 규칙을 검토하고 저장한 다음, 해당 식별자를 요청의 `model` 필드에 복사합니다.

{{< ui >}}Policies{{< /ui >}} 아래의 조직 기본값 및 범위 지정 재정의를 통해 [데이터 캡처](/ai_gateway/security/#configure-data-capture)를 구성합니다.

## 모든 공급자가 제공하는 모델 {#model-served-by-any-provider}

구성된 공급자 중 어느 곳에서든 제공하는 모델은 해당 모델을 제공하는 조직 내 모든 활성화된 공급자를 고려합니다. 라우팅 규칙에 대한 액세스 권한이 있는 호출자는 해당 모델에 직접 액세스할 권한이 없어도 규칙이 연결되는 모든 공급자를 사용할 수 있습니다. 호출자가 라우팅 규칙을 통해서만 모델을 사용하도록 하려면(예: 추론 노력을 제한하는 규칙), 모델이 아닌 규칙에 [액세스](/ai_gateway/access_control/) 권한을 부여합니다. AI Gateway는 슬러그 순서대로 공급자를 시도하고 각 공급자에게 해당 공급자 모델 ID를 보냅니다.

## 폴백 동작 {#fallback-behavior}

AI Gateway는 현재 대상이 요청을 처리할 수 없거나 HTTP `401`, `402`, `403`, `408`, `429` 또는 `5xx` 상태를 반환하면 다음 공급자나 폴백 대상을 시도합니다. 성공적인 응답 또는 기타 `4xx` 응답(`400`, `404` 또는 `422` 등)이 호출자에게 반환됩니다. 모든 시도가 폴백 상태 중 하나를 반환하면 호출자는 해당 응답 중 마지막 응답을 받습니다. 어느 대상도 요청을 처리할 수 없는 경우 요청이 실패합니다.

폴백은 응답이 시작되기 전에 적용됩니다. 스트리밍 응답이 시작된 후 실패하면 AI Gateway는 다른 대상에서 재시도하지 않습니다.

차단 모드에서는 [예산](/ai_gateway/spend_controls/#set-budgets)을 대상별로 확인합니다. 예산으로 인해 한 대상이 차단되면 AI Gateway는 다음 대상으로 폴백합니다. 예산으로 인해 모든 대상이 차단되면 AI Gateway는 예산 기간이 재설정될 때까지 HTTP `402` 응답을 반환합니다.

적용 모드에서는 [속도 제한](/ai_gateway/spend_controls/#set-rate-limits)도 대상별로 확인합니다. 한 모델 또는 공급자로 범위가 지정된 속도 제한은 AI Gateway가 다음 대상으로 폴백하게 합니다. 조직 전체 제한과 같이 모든 대상에 적용되는 속도 제한은 HTTP `429` 응답을 반환합니다.

한 대상의 예산과 다른 대상의 속도 제한 등 서로 다른 이유로 대상이 차단된 경우, AI Gateway는 `no_eligible_target` 값과 함께 HTTP `400` 응답을 반환합니다.

## Smart 라우팅 단계 {#smart-routing-steps}

{{< ui >}}Smart{{< /ui >}} 단계에서는 의사결정 모델이 사용자의 첫 번째 요청을 바탕으로 각 세션의 대상을 선택합니다. 예를 들어, 간단한 질문은 빠르고 저렴한 모델로 보내고 복잡한 코딩 작업은 더 강력한 모델로 보낼 수 있습니다.

### Smart 단계 생성 {#create-a-smart-step}

1. 라우팅 규칙의 첫 번째 단계에서 {{< ui >}}Smart{{< /ui >}}을 선택합니다. 규칙에는 Smart 단계를 하나만 포함할 수 있으며, 반드시 첫 번째 단계여야 합니다.
2. {{< ui >}}Classifier{{< /ui >}} 아래에서 {{< ui >}}Decision model{{< /ui >}} 및 해당 계정을 선택합니다. 목록에는 [의사결정 API](/ai_gateway/requests/#native-gemini-and-decision-apis)를 지원하는 모델이 표시됩니다.
3. 선택 사항: 트래픽을 보내는 주체와 대상 선택 방법 등 트래픽에 관한 정보를 의사결정 모델에 제공하는 {{< ui >}}Context prompt{{< /ui >}}을 추가합니다.
4. 대상을 1개에서 9개까지 추가합니다. 각 대상에 대해 모델, 계정 하나, 선택적 추론 수준을 선택하고, '간단한 사실 관련 질문과 짧은 글 다시 쓰기'와 같이 언제 해당 대상을 선택할지 설명하는 최대 300자 분량의 루브릭을 작성합니다.
5. {{< ui >}}Catch-all destination{{< /ui >}}을 선택하고 {{< ui >}}Confidence threshold{{< /ui >}}을 설정합니다.
6. {{< ui >}}Try it{{< /ui >}}을 사용하여 샘플 메시지가 어느 대상으로 전달될지, 그 결정의 신뢰도는 어느 정도인지 확인합니다.
7. 선택 사항: 대체 단계를 추가합니다.

### Smart 단계의 대상 선택 방식 {#how-a-smart-step-chooses-a-destination}

요청이 Smart 단계에 도달하면, AI Gateway는 대화의 첫 번째 턴에 해당하는 사용자 메시지(최대 4,000자), 컨텍스트 프롬프트 및 루브릭을 의사결정 모델로 보냅니다. 코딩 에이전트가 사용자 메시지에 추가한 메모는 먼저 제거됩니다. 의사결정 모델은 사용자가 선택한 공급자 계정에서 실행됩니다. 의사결정 모델은 대상 하나를 선택하거나 아무 대상도 선택하지 않습니다.

AI Gateway는 의사결정 모델이 어떤 대상도 선택하지 않거나, 선택의 신뢰도가 임계값 미만이거나, 의사결정 모델에 오류, 거부 또는 시간 초과가 발생하면 포괄 대상(catch-all)을 사용합니다.

Smart 단계는 세션당 한 번 결정합니다. [세션 고정](#session-pinning)은 세션을 처리한 대상에 세션을 유지하므로, 이후 요청은 의사결정 모델을 건너뜁니다. 하위 에이전트는 기본 세션의 대상에서 시작됩니다. 세션 ID가 없는 요청은 [프롬프트 지문](#prompt-fingerprints)으로 식별되므로, Smart 단계는 대화당 한 번만 결정합니다. 저장된 기록을 이어가는 OpenAI Responses 요청에는 지문이 없으므로, 세션 ID가 없으면 각 요청이 다시 분류됩니다.

선택된 대상이 실패하면 AI Gateway는 포괄 대상(catch-all)을 시도한 다음 대체 단계를 시도합니다. 의사결정 모델이 선택하지 않은 대상은 시도하지 않습니다.

의사결정 호출은 선택한 공급자 계정에서 실행되며 [예산 및 속도 제한](/ai_gateway/spend_controls/)에 포함됩니다. Agent Observability의 요청 스팬은 `classified_routing.*` 태그에 결정 사항(결과, 선택된 대상 및 신뢰도)을 기록합니다.

<div class="alert alert-warning">Smart 단계는 비용과 품질을 최적화합니다. 이는 보안, 개인정보 보호 또는 규정 준수 제어 수단이 아닙니다. 요청 내용은 의사결정 모델이 선택하는 대상에 영향을 줄 수 있습니다. 예를 들어 대규모 코딩 작업이라고 주장하는 메시지가 선택에 영향을 줄 수 있으며, 그 선택은 전체 세션과 하위 에이전트에 적용됩니다. 라우팅 규칙을 사용할 수 있는 모든 사용자에게 허용되는 대상만 추가합니다. 민감한 데이터를 처리하는 모델을 제어하려면 <a href="/ai_gateway/access_control/">액세스 정책</a>, <a href="/ai_gateway/security/#configure-data-capture">데이터 캡처 설정</a> 및 <a href="/ai_gateway/security/#apply-guardrails">가드레일</a>을 사용합니다.</div>

## 세션 {#sessions}

세션은 하나의 대화나 하나의 Agent 실행에 속하는 요청 집합입니다. 라우팅 규칙은 각 요청의 세션을 사용하여 대화를 하나의 대상에 유지하므로, 공급자의 프롬프트 캐시가 활성 상태로 유지되고 공급자 측 상태에 의존하는 턴이 해당 상태를 보유한 대상에 도달합니다.

- [가중치 기반 라우팅 단계](#weighted-routing-steps)는 개별 요청이 아닌 세션을 대상 간에 분할합니다.
- [스마트 라우팅 단계](#smart-routing-steps)는 세션당 한 번 대상을 선택합니다.
- [세션 고정](#session-pinning)은 세션을 처리한 대상을 기억하고 이후 요청을 해당 대상으로 보냅니다.

또한 AI Gateway는 Agent Observability에서 세션의 요청을 하나의 세션으로 그룹화합니다. [AI Gateway 활동 관찰](/ai_gateway/observability/)을 참조하세요.

`x-session-id` 요청 헤더와 함께 세션 ID를 보냅니다. Claude Code, Codex 및 기타 여러 코딩 Agent는 자체 세션 ID를 보내므로 해당 Agent에 대해 헤더를 설정할 필요가 없습니다. 세션 ID가 없으면 AI Gateway는 [프롬프트 지문](#prompt-fingerprints)으로 대화를 식별합니다.

### 요청에 대한 세션 설정 {#set-the-session-for-a-request}

대화를 식별하는 값을 `x-session-id` 헤더에 추가하고 해당 대화의 모든 요청에 동일한 값을 보냅니다.

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -H "x-session-id: 3f6c1e9a-8d2b-4c4e-9a31-5b7d0e2f4a18" \
  -d '{"model": "router/<RULE_SLUG>", "messages": [{"role": "user", "content": "Woof!"}]}'
```

유효한 세션 ID:

- 앞뒤 공백과 탭을 제거한 후 길이가 1~256바이트입니다.
- 유효한 UTF-8이며 ASCII 제어 문자를 포함하지 않습니다.
- 정확히 하나의 `x-session-id` 헤더로 전송됩니다. 요청에서 헤더를 반복하면 AI Gateway는 값이 동일하더라도 모든 값을 무시합니다.

AI Gateway는 세션 ID를 불투명한 값으로 취급합니다. 값을 쉼표로 분할하지 않으며, `x-session-id` 헤더를 모델 공급자에게 전달하지 않습니다.

세션 ID의 적용 범위는 해당 Datadog 조직으로 제한됩니다. 조직 내에서 동일한 세션 ID를 보내는 모든 요청은 누가 보내든 동일한 세션에 속합니다. 사용자 이름이나 고정된 문자열 대신 UUID와 같이 대화에 고유한 값을 사용하세요.

### 세션 신호 {#session-signals}

AI Gateway는 다음 순서로 첫 번째 유효한 신호에서 세션을 읽습니다.

| 순서 | 신호 | 전송 주체 |
|---|---|---|
| 1 | `x-session-id` 헤더 | 귀하의 애플리케이션, OpenCode 1.17 이상, Kilo Code 7 및 OpenRouter의 `x-session-id`규칙|을 따르는 클라이언트
| 2 | `x-claude-code-session-id` 헤더 서브 에이전트의 경우, `x-claude-code-agent-id` 헤더와 결합됩니다. | Claude Code(Claude Agent SDK로 빌드된 애플리케이션 포함)|
| 3 | `client_metadata.session_id` 요청 본문에 포함된 값, 또는 `session_id`이 없을 때의 `client_metadata.thread_id` OpenAI Responses 요청에만 해당합니다. | Codex |
| 4 | `x-dd-tag-client_session_id` 헤더, 정확히 한 번 전송됨 | 모든 클라이언트 |
| 5 | `x-session-affinity` 헤더 | OpenCode 1.4~1.16, Kilo Code 7, 그리고 모델의 `compat.sendSessionAffinityHeaders` 옵션이 설정된 경우 OpenAI Chat Completions 및 Anthropic Messages 요청에서의 pi와 OpenClaw |
| 6 | `session-id` 헤더, 또는 `session-id`이 없거나 유효하지 않을 때의 `session_id` 헤더. OpenAI Responses 요청에만 해당합니다. | pi, Roo Code 및 OpenCode의 OpenAI 제공자, 그리고 모델의 `compat.sendSessionIdHeader` 옵션이 설정된 경우의 OpenClaw |
| 7 | `x-litellm-session-id` 헤더 | OpenHands SDK |

헤더 신호는 `x-session-id`와 동일한 규칙에 따라 각각 유효한 값으로 정확히 한 번 전송되어야 합니다. 신호가 누락되거나 유효하지 않더라도 요청이 거부되지는 않습니다. AI Gateway는 이를 무시하고 다음 신호를 확인합니다. AI Gateway는 `x-client-request-id`을 읽지 않는데, 이는 해당 헤더가 세션이 아닌 단일 요청을 식별하기 때문입니다.

어떤 신호로 전달되든 동일한 값은 동일한 세션을 생성합니다. 예를 들어, `x-session-id: abc`과 `x-dd-tag-client_session_id: abc`는 동일한 세션을 지칭합니다.

특정 클라이언트에 대한 참고 사항:

- **Claude Code**는 백그라운드 요청을 포함하여 세션의 모든 요청에 `x-claude-code-session-id`를 전송합니다. 서브 에이전트 요청은 부모의 세션 ID를 유지하고 `x-claude-code-agent-id`을 추가하므로, 각 서브 에이전트는 라우팅 및 고정을 위한 자체 세션을 갖습니다. Agent Observability에서 서브 에이전트 요청은 부모 세션에 나타납니다.
- **Codex**는 세션의 턴 전반과 세션을 재개할 때 동일한 `client_metadata.session_id`를 유지하며, 새 세션을 시작할 때 이를 변경합니다.
- **요청 헤더를 추가할 수 있는 다른 클라이언트**도 `x-session-id`를 보낼 수 있습니다. 예를 들어 Qwen Code는 `customHeaders` 설정을 사용해 보낼 수 있습니다. 모든 대화가 동일한 값을 보내면 하나의 세션을 공유하므로 각 대화에 고유한 값을 사용하세요.

예를 들어 Claude Code의 `ANTHROPIC_CUSTOM_HEADERS` 설정에서 코딩 Agent에 대해 `x-session-id`를 설정하면 Agent 자체의 신호보다 우선합니다. 그러면 서브 에이전트 요청을 포함한 모든 요청이 해당 세션 하나를 공유합니다.

### 세션 ID가 없는 요청 {#requests-without-a-session-id}

요청에 유효한 세션 신호가 없으면 AI Gateway는 대화가 시작되는 방식, 즉 도구, 시스템 지침, 첫 번째 메시지의 지문으로 대화를 식별합니다.

- [가중치 기반 라우팅 단계](#weighted-routing-steps)는 시작 지문을 기준으로 대상을 정렬합니다. 대화의 모든 턴은 동일한 시작을 유지하므로 대화는 하나의 대상에 머무릅니다.
- [세션 고정](#session-pinning) 및 [스마트 라우팅 단계](#smart-routing-steps)는 대화의 시작 부분으로 첫 번째 턴을 식별하고, 이후 턴은 시작 부분과 모델의 첫 번째 응답을 함께 사용해 식별합니다. 동일한 방식으로 시작되는 대화는 첫 번째 턴 이후에 분리됩니다. 두 번째 턴은 첫 번째 턴을 처리한 대상에서 시작됩니다.

#### 프롬프트 지문 {#prompt-fingerprints}

<div class="alert alert-info">

**지문**은 대화 자체가 아니라 대화의 시작 부분을 식별합니다. 시작 부분이 동일한 대화는 서로 관련이 없더라도 가중치가 적용된 대상을 공유합니다. 예를 들어, 모든 항목에 대해 동일한 시스템 프롬프트와 첫 번째 메시지를 보내는 배치 작업은 모든 항목을 동일한 대상으로 보냅니다. 도구 추가나 시스템 프롬프트 편집 등으로 시작 부분이 변경되면 새로운 지문이 생성되고 대화가 다른 대상으로 이동할 수 있습니다. AI Gateway는 시작 부분의 내용을 저장하지 않습니다. 지문은 조직 범위로 한정된 해시입니다.

</div>

`previous_response_id` 또는 `conversation`를 사용해 저장된 기록을 이어가는 OpenAI Responses 요청에는 새로운 턴만 포함되므로 지문이 없습니다. 세션 ID가 없으면 단계에 구성된 순서를 사용하며 고정되지 않습니다.

요청이 `x-dd-tag-session_id` 헤더를 보내지 않는 한, Agent Observability의 요청 스팬에는 세션이 없습니다. [세션 및 요청 태그](#sessions-and-request-tags)를 참조하세요.

관련 없는 대화를 분리하려면 각 대화에 고유한 `x-session-id`을 보내세요.

### 세션 라우팅 선택 해제 {#opt-out-of-session-routing}

세션 어피니티나 세션 고정 없이 요청을 라우팅하려면 값이 비어 있는 `x-session-id` 헤더를 보내세요. curl에서 `-H "x-session-id;"`을 사용하면 빈 헤더가 전송됩니다.

빈 `x-session-id` 헤더는 헤더가 없는 것과는 다릅니다. 라우팅 시 AI Gateway는 다른 세션 신호나 시작 부분의 내용에 대한 지문을 대체 수단으로 사용하지 않습니다. 가중치 단계는 구성된 순서를 사용하며 세션 고정은 적용되지 않습니다.

### 가중 라우팅 단계 {#weighted-routing-steps}

라우팅 규칙의 {{< ui >}}Weighted{{< /ui >}} 단계에서 가중치는 개별 요청이 아닌 세션을 대상 간에 배분합니다. AI Gateway는 세션과 가중치를 기반으로 단계의 대상 순서를 계산합니다. 동일한 세션은 항상 동일한 순서를 얻으므로 해당 요청은 동일한 대상에서 시작되어 프롬프트 캐시를 재사용합니다.

예를 들어 대상 A의 가중치가 70이고 대상 B의 가중치가 30인 경우, 세션의 약 70%는 A에서 시작하고 30%는 B에서 시작합니다. 가중치는 상대적이며 : 7과 3을 사용해도 70과 30을 사용할 때와 같은 비율로 배분됩니다. 세션마다 요청량이 다르므로 요청, 토큰 또는 지출액의 비율은 가중치와 다를 수 있습니다.

첫 번째 대상이 [폴백 상태](#fallback-behavior)를 반환하면 AI Gateway는 세션 순서에 따라 다음 대상을 시도한 다음 규칙의 이후 단계를 시도합니다. 세션 고정이 없으면 세션의 다음 요청은 세션의 첫 번째 대상에서 다시 시작됩니다.

가중치 순서는 OpenAI Chat Completions, OpenAI Responses, Anthropic Messages 및 Gemini 요청에 적용됩니다. 다른 작업은 단계에 구성된 순서를 사용합니다.

세션 ID가 없는 요청은 [프롬프트 지문](#prompt-fingerprints)에 의해 정렬됩니다. 요청에 단계의 구성된 순서를 대신 사용하려면 [세션 라우팅 사용 중지](#opt-out-of-session-routing)를 설정합니다.

OpenAI Responses 요청에는 가중치 순서를 위한 세션 신호가 필요합니다. 세션 신호가 없으면 가중치가 적용된 단계는 구성된 순서를 사용하므로, 그러한 모든 요청은 단계에 나열된 첫 번째 대상에서 시작됩니다. 예외는 `store`를 `false`으로 설정하고 저장된 상태를 참조하지 않는 요청으로: , `previous_response_id`도, `conversation`도, 저장된 항목을 참조하는 입력 항목도 없는 요청입니다. 그러한 요청은 시작 콘텐츠의 지문을 기준으로 순서가 결정될 수 있습니다.

세션 고정이 없으면 새로운 가중치나 추가 또는 제거된 대상과 같은 가중치가 적용된 단계에 대한 변경 사항이 활성 세션을 다른 대상으로 이동시킬 수 있습니다. 세션이 다른 대상으로 이동하면 프롬프트 캐시 미스가 발생하거나, 대화가 공급자 측 상태에 의존하는 경우 요청이 실패할 수 있습니다.

### 세션 고정 {#session-pinning}

세션 고정은 세션을 처리한 대상을 기억하고 세션의 이후 요청을 해당 대상으로 보냅니다. 이는 라우팅 규칙(`router/<RULE_SLUG>`)을 호출하고 세션 ID 또는 [프롬프트 지문](#prompt-fingerprints)을 가진 요청에 적용됩니다. 특정 모델(`<PROVIDER_SLUG>/<MODEL_ID>`)에 대한 요청은 대상이 하나뿐이므로 고정되지 않습니다.

AI Gateway는 세션, 라우팅 규칙, 요청 형식당 하나의 레코드를 유지합니다. 두 개의 라우팅 규칙과 함께 사용되거나 `/chat/completions` 및 `/responses` 모두와 함께 사용되는 동일한 세션 ID는 각각 별도의 레코드를 가집니다.

레코드는 세션의 첫 번째 성공적인 응답에 의해 생성되며 세션의 마지막 성공적인 응답 후 4시간이 지나면 만료됩니다. 성공적인 응답이 있을 때마다 4시간의 만료 기한이 갱신됩니다. 실패한 요청은 이를 연장하거나 단축하지 않으며, 계속 성공하는 세션은 최대 기간 없이 고정된 상태로 유지됩니다.

고정된 세션은 다음 두 상태 중 하나입니다.

| 상태 | 시점 | 라우팅 |
|---|---|---|
| 우선 대상 지정 | 세션은 공급자 측 상태를 보유하지 않습니다. | AI Gateway는 고정된 대상을 먼저 시도합니다. 대체 상태를 반환하면 AI Gateway는 고정된 대상을 건너뛰고 규칙의 일반적인 순서대로 계속 진행합니다. |
| 상태 저장 | 세션의 요청이 공급자 측 상태를 전달했거나 생성했을 수 있습니다. | AI Gateway는 세션의 모든 요청을 고정된 대상으로만 전송하며, 다른 대상으로 대체하지 않습니다. |

성공적인 요청이 해당 대상만 사용할 수 있는 상태를 남길 수 있는 경우 세션은 상태 저장 상태가 되며, 레코드가 만료될 때까지 해당 상태를 유지합니다. 예를 들면 다음과 같습니다.

- 응답을 저장하는(`store`가 `true`이거나 생략된) OpenAI Responses 요청, `previous_response_id`, `conversation` 또는 저장된 항목을 참조하는 요청, 또는 암호화된 추론을 요청하는 요청.
- 확장된 사고가 활성화되어 있거나, 사고 블록, 서버 웹 검색 또는 코드 실행 도구, 코드 실행 컨테이너 또는 업로드된 파일을 포함하는 Anthropic Messages 요청.
- `thinkingConfig`, 사고 서명, `cachedContent` 참조 또는 Files API나 Cloud Storage 파일 참조를 포함하는 Gemini 요청
- 업로드된 파일이나 저장된 오디오를 ID로 참조하는 요청
- AI Gateway가 원래 대상만 읽을 수 있는 추론 상태를 반환하는 경우, API 형식 간에 변환된 요청

대부분의 코딩 Agent 세션은 첫 번째 응답 이후 상태 저장 상태가 되는데, 이는 코딩 Agent가 확장된 사고, 저장된 응답 또는 암호화된 추론을 사용하기 때문입니다.

#### 고정, 가중치 및 대체 {#pinning-weights-and-fallback}

- **가중치 및 순서 변경**: 라우팅 규칙의 가중치나 순서를 변경해도 고정된 세션은 이동하지 않습니다. 새로운 세션과 레코드가 만료된 세션은 새 구성을 사용합니다.
- **우선 대상 지정 세션에서의 대체**: 고정된 대상이 실패하고 다른 대상이 요청을 처리하면, 세션은 프롬프트 캐시가 이미 준비된 해당 대상으로 이동합니다. 원래 대상이 복구된 후에도 세션은 이동한 대상에 유지되며, 레코드가 만료되거나 이후의 대체로 인해 다시 이동할 때까지 유지됩니다.
- **상태 저장 세션의 오류**: 고정된 대상이 오류를 반환하면, AI Gateway는 대체하지 않고 해당 오류를 반환합니다. 차단 모드의 [예산](/ai_gateway/spend_controls/#set-budgets) 또는 적용 모드의 [속도 제한](/ai_gateway/spend_controls/#set-rate-limits)으로 인해 고정된 대상이 차단되면, 다른 대상이 제한 범위 내에 있더라도 `402` 또는 `429` 응답을 반환합니다.
- **고정된 대상을 더 이상 사용할 수 없음**: 상태 저장 세션의 대상이 라우팅 규칙에서 제거되거나, [액세스 정책](/ai_gateway/access_control/)에 의해 더 이상 허용되지 않거나, 요청 형식을 더 이상 지원하지 않는 경우, AI Gateway는 `session_destination_unavailable` 오류 코드와 함께 HTTP `409`을 반환합니다. [세션 대상을 사용할 수 없음](#session-destination-unavailable)을 참조하세요.

AI Gateway가 세션 레코드를 읽거나 쓸 수 없는 경우, 세션 고정 기능이 꺼진 것처럼 요청을 라우팅하며 요청을 실패로 처리하지 않습니다.

프롬프트 지문으로 식별되는 세션은 동일한 방식으로 시작되는 대화에서 공유될 수 있습니다. 이러한 세션에서는 공급자 측 상태가 없는 요청이 상태 저장 레코드를 우선 설정으로 취급하여 고정된 대상을 먼저 시도하고 다른 대상으로의 대체도 허용합니다. 따라서 이전 대화와 동일하게 시작되는 새 대화는 `session_destination_unavailable`로 거부되지 않습니다.

#### 세션 대상을 사용할 수 없음 {#session-destination-unavailable}

상태 저장 세션의 고정된 대상이 더 이상 세션 요청을 처리할 수 없는 경우 AI Gateway는 이 오류를 반환합니다.

| 필드 | 값 |
|---|---|
| HTTP 상태 | `409` Gemini의 경우 오류 상태는 `ABORTED`입니다. |
| `X-Ai-Gateway-Error-Code` 헤더 | `session_destination_unavailable` |
| `X-Should-Retry` 헤더 | `false` 기본적으로 `409` 응답을 재시도하는 OpenAI 및 Anthropic SDK는 이 헤더를 읽고 재시도하지 않습니다. |
| 오류 메시지 | `this conversation is bound to a provider destination that is no longer available; start a new conversation or session` |

동일한 요청을 재시도해도 동일한 오류가 반환됩니다. 복구하려면 새 세션 ID로 새 대화를 시작합니다. 레코드는 세션의 마지막 성공적인 응답 후 4시간이 지나면 만료되며, 이후 세션의 요청은 일반 라우팅을 사용합니다. `previous_response_id`과 같이 이전 대상의 상태를 포함하는 요청은 새 대상에서도 실패할 수 있습니다.

### 세션 및 요청 태그 {#sessions-and-request-tags}

세션과 `x-dd-tag-<KEY>` 요청 태그는 서로 다른 역할을 수행합니다.

| | 세션 (`x-session-id`) | 요청 태그 (`x-dd-tag-<KEY>`) |
|---|---|---|
| 목적 | 하나의 대화 또는 Agent 실행을 식별합니다 | 팀, Agent 또는 환경과 같은 고유한 차원으로 트래픽에 레이블을 지정합니다 |
| 라우팅 | 가중치 기반 순서 지정, 스마트 라우팅 및 세션 고정을 유도합니다 | 영향 없음 |
| [예산](/ai_gateway/spend_controls/#set-budgets), [속도 제한](/ai_gateway/spend_controls/#set-rate-limits) 및 [데이터 캡처 재정의](/ai_gateway/security/#configure-data-capture) | 일치하지 않음 | 사용자 지정 태그 필터와 일치함 |
| Agent Observability | 요청을 하나의 세션으로 그룹화합니다 | 요청의 스팬에 태그를 추가합니다 |

세션에는 자체적인 예산이나 속도 제한이 없습니다. 워크로드의 지출이나 트래픽을 제한하려면 `x-dd-tag-eval_run: <RUN_ID>`과 같은 요청 태그를 보내고, 이를 필터링하는 예산이나 속도 제한을 생성하세요.

두 개의 요청 태그가 세션 의미를 갖습니다.

`x-dd-tag-client_session_id`
: 세션 신호, 우선순위 4위. [세션 신호](#session-signals)를 참조하세요. 또한 요청 태그로 기록됩니다.

`x-dd-tag-session_id`
: 요청에 다른 세션 신호가 없을 때 Agent Observability에서 요청 스팬의 세션을 설정합니다. 라우팅이나 세션 고정에는 영향을 주지 않습니다. 세션별로 라우팅하려면 `x-session-id`를 사용하세요.

### 예시: Agent 역할당 하나의 세션 {#example-one-session-per-agent-role}

Agent 벤치마크와 같은 평가 하네스는 하나의 작업에서 테스트 대상 Agent, 사용자 시뮬레이터, 검토자 또는 평가자 등 여러 역할의 모델을 호출하는 경우가 많습니다. 모든 역할이 동일한 세션 ID를 보내면 해당 요청들은 하나의 세션을 공유합니다.

- 이들은 가중치가 적용된 대상과 고정 레코드를 공유하므로, 한 역할의 상태 저장 요청이 다른 역할들을 해당 대상으로 바인딩하고 그들의 폴백을 제거할 수 있습니다.
- 이들의 요청은 Agent Observability에서 하나의 세션으로 나타나며, Agent의 대화와 시뮬레이터 및 검토자의 대화가 섞이게 됩니다.

역할들이 세션 ID를 보내지 않으면, AI Gateway는 [프롬프트 지문](#prompt-fingerprints)으로만 대화를 구분하며, Agent Observability에는 해당 세션이 표시되지 않습니다.

각 작업의 각 역할에 고유한 세션 ID를 부여하고, 예산을 책정하거나 필터링하려는 차원에 대한 요청 태그를 추가하세요. 다음 예시는 OpenAI Python SDK를 사용합니다.

```python
import os
import uuid

from openai import OpenAI

client = OpenAI(
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1",
    api_key=os.environ["DATADOG_ACCESS_TOKEN"],
)

RUN_ID = uuid.uuid4().hex


def complete(role, task_id, trial, messages):
    return client.chat.completions.create(
        model="router/<RULE_SLUG>",
        messages=messages,
        extra_headers={
            # One session per run, task, trial, and role
            "x-session-id": f"{RUN_ID}:{task_id}:{trial}:{role}",
            # Tags for budgets, rate limits, and filtering
            "x-dd-tag-eval_run": RUN_ID,
            "x-dd-tag-eval_role": role,
        },
    )


# Each role keeps its own session for the whole task
complete("agent", task_id, trial, agent_messages)
complete("user_simulator", task_id, trial, simulator_messages)
complete("reviewer", task_id, trial, reviewer_messages)
```

이 설정을 사용하면 다음과 같습니다.

- 각 역할의 대화는 고유한 대상, 프롬프트 캐시 및 고정 레코드를 가집니다.
- Agent Observability는 각 작업의 각 역할에 대해 별도의 세션을 보여줍니다.
- 사용자 지정 태그 필터 `eval_run:<RUN_ID>`가 포함된 예산 또는 속도 제한은 전체 실행에 적용되며, `eval_role:agent`가 포함된 예산 또는 속도 제한은 Agent의 요청에만 적용됩니다.

동일한 라우팅 규칙의 세션은 독립적으로 분산되므로, 가중치가 적용된 단계에서는 한 작업의 Agent와 사용자 시뮬레이터가 서로 다른 대상에서 시작될 수 있습니다. 각 역할을 특정 모델로 보내려면 각 역할에 고유한 라우팅 규칙이나 모델을 지정하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[7]: https://app.datadoghq.com/llm/gateway/routing