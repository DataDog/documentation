---
aliases:
- /ja/llm_observability/guide/experiments/
- /ja/llm_observability/improve/experiments/setup/
- /ja/llm_observability/experiments/setup/
description: Agent Observability のオフライン実験をセットアップし、オフライン実験を開始する方法
further_reading:
- link: https://www.datadoghq.com/blog/debug-and-evaluate-your-ai-app-from-your-coding-agent/
  tag: ブログ
  text: Datadog Agent Observability を使用して、コーディングエージェントから AI アプリをデバッグ・評価する
title: Agent Observability オフライン実験のセットアップと使用方法
---
このガイドでは、Python または Node.js SDK を使用して Agent Observability オフライン実験をセットアップおよび使用する方法について説明します。[実行可能な Node.js 実験の例][7]を参照します。

## 前提条件 {#prerequisites}

オフライン実験を実行するには、Datadog の [API キー][12] と [Datadog アプリケーションキー][13] が必要です。

## Agent Observability のセットアップ {#set-up-agent-observability}

Agent Observability をまだセットアップしていない場合は、Python または Node.js のタブを選択し、アプリケーションの言語に応じた手順に従います。

以下の例の `site` を、お使いの Datadog サイトに置き換えます: {{< region-param key="dd_site" code="true" >}}.

1. Agent Observability SDK をインストールします: 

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

2. Agent Observability を有効にします: 

    {{< tabs >}}
{{% tab "Python" %}}
`api_key` と `app_key` を `LLMObs.enable()` に渡すか、`DD_API_KEY` と `DD_APP_KEY` の環境変数を設定します: 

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
環境変数に `DD_API_KEY` と `DD_APP_KEY` を設定します。オフライン実験クライアントは、認証にこれらの変数を使用します。次に、以下の初期化方法のいずれかを選択します。

**コード内初期化**

アプリケーションのエントリポイントで `dd-trace` を初期化します: 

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

プロジェクト名とアプリケーション名を個別に設定します: 

- `projectName` は、データセットとオフライン実験を含むプロジェクトを識別します。省略した場合、デフォルトで `default-project` になります。
- `mlApp`は、Agent Observability トレースに使用される LLM アプリケーションを識別します。`mlApp` も `service` も、オフライン実験のプロジェクト名を決定しません。

**コマンドライン初期化**

あるいは、アプリケーション内で `require('dd-trace').init(...)` を呼び出す代わりに、コマンドラインから `dd-trace` を初期化します。アプリケーションの起動時に、設定および認証の環境変数を設定します: 

```shell
DD_SITE=<YOUR_DATADOG_SITE> DD_API_KEY=<YOUR_API_KEY> DD_APP_KEY=<YOUR_APP_KEY> \
DD_LLMOBS_ENABLED=1 DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME> DD_LLMOBS_PROJECT_NAME=<YOUR_PROJECT> \
NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_APP_ENTRYPOINT>
```

詳細については、[Node.js トレーサーのコマンドライン設定][1]を参照します。

[1]: /ja/llm_observability/instrument/sdk?tab=nodejs#command-line-setup

{{% /tab %}}
{{< /tabs >}}

### APM トレースとの関連付け {#apm-trace-correlation}

実験スパンと [APM トレース][9]を関連付けるには、Datadog Agent 経由で Agent Observability を実行します。Datadog Agent はトレースデータを APM に転送します。

{{< tabs >}}
{{% tab "Python" %}}
APM トレースの相関付けには、デフォルトで設定されている `agentless_enabled=False` が必要です: 

```python
LLMObs.enable(
    api_key="<YOUR_API_KEY>",
    app_key="<YOUR_APP_KEY>",
    site="datadoghq.com",
    agentless_enabled=False,  # default — required for APM trace correlation
    project_name="<YOUR_PROJECT>",
)
```

Datadog Agent なしで実行するには、`agentless_enabled` を `True` に設定します。エージェントレス実行では、実験スパンに対応する APM スパンは生成されません。
{{% /tab %}}

