---
aliases:
- /es/llm_observability/guide/experiments/
- /es/llm_observability/improve/experiments/setup/
- /es/llm_observability/experiments/setup/
description: Cómo configurar Agent Observability Offline Experiments y comenzar a
  ejecutar experimentos offline.
further_reading:
- link: https://www.datadoghq.com/blog/debug-and-evaluate-your-ai-app-from-your-coding-agent/
  tag: Blog
  text: Depure y evalúe su aplicación de IA desde su agente de codificación con Datadog
    Agent Observability
title: Configurar y utilizar Agent Observability Offline Experiments
---
Esta guía describe cómo configurar y utilizar los experimentos offline de Agent Observability con el SDK de Python o Node.js. Consulte los [ejemplos de experimentos ejecutables en Node.js][7].

## Requisitos previos {#prerequisites}

Para ejecutar experimentos offline, necesita una [clave de API][12] de Datadog y una [clave de aplicación][13] de Datadog.

## Configurar Agent Observability {#set-up-agent-observability}

Si aún no ha configurado Agent Observability, seleccione la pestaña de Python o Node.js y siga las instrucciones para el lenguaje de su aplicación.

Reemplace `site` en los siguientes ejemplos con su sitio de Datadog: {{< region-param key="dd_site" code="true" >}}.

1. Instale el SDK de Agent Observability:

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

2. Habilite Agent Observability:

    {{< tabs >}}
{{% tab "Python" %}}
Pase `api_key` y `app_key` a `LLMObs.enable()`, o configure las variables de entorno `DD_API_KEY` y `DD_APP_KEY`:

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
Configure `DD_API_KEY` y `DD_APP_KEY` en su entorno. El cliente de Offline Experiments utiliza estas variables para la autenticación. Luego, elija uno de los siguientes métodos de inicialización.

**Inicialización en el código**

Inicialice `dd-trace` en el punto de entrada de su aplicación:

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

Configure los nombres del proyecto y de la aplicación de forma independiente:

- `projectName` identifica el proyecto que contiene sus conjuntos de datos y experimentos offline. Si se omite, el valor predeterminado es `default-project`.
- `mlApp` identifica la aplicación de LLM utilizada para las trazas de Agent Observability. Ni `mlApp` ni `service` determinan el nombre del proyecto de Offline Experiments.

**Inicialización desde la línea de comandos**

Alternativamente, inicialice `dd-trace` desde la línea de comandos en lugar de llamar a `require('dd-trace').init(...)` en su aplicación. Establezca las variables de entorno de configuración y autenticación al iniciar su aplicación:

```shell
DD_SITE=<YOUR_DATADOG_SITE> DD_API_KEY=<YOUR_API_KEY> DD_APP_KEY=<YOUR_APP_KEY> \
DD_LLMOBS_ENABLED=1 DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME> DD_LLMOBS_PROJECT_NAME=<YOUR_PROJECT> \
NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_APP_ENTRYPOINT>
```

Para obtener más información, consulte la [configuración de la línea de comandos del rastreador de Node.js][1].

[1]: /es/llm_observability/instrument/sdk?tab=nodejs#command-line-setup

{{% /tab %}}
{{< /tabs >}}

### Correlación de trazas de APM {#apm-trace-correlation}

Para correlacionar los tramos de experimento con las [trazas de APM][9], ejecute Agent Observability a través de un Datadog Agent. El Agent reenvía los datos de trazas a APM.

{{< tabs >}}
{{% tab "Python" %}}
La correlación de trazas de APM requiere `agentless_enabled=False`, que es el valor predeterminado:

```python
LLMObs.enable(
    api_key="<YOUR_API_KEY>",
    app_key="<YOUR_APP_KEY>",
    site="datadoghq.com",
    agentless_enabled=False,  # default — required for APM trace correlation
    project_name="<YOUR_PROJECT>",
)
```

Para ejecutar sin un Datadog Agent, establezca `agentless_enabled` en `True`. Las ejecuciones Agentless no generan tramos de APM correspondientes a los tramos de experimento.
{{% /tab %}}

