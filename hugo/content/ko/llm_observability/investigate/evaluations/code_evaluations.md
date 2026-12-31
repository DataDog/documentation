---
description: LLM 평가자를 호출하는 대신 스팬, 트레이스 또는 세션에서 JavaScript 함수를 실행하는 사용자 지정 평가자를 생성합니다.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: 설명서
  text: 사용자 지정 LLM-as-a-judge 평가자 개요
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: 설명서
  text: 프롬프트 템플릿 참조
- link: /llm_observability/investigate/evaluations/managed_evaluations
  tag: 설명서
  text: 관리형 평가자 개요
title: 코드 평가기
---
## 개요 {#overview}

코드 평가자는 LLM 평가자에 프롬프트를 보내는 대신 사용자가 작성한 JavaScript 함수를 실행하는 사용자 지정 평가자입니다. 다음과 같이 명확한 답변이 있는 검사에 사용하세요.

- 비어 있거나 형식이 잘못된 도구 결과 감지
- 사용자 입력 또는 모델 출력에 키워드가 포함되어 있는지 확인
- 트레이스 내 스팬, 도구 호출 또는 재시도 횟수 계산
- 세션 내 트레이스 전반의 비율 계산

LLM이 호출되지 않으므로 코드 평가자는 [LLM 공급자 계정][1]이 필요하지 않고, LLM 토큰을 소비하지 않으며, 동일한 입력에 대해 항상 동일한 결과를 반환합니다.

코드 평가자는 [사용자 지정 LLM-as-a-judge 평가자][2]와 동일한 범위(스팬, 트레이스, 세션)에서 실행됩니다. 결과는 다른 평가와 함께 Agent Observability 전반에 나타납니다.

## 코드 평가자 생성 {#create-a-code-evaluator}

1. Datadog에서 Agent Observability [평가자 페이지][3]로 이동합니다. {{< ui >}}Create Evaluator{{< /ui >}}를 선택합니다.
1. 다음 방법 중 하나로 평가자 생성을 시작합니다.
   - {{< ui >}}Templates{{< /ui >}}에서 {{< ui >}}Code Evaluations{{< /ui >}} 그룹의 템플릿을 선택합니다. 편집기가 열리며 {{< ui >}}Type{{< /ui >}} 설정값은 {{< ui >}}Code (deterministic){{< /ui >}}입니다.
   - {{< ui >}}Scratch{{< /ui >}}에서 {{< ui >}}Code{{< /ui >}}를 선택합니다. 편집기가 열리며 {{< ui >}}Type{{< /ui >}} 설정값은 {{< ui >}}Code (deterministic){{< /ui >}}이고 최소한의 시작 함수가 제공됩니다.
1. 명확하고 설명적인 {{< ui >}}Name{{< /ui >}}을 입력합니다(예: `empty-tool-result`). 이 이름은 애플리케이션 내에서 고유해야 합니다.
1. 평가할 애플리케이션, 평가 대상(스팬, 트레이스 또는 세션) 및 샘플링 비율을 {{< ui >}}Runs on{{< /ui >}}에서 선택합니다. 예를 들어 `@meta.span.kind:tool` 등의 필터링 기준을 추가하여 도구 스팬만 평가할 수 있습니다. 자세한 내용은 [평가 범위 정의][4]를 참조하세요.
1. (선택 사항) 시작 지점을 변경하려면 {{< ui >}}Template{{< /ui >}} 선택기를 사용하세요.
   - {{< ui >}}Create from scratch{{< /ui >}}: 최소한의 함수에서 시작합니다.
   - {{< ui >}}Empty tool result{{< /ui >}}: 빈 결과를 반환하는 도구 호출에 플래그를 지정합니다.
   - {{< ui >}}User input contains text{{< /ui >}}: 사용자 입력에 지정된 문자열이 포함되어 있는지 확인합니다.

   템플릿에는 각 범위에 대한 버전이 있습니다. 템플릿 코드를 편집하기 전에 범위를 변경하면 편집기가 새 범위에 대한 템플릿 버전으로 전환됩니다. 편집한 코드는 대체되지 않습니다.