{{% tab "Node.js" %}}
APM トレースの相関付けには、デフォルトで設定されている `agentlessEnabled: false` が必要です。セットアップセクションのコード内初期化の例を使用した場合は、`agentlessEnabled` を `true` から `false` に変更します: 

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

Datadog Agent なしで実行するには、`agentlessEnabled` を `true` に設定します。エージェントレス実行では、実験スパンに対応する APM スパンは生成されません。
{{% /tab %}}
{{< /tabs >}}

## プロジェクトの作成 {#create-a-project}

プロジェクトは、データセットとオフライン実験を整理するものです。プロジェクトは、Datadog UI または API を通じて作成できます。SDK でプロジェクトを作成するには、まだ存在しないプロジェクト名を指定します。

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

`llmobs.projectName` または `DD_LLMOBS_PROJECT_NAME` 環境変数を使用して、デフォルトのプロジェクトを設定します。オフライン実験クライアントは、プロジェクトに最初にアクセスしたときにそのプロジェクトを作成します。

特定の操作で別のプロジェクトを使用するには、その操作に `projectName` を渡します。例えば、別のプロジェクトからデータセットを取得するために、`pullDataset()` に渡します。データセットとその実験を作成するときは、両方に同じプロジェクト名を使用します: 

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

## データセットの作成 {#create-a-dataset}

データセットは、エージェントのテスト対象となるシナリオを表す入力、期待される出力、およびメタデータの集合です。各データセットは 1 つのプロジェクトに属します。

- **入力** (必須): エージェントがタスク内でアクセスできるすべての情報を表します。
- **期待される出力** (任意): エージェントが出力すべき理想的な回答を表します。期待される出力は、_グラウンドトゥルース_とも呼ばれます。_期待される出力_を使用して、アプリの実際の出力や、評価したい中間結果を保存できます。
- **メタデータ** (任意): トピック、タグ、説明、メモなど、さらなる分析のためにレコードを分類する情報を含みます。

お使いの SDK の例を使用してデータセットを作成します: 

{{< tabs >}}
{{% tab "Python" %}}
CSV ファイルからデータセットを作成するには、`LLMObs.create_dataset_from_csv()` を使用します: 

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
Node.js SDK には、CSV 専用のヘルパーは含まれていません。任意のライブラリで CSV を解析し、そのレコードを `createDataset()` に渡します: 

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

データセットの作成、取得、管理、および Datadog によるデータセットバージョンの保持方法については、[Datasets][1]を参照します。

## 実験の作成 {#create-an-experiment}

実験では、データセット内の各シナリオでエージェントを実行し、評価機能を使用してそのパフォーマンスを測定します。オフライン実験を比較して、異なるアプリケーション構成のパフォーマンスを評価します。

実験には以下のコンポーネントがあります: 

- **タスク**: 評価したいコアワークフローを定義します。タスクは、単一の LLM 呼び出しから、複数の LLM 呼び出しや RAG ステップを含むより複雑なフローまで、さまざまです。タスクは、データセット内のすべてのレコードに対して順番に実行されます。
- **評価機能**: 各レコードで実行され、モデルまたはエージェントのパフォーマンスを測定する関数です。評価機能を使用すると、出力を期待される出力または元の入力と比較できます。
- **サマリー評価機能**: 実験のすべてのデータ (入力、出力、期待される出力、および評価結果) に対して実行されるオプションの関数です。サマリー評価機能を使用すると、データセット全体にわたって適合率、再現率、正解率などのより高度なメトリクスを計算できます。

実験を作成するには: 

### 1. データセットの読み込み {#1-load-a-dataset}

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

### 2. 単一のデータセットレコードを処理するタスク関数の定義 {#2-define-a-task-function-that-processes-a-single-dataset-record}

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

タスクは、`input_data` または `inputData` として任意の非 null 型 (文字列、数値、ブール値、オブジェクト、または配列) を取ることができます。評価機能は、任意の型の出力を使用できます。この例では文字列を返します。評価のための中間結果を含めるには、辞書またはオブジェクトを返します。

必要に応じて、タスク関数はデータセットレコードからメタデータを受け取ることができます。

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

