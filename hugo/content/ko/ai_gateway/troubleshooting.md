---
description: 인증 실패, 지출 및 속도 제한, 사용할 수 없는 모델, 누락된 추적, 게이트웨이 오류를 진단합니다.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
title: AI Gateway 문제 해결
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 미리 보기 상태입니다.
{{< /callout >}}

## 401 또는 403 응답 {#401-or-403-responses}

- 자격 증명이 기본 URL과 동일한 Datadog 조직 및 사이트에 대해 유효한지 확인합니다.
- 사용자 또는 서비스 계정과 자격 증명의 범위가 `ai_gateway_usage`을 허용하는지 확인합니다.
- 액세스 정책 또는 기본 정책이 해당 사용자 또는 서비스 계정의 요청된 모델이나 라우팅 규칙 사용을 허용하는지 확인합니다.
- 개인 액세스 토큰 또는 서비스 액세스 토큰을 `Authorization: Bearer` 헤더에 전송합니다. 인증 스킴을 정확히 `Bearer`로 표기하고, 토큰을 `x-api-key` 헤더에 전송하지 않습니다.
- [구독](/ai_gateway/providers/#use-subscription-providers)으로 로그인한 코딩 Agent의 경우, 애플리케이션 키가 아닌 개인 액세스 토큰을 `dd-application-key` 헤더에 전송합니다.
- `401` 또는 `403` 응답은 공급자 키가 취소된 경우처럼 모델 공급자에서 발생할 수도 있습니다. 해당 응답에는 공급자의 본문이 포함되어 있으며 `X-Ai-Gateway-Error-Code` 헤더는 없습니다. 공급자의 통합 계정을 확인합니다.

## 402 응답 {#402-responses}

차단 모드의 예산이 요청에 대한 모든 대상을 차단했습니다. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Budgets{{< /ui >}}][9] 페이지에서 예산의 필터, 추적된 지출 및 기간을 검토합니다. AI Gateway는 예산이 한 대상을 차단하고 다른 대상이 남아 있을 때 대체 경로를 사용합니다.

## 429 응답 {#429-responses}

