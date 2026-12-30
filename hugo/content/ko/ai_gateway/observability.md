---
description: AI Gateway 요청, 토큰, 비용, 오류 및 지연 시간을 검토한 다음, Agent Observability에서 요청을
  조사하세요.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
title: AI Gateway 활동 관찰
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 Preview 상태입니다.
{{< /callout >}}

<!-- vale Datadog.words_case_insensitive = NO -->

[{{< ui >}}Overview{{< /ui >}}][3] 페이지에는 선택한 시간 범위에 대한 두 개의 탭이 있습니다.

- {{< ui >}}Cost{{< /ui >}}: 가격 적용 범위, 도달한 예산 한도, LLM 호출을 포함한 총 비용과 비용, 토큰 또는 LLM 호출별 사용량. 일별 사용량을 보거나 사용자, 팀 또는 애플리케이션별로 세분화하여 확인하세요.
- {{< ui >}}Operations{{< /ui >}}: 실패한 호출, 오류가 발생한 공급자 계정 또는 모델, 오류 범주, 시간 경과 및 모델별 지연 시간, 공급자 프롬프트 캐시 메트릭. {{< ui >}}Cache hit rate{{< /ui >}}은 캐시 읽기 입력 토큰을 총 입력 토큰으로 나눈 값입니다. {{< ui >}}Cache reuse{{< /ui >}}은 캐시 쓰기당 캐시 읽기 횟수입니다.

Overview는 LLM 호출 수를 집계합니다. 각 재시도 또는 대체(fallback) 시도는 하나의 호출로 간주됩니다.

<!-- vale Datadog.words_case_insensitive = YES -->

차트는 모델 또는 공급자별로 요청과 비용을 분류하여 보여줍니다.

요청 조사 방법:

1. 요청이 포함된 시간 범위를 선택하세요.
2. 모델 또는 공급자 분류를 사용하여 영향을 받는 트래픽을 찾으세요.
3. 막대나 오류를 클릭하고 {{< ui >}}View traces{{< /ui >}}을 선택하거나, 순위에서 행을 클릭하세요. {{< ui >}}Traces{{< /ui >}} 페이지가 해당 선택 항목에 대해 이미 설정된 필터와 함께 열립니다.
4. 실패한 요청의 경우, 라우팅 규칙이나 공급자를 변경하기 전에 오류 유형과 추적, 그리고 공급자의 오류율을 검토하세요.

사용 가능한 메트릭 및 태그는 [AI Gateway 메트릭][16]을 참조하세요.

## 요청 귀속 및 상관관계 분석 {#attribute-and-correlate-requests}

AI Gateway 트래픽을 이를 전송한 애플리케이션에 귀속시키고, 비용 및 정책 분석을 위한 차원을 추가하며, 요청을 기존 에이전트 추적에 연결하세요. 애플리케이션 태그, 호출자 ID, 팀 선택, 세션 및 추적 부모는 서로 다른 목적을 수행합니다.

### 시작하기 전에 {#before-you-begin}

- [AI Gateway 설정][correlation-1]을 완료하고 호출자가 요청을 보낼 수 있는지 확인하세요.
- [데이터 캡처][correlation-2]를 검토하세요. 프롬프트 및 응답 콘텐츠가 기록되지 않을 때도 귀속 및 운영 메트릭은 유용합니다.
- 기존 에이전트 스팬 아래에 AI Gateway 스팬을 중첩하려면 [Agent Observability][correlation-3]로 호출자를 계측하고 해당 컨텍스트를 전파하세요.

### 귀속 헤더 선택 {#choose-attribution-headers}

| 헤더 | 목적 |
|---|---|
| `x-dd-tag-ml_app` | Agent Observability에서 애플리케이션 이름을 설정하세요. |
| `x-dd-tag-<KEY>` | 정책 범위를 필터링하고 일치시키기 위해 `project` 또는 `workflow`와 같은 사용자 지정 차원을 추가하세요. |
| `x-ai-gateway-team` | 팀별 사용량 집계와 정책 적용을 위해 인증된 호출자가 속한 팀을 선택하세요. |
| `x-session-id` | 관련 요청을 세션과 연결하세요. |
| 분산 추적 헤더 | 사용 가능한 경우 Agent Observability 상위 컨텍스트를 포함한 호출자의 추적 컨텍스트 이어받기 |

인증된 Datadog 자격 증명이 호출자 ID를 결정합니다. 태그를 지정한다고 해서 사용자를 사칭하거나 모델 액세스 권한을 얻는 것은 아닙니다. 팀 선택 또한 모델 액세스 권한을 부여하지 않습니다.

태그 및 세션에는 민감하지 않고 안정적인 값을 사용하세요. 이러한 헤더에 프롬프트, 이메일 주소, 자격 증명 및 기타 민감한 데이터를 포함하지 마세요.