本番環境で使用しているものと同じトレーシング API を使用して、ワークフローやツール呼び出しなど、実験タスクの一部をトレースします。Agent Observability は、サポートされている LLM フレームワークやライブラリへの呼び出しも自動的にトレースおよび注釈付けします。

{{< tabs >}}
{{% tab "Python" %}}
カスタムトレーシングには、[Python トレーシングデコレータ][2]を使用します。自動インスツルメンテーションについては、[サポートされている Python フレームワーク][3]を参照します。

[2]: /ja/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[3]: /ja/llm_observability/instrument/auto_instrumentation?tab=python

{{% /tab %}}

{{% tab "Node.js" %}}
カスタムトレーシングには、`llmobs.trace()` を使用します。自動インスツルメンテーションについては、[サポートされている Node.js フレームワーク][1]を参照します。

[1]: /ja/llm_observability/instrument/auto_instrumentation?tab=nodejs

{{% /tab %}}
{{< /tabs >}}

#### オフライン実験内での OpenTelemetry スパンの使用 {#using-opentelemetry-spans-inside-offline-experiments}

アプリケーションで [OpenTelemetry インスツルメンテーション][6] を使用している場合は、実験タスク内に OTel スパンを作成できます。`DD_TRACE_OTEL_ENABLED=1` を使用すると、Datadog トレーサーが OpenTelemetry TracerProvider として機能するため、OTel スパンは実験スパンの子として自動的に表示されます。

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
OpenTelemetry API がまだ依存関係に含まれていない場合は、インストールします: 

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

実験トレースに OpenTelemetry スパンを含めるには、実験の実行時に `DD_TRACE_OTEL_ENABLED` を `1` に設定します: 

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

### 3. 評価器の定義 {#3-define-evaluators}

評価器は、モデルやエージェントが各レコードに対してどの程度うまく機能するかを測定します。どちらの SDK も、関数またはクラスとして定義されたローカル評価器をサポートしています。Node.js SDK は、Datadog で構成された評価を実行するマネージド型リモート評価器もサポートしています。

完全なデータモデルリファレンスやベストプラクティスを含む、評価器の構築に関する詳細情報については、[Evaluation Developer Guide][4] を参照してください。

Datadog は、以下の評価器の戻り値の型をサポートしています: 

- **Boolean**: true または false を返します
- **Score**: 数値(浮動小数点数)を返します
- **Categorical**: ラベル付きのカテゴリ(文字列)を返します
- **JSON**: 構造化データ(辞書またはオブジェクト)を返します

デフォルトでは、実験の比較において数値スコアが高いほど優れていると見なされます。値が低いほど優れているメトリクス(エラー数や誤検知数など)の場合は、`EvaluatorResult` を `metadata={"higher_is_better": False}` (Python)または `metadata: { higher_is_better: false }` (Node.js)で返すことで、実行結果を比較する際に減少が改善として表示されるようになります。

{{< tabs >}}
{{% tab "Python" %}}
#### 関数ベースの評価器 {#function-based-evaluators}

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

#### クラスベースの評価器 {#class-based-evaluators}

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
#### 関数ベースの評価器 {#function-based-evaluators-1}

ブール値、数値、文字列、または JSON にシリアライズ可能なオブジェクトを返します。オブジェクトマップを使用して、評価器名を明示的に割り当てます。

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

#### クラスベースの評価器 {#class-based-evaluators-1}

再利用可能な評価器の場合は、`experiments.BaseEvaluator`を拡張します。`evaluate` メソッドは `EvaluatorContext` を受け取り、値または Promise を返すことができます。`experiments.EvaluatorResult` を返すと、評価メトリクスに推論、評価、メタデータ、またはタグを付与できます。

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

#### マネージド型リモート評価器 {#managed-remote-evaluators}

`experiments.RemoteEvaluator` を使用して、Datadog で構成されたカスタムの [LLM-as-a-judge 評価][1]を実行します。`evalName` に構成済みの評価名を指定します。デフォルトの入力マッピングには、タスクの入力と出力、期待される出力、レコードのメタデータ、および実験のスパン ID とトレース ID が含まれます。`transformFn` を指定して、Datadog に送信されるリクエストをカスタマイズできます。

