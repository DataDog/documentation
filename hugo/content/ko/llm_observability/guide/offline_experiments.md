---
aliases:
- /ko/llm_observability/guide/experiments/
- /ko/llm_observability/improve/experiments/setup/
- /ko/llm_observability/experiments/setup/
description: Agent Observability Offline Experiments를 설정하고 오프라인 실험을 시작하는 방법.
further_reading:
- link: https://www.datadoghq.com/blog/debug-and-evaluate-your-ai-app-from-your-coding-agent/
  tag: 블로그
  text: Datadog Agent Observability를 사용하여 코딩 에이전트에서 AI 앱을 디버깅하고 평가하기
title: Agent Observability Offline Experiments 설정 및 사용
---
이 가이드에서는 Python 또는 Node.js SDK를 사용하여 Agent Observability 오프라인 실험을 설정하고 사용하는 방법을 설명합니다. [실행 가능한 Node.js 실험 예시][7]를 참조하세요.

## 전제 조건 {#prerequisites}

오프라인 실험을 실행하려면 Datadog [API 키][12]와 [Datadog 애플리케이션 키][13]가 필요합니다.

## Agent Observability 설정 {#set-up-agent-observability}

아직 Agent Observability를 설정하지 않았다면 Python 또는 Node.js 탭을 선택하고 애플리케이션 언어에 대한 지침을 따르세요.