{{% tab "Node.js" %}}
La correlación de trazas de APM requiere `agentlessEnabled: false`, que es el valor predeterminado. Si utilizó el ejemplo de inicialización en el código en la sección de configuración, cambie `agentlessEnabled` de `true` a `false`:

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

Para ejecutar sin un Datadog Agent, establezca `agentlessEnabled` en `true`. Las ejecuciones Agentless no generan tramos de APM correspondientes a los tramos de experimento.
{{% /tab %}}
{{< /tabs >}}

## Crear un proyecto {#create-a-project}

Los proyectos organizan sus conjuntos de datos y experimentos offline. Puede crear un proyecto en la interfaz de usuario de Datadog o a través de la API. Para crear un proyecto con un SDK, especifique un nombre de proyecto que no exista todavía.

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

Establezca el proyecto predeterminado con `llmobs.projectName` o la variable de entorno `DD_LLMOBS_PROJECT_NAME`. El cliente de Offline Experiments crea el proyecto cuando accede a él por primera vez.

Para usar un proyecto diferente para una operación específica, pase `projectName` a esa operación. Por ejemplo, páselo a `pullDataset()` para recuperar un dataset de otro proyecto. Al crear un dataset y su experimento, use el mismo nombre de proyecto para ambos:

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

## Crear un dataset {#create-a-dataset}

Un dataset es una colección de entradas, salidas esperadas y metadatos que representan escenarios en los que desea probar su agente. Cada dataset pertenece a un proyecto.

- **Input** (obligatorio): Representa toda la información a la que el agente puede acceder en una tarea.
- **Expected output** (opcional): Representa la respuesta ideal que el agente debería generar. La salida esperada también se llama _ground truth_. Puede usar _expected output_ para almacenar la salida real de la aplicación, así como cualquier resultado intermedio que desee evaluar.
- **Metadata** (opcional): Contiene información para categorizar el registro para un análisis posterior, como temas, etiquetas, descripciones y notas.

Cree un dataset usando el ejemplo para su SDK:

{{< tabs >}}
{{% tab "Python" %}}
Para crear un conjunto de datos a partir de un archivo CSV, utilice `LLMObs.create_dataset_from_csv()`:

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
El SDK de Node.js no incluye un asistente específico para CSV. Analice el CSV con la biblioteca de su elección y luego pase los registros a `createDataset()`:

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

Consulte [Datasets][1] para obtener información sobre cómo crear, recuperar y administrar datasets, y cómo Datadog conserva las versiones de los datasets.

## Crear un experimento {#create-an-experiment}

Un experimento ejecuta su agente en escenarios de un dataset y utiliza evaluadores para medir su rendimiento. Compare experimentos offline para evaluar el rendimiento de diferentes configuraciones de la aplicación.

Un experimento tiene los siguientes componentes:

- **Tarea**: Define el flujo de trabajo principal que desea evaluar. Puede variar desde una sola llamada a LLM hasta un flujo más complejo que involucre múltiples llamadas a LLM y pasos de RAG. La tarea se ejecuta secuencialmente en todos los registros del conjunto de datos.
- **Evaluador**: Una función, ejecutada en cada registro, que mide qué tan bien se desempeña el modelo o agente. Los evaluadores le permiten comparar el resultado con el resultado esperado o con la entrada original.
- **Evaluadores de resumen**: Funciones opcionales ejecutadas contra todos los datos del experimento (entrada, salida, resultado esperado y resultados del evaluador). Los evaluadores de resumen le permiten calcular métricas más avanzadas como precisión, exhaustividad y exactitud en todo su conjunto de datos.

Para crear un experimento:

### 1. Cargue un conjunto de datos {#1-load-a-dataset}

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

### 2. Defina una función de tarea que procese un solo registro del conjunto de datos {#2-define-a-task-function-that-processes-a-single-dataset-record}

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

Una tarea puede aceptar cualquier tipo no nulo como `input_data` o `inputData` (cadena, número, booleano, objeto o matriz). Los evaluadores pueden usar resultados de cualquier tipo. Este ejemplo devuelve una cadena. Para incluir resultados intermedios para la evaluación, devuelva un diccionario u objeto.

Opcionalmente, su función de tarea puede aceptar metadatos del registro del conjunto de datos:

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