```javascript
const remoteEvaluator = new experiments.RemoteEvaluator({
  evalName: '<YOUR_EVALUATOR_NAME>',
})

const experiment = experiments.experiment({
  // ...name, dataset, and task...
  evaluators: [remoteEvaluator],
})
```

マネージド型リモート評価器と、ローカルの関数ベースまたはクラスベースの評価器を同じ実験で混在させることができます。

[1]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/
{{% /tab %}}
{{< /tabs >}}

### 4. (オプション)サマリー評価器の定義 {#4-optional-define-summary-evaluators}

サマリー評価器は、すべてのレコードレベルの評価器が終了した後に集計結果を受け取ります。これらを使用して、平均値や合格率などのデータセットレベルの統計を計算します。どちらのSDKも、関数ベースおよびクラスベースのサマリー評価器をサポートしています。

{{< tabs >}}
{{% tab "Python" %}}
#### 関数ベースのサマリー評価器 {#function-based-summary-evaluators}

サマリー評価器関数は、`inputs` として任意の非 null 型のリスト(文字列、数値、ブール値、オブジェクト、または配列)を受け取ることができ、`outputs` と `expected_outputs` には任意の型のリストを指定できます。`evaluators_results` は、評価器関数の名前をキーとし、評価器の結果のリストを値とする辞書です。

```python
def num_exact_matches(inputs, outputs, expected_outputs, evaluators_results):
    return evaluators_results["exact_match"].count(True)
```

#### クラスベースのサマリー評価器 {#class-based-summary-evaluators}

`BaseSummaryEvaluator` の実装に関する詳細については、[Evaluation Developer Guide][1] を参照してください。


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

[1]: /ja/llm_observability/investigate/evaluations/evaluation_developer_guide

{{% /tab %}}

{{% tab "Node.js" %}}
#### 関数ベースのサマリー評価器 {#function-based-summary-evaluators-1}

サマリー評価器関数は、入力、出力、期待される出力、および各評価器からの結果を含むオブジェクトを受け取ります。省略可能な 5 番目の引数には、レコードのメタデータが含まれます。

```javascript
function num_exact_matches (inputs, outputs, expectedOutputs, evaluatorResults, metadata) {
  return (evaluatorResults.exact_match || []).filter(Boolean).length
}
```

#### クラスベースのサマリー評価器 {#class-based-summary-evaluators-1}

再利用可能なサマリー評価器の場合は、`experiments.BaseSummaryEvaluator` を拡張します。`SummaryEvaluatorContext` には、入力、出力、期待される出力、評価器の結果、およびレコードのメタデータが含まれます。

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

関数ベースの評価器とともに、クラスベースのサマリー評価器を `summaryEvaluators` に追加します。
{{% /tab %}}
{{< /tabs >}}

### 5. 実験の作成と実行 {#5-create-and-run-the-experiment}

データセット、タスク、評価器を使用して実験を作成し、実行して結果を確認します: 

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

SDK でサポートされているオプションを使用して、実験の実行を構成します: 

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
Node.js SDK は、データセットのレコードを順番に実行します。同時実行を管理するには、タスク関数内で実装します。エラーが発生したときに実験を停止するには、`throwOnErrors` を `true` に設定します: 

```javascript
const results = await experiment.run({
  throwOnErrors: true,
})
```
{{% /tab %}}
{{< /tabs >}}

### 6. Datadog で実験結果を確認 {#6-review-your-experiment-results-in-datadog}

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

**注:** Offline Experiments のトレースは 90 日間保持されます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/improve/datasets
[4]: /ja/llm_observability/investigate/evaluations/evaluation_developer_guide
[6]: /ja/llm_observability/instrument/otel_instrumentation
[7]: https://github.com/DataDog/llm-observability/tree/main/experiments/nodejs
[9]: /ja/llm_observability/instrument/agent_observability_and_apm/
[12]: /ja/account_management/api-app-keys/#add-an-api-key-or-client-token
[13]: /ja/account_management/api-app-keys/#add-application-keys