다음 예시에서 `site`를 사용 중인 Datadog 사이트로 바꿉니다. {{< region-param key="dd_site" code="true" >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.

1. Agent Observability SDK를 설치합니다.

    {{< tabs >}}
{{% tab "Python" %}}

```shell
pip install ddtrace>=4.3.0
```
{{% /tab %}}

{{% tab "Node.js" %}}

```shell
npm install "dd-trace@>=6.13.0"
```
{{% /tab %}}
    {{< /tabs >}}

2. Agent Observability를 활성화합니다.

    {{< tabs >}}
{{% tab "Python" %}}
`api_key` 및 `app_key`를 `LLMObs.enable()`에 전달하거나 `DD_API_KEY` 및 `DD_APP_KEY` 환경 변수를 설정합니다.

```python
from ddtrace.llmobs import LLMObs

LLMObs.enable(
    api_key="<YOUR_API_KEY>",  # defaults to DD_API_KEY environment variable
    app_key="<YOUR_APP_KEY>",  # defaults to DD_APP_KEY environment variable
    site="datadoghq.com",      # defaults to DD_SITE environment variable
    project_name="<YOUR_PROJECT>"  # defaults to DD_LLMOBS_PROJECT_NAME environment variable, or "default-project" if the environment variable is not set
)
```
{{% /tab %}}

{{% tab "Node.js" %}}
환경에 `DD_API_KEY` 및 `DD_APP_KEY`를 설정합니다. Offline Experiments 클라이언트는 인증을 위해 이러한 변수를 사용합니다. 그런 다음 아래 초기화 방법 중 하나를 선택합니다.

**코드 내 초기화**

애플리케이션 진입점에서 `dd-trace`를 초기화합니다.

```javascript
const tracer = require('dd-trace').init({
  service: '<YOUR_SERVICE>',
  site: 'datadoghq.com',
  llmobs: {
    mlApp: '<YOUR_ML_APP_NAME>',
    projectName: '<YOUR_PROJECT>',
    agentlessEnabled: true,
  },
})

const { experiments } = tracer.llmobs
```

프로젝트와 애플리케이션 이름을 각각 구성합니다.

- `projectName`은 데이터 세트와 오프라인 실험이 포함된 프로젝트를 식별합니다. 생략하면 기본값인 `default-project`로 설정됩니다.
- `mlApp` Agent Observability 트레이스에 사용되는 LLM 애플리케이션을 식별합니다. `mlApp` 또는 `service` 중 어느 것도 Offline Experiments 프로젝트 이름을 결정하지 않습니다.

**명령줄 초기화**

또는 애플리케이션에서 `require('dd-trace').init(...)`을 호출하는 대신 명령줄에서 `dd-trace`을 초기화하세요. 애플리케이션을 시작할 때 구성 및 인증 환경 변수를 설정하세요.

```shell
DD_SITE=<YOUR_DATADOG_SITE> DD_API_KEY=<YOUR_API_KEY> DD_APP_KEY=<YOUR_APP_KEY> \
DD_LLMOBS_ENABLED=1 DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME> DD_LLMOBS_PROJECT_NAME=<YOUR_PROJECT> \
NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_APP_ENTRYPOINT>
```

자세한 내용은 [Node.js 트레이서 명령줄 설정][1]을 참조하세요.

[1]: /ko/llm_observability/instrument/sdk?tab=nodejs#command-line-setup

{{% /tab %}}
{{< /tabs >}}

### APM 트레이스 연계{#apm-trace-correlation}

실험 스팬을 [APM 트레이스][9]와 연계하려면 Datadog Agent를 통해 Agent Observability를 실행하세요. Agent는 트레이스 데이터를 APM으로 전달합니다.

{{< tabs >}}
{{% tab "Python" %}}
APM 트레이스 연계에는 기본값인 `agentless_enabled=False`이 필요합니다.

```python
LLMObs.enable(
    api_key="<YOUR_API_KEY>",
    app_key="<YOUR_APP_KEY>",
    site="datadoghq.com",
    agentless_enabled=False,  # default — required for APM trace correlation
    project_name="<YOUR_PROJECT>",
)
```

Datadog Agent 없이 실행하려면 `agentless_enabled` 값을 `True`로 설정하세요. Agentless 실행은 실험 스팬에 해당하는 APM 스팬을 생성하지 않습니다.
{{% /tab %}}

{{% tab "Node.js" %}}
APM 트레이스 연계에는 `agentlessEnabled: false` 값이 필요하며, 이는 기본값입니다. 설정 섹션의 코드 내 초기화 예제를 사용한 경우, `agentlessEnabled`를 `true`에서 `false`로 변경하세요.

```javascript
const tracer = require('dd-trace').init({
  service: '<YOUR_SERVICE>',
  site: 'datadoghq.com',
  llmobs: {
    mlApp: '<YOUR_ML_APP_NAME>',
    projectName: '<YOUR_PROJECT>',
    agentlessEnabled: false, // default — required for APM trace correlation
  },
})
```

Datadog Agent 없이 실행하려면 `agentlessEnabled` 값을 `true`로 설정하세요. Agentless 실행은 실험 스팬에 해당하는 APM 스팬을 생성하지 않습니다.
{{% /tab %}}
{{< /tabs >}}

## 프로젝트 생성 {#create-a-project}

프로젝트는 데이터 세트와 오프라인 실험을 구성합니다. Datadog UI 또는 API를 통해 프로젝트를 생성할 수 있습니다. SDK로 프로젝트를 생성하려면 아직 존재하지 않는 프로젝트 이름을 지정하세요.

{{< tabs >}}
{{% tab "Python" %}}

```python
from ddtrace.llmobs import LLMObs

LLMObs.enable(
    ...,
    project_name="<YOUR_PROJECT>"  # defaults to DD_LLMOBS_PROJECT_NAME environment variable, or "default-project" if the environment variable is not set
)
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
const tracer = require('dd-trace').init({
  llmobs: {
    mlApp: '<YOUR_ML_APP_NAME>',
    projectName: 'experiments-project',
  },
})

const { experiments } = tracer.llmobs
```

`llmobs.projectName` 또는 `DD_LLMOBS_PROJECT_NAME` 환경 변수로 기본 프로젝트를 설정하세요. 오프라인 실험 클라이언트는 프로젝트에 처음 액세스할 때 프로젝트를 생성합니다.

특정 작업에 다른 프로젝트를 사용하려면 해당 작업에 `projectName` 값을 전달하세요. 예를 들어, 다른 프로젝트에서 데이터 세트를 검색하려면 `pullDataset()`에 전달하세요. 데이터 세트와 해당 실험을 생성할 때는 두 항목 모두에 동일한 프로젝트 이름을 사용하세요.

```javascript
async function main () {
  const dataset = experiments.createDataset('capital-cities', {
    projectName: 'other-project',
    records: [
      { inputData: { country: 'France' }, expectedOutput: 'Paris' },
      { inputData: { country: 'Japan' }, expectedOutput: 'Tokyo' },
    ],
  })

  const experiment = experiments.experiment({
    name: 'capital-cities-test',
    projectName: 'other-project',
    dataset,
    task: (inputData) => ({ France: 'Paris', Japan: 'Tokyo' })[inputData.country],
    evaluators: {
      exact_match: (_inputData, outputData, expectedOutput) => outputData === expectedOutput,
    },
  })

  const result = await experiment.run()
  console.log(`View experiment: ${result.url}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
```
{{% /tab %}}
{{< /tabs >}}

## 데이터 세트 생성 {#create-a-dataset}

데이터 세트는 에이전트를 테스트하려는 시나리오를 나타내는 입력, 예상 출력 및 메타데이터의 모음입니다. 각 데이터 세트는 하나의 프로젝트에 속합니다.

- **Input**(필수): 에이전트가 작업에서 액세스할 수 있는 모든 정보를 나타냅니다.
- **Expected output**(선택 사항): 에이전트가 출력해야 하는 이상적인 답변을 나타냅니다. 예상 출력은 _정답_이라고도 합니다. _expected output_을 사용하여 앱의 실제 출력과 평가하려는 중간 결과를 저장할 수 있습니다.
- **Metadata**(선택 사항): 주제, 태그, 설명, 메모와 같이 추가 분석을 위해 레코드를 분류하는 정보를 포함합니다.

SDK 예제를 사용하여 데이터 세트를 만드세요.

{{< tabs >}}
{{% tab "Python" %}}
CSV 파일로 데이터세트를 생성하려면 `LLMObs.create_dataset_from_csv()`를 사용하세요.

```python
# Create dataset from CSV
dataset = LLMObs.create_dataset_from_csv(
    csv_path="questions.csv",
    dataset_name="capitals-of-the-world",
    project_name="capitals-project",              # Optional: defaults to the project name from LLMObs.enable
    description="Geography quiz dataset",         # Optional: Dataset description
    input_data_columns=["question", "category"],  # Columns to use as input
    expected_output_columns=["answer"],             # Optional: Columns to use as expected output
    metadata_columns=["difficulty"],                # Optional: Additional columns as metadata
    csv_delimiter=","                               # Optional: Defaults to comma
)

# Example "questions.csv":
# question,category,answer,difficulty
# What is the capital of Japan?,geography,Tokyo,medium
# What is the capital of Brazil?,geography,Brasília,medium
```
{{% /tab %}}

{{% tab "Node.js" %}}
Node.js SDK에는 CSV 전용 도우미가 포함되어 있지 않습니다. 원하는 라이브러리로 CSV를 파싱한 다음 레코드를 `createDataset()`에 전달하세요.

```javascript
const dataset = experiments.createDataset('capitals-of-the-world', {
  description: 'Geography quiz dataset',
  records: [
    {
      inputData: { question: 'What is the capital of Japan?', category: 'geography' },
      expectedOutput: 'Tokyo',
      metadata: { difficulty: 'medium' },
    },
    {
      inputData: { question: 'What is the capital of Brazil?', category: 'geography' },
      expectedOutput: 'Brasília',
      metadata: { difficulty: 'medium' },
    },
  ],
})

// The dataset is pushed automatically when the experiment runs.
// To push it earlier, use: await dataset.push()
```
{{% /tab %}}
{{< /tabs >}}

데이터 세트 생성, 검색, 관리 방법 및 Datadog의 데이터 세트 버전 보존 방식에 대한 자세한 내용은 [Datasets][1]을 참조하세요.

## 실험 생성 {#create-an-experiment}

실험은 데이터 세트의 시나리오 전반에서 에이전트를 실행하고 평가자를 사용하여 성능을 측정합니다. 오프라인 실험을 비교하여 다양한 애플리케이션 구성의 성능을 평가하세요.

실험은 다음과 같은 구성 요소로 이루어집니다.

- **Task**: 평가하려는 핵심 워크플로를 정의합니다. 단일 LLM 호출부터 여러 LLM 호출 및 RAG 단계를 포함하는 보다 복잡한 흐름까지 다양할 수 있습니다. 작업은 데이터 세트의 모든 레코드에 대해 순차적으로 실행됩니다.
- **Evaluator**: 각 레코드에서 실행되어 모델 또는 에이전트의 성능을 측정하는 함수입니다. 평가자를 사용하면 출력을 예상 출력 또는 원래 입력과 비교할 수 있습니다.
- **Summary evaluators**: 실험의 모든 데이터(입력, 출력, 예상 출력 및 평가자 결과)에 대해 실행되는 선택적 함수입니다. 요약 평가자를 사용하면 데이터 세트 전반에서 정밀도, 재현율 및 정확도와 같은 고급 메트릭을 계산할 수 있습니다.

실험을 생성하려면 다음 단계를 따르세요.

### 1. 데이터 세트를 로드합니다. {#1-load-a-dataset}

{{< tabs >}}
{{% tab "Python" %}}

```python
from ddtrace.llmobs import LLMObs
from typing import Dict, Any, Optional, List

dataset = LLMObs.pull_dataset("capitals-of-the-world")
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
const tracer = require('dd-trace').init()
const { experiments } = tracer.llmobs

const dataset = await experiments.pullDataset('capitals-of-the-world')
```
{{% /tab %}}
{{< /tabs >}}

### 2. 단일 데이터 세트 레코드를 처리하는 작업 함수를 정의합니다. {#2-define-a-task-function-that-processes-a-single-dataset-record}

{{< tabs >}}
{{% tab "Python" %}}

```python
def task(input_data: Dict[str, Any], config: Optional[Dict[str, Any]] = None) -> str:
    question = input_data["question"]
    # Your LLM or processing logic here
    return "Beijing" if "China" in question else "Unknown"
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
async function task (inputData, config, metadata) {
  const question = inputData.question
  // Your LLM or processing logic here
  return question.includes('China') ? 'Beijing' : 'Unknown'
}
```
{{% /tab %}}
{{< /tabs >}}

작업은 `input_data` 또는 `inputData`로 null이 아닌 모든 데이터 유형(문자열, 숫자, 부울, 객체 또는 배열)을 사용할 수 있습니다. 평가자는 모든 유형의 출력을 사용할 수 있습니다. 이 예제는 문자열을 반환합니다. 평가를 위한 중간 결과를 포함하려면 딕셔너리나 객체를 반환하세요.

선택적으로, 작업 함수는 데이터 세트 레코드의 메타데이터를 받을 수 있습니다.

{{< tabs >}}
{{% tab "Python" %}}

```python
def task(input_data: Dict[str, Any], config: Optional[Dict[str, Any]] = None, metadata: Optional[Dict[str, Any]] = None) -> str:
    difficulty = metadata.get("difficulty", "unknown") if metadata else "unknown"
    question = input_data["question"]
    return "Beijing" if "China" in question else "Unknown"
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
function task (inputData, config, metadata) {
  const difficulty = metadata?.difficulty ?? 'unknown'
  const question = inputData.question
  // Use difficulty in the task when it is part of your evaluation logic.
  return question.includes('China') ? 'Beijing' : 'Unknown'
}
```
{{% /tab %}}
{{< /tabs >}}

프로덕션에서 사용하는 것과 동일한 트레이싱 API를 사용하여 워크플로나 도구 호출과 같은 실험 작업의 일부를 트레이싱하세요. Agent Observability는 지원되는 LLM 프레임워크 및 라이브러리에 대한 호출도 자동으로 트레이싱하고 주석을 답니다.

{{< tabs >}}
{{% tab "Python" %}}
사용자 지정 트레이싱에는 [Python 트레이싱 데코레이터][2]를 사용하세요. 자동 계측에 대한 자세한 내용은 [지원되는 Python 프레임워크][3]를 참조하세요.

[2]: /ko/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[3]: /ko/llm_observability/instrument/auto_instrumentation?tab=python

{{% /tab %}}

{{% tab "Node.js" %}}
사용자 지정 트레이싱에는 `llmobs.trace()`을 사용하세요. 자동 계측에 대한 자세한 내용은 [지원되는 Node.js 프레임워크][1]를 참조하세요.

[1]: /ko/llm_observability/instrument/auto_instrumentation?tab=nodejs

{{% /tab %}}
{{< /tabs >}}

#### 오프라인 실험에서 OpenTelemetry 스팬 사용{#using-opentelemetry-spans-inside-offline-experiments}

애플리케이션에서 [OpenTelemetry 계측][6]을 사용하는 경우, 실험 작업 내에서 OTel 스팬을 생성할 수 있습니다. `DD_TRACE_OTEL_ENABLED=1`를 사용하면 Datadog 트레이서가 OpenTelemetry TracerProvider로 작동하므로, OTel 스팬이 자동으로 실험 스팬의 하위 스팬으로 표시됩니다.

{{< tabs >}}
{{% tab "Python" %}}

```python
import json
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

def task(input_data: Dict[str, Any], config: Optional[Dict[str, Any]] = None) -> str:
    question = input_data["question"]

    # OTel gen_ai span — automatically becomes a child of the experiment span
    with tracer.start_as_current_span("my-llm-call") as span:
        span.set_attribute("gen_ai.operation.name", "chat")
        span.set_attribute("gen_ai.system", "openai")
        span.set_attribute("gen_ai.request.model", "gpt-4o")
        span.set_attribute("gen_ai.usage.input_tokens", 25)
        span.set_attribute("gen_ai.usage.output_tokens", 8)
        span.set_attribute(
            "gen_ai.input.messages",
            json.dumps([{"role": "user", "parts": [{"type": "text", "content": question}]}]),
        )

        result = call_my_llm(question)

        span.set_attribute(
            "gen_ai.output.messages",
            json.dumps([{"role": "assistant", "parts": [{"type": "text", "content": result}]}]),
        )

    return result
```
{{% /tab %}}

{{% tab "Node.js" %}}
OpenTelemetry API가 아직 종속성에 포함되어 있지 않다면 설치하세요.

```shell
npm install @opentelemetry/api
```

```javascript
const { trace } = require('@opentelemetry/api')

const otelTracer = trace.getTracer('my-experiment')

async function task (inputData, config, metadata) {
  const question = inputData.question

  return otelTracer.startActiveSpan('my-llm-call', async (span) => {
    span.setAttribute('gen_ai.operation.name', 'chat')
    span.setAttribute('gen_ai.system', 'openai')
    span.setAttribute('gen_ai.request.model', 'gpt-4o')
    span.setAttribute('gen_ai.usage.input_tokens', 25)
    span.setAttribute('gen_ai.usage.output_tokens', 8)
    span.setAttribute('gen_ai.input.messages', JSON.stringify([
      { role: 'user', parts: [{ type: 'text', content: question }] },
    ]))

    const result = await callMyLlm(question)

    span.setAttribute('gen_ai.output.messages', JSON.stringify([
      { role: 'assistant', parts: [{ type: 'text', content: result }] },
    ]))
    span.end()
    return result
  })
}
```
{{% /tab %}}
{{< /tabs >}}

실험 트레이스에 OpenTelemetry 스팬을 포함하려면 실험을 실행할 때 `DD_TRACE_OTEL_ENABLED` 값을 `1`로 설정하세요.

{{< tabs >}}
{{% tab "Python" %}}

```shell
DD_TRACE_OTEL_ENABLED=1 python my_experiment.py
```
{{% /tab %}}

{{% tab "Node.js" %}}

```shell
DD_TRACE_OTEL_ENABLED=1 node my_experiment.js
```
{{% /tab %}}
{{< /tabs >}}

### 3. 평가자를 정의합니다. {#3-define-evaluators}

평가자는 모델이나 Agent가 각 레코드에서 얼마나 잘 수행되는지 측정합니다. 두 SDK 모두 함수나 클래스로 정의된 로컬 평가자를 지원합니다. Node.js SDK는 Datadog에서 구성된 평가를 실행하는 관리형 원격 평가자도 지원합니다.

전체 데이터 모델 참조 및 모범 사례를 포함하여 평가자 구축에 대한 자세한 내용은 [평가 개발자 가이드][4]를 참조하세요.

Datadog은 다음과 같은 평가자 반환 유형을 지원합니다.

- **불리언**: true 또는 false를 반환합니다.
- **점수**: 숫자 값(float)을 반환합니다.
- **범주형**: 레이블이 지정된 범주(string)를 반환합니다.
- **JSON**: 구조화된 데이터(dict 또는 object)를 반환합니다.

기본적으로 실험 비교는 높은 숫자 점수를 더 좋은 것으로 간주합니다. 값이 낮을수록 좋은 메트릭(오류 수나 오탐지 등)의 경우, `metadata={"higher_is_better": False}` (Python) 또는 `metadata: { higher_is_better: false }` (Node.js)가 포함된 `EvaluatorResult`를 반환하여 실행 결과를 비교할 때 값의 감소가 개선으로 나타나도록 하세요.

{{< tabs >}}
{{% tab "Python" %}}
#### 함수 기반 평가자{#function-based-evaluators}

```python
def exact_match(input_data: Dict[str, Any], output_data: str, expected_output: str) -> bool:
    return output_data == expected_output

def overlap(input_data: Dict[str, Any], output_data: str, expected_output: str) -> float:
    expected_output_set = set(expected_output)
    output_set = set(output_data)

    intersection = len(output_set.intersection(expected_output_set))
    union = len(output_set.union(expected_output_set))

    return intersection / union

def fake_llm_as_a_judge(input_data: Dict[str, Any], output_data: str, expected_output: str) -> EvaluatorResult:
    fake_llm_call = "excellent"
    return EvaluatorResult(
        value=fake_llm_call,
        reasoning="the model explains itself",
        assessment="pass", # or fail
        tags={"task": "judge_llm_call"},
    )

# Return multiple metrics from one evaluator call
from ddtrace.llmobs import EvaluatorResult, MultiEvaluatorResult

def multi_metric_evaluator(input_data, output_data, expected_output):
    correct = output_data == expected_output
    return MultiEvaluatorResult(
        {
            "correct": EvaluatorResult(value=correct, assessment="pass" if correct else "fail"),
            "length": len(str(output_data)),
        }
    )
    # Emitted as: multi_metric_evaluator-correct, multi_metric_evaluator-length
```

#### 클래스 기반 평가자{#class-based-evaluators}

```python
from ddtrace.llmobs import BaseEvaluator, EvaluatorContext, EvaluatorResult

class SemanticSimilarityEvaluator(BaseEvaluator):
    def __init__(self, threshold: float = 0.8):
        super().__init__(name="semantic_similarity")
        self.threshold = threshold

    def evaluate(self, context: EvaluatorContext) -> EvaluatorResult:
        score = compute_similarity(context.output_data, context.expected_output)
        return EvaluatorResult(
            value=score,
            reasoning=f"Similarity score: {score:.2f}",
            assessment="pass" if score >= self.threshold else "fail",
        )
```
{{% /tab %}}

{{% tab "Node.js" %}}
#### 함수 기반 평가자 {#function-based-evaluators-1}

부울, 숫자, 문자열 또는 JSON 직렬화 가능 객체를 반환합니다. 평가자 이름을 명시적으로 할당하려면 객체 맵을 사용합니다.

```javascript
function exact_match (inputData, outputData, expectedOutput) {
  return outputData === expectedOutput
}

function overlap (inputData, outputData, expectedOutput) {
  const expected = new Set(String(expectedOutput))
  const output = new Set(String(outputData))
  const intersection = [...output].filter(value => expected.has(value)).length
  const union = new Set([...expected, ...output]).size
  return intersection / union
}

function fake_llm_as_a_judge (inputData, outputData, expectedOutput) {
  // Return a categorical metric. Use a separate evaluator for each metric.
  return 'excellent'
}
```

#### 클래스 기반 평가자 {#class-based-evaluators-1}

재사용 가능한 평가자의 경우 `experiments.BaseEvaluator`를 확장합니다. `evaluate` 메서드는 `EvaluatorContext`를 수신하며 값이나 Promise를 반환할 수 있습니다. 평가 메트릭에 추론, 평가, 메타데이터 또는 태그를 첨부하려면 `experiments.EvaluatorResult`를 반환합니다.

```javascript
const tracer = require('dd-trace').init()
const { experiments } = tracer.llmobs

class ExactMatchEvaluator extends experiments.BaseEvaluator {
  constructor () {
    super('exact_match')
  }

  evaluate (context) {
    const passed = context.outputData === context.expectedOutput
    return new experiments.EvaluatorResult(passed, {
      assessment: passed ? 'pass' : 'fail',
      reasoning: passed ? 'The output matches the expected value.' : 'The output does not match the expected value.',
      metadata: { evaluator_version: 'v1' },
      tags: { evaluator_version: 'v1' },
    })
  }
}

const experiment = experiments.experiment({
  // ...name, dataset, and task...
  evaluators: [new ExactMatchEvaluator()],
})
```

#### 관리형 원격 평가자 {#managed-remote-evaluators}

Datadog에서 구성된 사용자 지정 [LLM-as-a-judge 평가][1]를 실행하려면 `experiments.RemoteEvaluator`를 사용합니다. `evalName`를 구성된 평가 이름으로 설정합니다. 기본 입력 매핑에는 작업 입력 및 출력, 예상 출력, 레코드 메타데이터, 실험 스팬 및 추적 ID가 포함됩니다. Datadog으로 전송되는 요청을 사용자 지정하려면 `transformFn`를 제공할 수 있습니다.

```javascript
const remoteEvaluator = new experiments.RemoteEvaluator({
  evalName: '<YOUR_EVALUATOR_NAME>',
})

const experiment = experiments.experiment({
  // ...name, dataset, and task...
  evaluators: [remoteEvaluator],
})
```

동일한 실험에서 관리형 원격 평가자를 로컬 함수 기반 또는 클래스 기반 평가자와 혼합하여 사용할 수 있습니다.

[1]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/
{{% /tab %}}
{{< /tabs >}}

### 4. (필요시) 요약 평가자를 정의합니다. {#4-optional-define-summary-evaluators}

요약 평가자는 모든 레코드 수준 평가자가 완료된 후 집계된 결과를 받습니다. 평균이나 통과율과 같은 데이터셋 수준의 통계를 계산하는 데 사용합니다. 두 SDK 모두 함수 기반 및 클래스 기반 요약 평가자를 지원합니다.

{{< tabs >}}
{{% tab "Python" %}}
#### 함수 기반 요약 평가자 {#function-based-summary-evaluators}

요약 평가자 함수는 `inputs`로 null이 아닌 모든 데이터 유형(문자열, 숫자, 부울, 객체, 배열)의 목록을 받을 수 있으며, `outputs`와 `expected_outputs`는 모든 유형을 포함하는 목록일 수 있습니다. `evaluators_results`는 평가자 함수의 이름을 키로 하는 평가자 결과 목록을 담은 사전입니다.

```python
def num_exact_matches(inputs, outputs, expected_outputs, evaluators_results):
    return evaluators_results["exact_match"].count(True)
```

#### 클래스 기반 요약 평가자 {#class-based-summary-evaluators}

`BaseSummaryEvaluator` 구현에 대한 자세한 내용은 [평가 개발자 가이드][1]를 참조하세요.


```python
from ddtrace.llmobs import BaseSummaryEvaluator, SummaryEvaluatorContext

class AverageScoreEvaluator(BaseSummaryEvaluator):
    def __init__(self, target_evaluator: str):
        super().__init__(name="average_score")
        self.target_evaluator = target_evaluator

    def evaluate(self, context: SummaryEvaluatorContext):
        scores = context.evaluation_results.get(self.target_evaluator, [])
        if not scores:
            return None
        return sum(scores) / len(scores)
```

[1]: /ko/llm_observability/investigate/evaluations/evaluation_developer_guide

{{% /tab %}}

{{% tab "Node.js" %}}
#### 함수 기반 요약 평가자 {#function-based-summary-evaluators-1}

요약 평가자 함수는 입력, 출력, 예상 출력 및 각 평가자의 결과가 포함된 객체를 수신합니다. 선택적 다섯 번째 인자에는 레코드 메타데이터가 포함됩니다.

```javascript
function num_exact_matches (inputs, outputs, expectedOutputs, evaluatorResults, metadata) {
  return (evaluatorResults.exact_match || []).filter(Boolean).length
}
```

#### 클래스 기반 요약 평가자 {#class-based-summary-evaluators-1}

재사용 가능한 요약 평가자의 경우 `experiments.BaseSummaryEvaluator`를 확장합니다. `SummaryEvaluatorContext`에는 입력, 출력, 예상 출력, 평가자 결과 및 레코드 메타데이터가 포함됩니다.

```javascript
class PassRateEvaluator extends experiments.BaseSummaryEvaluator {
  constructor () {
    super('pass_rate')
  }

  evaluate (context) {
    const values = context.evaluationResults.exact_match || []
    if (values.length === 0) return null
    return values.filter(Boolean).length / values.length
  }
}
```

함수 기반 평가자와 함께 `summaryEvaluators`에 클래스 기반 요약 평가자를 추가합니다.
{{% /tab %}}
{{< /tabs >}}

### 5. 실험 생성 및 실행 {#5-create-and-run-the-experiment}

데이터셋, 작업 및 평가자로 실험을 생성한 다음 실행하고 결과를 확인합니다.

{{< tabs >}}
{{% tab "Python" %}}

```python
experiment = LLMObs.experiment(
    name="capital-cities-test",
    task=task,
    dataset=dataset,
    evaluators=[exact_match, overlap, fake_llm_as_a_judge],
    summary_evaluators=[num_exact_matches], # optional
    description="Testing capital cities knowledge",
    config={
        "model_name": "gpt-4",
        "version": "1.0"
    },
)

# Run the experiment
results = experiment.run()  # Run on all dataset records

# Process results
for result in results.get("rows", []):
    print(f"Record {result['idx']}")
    print(f"Input: {result['input']}")
    print(f"Output: {result['output']}")
    print(f"Score: {result['evaluations']['evaluator']['value']}")
    if result['error']['message']:
        print(f"Error: {result['error']['message']}")
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
const experiment = experiments.experiment({
  name: 'capital-cities-test',
  task,
  dataset,
  evaluators: {
    exact_match,
    overlap,
    fake_llm_as_a_judge,
  },
  summaryEvaluators: {
    num_exact_matches,
  },
  description: 'Testing capital cities knowledge',
  config: {
    model: 'gpt-4',
    version: '1.0',
  },
})

// Run the experiment. The dataset is pushed automatically if needed.
const results = await experiment.run()

// Process results
for (const row of results.rows) {
  console.log(`Record ${row.index}`)
  console.log(`Input: ${JSON.stringify(row.input)}`)
  console.log(`Output: ${JSON.stringify(row.output)}`)
  console.log(`Score: ${row.evaluations.exact_match}`)
  if (row.isError) {
    console.log(`Error: ${row.errorMessage}`)
  }
}
```
{{% /tab %}}
{{< /tabs >}}

SDK에서 지원하는 옵션을 사용하여 실험 실행을 구성합니다.

{{< tabs >}}
{{% tab "Python" %}}

```python
# Increase execution speed
results = experiment.run(jobs=4)

# Test your pipeline on a subset of the data
results = experiment.run(sample_size=10)

# Stop the experiment if an error occurs
results = experiment.run(raise_errors=True)
```
{{% /tab %}}

{{% tab "Node.js" %}}
Node.js SDK는 데이터셋 레코드를 순차적으로 실행합니다. 동시성을 관리하려면 작업 함수에서 구현합니다. 오류 발생 시 실험을 중지하려면 `throwOnErrors`를 `true`로 설정합니다.

```javascript
const results = await experiment.run({
  throwOnErrors: true,
})
```
{{% /tab %}}
{{< /tabs >}}

### 6. Datadog에서 실험 결과 검토 {#6-review-your-experiment-results-in-datadog}

{{< tabs >}}
{{% tab "Python" %}}

```python
print(f"View experiment: {experiment.url}")
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
console.log(`View experiment: ${results.url}`)
// The same URL is available from the experiment after it has run.
console.log(experiment.url())
```
{{% /tab %}}
{{< /tabs >}}

**참고:** Offline Experiments 트레이스는 90일 동안 보관됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/improve/datasets
[4]: /ko/llm_observability/investigate/evaluations/evaluation_developer_guide
[6]: /ko/llm_observability/instrument/otel_instrumentation
[7]: https://github.com/DataDog/llm-observability/tree/main/experiments/nodejs
[9]: /ko/llm_observability/instrument/agent_observability_and_apm/
[12]: /ko/account_management/api-app-keys/#add-an-api-key-or-client-token
[13]: /ko/account_management/api-app-keys/#add-application-keys