Rastree partes de la tarea de su experimento, por ejemplo, flujos de trabajo o llamadas a herramientas, utilizando las mismas API de rastreo que usa en producción. Agent Observability también rastrea y anota automáticamente las llamadas a marcos y bibliotecas de LLM compatibles.

{{< tabs >}}
{{% tab "Python" %}}
Para el rastreo personalizado, utilice los [decoradores de rastreo de Python][2]. Para la instrumentación automática, consulte los [marcos de Python compatibles][3].

[2]: /es/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[3]: /es/llm_observability/instrument/auto_instrumentation?tab=python

{{% /tab %}}

{{% tab "Node.js" %}}
Para el rastreo personalizado, use `llmobs.trace()`. Para la instrumentación automática, consulte los [frameworks de Node.js compatibles][1].

[1]: /es/llm_observability/instrument/auto_instrumentation?tab=nodejs

{{% /tab %}}
{{< /tabs >}}

#### Uso de tramos de OpenTelemetry en experimentos offline {#using-opentelemetry-spans-inside-offline-experiments}

Si su aplicación utiliza [instrumentación de OpenTelemetry][6], puede crear tramos de OTel dentro de su tarea de experimento. Con `DD_TRACE_OTEL_ENABLED=1`, el rastreador de Datadog actúa como el TracerProvider de OpenTelemetry, por lo que los tramos de OTel aparecen automáticamente como hijos del tramo del experimento.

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
Instale la API de OpenTelemetry si aún no es una dependencia:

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

Para incluir tramos de OpenTelemetry en las trazas de su experimento, establezca `DD_TRACE_OTEL_ENABLED` en `1` al ejecutar su experimento:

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

### 3. Defina evaluadores {#3-define-evaluators}

Los evaluadores miden qué tan bien se desempeña su modelo o agente en cada registro. Ambos SDK admiten evaluadores locales definidos como funciones o clases. El SDK de Node.js también admite evaluadores remotos gestionados, que ejecutan evaluaciones configuradas en Datadog.

Para obtener información detallada sobre la creación de evaluadores, incluida la referencia completa del modelo de datos y las mejores prácticas, consulte la [Guía para desarrolladores de evaluación][4].

Datadog admite los siguientes tipos de retorno de evaluador:

- **Booleano**: Devuelve true o false
- **Puntuación**: Devuelve un valor numérico (float)
- **Categórico**: Devuelve una categoría etiquetada (string)
- **JSON**: Devuelve datos estructurados (dict u objeto)

De forma predeterminada, las comparaciones de experimentos consideran que las puntuaciones numéricas más altas son mejores. Para métricas donde los valores más bajos son mejores (como recuentos de errores o falsos positivos), devuelva un `EvaluatorResult` con `metadata={"higher_is_better": False}` (Python) o `metadata: { higher_is_better: false }` (Node.js) para que las disminuciones aparezcan como mejoras al comparar ejecuciones.

{{< tabs >}}
{{% tab "Python" %}}
#### Evaluadores basados en funciones {#function-based-evaluators}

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

#### Evaluadores basados en clases {#class-based-evaluators}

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
#### Evaluadores basados en funciones {#function-based-evaluators-1}

Devuelva un booleano, número, cadena u objeto serializable en JSON. Use un mapa de objetos para asignar nombres de evaluador explícitamente.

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

#### Evaluadores basados en clases {#class-based-evaluators-1}

Para evaluadores reutilizables, extienda `experiments.BaseEvaluator`. El método `evaluate` recibe un `EvaluatorContext` y puede devolver un valor o una Promise. Devuelva `experiments.EvaluatorResult` para adjuntar razonamiento, evaluación, metadatos o etiquetas a la métrica de evaluación.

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

#### Evaluadores remotos gestionados {#managed-remote-evaluators}

Use `experiments.RemoteEvaluator` para ejecutar una [evaluación LLM-as-a-judge][1] personalizada configurada en Datadog. Establezca `evalName` en el nombre de evaluación configurado. El mapeo de entrada predeterminado incluye la entrada y salida de la tarea, la salida esperada, los metadatos del registro y los ID de tramo y traza del experimento. Puede proporcionar `transformFn` para personalizar la solicitud enviada a Datadog.