- 응답에 `X-Ai-Gateway-Error-Code: gateway_rate_limit`이 포함된 경우, 적용 모드의 AI Gateway [속도 제한](/ai_gateway/spend_controls/#set-rate-limits)으로 인해 요청이 거부된 것입니다. `X-Ai-Gateway-Ratelimit-Id` 헤더를 사용하여 [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Rate limits{{< /ui >}}][15] 페이지에서 규칙을 찾습니다. `Retry-After` 기간이 지난 후 다시 시도합니다.
- 응답에 `X-Ai-Gateway-Error-Code: gateway_concurrency_limit`가 포함되어 있다면, 조직에서 동시에 진행 중인 AI Gateway 요청이 너무 많습니다. `Retry-After`에 명시된 시간이 지난 후 다시 시도합니다.
- 응답에 `X-Ai-Gateway-Error-Code`가 포함되어 있지 않으면, 모델 공급자가 `429`을 반환한 것입니다. 계정에 적용되는 공급자의 요청 속도 제한을 확인하거나 다른 공급자에 [대체 대상](/ai_gateway/routing/#fallback-behavior)을 추가합니다.

## 모델 사용 불가 {#model-unavailable}

- 정확한 `<PROVIDER_SLUG>/<MODEL_ID>` 또는 `router/<RULE_SLUG>` 값을 확인합니다.
- 모델이 공급자에서 검색되었거나 수동으로 추가되었는지, 그리고 호출한 작업을 지원하는지 확인합니다.
- 액세스 정책 또는 기본 정책이 해당 공급자 및 모델에 대한 액세스를 허용하는지 확인합니다.

업스트림 공급자로부터 사용 가능한 모델이 AI Gateway 공급자에서 활성화되지 않았을 수 있습니다.

## Agent Observability에서 요청 표시 안 됨 {#request-not-visible-in-agent-observability}

시간 범위와 조직을 확인하고 요청이 AI Gateway에 도달했는지 확인합니다. HTTP 상태 및 응답 본문을 확인합니다. AI Gateway는 대상을 선택하기 전에 거부한 요청: 인증 실패, 잘못된 형식의 요청, 알 수 없는 모델(`model_not_found`), 거부된 `x-ai-gateway-team` 헤더 및 호출자가 사용할 수 없는 라우팅 규칙에 대해서는 스팬을 기록하지 않습니다. 스팬이 나타나기까지 최대 1분이 소요될 수 있습니다. 스팬에는 요청에 전체 캡처가 적용되는 경우에만 프롬프트 및 응답 콘텐츠가 포함됩니다.

## 오류 코드 {#error-codes}

AI Gateway가 생성하는 오류에는 `X-Ai-Gateway-Error-Code` 응답 헤더가 포함됩니다. OpenAI 및 Anthropic의 경우 동일한 코드가 응답 본문의 `error.code` 필드에 있습니다. Gemini의 경우 헤더에서 코드를 읽습니다. Gemini에서 `error.code` 필드의 값은 숫자로 표시된 HTTP 상태입니다.

두 가지 경우에는 오류 코드 헤더가 없습니다. 인증 실패 시 HTTP `401` 상태와 함께 본문 `{"errors": ["Unauthorized"]`를 반환합니다. 스트리밍 요청 시 AI Gateway가 응답을 시작한 후 발생하는 오류는 스트림의 오류 이벤트로 도착합니다.

공급자의 `4xx` 또는 `5xx` 응답은 원래 상태를 유지하며 `X-Ai-Gateway-Error-Code`을 포함하지 않습니다. 형식이 변환된 요청의 경우 AI Gateway는 호출한 API의 형식으로 오류 본문을 반환합니다. 그렇지 않은 경우 본문은 공급자 자체의 것입니다. 해당 응답은 아래에 나열되어 있지 않습니다.

다음 목록은 AI Gateway가 각 `X-Ai-Gateway-Error-Code` 값과 함께 반환하는 HTTP 상태와 해당 코드의 의미를 보여줍니다. 항목에 세 개의 HTTP 상태가 나열된 경우, 해당 순서대로 OpenAI, Anthropic, Gemini에 적용됩니다.

`invalid_gateway_team`
: HTTP `400`. `x-ai-gateway-team`가 비어 있거나 중복되었거나 유효한 Datadog 팀 슬러그가 아닙니다.

`gateway_team_forbidden`
: HTTP `403`. 호출자가 선택한 Datadog 팀의 구성원이 아닙니다.

`gateway_team_user_required`
: HTTP `403`. 팀을 선택하려면 Datadog 사용자 ID가 필요합니다. 사용자 컨텍스트가 없는 서비스 액세스 토큰으로는 팀을 선택할 수 없습니다.

`gateway_team_unavailable`
: HTTP `503`. Datadog 팀 멤버십을 확인할 수 없습니다. 요청을 다시 시도합니다.

`gateway_rate_limit`
: HTTP `429`. 게이트웨이 [속도 제한](/ai_gateway/spend_controls/#set-rate-limits)이 초과되었습니다. 응답은 `Retry-After`, `X-Ai-Gateway-Ratelimit-Id` 및 `X-Ai-Gateway-Ratelimit-{Limit,Remaining,Reset}-<METRIC>`도 설정합니다. 더 긴 기간에 걸친 요청 거부의 경우 `X-Ai-Gateway-Ratelimit-Window`이 해당 기간을 식별합니다. 공급자 `429`에는 `X-Ai-Gateway-Error-Code`이 없습니다.

`gateway_concurrency_limit`
: HTTP `429`. 조직에서 동시에 진행 중인 AI Gateway 요청이 너무 많습니다. 응답은 `Retry-After`을 설정합니다. 요청이 완료된 후 다시 시도합니다.

`rate_limit_pricing_unavailable`
: HTTP `400`. 적용 모드에서 일치하는 지출 속도 제한이 적용되지만, AI Gateway에 대상 모델에 대한 가격이 설정되어 있지 않습니다. OpenAI, Anthropic 및 Gemini는 HTTP `400`을 반환하며, Gemini는 표준 상태 `FAILED_PRECONDITION`를 사용합니다. [{{< ui >}}Model Catalog{{< /ui >}}][11]에서 토큰당 청구되는 모델에 대해 사용 가능한 가격을 설정합니다. 가격이 책정된 모델을 선택하거나 속도 제한을 경보 모드로 전환할 수도 있습니다.

`budget_exceeded`
: HTTP `402`. 현재 기간에 대해 일치하는 AI Gateway 예산이 소진되었습니다. OpenAI, Anthropic 및 Gemini는 모두 HTTP `402`을 반환합니다. Gemini의 경우 표준 상태는 `FAILED_PRECONDITION`입니다. 자동으로 재시도하지 않습니다. 예산을 늘리거나 기간이 재설정될 때까지 기다립니다.

`budget_pricing_unavailable`
: HTTP `400`. 블록 모드에서 일치하는 예산이 적용되지만, AI Gateway에 대상 모델에 대한 가격이 설정되어 있지 않아 요청 비용을 계산할 수 없습니다. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][11]에서 모델에 대한 사용자 지정 가격을 설정하거나 예산을 경보 전용 모드로 전환합니다.

`model_not_found`
: HTTP `400`. 요청의 모델, 라우터 또는 공급자 식별자가 알려진 대상으로 확인되지 않습니다. 알 수 없는 모델, 공급자 슬러그, 라우팅 규칙 또는 비어 있거나 잘못된 형식의 식별자가 있는지 확인합니다. `message`은 모델에 `<PROVIDER_SLUG>/` 또는 `router/` 접두사가 누락된 경우를 나타냅니다. 그렇지 않은 경우, 어떤 식별자가 실패했는지는 나타내지 않습니다. 모델 접두사나 `x-ai-gateway-provider` 헤더에 구성되지 않은 공급자 슬러그도 이 코드를 반환합니다. OpenAI의 `model_not_found` 코드를 이미 처리하는 클라이언트는 계속 작동합니다.

`bad_request`
: HTTP `400`. 잘못된 JSON 본문, 잘못된 카테고리 필터 또는 알 수 없는 작업과 같이 AI Gateway가 전달 전에 거부한 잘못된 형식의 요청입니다. `message`을 사용해 어떤 것인지 확인하세요.

`request_too_large`
: HTTP `413`. 요청 본문이 64 MiB 제한을 초과합니다.

`unsupported_operation`
: HTTP `400`. 요청된 작업을 지원하는 적격 대상이 없습니다(예: 번역기가 매핑할 수 없는 Responses 필드).

`websocket_not_supported`
: HTTP `426`. Codex WebSocket 연결과 같은 `GET /responses` 요청이 거부되었습니다. AI Gateway는 OpenAI Responses를 `POST /responses`에서만 제공합니다. 응답은 `stream: true`로 버퍼링하거나 스트리밍할 수 있습니다. Codex에서 AI Gateway 공급자에 대해 `supports_websockets=false`을 설정하세요.

`session_destination_unavailable`
: HTTP `409`. 요청의 세션이 더 이상 서비스를 제공할 수 없는 대상으로 고정되었습니다(예: 라우팅 규칙에서 대상이 제거되었기 때문). 응답에서 `X-Should-Retry: false`로 설정됩니다. 새 세션 ID로 새 대화를 시작하세요. [세션 대상을 사용할 수 없음](/ai_gateway/routing/#session-destination-unavailable)을 참조하세요.

`no_eligible_target`
: HTTP `400`. 모든 대상이 여러 가지 이유로 거부되었습니다. 예를 들어 한 대상은 예산을 초과했고, 다른 대상은 요청 속도가 제한되거나 가격이 책정되지 않았거나 사용이 허용되지 않았을 수 있습니다. 라우팅 규칙의 각 대상에 대한 예산, 속도 제한, 가격 책정 및 액세스 권한을 확인하세요.

`no_permitted_target`
: HTTP `403`. 모든 적격 대상이 액세스 정책에 의해 거부되었습니다. 호출자는 정책 변경 없이는 그중 어느 곳에도 도달할 수 없습니다. 재시도하지 마세요.

`zdr_no_eligible_target`
: HTTP `400`. 귀하의 조직은 데이터 보존 제로를 요구하며, 요청의 적격 대상 중 이를 충족하는 대상이 없습니다. 이는 구성 문제입니다. 재시도하지 마세요. 이 코드는 데이터 보존 제로가 활성화된 조직에만 적용됩니다.

`zdr_requirement_unavailable`
: HTTP `503` (OpenAI) / `504` (Anthropic) / `503` (Gemini). 데이터 보존 제로 요구 사항을 읽을 수 없습니다. 일시적인 오류입니다. 요청을 다시 시도하세요. 이 코드는 데이터 보존 제로가 활성화된 조직에만 적용됩니다.

`guardrail_violation`
: HTTP `422` (OpenAI) / `400` (Anthropic). Block unsafe 모드의 가드레일이 요청 또는 응답을 거부했습니다. [가드레일 적용](/ai_gateway/security/#apply-guardrails)을 참조하세요.

`guardrail_unavailable`
: HTTP `422` (OpenAI) / `400` (Anthropic). AI Guard가 Block unsafe 모드의 가드레일이 적용되는 요청을 평가하지 못했습니다. [가드레일 적용](/ai_gateway/security/#apply-guardrails)을 참조하세요.

`config_error`
: HTTP `500`. 라우팅 규칙이 잘못 구성되었습니다(규칙 해석 중 순환 발생, 확장 제한 초과 또는 유효하지 않은 규칙). [Datadog 지원팀][14]에 문의하세요.

`upstream_timeout`
: HTTP `504` (OpenAI, Anthropic 및 Gemini). 모든 적격 업스트림 대상을 시도했으나 마지막 시도에서 제시간에 응답하지 않았습니다.

`upstream_unreachable`
: HTTP `500` / `500` / `503`. 공급자 연결이 실패했거나(거부, 재설정, DNS 또는 TLS) 응답 도중 끊겼습니다.

`provider_credentials_error`
: HTTP `500` / `500` / `503`. AI Gateway가 조직에 구성된 공급자 자격 증명을 로드하거나 적용할 수 없습니다. 이는 Datadog 개인 액세스 토큰이나 서비스 액세스 토큰이 아닙니다. 공급자의 통합 계정을 확인하세요.

`upstream_error`
: HTTP `500` / `500` / `503`. 공급자 응답 전 발생한 기타 모든 업스트림 오류입니다. 더 구체적인 코드가 없는 모든 대상 실패 시에도 사용됩니다.

`internal_error`
: HTTP `500`. 분류되지 않은 내부 오류입니다. [Datadog 지원팀][14]에 문의할 때 응답 헤더, 타임스탬프, 모델 식별자를 포함하세요. `Authorization` 헤더를 보내지 마세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: https://app.datadoghq.com/llm/gateway/budgets
[11]: https://app.datadoghq.com/llm/gateway/model-catalog
[14]: https://www.datadoghq.com/support/
[15]: https://app.datadoghq.com/llm/gateway/rate-limits