### 애플리케이션별 요청 귀속 {#attribute-requests-to-an-application}

동일한 애플리케이션에서 오는 요청에 `x-dd-tag-ml_app`을 설정하세요. 명시적인 애플리케이션 이름이나 전파된 애플리케이션 컨텍스트가 없으면 AI Gateway 추적은 `datadog-ai-gateway` 아래에 나타납니다.

다음 요청은 사용자 지정 `project` 태그도 추가합니다. 비밀 관리자에서 Datadog 토큰을 `DD_AI_GATEWAY_TOKEN`에 로드하세요.

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -H "x-dd-tag-ml_app: support-assistant" \
  -H "x-dd-tag-project: gateway-verification" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Reply with one word: ready."
  }'
```

[Datadog 사이트][correlation-4]에 해당하는 AI Gateway 호스트 이름과 호출자가 사용할 수 있는 모델 또는 라우팅 규칙을 사용하세요.

요청된 대상을 설명할 때 `x-dd-tag-model`나 `x-dd-tag-provider` 같은 항목을 사용하지 마세요. AI Gateway는 이러한 차원을 예약하고 실제로 제공된 모델과 공급자를 기록합니다.

사용자 지정 키는 소문자로 시작해야 하며, 그 뒤에 소문자, 숫자, 밑줄, 마침표, 슬래시 또는 하이픈(`^[a-z][a-z0-9_./-]*$`)이 올 수 있습니다. 헤더 키의 경우 HTTP 헤더 이름에서 슬래시를 허용하지 않으므로 슬래시를 피하세요. 별도의 태그 키 길이 제한은 정의되어 있지 않으며, HTTP 헤더 크기 제한이 여전히 적용됩니다. 예약된 `_dd.*` 네임스페이스의 키는 무시됩니다.

### 팀 선택 {#select-a-team}

호출자가 속한 팀의 슬러그와 함께 다음 헤더를 추가하세요.

```text
x-ai-gateway-team: <TEAM_SLUG>
```

이 선택은 조건에 맞는 팀의 예산, 요청 속도 제한 및 데이터 캡처에 영향을 미칩니다. 개인 및 조직 전체 정책이 여전히 적용될 수 있습니다.

이 헤더가 없으면 호출자가 직접 속한 모든 팀의 예산 및 요청 속도 제한이 요청에 적용될 수 있습니다. 전체 비용은 조건에 맞는 각 팀의 예산에서 차감됩니다. 팀 데이터 캡처 재정의를 위해서는 헤더를 통한 명시적 선택이 필요합니다. 슬러그가 유효하지 않거나 호출자가 멤버가 아닌 경우 [팀 선택 오류][correlation-5]를 확인하세요.

### 추적 컨텍스트 전파 {#propagate-trace-context}

아웃바운드 AI Gateway 요청에 활성 컨텍스트를 삽입하도록 호출자의 Datadog 계측을 구성하세요. 호출자는 AI Gateway를 호출할 때 에이전트 또는 워크플로 스팬과 같은 활성 Agent Observability 스팬을 보유해야 합니다. 설정 단계는 [분산 추적][correlation-8]을 참조하세요. 프록시 및 HTTP 클라이언트를 통과하는 동안 전파자가 생성한 모든 헤더를 보존하세요.

AI Gateway는 Datadog 추적 전파 및 W3C Trace Context를 허용합니다. AI Gateway 스팬을 Agent Observability 스팬 아래에 중첩하려면 전파된 컨텍스트에 Agent Observability 트레이스 ID와 상위 스팬 ID가 모두 포함되어야 합니다. 애플리케이션 이름이나 APM 트레이스 ID만으로는 Agent Observability 상위 항목이 설정되지 않습니다. 해당 컨텍스트가 없으면 각 AI Gateway 요청은 자체 추적을 시작합니다. 실행의 요청을 그룹화하려면 해당 요청을 세션과 연결하세요.

Smart Routing 규칙이나 대체 경로가 있는 규칙과 같이 둘 이상의 모델을 호출할 수 있는 요청은 워크플로 스팬이 포함된 하나의 추적을 생성합니다. 라우팅 결정, 라우팅된 모델 호출 및 모든 대체 경로 시도는 해당 스팬의 하위 항목으로 나타납니다.

통합에 이미 Agent Observability 트레이스와 상위 스팬이 있지만 분산 추적 전파를 사용하지 않는 경우, 두 ID를 모두 요청 헤더로 전송하세요.

```text
x-dd-tag-llmobs_trace_id: <EXISTING_LLMOBS_TRACE_ID>
x-dd-tag-llmobs_parent_id: <EXISTING_LLMOBS_PARENT_SPAN_ID>
```

동일한 Datadog 조직 내의 기존 스팬에서 ID를 사용하세요. 각 HTTP 호출에 대해 관련 없는 ID를 생성하지 마세요. AI Gateway는 불완전하거나 형식이 잘못된 쌍을 무시합니다. 유효한 분산 Agent Observability 상위 컨텍스트가 함께 존재하는 경우, 해당 컨텍스트가 이 두 태그보다 우선합니다.

명시적 `x-dd-tag-ml_app`은 전파된 컨텍스트에 포함된 애플리케이션 이름보다 우선합니다. 호출자와 AI Gateway 스팬을 함께 보려면 일관된 애플리케이션 이름을 사용하세요.

### 세션 연결 {#associate-a-session}

대화 또는 에이전트 실행 내의 요청에 대해 동일한 `x-session-id` 값을 전송하세요. 독립적인 세션에는 고유한 값을 사용하세요.

```text
x-session-id: gateway-verification-session
```

하나의 `x-session-id` 값을 전송하세요. 제어 문자가 없는 유효한 UTF-8을 사용하고 256바이트 이내로 유지하세요. 잘못된 값은 세션 연결을 방해할 수 있습니다.

세션은 Agent Observability에서 관련 활동을 그룹화합니다. 라우팅 규칙에서 이는 대화를 하나의 목적지로 유지하기도 합니다. [세션](/ai_gateway/routing/#sessions)을 참조하세요. 세션은 추적 상위 항목을 설정하거나 액세스 권한을 부여하지 않습니다.

### 알려진 요청 추적 {#follow-a-known-request}

개요에서 요청 볼륨, 토큰 사용량, 비용, 오류 및 지연 시간을 검토합니다. 특정 요청을 찾으려면 다음 단계를 따릅니다.

1. 애플리케이션 이름과 확인을 위해 지정해 둔 사용자 지정 태그 값이 포함된 무해한 요청을 보냅니다.
2. [Agent Observability 추적][correlation-traces]을 엽니다.
3. 요청이 포함된 시간 범위를 선택합니다.
4. 애플리케이션과 사용자 지정 태그를 기준으로 필터링합니다.
5. 호출자와 응답을 제공한 대상을 확인합니다.
6. 상위 컨텍스트를 제공한 경우, 추적을 열어 AI Gateway 활동이 의도한 상위 항목 아래에 나타나는지 확인합니다.
7. 세션을 제공한 경우, 해당 세션과의 연결을 확인합니다.
8. 기록된 콘텐츠가 실제 적용되는 데이터 캡처 설정과 일치하는지 확인합니다. 메타데이터 전용 요청은 프롬프트 및 응답 텍스트 없이도 운영 정보를 포함해야 합니다.

라우팅 규칙은 재시도나 대체 경로를 통해 여러 공급자 시도를 생성할 수 있습니다. 요청된 별칭을 실제 공급자 및 모델과 비교할 때는 응답을 제공한 시도를 확인합니다. 집계 정의는 [AI Gateway 메트릭][correlation-7]을 참조하세요.

### 귀속 문제 해결 {#troubleshoot-attribution}

| 증상 | 확인 |
|---|---|
| 요청이 기본 애플리케이션 아래에 나타남 | 애플리케이션 헤더가 AI Gateway에 도달하는지, 올바른 시간 범위를 보고 있는지 확인합니다. |
| 호출자가 예상된 사용자와 다름 | 애플리케이션이 실제로 어떤 Datadog 자격 증명을 보내는지 확인합니다. 호출자 태그는 인증을 변경하지 않습니다. |
| 팀별 비용 집계가 예상과 다름 | 선택된 팀, 직접 멤버십 및 일치하는 모든 예산이나 속도 제한을 검토합니다. |
| AI Gateway 활동이 별도의 추적에 나타남 | 활성 Agent Observability 상위 항목이 존재하고 트레이스 ID, 상위 스팬 ID 및 전체 분산 컨텍스트가 AI Gateway에 도달하는지 확인합니다. |
| 태그가 누락됨 | 키와 값을 확인하고, 예약된 차원을 사용하지 않으며, 클라이언트가 헤더를 보내는지 확인합니다. |
| 프롬프트 또는 응답 텍스트가 없음 | 누락된 콘텐츠를 귀속 문제로 처리하기 전에 실제 적용되는 캡처 정책을 확인합니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://app.datadoghq.com/llm/gateway
[16]: /ko/llm_observability/investigate/metrics/#gateway-metrics

[correlation-1]: /ai_gateway/getting_started/
[correlation-2]: /ai_gateway/security/#configure-data-capture
[correlation-3]: /llm_observability/instrument/
[correlation-4]: /getting_started/site/
[correlation-5]: /ai_gateway/troubleshooting/#error-codes
[correlation-traces]: https://app.datadoghq.com/llm/traces
[correlation-7]: /llm_observability/investigate/metrics/#gateway-metrics
[correlation-8]: /llm_observability/instrument/sdk/#distributed-tracing