```javascript
const remoteEvaluator = new experiments.RemoteEvaluator({
  evalName: '<YOUR_EVALUATOR_NAME>',
})

const experiment = experiments.experiment({
  // ...name, dataset, and task...
  evaluators: [remoteEvaluator],
})
```

Puede combinar evaluadores remotos gestionados con evaluadores locales basados en funciones o en clases en el mismo experimento.

[1]: /es/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/
{{% /tab %}}
{{< /tabs >}}

### 4. (Opcional) Defina evaluadores de resumen {#4-optional-define-summary-evaluators}

Los evaluadores de resumen reciben resultados agregados después de que todos los evaluadores a nivel de registro finalizan. Úselos para calcular estadísticas a nivel de conjunto de datos, como promedios o tasas de aprobación. Ambos SDK admiten evaluadores de resumen basados en funciones y en clases.

{{< tabs >}}
{{% tab "Python" %}}
#### Evaluadores de resumen basados en funciones {#function-based-summary-evaluators}

Las funciones de evaluadores de resumen pueden tomar una lista de cualquier tipo no nulo como `inputs` (cadena, número, booleano, objeto o arreglo); `outputs` y `expected_outputs` pueden ser listas de cualquier tipo. `evaluators_results` es un diccionario de listas de resultados de evaluadores, indexado por el nombre de la función del evaluador.

```python
def num_exact_matches(inputs, outputs, expected_outputs, evaluators_results):
    return evaluators_results["exact_match"].count(True)
```

#### Evaluadores de resumen basados en clases {#class-based-summary-evaluators}

Para obtener detalles sobre la implementación de `BaseSummaryEvaluator`, consulte la [Guía para desarrolladores de evaluación][1].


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

[1]: /es/llm_observability/investigate/evaluations/evaluation_developer_guide

{{% /tab %}}

{{% tab "Node.js" %}}
#### Evaluadores de resumen basados en funciones {#function-based-summary-evaluators-1}

Las funciones de evaluadores de resumen reciben las entradas, las salidas, las salidas esperadas y un objeto que contiene los resultados de cada evaluador. El quinto argumento opcional contiene metadatos del registro.

```javascript
function num_exact_matches (inputs, outputs, expectedOutputs, evaluatorResults, metadata) {
  return (evaluatorResults.exact_match || []).filter(Boolean).length
}
```

#### Evaluadores de resumen basados en clases {#class-based-summary-evaluators-1}

Para evaluadores de resumen reutilizables, extienda `experiments.BaseSummaryEvaluator`. El `SummaryEvaluatorContext` incluye las entradas, las salidas, las salidas esperadas, los resultados del evaluador y los metadatos del registro.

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

Agregue evaluadores de resumen basados en clases a `summaryEvaluators` junto con los evaluadores basados en funciones.
{{% /tab %}}
{{< /tabs >}}

### 5. Cree y ejecute el experimento {#5-create-and-run-the-experiment}

Cree un experimento con su conjunto de datos, tarea y evaluadores, luego ejecútelo e inspeccione los resultados:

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

Configure la ejecución del experimento utilizando las opciones admitidas por su SDK:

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
El SDK de Node.js ejecuta los registros del conjunto de datos de forma secuencial. Para gestionar la concurrencia, impleméntela en su función de tarea. Para detener el experimento si ocurre un error, establezca `throwOnErrors` en `true`:

```javascript
const results = await experiment.run({
  throwOnErrors: true,
})
```
{{% /tab %}}
{{< /tabs >}}

### 6. Revise los resultados de su experimento en Datadog {#6-review-your-experiment-results-in-datadog}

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

**Nota:** Las trazas de Offline Experiments se conservan durante 90 días.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/improve/datasets
[4]: /es/llm_observability/investigate/evaluations/evaluation_developer_guide
[6]: /es/llm_observability/instrument/otel_instrumentation
[7]: https://github.com/DataDog/llm-observability/tree/main/experiments/nodejs
[9]: /es/llm_observability/instrument/agent_observability_and_apm/
[12]: /es/account_management/api-app-keys/#add-an-api-key-or-client-token
[13]: /es/account_management/api-app-keys/#add-application-keys