1. {{< ui >}}Evaluation code{{< /ui >}}에서 함수를 작성하거나 편집하세요. [평가 함수 작성](#write-the-evaluation-function)을 참조하세요.
1. 왼쪽 창을 사용하여 평가자를 테스트하세요. [테스트 및 미리보기](#test-and-preview)를 참조하세요.
1. 평가자 실행을 시작하려면 {{< ui >}}Publish{{< /ui >}} 항목을 선택하고, 나중에 완료하려면 {{< ui >}}Save as Draft{{< /ui >}} 항목을 선택하세요.

{{< ui >}}Type{{< /ui >}} 값이 {{< ui >}}Code (deterministic){{< /ui >}}로 설정되면 함수가 전체 평가를 정의하므로 편집기의 모델, 프롬프트 및 출력 섹션이 숨겨집니다.

{{< ui >}}Type{{< /ui >}} 선택기를 사용하여 기존 평가자를 {{< ui >}}LLM judge{{< /ui >}} 및 {{< ui >}}Code (deterministic){{< /ui >}} 간에 전환할 수 있습니다.

## 평가 함수 작성{#write-the-evaluation-function}

함수 이름은 `__evalDeterministic`이어야 합니다. 하나의 인수 `data`를 받아 평가 결과를 반환합니다.

```javascript
function __evalDeterministic(data) {
    return {
        value: true,
        assessment: "pass",
        reasoning: "Explain why the evaluation returned this value",
        metadata: { example_key: "example value" },
    };
}
```

### 입력 데이터 {#input-data}

`data` 객체의 구조는 평가 범위에 따라 다릅니다.

| 범위 | `data` | 예제 필드 |
|---|---|---|
| 스팬 | 스팬 | `data.name`, `data.span_id`, `data.meta.span.kind`, `data.meta.input.value`, `data.meta.output.value` |
| 트레이스 | `{ spans: [...] }`, 트레이스의 모든 스팬 | `data.spans[0].name`, `data.spans.filter((s) => s.meta?.span?.kind === "tool")` |
| 세션 | `{ session_id, traces: [{ trace_id, spans: [...] }] }`, 세션의 모든 트레이스 | `data.session_id`, `data.traces[0].spans` |

사용 가능한 정확한 필드를 보려면 {{< ui >}}Test Evaluator{{< /ui >}} > {{< ui >}}Test Manually{{< /ui >}}를 선택합니다. 그런 다음 편집기 왼쪽 창에서 스팬, 트레이스 또는 세션을 선택하여 해당 JSON을 확인합니다.

일부 스팬에는 필드가 없을 수 있습니다. 오류를 방지하려면 옵션 체이닝(`?.`)과 기본값(`??`)을 사용합니다(예: `data.meta?.output?.value ?? ""`).

### 반환 값 {#return-value}

함수의 반환 값 유형에 따라 평가의 메트릭 유형이 결정됩니다.

| 반환 값 | 메트릭 유형 |
|---|---|
| `true` 또는 `false` | 불리언 |
| 숫자 | 점수 |
| 비어 있지 않은 문자열 | 범주형 |
| `value` 또는 `assessment` 키가 없는 객체 | JSON |
| `null`, `undefined` 또는 `""` | 결과 없음 평가가 건너뛰어집니다. |

평가, 추론 또는 메타데이터를 추가하려면 `value` 키, `assessment` 키 또는 둘 다를 포함하는 객체를 반환합니다. `value` 값이 객체인 경우 결과는 JSON입니다.

| 키 | 설명 |
|---|---|
| `value` | 평가 값입니다. 위의 규칙을 사용하여 메트릭 유형에 매핑됩니다. |
| `assessment` | 선택 사항 `"pass"` 또는 `"fail"`입니다. |
| `reasoning` | 선택 사항 결과를 설명하는 문자열입니다. |
| `metadata` | 선택 사항 실패한 스팬의 ID와 같은 추가 세부 정보가 포함된 객체입니다. |

객체에 `assessment`가 있지만 `value`가 없으면 결과는 불리언입니다. 평가가 `"pass"`이면 `true`, `"fail"`이면 `false`입니다.

평가가 적용되지 않는 스팬, 트레이스 또는 세션을 건너뛰려면 `null`를 반환합니다(예: 도구 호출이 아닌 스팬).

### 오류 {#errors}

함수가 다음을 반환하면 평가가 오류와 함께 실패합니다.

- 배열 또는 위 표에 나열되지 않은 기타 유형
- `"pass"` 또는 `"fail"`가 아닌 `assessment`
- 문자열이 아닌 `reasoning`
- 객체가 아닌 `metadata`

### 의미론적 유사성 {#semantic-similarity}

함수에서 내장 `similarity(a, b)` 함수를 호출하여 두 문자열의 의미를 비교할 수 있습니다. 이 함수는 -1에서 1 사이의 숫자를 반환하며, 1은 두 텍스트의 의미가 같음을 의미합니다. 동일한 문자열은 1을 반환합니다.

`similarity`을 사용하여 출력을 예상 답변과 비교하거나 여러 후보 중 어느 것이 목표 답변에 가장 가까운지 찾으세요.

`similarity` 다음 제한 사항이 있습니다.

- 두 인수 모두 문자열이어야 합니다.
- 각 문자열은 최대 32 KB(32,768 bytes)까지 가능합니다.
- 문자열에는 NUL 문자가 포함될 수 없습니다.
- 함수는 평가당 최대 50번 `similarity`을 호출할 수 있습니다.

인수가 유효하지 않거나 유사성 요청이 실패하면 `similarity`에서 오류가 발생합니다. `try`/`catch`을 사용하여 오류를 포착할 수 있습니다. 오류를 포착하지 않으면 평가에서 오류가 보고됩니다.

관련 없는 텍스트는 일반적으로 0.4에서 0.65 사이의 점수를 받으며, 의미가 같은 텍스트는 일반적으로 0.8 이상의 점수를 받습니다. `similarity`은 응답과 참조 답변처럼 같은 언어로 된 자연어 텍스트를 비교할 때 가장 효과적입니다. 이는 다른 숫자나 부정과 같은 미묘한 의미 변화를 감지하거나 구조화된 데이터 또는 코드를 비교할 때는 신뢰도가 떨어집니다. 자체 데이터로 테스트하여 임계값을 선택하세요.

### 예: 참조 답변과의 유사성(스팬 범위) {#example-similarity-to-reference-answers-span-scope}

이 함수는 스팬 출력을 여러 참조 답변과 비교하고 가장 높은 유사성을 점수로 반환합니다.

```javascript
function __evalDeterministic(data) {
    const output = String(data.meta?.output?.value ?? "").trim();
    if (output === "") {
        return null;
    }
    const references = [
        "You can reset your password from the account settings page.",
        "To reset your password, go to Settings and select Reset password.",
    ];
    try {
        const best = Math.max(...references.map((r) => similarity(output, r)));
        return {
            value: best,
            assessment: best > 0.8 ? "pass" : "fail",
            reasoning: `Highest similarity to a reference answer: ${best.toFixed(2)}`,
        };
    } catch (e) {
        console.log(`similarity failed: ${e}`);
        return null;
    }
}
```

### 예: 빈 도구 결과(스팬 범위) {#example-empty-tool-result-span-scope}

```javascript
function __evalDeterministic(data) {
    if (data.meta?.span?.kind !== "tool") {
        return null;
    }
    const output = String(data.meta?.output?.value ?? "").trim();
    const isEmpty = output === "" || output === "[]" || output === "{}";
    return {
        value: isEmpty,
        assessment: isEmpty ? "fail" : "pass",
        reasoning: isEmpty
            ? `Tool ${data.name} returned an empty result`
            : `Tool ${data.name} returned a result`,
    };
}
```

### 예: 추적 내 빈 도구 결과(추적 범위) {#example-empty-tool-results-in-a-trace-trace-scope}

```javascript
function __evalDeterministic(data) {
    const isEmpty = (span) => {
        const output = String(span.meta?.output?.value ?? "").trim();
        return output === "" || output === "[]" || output === "{}";
    };
    const toolSpans = (data.spans ?? []).filter((s) => s.meta?.span?.kind === "tool");
    if (toolSpans.length === 0) {
        return null;
    }
    const empty = toolSpans.filter(isEmpty);
    return {
        value: empty.length > 0,
        assessment: empty.length > 0 ? "fail" : "pass",
        reasoning: empty.length > 0
            ? `${empty.length} of ${toolSpans.length} tool call(s) returned an empty result`
            : `All ${toolSpans.length} tool call(s) returned a result`,
        metadata: { empty_tool_span_ids: empty.map((s) => s.span_id) },
    };
}
```

### 예: 빈 도구 호출 비율(세션 범위) {#example-empty-tool-call-rate-session-scope}

이 함수는 숫자를 반환하므로 결과는 점수입니다.

```javascript
function __evalDeterministic(data) {
    const toolSpans = (data.traces ?? []).flatMap((t) =>
        (t.spans ?? []).filter((s) => s.meta?.span?.kind === "tool"),
    );
    if (toolSpans.length === 0) {
        return null;
    }
    const empty = toolSpans.filter((s) => {
        const output = String(s.meta?.output?.value ?? "").trim();
        return output === "" || output === "[]" || output === "{}";
    });
    return empty.length / toolSpans.length;
}
```

## 테스트 및 미리보기 {#test-and-preview}

왼쪽 창에는 평가 범위와 일치하는 스팬, 트레이스 또는 세션이 표시됩니다. {{< ui >}}Test Evaluator{{< /ui >}}을 선택한 다음:

- {{< ui >}}Auto Test{{< /ui >}}을 선택하여 일치하는 스팬, 트레이스 또는 세션 샘플에서 함수를 실행하세요.
- {{< ui >}}Test Manually{{< /ui >}}을 선택하여 선택한 스팬, 트레이스 또는 세션에서 함수를 실행하세요.

각 실행에 대해 결과 패널에는 반환된 값, `console.log` 출력 및 함수가 발생시킨 오류가 표시됩니다.

## 결과 조회 및 사용 {#viewing-and-using-results}

코드 평가자 결과는 다른 평가 결과와 함께 평가자의 {{< ui >}}Results{{< /ui >}} 탭에 나타납니다. 다른 평가와 동일한 구문을 사용하여 Agent Observability [트레이스 페이지][9]에서 검색할 수도 있습니다. 예를 들면 다음과 같습니다.

- `@evaluation.empty-tool-result.value:true`
- `@evaluation.empty-tool-result.assessment:fail`

자세한 내용은 [결과 보기 및 사용][6]을 참조하세요.

## API를 통한 코드 평가자 구성 {#configure-code-evaluators-from-the-api}

[사용자 지정 평가자 구성 API][7]를 사용하여 코드 평가자를 생성하고 업데이트할 수 있습니다. 요청 본문에서:

- `llm_provider.integration_provider`를 `deterministic`로, `llm_provider.model_name`를 `javascript`로 설정하세요.
- `llm_provider.integration_account_id`, `prompt_template`, `output_schema` 및 `inference_params`는 생략하세요.
- `llm_judge_config.parsing_type`를 `json`로 설정하고 `llm_judge_config.user_specified_json_post_processing_function`에 함수를 넣으세요.

`DD_SITE`를 [Datadog 사이트][8] (예: {{< region-param key="dd_site" code="true" >}}).

```bash
curl -X PUT "https://api.${DD_SITE}/api/unstable/llm-obs/config/evaluators/custom/empty-tool-result" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d @- <<'EOF'
{
  "data": {
    "type": "evaluator_config",
    "id": "empty-tool-result",
    "attributes": {
      "eval_name": "empty-tool-result",
      "target": {
        "application_name": "my-app",
        "eval_scope": "span",
        "filter": "@meta.span.kind:tool"
      },
      "llm_provider": {
        "integration_provider": "deterministic",
        "model_name": "javascript"
      },
      "llm_judge_config": {
        "parsing_type": "json",
        "user_specified_json_post_processing_function": "function __evalDeterministic(data) {\n  const out = String(data.meta?.output?.value ?? \"\").trim();\n  const empty = out === \"\" || out === \"[]\" || out === \"{}\";\n  return { value: empty, assessment: empty ? \"fail\" : \"pass\" };\n}"
      }
    }
  }
}
EOF
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[2]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[3]: https://app.datadoghq.com/llm/evaluations
[4]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-scope-filtering-and-sampling
[5]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
[6]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#viewing-and-using-results
[7]: /ko/api/latest/agent-observability/#create-or-update-a-custom-evaluator-configuration
[8]: /ko/getting_started/site/
[9]: https://app.datadoghq.com/llm/traces