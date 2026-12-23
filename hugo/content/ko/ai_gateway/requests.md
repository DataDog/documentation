---
description: AI Gateway 엔드포인트, 지원되는 요청 형식 및 모델 식별자를 선택하세요.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
title: AI Gateway를 통해 요청 보내기
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 미리 보기 상태입니다.
{{< /callout >}}

AI Gateway에 대한 모든 요청에는 Datadog 자격 증명, Datadog 사이트의 기본 URL 및 모델 식별자가 필요합니다. 전체 요청 예시는 [시작하기](/ai_gateway/getting_started/#send-a-request)를 참조하세요. Claude Code, Codex 또는 SDK와 같은 특정 클라이언트를 설정하려면 [애플리케이션 연결](/ai_gateway/applications/)을 참조하세요.

## 요청 인증 {#authenticate-requests}

AI Gateway는 다음 Datadog 자격 증명을 허용합니다. 사용자 또는 서비스 계정과 자격 증명 범위에 `ai_gateway_usage` 권한이 있어야 합니다.

Claude Code 및 Codex의 경우 [Trajectory](/ai_gateway/applications/#connect-claude-code-and-codex-with-trajectory)가 Datadog에 로그인해 주므로 장기 토큰이 필요하지 않습니다.

| 자격 증명 | 요청 헤더 |
|---|---|
| [개인 액세스 토큰][requests-1] | `Authorization: Bearer <PERSONAL_ACCESS_TOKEN>` |
| [개인 액세스 토큰][requests-1]([구독](/ai_gateway/providers/#use-subscription-providers) | `dd-application-key: <PERSONAL_ACCESS_TOKEN>` |으로 로그인한 코딩 에이전트용)
| [서비스 액세스 토큰(SAT)][requests-2] | `Authorization: Bearer <SERVICE_ACCESS_TOKEN>` |
| [워크로드 아이덴티티 페더레이션][requests-3] 토큰 | `Authorization: Bearer <WIF_TOKEN>` |

구독으로 로그인한 코딩 에이전트는 두 개의 헤더를 보냅니다.

- `Authorization`: AI Gateway가 구독 공급업체로 전달하는 구독 자격 증명입니다.
- `dd-application-key`: AI Gateway가 귀하를 인증하는 데 사용하는 Datadog 개인 액세스 토큰입니다.

이름과 달리 `dd-application-key`에서는 애플리케이션 키가 아닌 개인 액세스 토큰을 사용합니다.

서비스 워크로드에는 서비스 액세스 토큰을 사용하세요. AWS에서 실행되는 워크로드의 경우 Datadog 비밀 정보를 저장하거나 교체할 필요 없이 대신 [Workload Identity Federation으로 인증](/ai_gateway/applications/#authenticate-aws-workloads-with-workload-identity-federation)할 수 있습니다. 자격 증명을 애플리케이션의 비밀 관리자에 저장하고 소스 제어 및 로그에 포함되지 않도록 하세요.

## 기본 URL {#base-url}

Datadog 사이트의 기본 URL 뒤에 [요청 형식](#supported-request-formats)의 경로를 붙여 요청을 보냅니다.

```text
https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1
```

Claude Code 및 Anthropic SDK와 같이 기본 URL에 `/v1`을 직접 추가하는 클라이언트는 대신 `https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai`를 사용합니다.

이 페이지의 URL은 {{< ui >}}Datadog Site{{< /ui >}} 선택기에서 선택한 사이트와 일치합니다. 사이트를 찾으려면 [Datadog 사이트][12]를 참조하세요.

## 요청 헤더 {#request-headers}

AI Gateway는 이러한 요청 헤더를 읽습니다. 클라이언트는 Claude Code의 `ANTHROPIC_CUSTOM_HEADERS`, Codex의 `http_headers` 또는 SDK의 `default_headers`와 같은 자체 헤더 설정을 통해 이를 설정합니다.

| 헤더 | 필수 | 용도 |
|---|---|---|
| `Authorization: Bearer <TOKEN>` | 예 | Datadog 자격 증명. [요청 인증](#authenticate-requests)을 참조하세요. |
| `dd-application-key: <PERSONAL_ACCESS_TOKEN>` | 구독 에이전트의 경우 | `Authorization`가 [구독](/ai_gateway/providers/#use-subscription-providers) 자격 증명을 포함할 때 사용하는 Datadog 개인 액세스 토큰. |
| `x-ai-gateway-provider: <PROVIDER_SLUG>` | 아니요 | 공급자 접두사 없이 모델 ID를 이 공급자에게 보냅니다. `router/<RULE_SLUG>` 모델의 경우 무시됩니다. |
| `x-ai-gateway-team: <TEAM_SLUG>` | 아니요 | 요청을 귀하가 속한 팀의 것으로 지정합니다. [팀 선택](/ai_gateway/applications/#select-a-team)을 참조하세요. |
| `x-dd-tag-ml_app: <APPLICATION_NAME>` | 아니요 | Agent Observability에서 애플리케이션의 이름을 지정합니다. [애플리케이션에 요청 속성 지정](/ai_gateway/applications/#attribute-requests-to-an-application)을 참조하세요. |
| `x-dd-tag-<KEY>: <VALUE>` | 아니요 | 예산, 속도 제한 및 데이터 캡처 재정의가 일치할 수 있는 사용자 지정 태그를 추가합니다. |
| `x-session-id: <SESSION_ID>` | 아니요 | 대화를 식별하여 라우팅 시 동일한 대상으로 계속 전달되도록 합니다. 코딩 에이전트는 자체 세션 ID를 보냅니다. [세션](/ai_gateway/routing/#sessions)을 참조하세요. |

## 지원되는 요청 형식 {#supported-request-formats}

[기본 URL](#base-url)에 다음 경로 중 하나를 추가하세요. 사용 가능한 작업은 모델 및 공급자 계정에 따라 다르며, 공급자 페이지에 계정에 대한 작업 및 요청 예시가 표시됩니다.

| 요청 형식 | 메서드 및 경로 | 참고 |
|---|---|---|
| OpenAI Responses | `POST /responses` | |
| OpenAI Chat Completions | `POST /chat/completions` | |
| Anthropic Messages | `POST /messages` | |
| Gemini generateContent| `POST /publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent`, 스트리밍에는 `:streamGenerateContent`|  `/ai/v1beta1`에서도 허용됩니다. [네이티브 Gemini 및 결정 API](#native-gemini-and-decision-apis)를 참조하세요. |
| Gemini rawPredict| `POST /publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:rawPredict`, 스트리밍에는 `:streamRawPredict`|  Vertex AI의 Claude 모델용 Anthropic Messages 본문입니다. 번역되지 않음. [네이티브 Gemini 및 결정 API](#native-gemini-and-decision-apis)를 참조하세요. |
| 결정| `POST /decisions` | |
| System One| `POST /systemone` | |

AI Gateway가 허용하는 형식이라도 요청을 처리하는 공급자 및 모델에서 지원해야 합니다. AI Gateway는 일부 형식 간의 변환을 지원하지만, 모든 형식이 서로 변환되는 것은 아닙니다. 모델의 공급자 페이지에 나열된 작업을 확인하고 [API 변환](#api-translation)을 참조하세요.

Anthropic Messages 형식의 요청에는 `anthropic-version` 헤더가 포함되어야 합니다. AI Gateway는 다른 형식의 요청을 Messages 형식으로 변환할 때만 이 헤더를 추가합니다.

## 모델 선택 {#select-a-model}

요청 본문의 `model` 필드를 다음 중 하나로 설정하세요.

특정 공급자의 모델을 호출하려면 - `<PROVIDER_SLUG>/<MODEL_ID>`을 사용합니다.
- `router/<RULE_SLUG>` [라우팅 규칙](/ai_gateway/routing/)이 대상을 선택하도록 합니다.

### 사용 가능한 모델 나열 {#list-available-models}

`model`에 사용할 수 있는 값을 확인하려면 `GET /ai/v1/models`를 호출하세요. AI Gateway는 [액세스 정책](/ai_gateway/access_control/)이 허용하는 모델과 라우팅 규칙을 OpenAI 목록 형식으로 반환합니다.

```shell
curl "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/models?category=language" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>"
```

```json
{
  "object": "list",
  "data": [
    {
      "id": "<PROVIDER_SLUG>/<MODEL_ID>",
      "object": "model",
      "created": 1795500000,
      "owned_by": "openai",
      "category": "language",
      "metadata": {
        "source": { "provider": "openai", "model_id": "<MODEL_ID>" },
        "status": "available",
        "capabilities": { "reasoning": true, "tool_call": true, "structured_output": true },
        "modalities": { "input": ["text", "image"], "output": ["text"] },
        "limits": { "context_window_tokens": 400000, "max_output_tokens": 128000 },
        "reasoning": { "controls": [{ "type": "effort", "effort_levels": ["low", "medium", "high"] }] }
      }
    },
    {
      "id": "router/<RULE_SLUG>",
      "object": "model",
      "created": 1795500000,
      "owned_by": "router",
      "category": "language"
    }
  ]
}
```

항목의 `id` 값을 `model`로 전달하세요. `created`은 초 단위의 Unix 타임스탬프입니다. 각 모델에는 해당 모델이 수행하는 작업 유형을 나타내는 `category` 값이 하나씩 있습니다. 라우팅 규칙은 항상 `language`입니다. 목록을 필터링하려면 `?category=language,fine_tune`와 같이 쉼표로 구분된 하나 이상의 카테고리를 전달하세요. 알 수 없는 카테고리를 지정하면 HTTP `400`이 반환됩니다. `category`을 지정하지 않으면 AI Gateway는 사용 가능한 모든 모델을 반환합니다.

{{% collapse-content title="모델 카테고리" level="h4" %}}

| 카테고리 | 모델 |
|---|---|
| `language` | 라우팅 규칙을 포함한 일반 텍스트 생성 |
| `fine_tune` | 귀하의 OpenAI 조직에서 학습시킨 미세 조정 모델 |
| `checkpoint` | 모델을 미세 조정하는 동안 저장된 체크포인트 |
| `image` | 이미지 생성 |
| `video` | 비디오 생성 |
| `tts` | 텍스트 음성 변환 |
| `transcription` | 음성 텍스트 변환 |
| `realtime` | 실시간 또는 라이브 오디오 |
| `embedding` | 검색 및 유사성 비교를 위해 텍스트를 숫자 벡터로 변환하는 모델 |
| `search` | 검색 및 심층 연구 |
| `moderation` | 콘텐츠 검토 및 안전 분류기 |
| `other` | 의사결정 모델, 리랭커(reranker), 레거시 컴플리션 모델 또는 컴퓨터 사용 모델과 같이 콘텐츠를 생성하지 않는 알려진 모델 |
| `unknown` | AI Gateway가 분류할 수 없는 모델 |

{{% /collapse-content %}}

{{% collapse-content title="모델 메타데이터 필드" level="h4" %}}

AI Gateway에 모델에 대한 메타데이터가 있는 경우 `metadata` 객체가 나타납니다. AI Gateway는 알려진 값이 없는 필드를 생략합니다.

| 필드 | 유형 | 설명 |
|---|---|---|
| `source.provider` | 문자열 | 모델을 제공하는 공급자입니다. |
| `source.model_id` | 문자열 | 공급자의 모델 ID입니다. |
| `source.revision` | 문자열 | 메타데이터 소스의 수정 버전입니다. |
| `source.observed_at` | 문자열 | AI Gateway가 메타데이터를 마지막으로 읽은 시간(RFC 3339 형식). |
| `status` | 문자열 | `available`은 메타데이터가 완전한 경우, `partial`은 일부 필드가 누락된 경우. |
| `display_name` | 문자열 | 사람이 읽을 수 있는 모델 이름. |
| `description` | 문자열 | 모델 설명. |
| `kind` | 문자열 | 메타데이터 소스에서 보고한 모델 종류. |
| `family` | 문자열 | 모델 제품군. |
| `lifecycle` | 문자열 | 릴리스 스테이지(`deprecated` 등). |
| `knowledge_cutoff` | 문자열 | 학습 데이터 기준일(`YYYY-MM-DD` 또는 `YYYY-MM` 형식). |
| `release_date` | 문자열 | 릴리스 날짜(`YYYY-MM-DD` 또는 `YYYY-MM` 형식). |
| `last_updated` | 문자열 | 모델이 마지막으로 업데이트된 날짜(`YYYY-MM-DD` 또는 `YYYY-MM` 형식). |
| `open_weights` | 불리언 | 모델의 가중치가 공개되어 있는지 여부. |
| `capabilities.attachment` | 불리언 | 모델이 파일 첨부를 허용하는지 여부. |
| `capabilities.reasoning` | 불리언 | 모델이 추론을 지원하는지 여부. |
| `capabilities.interleaved_reasoning` | 불리언 | 모델이 도구 호출 간에 추론할 수 있는지 여부. |
| `capabilities.tool_call` | 불리언 | 모델이 도구 호출을 지원하는지 여부. |
| `capabilities.structured_output` | 불리언 | 모델이 구조화된 출력을 지원하는지 여부. |
| `capabilities.temperature` | 불리언 | 모델이 `temperature` 설정을 허용하는지 여부. |
| `modalities.input` | 문자열 배열 | 입력 유형(`text` 또는 `image` 등). |
| `modalities.output` | 문자열 배열 | 출력 유형. |
| `limits.context_window_tokens` | 정수 | 컨텍스트 창(토큰 단위). |
| `limits.max_input_tokens` | 정수 | 최대 입력 토큰. |
| `limits.max_output_tokens` | 정수 | 최대 출력 토큰. |
| `reasoning.controls[].type` | 문자열 | `toggle` (켜짐 또는 꺼짐), `effort` (노력 수준) 또는 `budget_tokens` (토큰 예산). |
| `reasoning.controls[].effort_levels` | 문자열 배열 | `effort` 제어를 위해 허용되는 노력 수준. |
| `reasoning.controls[].min_budget_tokens` | 정수 | `budget_tokens` 제어를 위한 최소 추론 예산. `-1` 값은 모델이 예산을 설정함을 의미합니다. |
| `reasoning.controls[].max_budget_tokens` | 정수 | `budget_tokens` 제어를 위한 최대 추론 예산. |
| `reference_pricing[].component` | 문자열 | 요청에서 요금이 책정되는 부분(예: `input` 또는 `output`). |
| `reference_pricing[].amount` | 문자열 | 가격(십진수 문자열). |
| `reference_pricing[].currency` | 문자열 | 항상 `USD`. |
| `reference_pricing[].unit` | 문자열 | 항상 `million_tokens`. |
| `reference_pricing[].mode` | 문자열 | 가격 책정 모드(예: `standard`). |
| `reference_pricing[].service_tier` | 문자열 | 가격이 적용되는 공급자 서비스 계층. |
| `reference_pricing[].context_min_tokens` | 정수 | 이 가격이 적용되는 최소 컨텍스트 크기. |
| `reference_pricing[].context_max_tokens` | 정수 | 이 가격이 적용되는 최대 컨텍스트 크기. 없음은 상한선이 없음을 의미합니다. |

`reference_pricing` 배열은 공급자가 게시한 가격을 나열합니다. [사용자 지정 가격을 설정](/ai_gateway/spend_controls/#set-a-custom-price)하면 AI Gateway는 예산 및 속도 제한을 위해 대신 해당 가격을 사용합니다.

{{% /collapse-content %}}

## API 번역 {#api-translation}

API 번역을 사용하면 애플리케이션이 다른 API를 지원하는 모델을 호출하면서 기존 추론 API를 유지할 수 있습니다. 예를 들어, Responses 클라이언트는 Anthropic Messages를 허용하는 모델을 호출할 수 있으며, Messages 클라이언트는 Responses를 허용하는 모델을 호출할 수 있습니다.

AI Gateway는 요청을 번역하고 지원되는 도구 호출 및 서버 전송 이벤트(SSE)를 포함해 클라이언트의 API 형식으로 응답을 반환합니다. 번역은 각 API의 하위 집합을 지원합니다. 대상 모델을 변경하기 전에 애플리케이션이 사용하는 설정, 도구 및 대화 기록을 확인하세요.

### 호환되는 대상 선택 {#choose-a-compatible-target}

1. [공급자 구성][translation-1]을 완료하고 모델에 나열된 작업을 검토하세요.
2. `ai_gateway_usage` 및 모델 또는 라우팅 규칙에 대한 액세스 권한이 있는 Datadog 토큰으로 [인증][translation-2]하세요.
3. 클라이언트의 AI Gateway 엔드포인트 및 요청 형식을 유지하세요. `model`의 값을 `<PROVIDER_SLUG>/<MODEL_ID>` 또는 `router/<RULE_SLUG>`로 설정하세요.
4. 다음 표를 사용하여 AI Gateway가 대상의 작업으로 번역할 수 있는지 확인하세요.

| 클라이언트 요청 API | 번역을 통해 지원되는 대상 API |
|---|---|
| OpenAI Responses | Anthropic Messages, OpenAI Chat Completions, Google `generateContent` |
| OpenAI Chat Completions | OpenAI Responses, Anthropic Messages, Google `generateContent` |
| Anthropic Messages | OpenAI Responses, OpenAI Chat Completions |
| Google `generateContent` | OpenAI Responses, OpenAI Chat Completions |

번역 여부는 공급자 이름이 아닌 API 지원 여부에 따라 결정됩니다. OpenAI 호환 Chat Completions 엔드포인트를 통해 노출된 Gemini 모델은 Chat Completions 요청을 직접 수락할 수 있습니다. Messages와 Google `generateContent` 간에는 직접 번역이 지원되지 않습니다.

대상이 클라이언트의 API를 지원하는 경우, AI Gateway는 해당 API를 직접 사용합니다. Responses와 Chat Completions를 모두 지원하는 대상으로의 Messages 요청에 대해, AI Gateway는 지원되는 추론 연속성을 유지하기 위해 Responses를 선호합니다. 기타 번역 대상은 모델 카탈로그의 지원 작업 목록 순서대로 고려됩니다. [공급자 구성][translation-1]에서 모델의 작업을 검토하세요. 이는 라우팅 규칙의 대체 순서와는 별개입니다.

작업이나 요청 설정을 번역할 수 없는 경우 [라우팅 규칙][translation-3]이 다른 대상을 선택할 수 있습니다. 각 시도는 원래 클라이언트 요청으로 시작됩니다. 작업이나 설정을 수락하는 대상이 없으면 AI Gateway는 `unsupported_operation` 오류 코드와 관련 필드에 대한 설명이 포함된 HTTP `400`을 반환합니다.

### 변환된 요청 보내기 {#send-a-translated-request}

모델 식별자를 구성된 대상으로 바꾸고 [Datadog 사이트][translation-4]의 호스트를 사용하세요. 다음 예제는 Anthropic Messages를 지원하는 대상으로 Responses 요청을 보냅니다.

```shell
curl -i "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -H "x-dd-tag-ml_app: translation-test" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Reply with exactly: Gateway connected.",
    "max_output_tokens": 128,
    "store": false
  }'
```

응답은 Responses 형식을 사용합니다. SSE를 요청하려면 본문에 `"stream": true`을 추가하고 `curl -N -i`을 사용하세요. 응답 본문을 검사하고 번역 경고가 있는지 `X-Ai-Gateway-Translation-Warnings` 응답 헤더를 확인하세요.

공급자 자격 증명은 AI Gateway 공급자에 구성된 상태로 유지됩니다. 애플리케이션은 Datadog 토큰을 AI Gateway로 보냅니다.

### 기능 호환성 확인 {#check-feature-compatibility}

일반적으로 지원되는 기능에는 사용자 및 어시스턴트 텍스트, 시스템 지침, 사용자 지정 함수, 도구 선택, 도구 호출 및 결과가 포함됩니다. 이미지 지원은 변환 경로에 따라 다릅니다. 출력 제한, temperature, top-p, 추론 제어 및 JSON 출력은 API 쌍과 모델에 따라 다릅니다.

| 기능 | 확인 사항 |
|---|---|
| 저장된 대화 기록 | 각 요청 시 지원되는 전체 기록을 제공합니다. 변환은 `previous_response_id` 또는 서버에 저장된 대화를 처리하지 않습니다. |
| 백그라운드 실행 및 프롬프트 템플릿 | 애플리케이션에서 템플릿을 해결하고 동기식 추론 또는 SSE를 사용합니다. 백그라운드 작업은 변환되지 않습니다. |
| 다중 후보, 오디오 및 비디오 | 이 항목은 지원되는 변환 범위에 포함되지 않습니다. |
| 추론 노력 | 지원되는 경우 값이 매핑되지만, 대상 모델은 요청된 수준을 수용해야 합니다. 명시적 사고 토큰 예산은 추론 노력 수준과 동일하지 않습니다. |
| 공급자별 설정 | Google 안전 구성, 캐시된 콘텐츠 또는 top-k와 같은 설정은 대상에 지원되는 매핑이 없는 경우 실패할 수 있습니다. 지원되지 않는 매핑이 대상 모델에 해당 기능이 없음을 의미하지는 않습니다. |
| 호스팅된 도구 | 지원은 API 쌍에 따라 다릅니다. 호스팅된 웹 검색은 지원되는 검색 설정을 사용해 Responses와 Messages 간에 변환됩니다. 기타 서버 측 도구, 압축 및 API 간 토큰 계산 엔드포인트는 지원되지 않습니다. |
| Chat 또는 Google 대상처럼 호스팅된 검색을 실행할 수 없는 대상 | 선언된 검색 도구는 `web_search_omitted`와 함께 생략되며, 호스팅된 검색이 필요한 도구 선택은 변환에 실패합니다. 검색에 의존하기 전에 경고를 확인하세요. |
| 응답 메타데이터 | Google `generateContent` 변환은 비어 있지 않은 Responses `metadata`, `user` 필드 및 `safety_identifier` 필드를 거부합니다. `client_metadata`의 클라이언트 상관관계 컨텍스트는 별개이며 변환된 Google 및 Chat 요청에서 생략됩니다. |

`background: false`, `include: []`, `truncation: "disabled"`과 같이 비활성화되었거나 비어 있는 설정은 `X-Ai-Gateway-Allow-Lossy-Translation` 요청 헤더나 변환 경고 없이 허용됩니다. 해당 설정은 대응하는 서비스를 활성화하지 않습니다. 의미 있는 지원되지 않는 설정은 필드별 오류를 반환합니다.

#### 도구 및 대화 기록 {#tools-and-conversation-history}

애플리케이션은 클라이언트 측 도구를 실행하고 일치하는 호출 식별자를 사용하여 각 결과를 반환합니다. AI Gateway는 와이어 표현을 변환하며, 이러한 도구를 실행하지는 않습니다.

Codex `apply_patch`을 포함한 Responses 자유 형식 사용자 지정 도구는 Messages, Chat Completions 또는 Google `generateContent`을 대상으로 할 수 있습니다. AI Gateway는 각 사용자 지정 도구를 문자열 인수가 있는 함수로 나타낸 다음, Responses 클라이언트를 위해 사용자 지정 도구 호출을 복원합니다. 도구 네임스페이스와 호출/결과 연결은 보존됩니다.

Lark 또는 정규 표현식 도구 문법은 문법 강제 적용 없이 도구 지침이 됩니다. AI Gateway는 `custom_tool_grammar_relaxed`를 보고합니다. Messages 대상에서 사용자 또는 어시스턴트 메시지 뒤에 나타나는 개발자 역할 메시지는 시스템 지침이 됩니다. 이는 위치와 역할 우선순위를 변경하며 `developer_messages_normalized`을 생성합니다. 첫 번째 사용자 또는 어시스턴트 메시지 앞에만 나타나는 개발자 지침은 해당 경고를 생성하지 않습니다.

턴 간에 지원되는 어시스턴트 기록, 도구 호출 및 도구 결과를 보존합니다. Messages 요청이 어시스턴트 프리필로 끝나면 변환이 거부됩니다. 텍스트 전용 요청이 성공한다고 해서 모든 클라이언트 기능이 작동한다고 가정하지 마세요.

#### 추론 연속 {#reasoning-continuation}

추론 기록은 해당 추론이 시작된 모델 및 대상에 따라 다릅니다. AI Gateway가 반환한 불투명한 연속 데이터를 편집하지 않고 그대로 보존합니다.

- **Responses에서 Messages로:** 재생 가능한 추론 데이터를 받으려면 `"include": ["reasoning.encrypted_content"]`를 보냅니다. 반환된 추론 항목을 다음 요청의 기록에 포함합니다. 포함하지 않으면 추론 기록은 재현 시 생략되며 `reasoning_history_omitted`으로 보고됩니다.
- **Messages에서 Responses로:** 후속 턴을 보낼 때 반환된 사고 블록과 서명을 보존합니다.
- **Responses에서 Google로:** 반환된 연속 항목과 관련 출력 항목을 변경하지 않고 보존한 다음, 도구 결과나 다음 사용자 턴을 추가합니다.
- **일반 Chat Completions 대상:** 숨겨진 모델 추론은 재생 가능한 추론 기록으로 반환되지 않습니다. 요청된 Responses 요약 또는 암호화된 추론 출력은 경고와 함께 생략되며, 지원되지 않는 추론 기록은 변환에 실패합니다. OpenAI 호환 Chat Completions 엔드포인트를 통해 노출된 Gemini 모델은 Google 연속 상태를 유지할 수 있습니다.

추론 연속에 의존하는 턴에서는 대상을 일정하게 유지하세요. 다른 공급자나 모델로의 라우팅 변경은 기존 연속 데이터를 무효화하고 요청 실패를 유발할 수 있습니다. 애플리케이션이 사용하는 대상 및 라우팅 구성으로 전체 도구 루프를 테스트하세요.

#### 구조화된 출력 {#structured-output}

Messages 또는 Chat Completions를 대상으로 하는 Responses 요청의 경우, `text.format.strict: true`는 제한된 JSON 스키마 하위 집합을 지원합니다. AI Gateway는 성공적인 구조화된 답변을 반환하기 전에 원래 스키마에 대해 답변 JSON을 검증합니다.

지원되는 스키마는 객체 루트, 명시적 유형 또는 `anyOf`, `additionalProperties: false`이 포함된 닫힌 객체, 스칼라 열거형, 속성, 필수 필드 및 배열에 대한 단일 항목 스키마를 사용합니다. 문자열 길이, 숫자 범위 및 배수, 배열 길이도 검증됩니다. 참조, 정규 표현식 또는 형식 제약 조건, 기타 결합자 및 지원되지 않는 키워드는 거부됩니다.

제한 사항에는 64 KiB 형식, 16개 스키마 수준, 256개 스키마 노드, 16개 `anyOf` 분기, 256개 열거형 값 및 1 MiB의 답변 JSON이 포함됩니다. 스트림의 경우 검증 전에 수명 주기 관련 메타데이터만 전송되며, 답변, 추론 및 도구 출력은 최종 검증을 기다립니다. 이로 인해 지연 시간이 늘어납니다. 거부, 잘림, 잘못된 JSON 또는 스키마 위반 시 오류가 반환됩니다. AI Gateway는 답변을 복구하지 않습니다.

엄격한 구조화된 출력 보장은 Google `generateContent`에는 적용되지 않습니다. 비엄격 스키마는 지원되는 경우 변환할 수 있지만, 동일한 보장은 제공되지 않습니다.

### 변환 경고 처리 {#handle-translation-warnings}

버퍼링 및 스트리밍 요청에 대한 `X-Ai-Gateway-Translation-Warnings` 응답 헤더를 확인하세요. 경고는 생략, 정규화 또는 완화된 설정을 식별합니다. 경고는 사용된 API 쌍 및 설정에 따라 다릅니다.

| 경고 | 의미 |
|---|---|
| `parallel_tool_calls_relaxed` | 요청이 Google 대상에서 다중 함수 호출을 허용하도록 선택했습니다. |
| `custom_tool_grammar_relaxed` | 사용자 지정 도구의 문법이 문법 강제 적용 없이 지침으로 포함되었습니다. |
| `developer_messages_normalized` | 사용자 또는 어시스턴트 메시지 뒤에 오는 개발자 역할 메시지는 Messages 시스템 지침으로 변환되었습니다. |
| `max_output_tokens_defaulted` | Responses 요청에 출력 토큰 제한이 없어서 AI Gateway가 모델 메타데이터 또는 기본값을 바탕으로 Messages의 출력 토큰 제한을 설정했습니다. 제한을 제어하려면 명시적으로 설정하세요. |
| `cache_control_omitted` | Anthropic 프롬프트 캐시 중단점은 Responses에서 표현할 수 없습니다. 제공자 자동 캐싱은 별개입니다. |
| `prompt_cache_key_omitted` | 대상은 소스 API의 프롬프트 캐시 키를 수신하지 않습니다. |
| `reasoning_summary_omitted` | 일반적인 Chat 대상은 요청된 가시적 추론 요약을 반환하지 않습니다. |
| `reasoning_encrypted_content_omitted` | 일반적인 Chat 대상은 암호화된 추론 연속을 반환하지 않습니다. |
| `web_search_omitted` | 선택한 API는 선언된 제공자 호스팅 검색 도구를 실행할 수 없습니다. |

경고 없는 성공적인 요청이 완전한 API 동등성을 보장하지는 않습니다. 예를 들어 Chat Completions를 대상으로 할 때 Anthropic 캐시 중단점은 알림 없이 생략됩니다.

#### Google 대상에 대한 단일 호출 제한 완화{#relax-the-single-call-restriction-for-google-targets}

`parallel_tool_calls: false` 및 호출 가능한 도구가 포함된 요청은 단일 호출 보장이 유지된 상태로 Google `generateContent`로 변환할 수 없습니다. 기본적으로 AI Gateway는 해당 요청을 받아들이는 네이티브 대상이 없으면 이 변환을 거부합니다. 도구가 없거나 `tool_choice: "none"`가 지정된 요청은 제한을 완화할 필요가 없습니다.

애플리케이션이 한 턴에 여러 호출을 처리할 수 있는 경우 다음 요청 헤더를 추가합니다.

```text
X-Ai-Gateway-Allow-Lossy-Translation: parallel_tool_calls
```

AI Gateway가 제한을 완화하면 응답에 다음이 포함됩니다.

```text
X-Ai-Gateway-Translation-Warnings: parallel_tool_calls_relaxed
```

옵트인은 `parallel_tool_calls`만 허용합니다. 지원되지 않는 모든 필드를 무시하는 것은 선택 사항이 아닙니다. 부울 값, 와일드카드, 반복 정책 및 반복 헤더는 거부됩니다. AI Gateway는 모든 호출을 반환하므로 애플리케이션은 각 호출을 처리하고 결과를 보내야 합니다.

Responses to Messages는 이 옵트인을 사용하지 않으면 단일 호출 제한을 유지합니다. 네이티브 요청은 원래 설정을 유지합니다.

### 스트리밍 실패 처리 {#handle-streaming-failures}

스트림의 마지막 이벤트까지 읽습니다. HTTP `200`는 스트림에서 나중에 보고되는 오류보다 먼저 발생할 수 있습니다. 부분 출력은 완료된 답변이 아닙니다.

| 클라이언트 API | 스트리밍 시작 후 오류 |
|---|---|
| Anthropic Messages | `event: error` 이벤트. |
| OpenAI Chat Completions | 성공 `[DONE]` 표시가 없는 `data: {"error": ...}` 청크. `error.code`은 정수형 HTTP 상태 코드이며, `error.metadata.reason`에는 문자열 오류 코드가 포함됩니다. |
| OpenAI Responses | `response.failed` 이벤트. |
| Google `generateContent` | 최상위 `error` 객체가 있는 SSE 데이터 청크. 숫자형 `code` 필드, 표준 `status` 필드 및 `message` 필드를 확인합니다. |

예를 들어, Google 스트리밍 오류에는 다음이 포함될 수 있습니다.

```text
data: {"error":{"code":503,"status":"UNAVAILABLE","message":"The upstream service is unavailable."}}
```

변환된 업스트림 HTTP 오류의 경우 AI Gateway는 HTTP 상태 코드와 `Retry-After` 등의 관련 헤더를 유지하고, 클라이언트 API 형식으로 오류를 표시합니다. 네이티브 스트림은 공급자의 오류 동작을 유지합니다.

### 애플리케이션의 변환 결과 확인 {#verify-translation-for-your-application}

1. 명시적 출력 토큰 제한을 설정하여 대상 모델로 전송되는 클라이언트 API의 텍스트 요청으로 시작합니다.
2. 응답 형식과 변환 경고 헤더를 확인합니다.
3. 애플리케이션에서 사용하는 기능을 테스트합니다. 스트리밍 답변, 도구 호출과 결과를 주고받는 전체 과정, 구조화된 출력, 해당하는 경우 추론 이어가기를 테스트합니다.
4. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][translation-5]을 열고 추적을 따라 Agent Observability로 이동합니다. 제공된 공급자 및 모델을 확인합니다. 청구는 공급자가 보고한 사용량을 기준으로 합니다.
5. 대체 경로를 사용하는 경우 동일한 요청 설정 및 기록으로 각 대상을 테스트합니다. 한 대상에 대한 성공적인 요청이 다른 대상도 호환된다는 것을 증명하지는 않습니다.

인증, 모델 액세스 및 작업 오류에 대해서는 [AI Gateway 문제 해결][translation-6]을 참조하세요.
## 네이티브 Gemini 및 결정 API {#native-gemini-and-decision-apis}

애플리케이션에 해당 API의 요청 및 응답 형식이 필요할 때 네이티브 API를 사용합니다. AI Gateway는 OpenAI Responses, Chat Completions 및 Anthropic Messages 외에도 Gemini generateContent, Gemini rawPredict, OpenAI Decisions 및 Baseten System One 요청을 허용합니다.

OpenAI Decisions 및 Baseten System One은 결정 API로, 입력을 이름이 지정된 질문에 따라 평가하고 각 질문에 대해 유형이 지정된 답변을 반환합니다.

### 시작하기 전에 {#before-you-begin}

- [AI Gateway 설정][inference_apis-1]을 완료하고 호출하려는 작업을 지원하는 공급자 모델을 구성합니다. 해당 모델의 공급자 구성에서 지원되는 작업을 확인합니다.
- 주체와 범위가 `ai_gateway_usage`을 허용하는 Datadog 개인 액세스 토큰 또는 서비스 액세스 토큰을 준비합니다.
- [액세스 정책][inference_apis-2]이 공급자 모델 또는 라우팅 규칙을 허용하는지 확인합니다.
- 민감한 콘텐츠를 보내기 전에 [데이터 캡처][inference_apis-3]를 검토합니다.

[Datadog 사이트][inference_apis-4]의 호스트 이름을 사용합니다. 이 예제의 플레이스홀더를 AI Gateway 공급자 및 모델 구성의 값으로 바꿉니다. 비밀 관리자에서 Datadog 토큰을 로드하여 `DD_AI_GATEWAY_TOKEN`에 넣습니다.

### 엔드포인트 선택 {#choose-an-endpoint}

다음 경로는 호스트 `https://ai-gateway.{{< region-param key="dd_site" code="true" >}}`. They already include `/ai/v1`이므로 AI Gateway 기본 URL에 추가하지 않습니다.

| API | AI Gateway 경로 | 모델 선택 | 스트리밍 |
|---|---|---|---|
| Gemini generateContent | `POST /ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent` | URL의 공급자 슬러그 및 모델 ID | 스트리밍에는 `:streamGenerateContent`를 사용합니다. |
| Gemini rawPredict | `POST /ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:rawPredict` | URL의 공급자 슬러그 및 모델 ID | 스트리밍에는 `:streamRawPredict`를 사용합니다. |
| OpenAI Decisions | `POST /ai/v1/decisions` | `model` 본문에 | 비스트리밍 응답. |
| System One | `POST /ai/v1/systemone` | `model` 본문에 | 비스트리밍 응답. |

Gemini rawPredict는 Vertex AI에서 Claude 모델을 제공합니다. 요청 본문은 Anthropic Messages 형식을 사용하며 AI Gateway는 이를 변환하지 않습니다. Gemini의 경우 AI Gateway는 `/ai/v1beta1/publishers/...` 경로도 허용합니다. {{< ui >}}Model Catalog{{< /ui >}}에서 모델을 찾고 엔드포인트를 선택하기 전에 공급자 구성에서 지원되는 작업을 확인합니다.

OpenAI Decisions 또는 System One과 함께 라우팅 규칙을 사용하려면 `model`에 `router/<RULE_SLUG>` 값을 설정합니다. Gemini의 경우 `/ai/v1/publishers/router/models/<RULE_SLUG>:generateContent` 또는 해당 스트리밍 변형을 사용합니다. 규칙의 대상은 요청된 작업을 지원해야 합니다.

이 가이드는 표에 있는 엔드포인트를 다룹니다. 네이티브 요청은 도구 및 캐싱 옵션과 같은 공급자별 필드를 유지합니다. 요청 스키마 및 지원되는 필드에 대한 공급자 참조를 따릅니다.

<!-- vale Datadog.headings = NO -->
### Gemini generateContent 호출 {#call-gemini-generatecontent}
<!-- vale Datadog.headings = YES -->

URL의 게시자 세그먼트는 `production-vertex` 같은 **AI Gateway 공급자 슬러그**입니다. 해당 공급자의 모델 구성에서 정식 모델 ID를 사용합니다. AI Gateway 공급자 슬러그이기도 한 경우가 아니라면 리터럴 게시자 이름 `google`으로 대체하지 않습니다. 예를 들면 다음과 같습니다.

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Explain a rolling request limit in one sentence."}]
    }]
  }'
```

Gemini `contents` 및 `parts` 구조를 유지합니다. 모델은 URL에서 선택되므로 이 예제에서는 본문에 OpenAI 스타일의 `model` 필드를 사용하지 않습니다. 응답은 Gemini 형식을 유지합니다.

스트리밍에는 `:streamGenerateContent`를 사용합니다. `-N` 옵션은 curl의 출력 버퍼링을 비활성화하여 이벤트가 도착하는 대로 표시되도록 합니다.

```shell
curl -N -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:streamGenerateContent" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Explain a rolling request limit in one sentence."}]
    }]
  }'
```

AI Gateway는 업스트림 공급자에게 서버 전송 이벤트를 요청하므로 AI Gateway URL에 `?alt=sse`를 추가할 필요가 없습니다. 공급자 요청 필드에 대해서는 [Gemini 추론 참조][inference_apis-5]를 참조하세요.

<!-- vale Datadog.headings = NO -->
### OpenAI Decisions 호출 {#call-openai-decisions}
<!-- vale Datadog.headings = YES -->

Decisions API를 사용하여 공유 입력을 유형화된 질문과 비교하여 평가합니다. AI Gateway 구성이 OpenAI Decisions를 지원하는 모델을 선택하고 해당 모델 ID 앞에 AI Gateway 공급자 슬러그를 접두사로 붙입니다.

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/decisions" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "I was charged twice for my order.",
    "questions": [{
      "type": "choice",
      "name": "department",
      "instructions": "Select the team that should handle this request.",
      "choices": [{"value": "billing"}, {"value": "technical"}]
    }]
  }'
```

응답의 `answers` 배열에서 해당 답변을 읽습니다. 질문의 `name` 값으로 답변을 식별합니다. 질문 유형 및 허용되는 입력에 대해서는 [OpenAI Decisions 가이드][inference_apis-6]를 참조하세요.

<!-- vale Datadog.headings = NO -->
### System One 호출 {#call-system-one}
<!-- vale Datadog.headings = YES -->

이 작업을 지원하는 구성된 Baseten, TypeSafe 또는 호환되는 사용자 지정 엔드포인트와 함께 System One을 사용합니다. System One은 `state`과 이름이 지정된 `questions`의 맵을 사용하며, 이는 OpenAI Decisions와는 다른 페이로드입니다. 예를 들면 다음과 같습니다.

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/systemone" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "state": "Please refund the duplicate charge.",
    "questions": {
      "department": {
        "type": "choice",
        "instructions": "Select the team that should handle this request.",
        "criteria": {
          "billing": "Billing, payments, and refunds",
          "technical": "Technical support"
        }
      }
    }
  }'
```

`stream: true` 값은 설정하지 않습니다. AI Gateway는 스트리밍 System One 요청을 거부합니다. 호환되는 사용자 지정 엔드포인트의 경우, AI Gateway는 `/systemone`를 공급자의 구성된 기본 URL에 추가하여 업스트림 엔드포인트를 형성합니다.

AI Gateway는 기본 응답 형식을 유지하며 보고된 토큰 사용량을 회계 처리에 사용합니다. System One 요청을 OpenAI Decisions 요청으로 변환하거나 그 반대로 변환하지 않습니다. 업스트림 페이로드 세부 정보는 [System One 참조][inference_apis-7]를 참조하세요.

### 요청 확인 {#verify-a-request}

1. 모델이 지원하는 작업을 사용하여 무해한 요청을 보내세요.
2. 응답이 예상되는 기본 형식을 사용하는지 확인하세요.
3. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][inference_apis-8]을 열고 요청이 포함된 시간 범위를 선택하세요.
4. 모델 또는 요청 막대를 클릭하여 해당 필터가 적용된 {{< ui >}}Traces{{< /ui >}}을 여세요.
5. AI Gateway 스팬을 여세요. 유효한 데이터 캡처 설정에 따라 요청을 처리한 공급자와 모델, 토큰 사용량, 오류, 캡처된 콘텐츠를 확인하세요.

### 요청 문제 해결 {#troubleshoot-requests}

AI Gateway 오류의 경우 `X-Ai-Gateway-Error-Code` 응답 헤더를 검사하세요. 공급자 유효성 검사 오류는 서로 다른 메시지와 응답 형식을 사용할 수 있습니다.

| 응답 또는 증상 | 확인 사항 |
|---|---|
| Gemini 모델 또는 공급자를 찾을 수 없음 | 게시자 세그먼트의 AI Gateway 공급자 슬러그와 해당 공급자에 속하는 모델 ID를 사용하세요. |
| HTTP `400`, `unsupported_operation` | 구성된 모델이 지원하는 작업을 확인하고 일치하는 엔드포인트를 사용하세요. |
| 결정 페이로드가 거부됨 | 엔드포인트의 스키마에 맞추세요. OpenAI Decisions는 `input`와 질문 배열을 사용하고, System One은 `state`와 질문 맵을 사용합니다. 자세한 내용은 공급자의 유효성 검사 메시지를 읽어보세요. |
| System One HTTP `400`, `bad_request`, `invalid request body` | System One 요청 필드가 포함된 유효한 JSON 객체를 보내세요. |
| System One HTTP `400`, `bad_request`, `System One does not support streaming` | `stream: true`을 제거하고 스트리밍되지 않는 응답을 사용하세요. |
| 요청 거부 | 토큰 범위, 모델 액세스, 예산, 속도 제한 및 [AI Gateway 오류 코드][inference_apis-9]를 확인하세요. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[12]: /ko/getting_started/site/

[translation-1]: /ai_gateway/providers/#add-a-provider
[translation-2]: /ai_gateway/requests/#authenticate-requests
[translation-3]: /ai_gateway/routing/
[translation-4]: /getting_started/site/
[translation-5]: https://app.datadoghq.com/llm/gateway
[translation-6]: /ai_gateway/troubleshooting/
[inference_apis-1]: /ai_gateway/getting_started/
[inference_apis-2]: /ai_gateway/access_control/
[inference_apis-3]: /ai_gateway/security/#configure-data-capture
[inference_apis-4]: /getting_started/site/
[inference_apis-5]: https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/inference
[inference_apis-6]: https://developers.openai.com/api/docs/guides/decisions
[inference_apis-7]: https://docs.baseten.co/reference/inference-api/system-one
[inference_apis-8]: https://app.datadoghq.com/llm/gateway
[inference_apis-9]: /ai_gateway/troubleshooting/#error-codes
[requests-1]: /account_management/personal-access-tokens/
[requests-2]: /account_management/service-access-tokens/
[requests-3]: /account_management/workload_identity_federation/