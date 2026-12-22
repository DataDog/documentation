---
description: AI Gateway 트래픽에 가드레일을 적용하고 데이터 캡처 기본값 및 재정의를 통해 기록된 프롬프트와 응답 콘텐츠를 제어하세요.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
- link: /llm_observability/data_governance/access_control/
  tag: 설명서
  text: Agent Observability의 Data Access Control
title: AI Gateway의 Security 및 데이터 캡처
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 미리 보기 상태입니다.
{{< /callout >}}

시작하기 전에 [AI Gateway 필수 구성 요소](/ai_gateway/getting_started/#prerequisites)를 검토하세요.

## 가드레일 적용 {#apply-guardrails}

가드레일은 AI Gateway에서 지원되는 LLM 트래픽을 평가합니다. 가드레일은 [AI Guard 정책][ai_guard-1]에 의해 구동됩니다. 가드레일은 모든 트래픽 또는 특정 라우팅 규칙에 AI Guard 정책을 연결합니다. **Monitor only**를 사용하여 정책 결정을 관찰한 다음, **Block unsafe**를 선택하여 이를 적용하세요. 정책은 AI Guard가 무엇을 감지할지 정의하고, 가드레일은 어떤 트래픽을 평가할지 그리고 AI Gateway가 결과를 어떻게 처리할지 정의합니다.

AI Gateway 트래픽의 경우, 가드레일의 **AI Gateway Action**은 정책의 **Enforcement mode**와 관계없이 `DENY`가 요청을 중지할지 여부를 제어합니다. **Monitor only** 가드레일은 정책이 **Block unsafe**로 설정된 경우에도 요청을 계속 진행하도록 허용합니다. **Block unsafe** 가드레일은 정책이 **Monitor only**로 설정된 경우에도 `DENY`를 차단합니다.

조직 전체에 정책을 적용하기 전에 테스트 라우팅 규칙에 가드레일을 먼저 적용해 보세요.

### 전제 조건 {#prerequisites}

- [AI Gateway 필수 구성 요소][ai_guard-2]를 완료하고 액세스 가능한 모델 또는 라우팅 규칙을 구성하세요.
- 가드레일은 미리 보기 기간 동안 조직별로 활성화됩니다. {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Guardrails{{< /ui >}}이 보이지 않으면 고객 성공 관리자에게 문의하세요.
- 가드레일을 관리하려면 `ai_gateway_config_read` 및 `ai_gateway_config_write` 권한이 있어야 합니다. 라우팅 규칙에 정책을 연결하려면 해당 규칙에 대한 보기 및 편집 액세스 권한도 필요합니다.
- 정책을 선택하려면 **AI Guard View** (`ai_guard_view`) 권한이 있어야 합니다. 정책을 생성하거나 편집하려면 **AI Guard Write** (`ai_guard_write`) 권한도 있어야 합니다. [AI Guard 권한][ai_guard-3]을 참조하세요.
- **AI Gateway를 호출하는 데 사용된 동일한 자격 증명**은 **AI Gateway Usage**(`ai_gateway_usage`) 및 **AI Guard Evaluate**(`ai_guard_evaluate`)를 모두 허용해야 합니다. 호출하는 사용자 또는 서비스 계정과 자격 증명 범위 모두 이러한 작업을 허용해야 합니다. 관리자의 권한이 애플리케이션의 자격 증명에 평가 액세스 권한을 부여하지는 않습니다.

### 가드레일 범위 선택 {#choose-the-guardrail-scope}

| 대상 | 평가된 트래픽 |
|---|---|
| **전체** | 경로별 가드레일이 없는 모든 AI Gateway 요청입니다. 이는 조직 기본값입니다. |
| **경로** | 선택한 라우팅 규칙으로 전송된 요청(`router/support-assistant` 등). |

경로별 가드레일은 해당 경로에 대한 조직 기본값을 대체합니다. 정책은 누적되지 않습니다. 호출자가 원래 요청한 라우팅 규칙이 가드레일을 결정합니다. 이 선택 사항은 중첩된 라우팅 규칙 및 대체 대상에도 적용됩니다.

### 가드레일 생성 {#create-a-guardrail}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Guardrails{{< /ui >}}][ai_guard-4]로 이동하여 {{< ui >}}New guardrail{{< /ui >}}을 클릭합니다.
2. {{< ui >}}Target{{< /ui >}}에서 {{< ui >}}Everything{{< /ui >}}을 선택하거나, {{< ui >}}Route{{< /ui >}}을 선택하고 라우팅 규칙을 선택합니다.
3. {{< ui >}}Existing policy{{< /ui >}} 항목을 선택합니다. 정책을 생성하려면:
   1. {{< ui >}}New policy name{{< /ui >}}을 입력합니다. AI Gateway 정책 이름은 `datadog-ai-gateway.` 접두사를 사용합니다.
   2. {{< ui >}}Create in AI Guard{{< /ui >}}를 클릭하여 정책 편집기를 엽니다.
   3. 정책을 구성하고 저장합니다. 탐지 설정에 대해서는 [AI Guard 정책 구성][ai_guard-1]을 참조하십시오.
   4. 가드레일 양식으로 돌아가서 {{< ui >}}Refresh policy list{{< /ui >}}를 클릭하고 저장된 정책을 선택합니다.
4. {{< ui >}}AI Gateway Action{{< /ui >}}에서 {{< ui >}}Monitor only{{< /ui >}} 또는 {{< ui >}}Block unsafe{{< /ui >}}를 명시적으로 선택합니다. 양식은 기본적으로 {{< ui >}}Block unsafe{{< /ui >}}으로 설정됩니다.
5. {{< ui >}}Attach policy{{< /ui >}}를 클릭합니다. 저장된 대상과 정책을 검토한 다음 [가드레일 확인](#verify-the-guardrail) 섹션의 단계를 따릅니다.

가드레일을 변경하려면 동일한 대상에 정책을 다시 연결합니다. 새 가드레일이 이전 가드레일을 대체합니다. 새 요청을 확인하기 전에 구성 변경 사항이 적용되도록 기다립니다.

### 작업 선택{#choose-an-action}

| 작업 | 동작 |
|---|---|
| **Monitor only** | 지원되는 프롬프트 콘텐츠를 비동기식으로 평가합니다. 정책 거부 및 민감한 데이터 검색 결과는 모델 요청을 차단하지 않습니다. 응답은 평가되지 않습니다. |
| **Block unsafe** | 모델을 호출하기 전에 지원되는 프롬프트 콘텐츠를 평가합니다. 정책 거부 시 요청이 차단됩니다. 또한 성공적으로 버퍼링된 채팅 완료 출력을 반환하기 전에 평가합니다. |

AI Gateway UI에서 생성된 가드레일의 경우, **Block unsafe**는 민감한 데이터 검색 결과도 차단합니다. 평가자 시간 초과, 네트워크 오류 또는 서버 오류로 인해 평가가 수행되지 않으면 요청이 거부됩니다. **Monitor only**는 이러한 결과와 평가자 가용성 실패를 통과시킵니다.

AI Gateway UI 외부에서 생성된 가드레일은 저장된 민감한 데이터 또는 평가자 오류 설정이 다를 수 있습니다. UI에서 정책을 다시 연결하면 위에 설명된 동작이 적용됩니다.

**Block unsafe**에서는 다른 오류로 인해 요청이 완료되지 않을 수도 있습니다. 여기에는 평가 권한 오류, 지원되지 않는 콘텐츠, 잘못된 결과, 너무 큰 평가 페이로드 및 평가자 속도 제한이 포함됩니다. 평가 실패는 정책 거부와 다릅니다. [문제 해결](#troubleshooting) 섹션을 참조하세요.

### 평가 범위 {#evaluation-coverage}

| 요청 API | 프롬프트 평가 | 응답 평가 |
|---|---|---|
| OpenAI Chat Completions | 버퍼링 및 스트리밍 요청에 대해 지원되는 일반 텍스트 대화 콘텐츠입니다. | **Block unsafe**에서 성공적으로 버퍼링된 출력입니다. |
| OpenAI Responses | 버퍼링 및 스트리밍 요청에 대해 지원되는 명시적 일반 텍스트 입력 및 지침입니다. | 평가되지 않음. |
| Anthropic Messages | 버퍼링 및 스트리밍 요청에 대해 지원되는 텍스트 입력입니다. | 평가되지 않음. |
| Native Gemini | 평가되지 않음. | 평가되지 않음. |

스트리밍된 출력은 평가되지 않습니다. AI Guard는 AI Gateway 요청에 대한 도구 정의, 도구 호출 또는 도구 결과를 평가하지 않습니다. 도구 콘텐츠만 포함된 요청은 지원되는 텍스트가 없으므로 평가를 건너뛸 수 있습니다. 이미지나 오디오와 같은 지원되지 않는 미디어는 **Block unsafe**에서 거부를 유발할 수 있습니다.

성공적인 모델 응답만으로는 AI Guard가 요청을 평가했음을 증명할 수 없습니다. 완료된 평가에 대해 일치하는 AI Gateway 스팬을 확인하세요.

#### 민감한 데이터 스캔 {#sensitive-data-scanning}

AI Guard 정책에서 [민감한 데이터 스캔][ai_guard-5]을 구성하세요. AI Gateway UI에서 생성된 가드레일의 경우, **Monitor only**는 차단 없이 탐지 결과를 기록하며, **Block unsafe**는 민감한 데이터 탐지 결과를 차단합니다.

가드레일은 콘텐츠를 마스킹하지 않습니다. 허용된 요청이 마스킹된 요청은 아닙니다. AI Guard [민감한 데이터 마스킹][ai_guard-9]은 직접적인 SDK 호출 및 HTTP API를 지원합니다. AI Gateway는 전달하는 콘텐츠에 해당 마스킹을 적용하지 않습니다.

#### 데이터 캡처 및 평가 {#data-capture-and-evaluation}

[AI Gateway 데이터 캡처][ai_guard-6]는 Agent Observability에 기록되는 프롬프트 및 응답 콘텐츠를 제어합니다. **Metadata only**는 가드레일을 비활성화하지 않으며, AI Gateway는 평가를 위해 지원되는 콘텐츠를 AI Guard로 계속 전송합니다. 캡처 설정과 가드레일 작업을 별도로 선택하세요.

### 가드레일 확인 {#verify-the-guardrail}

합성 콘텐츠와 격리된 라우팅 규칙을 사용합니다. 적용 여부를 테스트하기 위해 조직 전체의 가드레일을 변경하지 않습니다.

1. 전용 AI Guard 정책을 생성합니다. 마지막으로 평가된 메시지에서 `gatewayguardtest`과 같은 무해한 테스트 키워드를 거부하는 [사용자 지정 규칙][ai_guard-7]을 추가합니다.
2. **Monitor only**를 명시적으로 선택한 상태에서 정책을 테스트 경로에 연결합니다.
3. 애플리케이션의 자격 증명을 사용하여 테스트 경로로 버퍼링된 채팅 완료 요청을 보냅니다.

   ```shell
   curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
     -d '{
       "model": "router/<TEST_ROUTE_SLUG>",
       "stream": false,
       "messages": [{"role": "user", "content": "Reply with hello."}]
     }'
   ```

4. Confirm the request succeeds. In [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][ai_guard-8], follow the request into Agent Observability and check that prompt evaluation completed with an `ALLOW` decision.
5. Change the last message to `Reply briefly to gatewayguardtest.` and repeat the request. Confirm that the model request continues and prompt evaluation completes with `DENY`. A skipped or failed evaluation does not verify monitoring.
6. Change the guardrail action to **Block unsafe**, save, and repeat the keyword request. For this Chat Completions request, expect HTTP `422` and `guardrail_violation` in both the `X-Ai-Gateway-Error-Code` header and the response's `error.code`. Confirm a completed prompt denial in the matching span.
7. Repeat the harmless request and confirm it still succeeds. This distinguishes selective enforcement from a credential, model-access, or evaluator failure.
8. Remove the temporary rule. To return the target to its previous behavior, attach the policy again with the original action.

Match the route, caller, and timestamp when reviewing evaluation evidence. For streaming, Responses, and Anthropic traffic, verify prompt coverage separately; this procedure does not prove output evaluation for those request types.

### Troubleshooting 

| Symptom | Check |
|---|---|
| The policy is missing from the selector. | Confirm **AI Guard View**, check the `datadog-ai-gateway.` policy-name prefix, and refresh the policy list after saving in AI Guard. |
| Evaluation fails for an application's credential. | Confirm that both the principal and credential scope permit `ai_gateway_usage` and `ai_guard_evaluate`. |
| A request succeeds without an evaluation. | Check the requested route's effective guardrail, supported API and content, and whether the evaluation completed asynchronously. Without a guardrail, AI Guard does not evaluate the request. |
| A request returns `guardrail_violation`. | AI Guard denied evaluated content, or a sensitive-data finding triggered blocking. Inspect the evaluation decision. |
| A request returns `guardrail_unavailable`. | AI Gateway could not complete a required evaluation. Check permission, payload, supported content, and evaluator availability. This code does not mean that unsafe content was detected. |
| A monitoring request is refused. | Check for errors resolving the guardrail or policy. **Monitor only** allows findings from an evaluated policy; it does not bypass configuration errors or other AI Gateway controls. |

When a guardrail refuses an AI Gateway request, OpenAI-compatible requests return HTTP `422` and native Anthropic requests return HTTP `400`. Inspect `X-Ai-Gateway-Error-Code` to distinguish a policy violation from an unavailable evaluation.

## Configure data capture 

AI Gateway records supported inference requests in Agent Observability. Requests rejected before processing, such as authentication failures or malformed request bodies, might not appear there. The data capture mode controls whether a span includes prompt and response content.

There are two capture modes. **Metadata only** can optionally add *capture items*, which are the only extra detail it records. Each item is either *structure* (the shape of the conversation, such as which tools were called and the role of each message) or *counts* (numbers, such as how many tool calls happened or how large the tool results were). No item records conversation text.

| Mode | What is recorded |
|---|---|
| Metadata only (default) | Request and response metadata, such as the model, provider, status, latency, token usage, and cost. No prompt or response content. Optional capture items add structure and counts. |
| Full capture | Everything in Metadata only, plus prompt, response, reasoning, and tool content (tool arguments and results). All capture items apply. |

When a request has no capture setting, or AI Gateway can't read the configuration, the request uses Metadata only with no capture items.

In every mode, a span also records the request's tag values, the caller's email, and, for a failed provider call, the provider's error message.

### Capture items 

Capture items apply only under Metadata only. An item can require other items, because it already reveals what those items record. When you select an item in the UI, AI Gateway also selects what it requires, and clearing an item clears the items that depend on it. The API rejects a set that breaks a dependency.

| Item | Kind | What it adds to the span | Requires |
|---|---|---|---|
| Tool usage counts (`tool_usage`) | Counts | The `tool_call_count` and `tool_result_count` metrics. | None |
| Tool output size (`tool_output_size`) | Counts | The `tool_output_estimated_tokens` and `tool_output_avg_estimated_tokens` metrics, and `tool_output_tokens` on each tool span. | Tool usage counts |
| Tool names (`tool_names`) | Structure | Each tool call and result, with its tool name, ID, and type. No arguments or result text. | Tool usage counts |
| Conversation shape (`conversation_shape`) | Structure | Every message with its role, and no text. | Tool usage counts |
| Input size by role (`input_size_by_role`) | Counts | An `input_estimated_tokens_<ROLE>` metric for each role, such as `system`, `user`, `assistant`, and `tool`. | Tool output size |
| Available tools (`available_tools`) | Structure | The names of the tools the request offered. No descriptions or schemas. | None |
| Generation settings (`generation_settings`) | Counts and structure | Numeric and enumerated settings, such as temperature, max tokens, top p, reasoning effort, and the finish reason. | None |

The following never reach a span under Metadata only, whichever items you select:

- Message, system prompt, and reasoning text
- Tool arguments and tool result text
- Tool descriptions and schemas
- Message IDs, and role names that a caller defined
- Parameters that can carry text, such as stop sequences, response schemas, tool choice, and logit bias

AI Gateway keeps a tool name, ID, or type only if it looks like an identifier (up to 128 letters, digits, and `_.:/-`). It keeps an enumerated request setting only if it is a value a provider defines.

Token counts for these items are estimates at 4 bytes per token, not tokenizer counts, and they don't replace the provider's usage and cost metrics. Tool calls are counted in the response. Tool results are counted since the model's previous turn, so summing a trace counts each result once. If AI Gateway can't decode a request or response, it reports no counts for that side instead of zeros.

AI Gateway also writes the item metrics to span metadata as `capture.<METRIC>`, for example `@meta.metadata.capture.tool_call_count`. The span's `capture.mode` and `capture.metadata` fields record the mode and the items that applied.

### What appears in Agent Observability spans 

| Span detail | Metadata only | Metadata only with items | Full capture |
|---|---|---|---|
| Model, provider, status, latency | {{< X >}} | {{< X >}} | {{< X >}} |
| 토큰 사용량 및 비용 | {{< X >}} | {{< X >}} | {{< X >}} |
| 도구 호출 및 결과 수 | | 도구 사용 횟수 | {{< X >}} |
| 도구 출력 크기 | | 도구 출력 크기 | {{< X >}} |
| 도구 이름 및 ID | | 도구 이름 | {{< X >}} |
| 텍스트 없는 메시지 역할 | | 대화 형태 | {{< X >}} |
| 역할별 입력 크기 | | 역할별 입력 크기 | {{< X >}} |
| 사용 가능한 도구 이름 | | 사용 가능한 도구 | {{< X >}} |
| 생성 설정 | | 생성 설정 | {{< X >}} |
| 프롬프트, 응답 및 추론 텍스트 | | | {{< X >}} |
| 도구 인수 및 결과 | | | {{< X >}} |

### 조직 기본값 및 재정의 설정 {#set-the-organization-default-and-overrides}

{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}}에서 조직 기본 모드 및 항목을 설정합니다. 메타데이터 전용 항목을 선택하려면 {{< ui >}}Metadata only{{< /ui >}}을 선택하고 {{< ui >}}Customize{{< /ui >}}을 엽니다.

선택한 요청에 다른 모드나 다른 항목을 적용하려면 {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Data capture{{< /ui >}} 아래에 재정의를 만듭니다. 재정의에는 이름, 요청 필터, 모드, 그리고 메타데이터 전용 설정 시 고유 항목이 포함됩니다. 재정의는 조직 기본값의 항목을 상속하지 않습니다. 즉, 조직 기본값에서 일부 항목을 선택하더라도 항목이 없는 메타데이터 전용으로 설정된 재정의는 항목을 기록하지 않습니다.

재정의는 사용자, 팀, 모델, 공급자 또는 사용자 지정 태그와 일치할 수 있습니다. 재정의의 모든 필터는 일치해야 하며, 각 필터는 하나의 값을 가집니다. 여러 값 중 하나와 일치시키려면 별도의 재정의를 만듭니다. 사용자 지정 태그는 대소문자를 포함하여 정확한 `x-dd-tag-<KEY>` 헤더 값과 일치합니다. 태그 키는 소문자로 시작해야 하며 소문자, 숫자, 밑줄, 마침표, 슬래시 또는 하이픈만 포함할 수 있습니다. AI Gateway는 허용된 형식이 아닌 키를 가진 헤더를 무시하므로 해당 키에 대한 재정의는 일치하지 않습니다. 모델 및 공급자 필터는 라우팅 규칙 및 폴백을 통해 도달한 대상을 포함하여 실제 대상과 일치합니다.

팀 캡처 재정의를 사용하려면 `x-ai-gateway-team: <TEAM_SLUG>` 헤더를 통해 해당 팀을 선택해야 합니다. 팀 예산 및 속도 제한과 달리, 팀 캡처 재정의는 팀 멤버십만으로는 요청과 일치하지 않습니다.

#### 우선 순위 {#precedence}

1. 일치하는 재정의가 없으면 조직 기본 모드와 항목이 적용됩니다.
2. 일치하는 재정의 중 하나라도 메타데이터 전용인 경우, 조직 기본값이나 다른 일치하는 재정의가 전체 캡처이더라도 요청은 메타데이터 전용을 사용합니다.
3. 메타데이터 전용 설정 하에서는 일치하는 모든 메타데이터 전용 재정의가 해당 항목을 선택한 경우에만 항목이 적용됩니다. 전체 캡처 재정의는 항목을 축소하지 않습니다.
4. 일치하는 모든 재정의가 전체 캡처인 경우, 요청은 전체 캡처를 사용합니다.

전체 캡처를 활성화하거나 전체 캡처를 더 많은 트래픽으로 확장할 수 있는 변경을 수행할 때는 변경 사항을 확인해야 합니다. 메타데이터 전용 항목만 변경하는 경우에는 확인이 필요하지 않습니다.

#### 예시 {#example}

조직의 기본 설정은 {{< ui >}}Tool usage counts{{< /ui >}}를 사용하는 메타데이터 전용입니다. 플랫폼 팀은 자체 디버깅을 위해 전체 콘텐츠를 원하지만, 규제 대상인 특정 고객의 트래픽은 민감한 정보가 가려진 상태로 유지되기를 원합니다. 다음 재정의를 생성합니다.

| 재정의 | 필터 | 모드 | 항목 |
|---|---|---|---|
| `platform-debug` | 팀: `platform` | 전체 캡처 | 없음 |
| `regulated` | 사용자 지정 태그: `customer=acme` | 메타데이터 전용 | 도구 사용 횟수, 도구 출력 크기 |

| 요청 | 모드 및 항목 |
|---|---|
| 태그가 없는 다른 팀의 요청 | 메타데이터 전용, 도구 사용 횟수(조직 기본값) |
| 팀 `platform`, 태그 없음 | 전체 캡처(`platform-debug`) |
| 팀 `platform`, 태그 `customer=acme` | 메타데이터 전용, 도구 사용 횟수 및 도구 출력 크기. 두 재정의가 모두 일치하며 메타데이터 전용 재정의가 우선합니다. 전체 캡처 재정의는 항목을 축소하지 않습니다. |
| 다른 팀, 태그 `customer=acme` | 메타데이터 전용, 도구 사용 횟수 및 도구 출력 크기(`regulated`) |

팀 필터와 일치하도록 `x-ai-gateway-team: platform` 헤더를 보내고, 태그와 일치하도록 `x-dd-tag-customer: acme`를 보냅니다.

민감한 프롬프트나 응답을 보내기 전에 요청에 적용되는 모드를 확인합니다.

1. 조직 기본값 및 일치하는 캡처 재정의를 검토합니다.
2. 워크로드와 동일한 호출자, 팀 선택, 사용자 지정 태그, 모델 또는 라우팅 규칙을 사용하여 무해한 테스트 요청을 보냅니다.
3. 요청의 AI Gateway 스팬을 열고 기록된 필드를 검토합니다.

### 캡처된 콘텐츠를 볼 수 있는 사람 제한 {#restrict-who-can-view-captured-content}

데이터 캡처는 AI Gateway가 기록하는 내용을 제어합니다. 이는 누가 읽을 수 있는지는 제어하지 않습니다. 조직 내에서 Agent Observability 추적을 볼 수 있는 사람은 누구나 AI Gateway 스팬을 열고 캡처된 프롬프트와 응답을 읽을 수 있습니다.

워크로드에 대해 전체 캡처를 유지하면서 스팬을 읽을 수 있는 사람을 제한하려면 해당 스팬을 Data Access Control이 적용된 [Restricted Dataset](/llm_observability/data_governance/access_control/)에 배치합니다. 캡처는 계속 작동하며, 권한을 부여한 팀이나 역할 외부의 사용자는 스팬을 볼 수 없습니다.

Restricted Dataset은 태그별로 스팬을 선택합니다. 워크로드를 표시하는 태그를 선택합니다.

| 경계 | 워크로드에서 설정하는 방법 | 참고 |
|---|---|---|
| 애플리케이션 이름 (`ml_app`) | 각 요청과 함께 `x-dd-tag-ml_app: <APPLICATION_NAME>`를 보냅니다. [요청을 애플리케이션에 귀속시키기](/ai_gateway/applications/#attribute-requests-to-an-application)를 참조하세요. | 권장. 헤더가 없으면 AI Gateway 스팬은 `datadog-ai-gateway` 값을 사용합니다. 단, 호출자가 Agent Observability 추적 컨텍스트를 전파하는 경우에는 호출 애플리케이션의 이름을 사용합니다. `ml_app` 필터는 애플리케이션의 평가자 구성 및 관리형 프롬프트를 제한하는 유일한 필터이기도 합니다. |
| 다른 스팬 태그 | `x-dd-tag-<KEY>: <VALUE>`을 보냅니다(예: `x-dd-tag-data_scope: restricted`). | 추적만 제한합니다. Data Access Control은 각 텔레메트리 유형에 대해 하나의 태그 키를 사용하므로, 조직의 모든 Agent Observability 데이터 세트가 해당 키를 사용하는 경우에만 작동합니다. 이미 `ml_app` 사용 중인 항목이 있다면 대신 애플리케이션 이름을 사용하세요. |

제한을 설정하려면 다음 단계를 따릅니다.

1. 태그와 값을 선택하고 워크로드의 모든 요청에서 헤더를 보냅니다. 값에는 소문자, 숫자, 하이픈, 밑줄을 사용합니다.
2. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Data Access Control{{< /ui >}}](https://app.datadoghq.com/organization-settings/data-access-controls)에서 Restricted Dataset을 생성합니다. 제품으로 Agent Observability를 선택하고, 태그와 값을 입력한 다음, 스팬을 읽어야 하는 팀이나 역할에 액세스 권한을 부여합니다. Restricted Dataset을 생성하려면 Datadog Admin 역할 또는 `user_access_manage` 권한이 필요합니다. 둘 다 없는 경우, 조직 관리자에게 태그, 해당 값, 그리고 권한을 부여할 팀이나 역할을 보냅니다.
3. 테스트 요청을 보낸 다음, 권한을 부여받은 팀이나 역할에 속하지 않은 사용자와 함께 해당 스팬이 표시되지 않는지 확인합니다. 필터가 어떤 스팬과도 일치하지 않는 Restricted Dataset은 아무것도 제한하지 않으며 경고도 표시하지 않습니다.

액세스 권한은 개별 사용자가 아닌 팀과 역할에 부여됩니다. 한 사용자에게만 액세스를 제한하려면 해당 멤버만 포함하고 조직 내 누구도 참여할 수 없는 팀에 권한을 부여하세요.

다음에 유의하세요.

- **태그가 지정된 요청만 제한됩니다.** 헤더를 생략한 요청은 기본 애플리케이션 아래에 기록되며 추적을 볼 수 있는 모든 사용자에게 계속 표시됩니다. 경계 외부의 콘텐츠가 기록되지 않도록 하려면 조직 기본값을 Metadata only로 유지하고 제한된 워크로드와 동일한 사용자, 팀 또는 사용자 지정 태그에 대해 Full capture 재정의를 생성하세요.
- **다른 제품에는 자체적인 제한이 필요합니다.** 호출 애플리케이션이 OpenTelemetry 등을 통해 APM 추적이나 사용자 지정 메트릭으로 동일한 프롬프트 및 응답을 보내는 경우, 해당 제품에 대해 경계가 일치하는 Restricted Dataset을 생성하세요. [Data Access Control](/account_management/rbac/data_access/#agent-observability)을 참조하세요.
- **모니터는 모든 데이터를 읽습니다.** 모니터는 데이터에 대한 전체 액세스 권한으로 평가되므로, Agent Observability 데이터에 대해 모니터를 생성할 수 있는 사용자를 검토하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[ai_guard-1]: /security/ai_guard/policies/
[ai_guard-2]: /ai_gateway/getting_started/#prerequisites
[ai_guard-3]: /security/ai_guard/setup/#permissions
[ai_guard-4]: https://app.datadoghq.com/llm/gateway/guardrails
[ai_guard-5]: /security/ai_guard/policies/#sensitive-data-scanning
[ai_guard-6]: /ai_gateway/security/#configure-data-capture
[ai_guard-7]: /security/ai_guard/policies/#custom-rules
[ai_guard-8]: https://app.datadoghq.com/llm/gateway
[ai_guard-9]: /security/ai_guard/sensitive_data_redaction/