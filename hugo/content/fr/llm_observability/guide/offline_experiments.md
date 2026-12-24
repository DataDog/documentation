---
aliases:
- /fr/llm_observability/guide/experiments/
- /fr/llm_observability/improve/experiments/setup/
- /fr/llm_observability/experiments/setup/
description: Comment configurer Agent Observability Offline Experiments et lancer
  des expériences hors ligne.
further_reading:
- link: https://www.datadoghq.com/blog/debug-and-evaluate-your-ai-app-from-your-coding-agent/
  tag: Blog
  text: Déboguez et évaluez votre application d'IA depuis votre agent de codage avec
    Datadog Agent Observability
title: Configurer et utiliser Agent Observability Offline Experiments
---
Ce guide décrit comment configurer et utiliser les expériences hors ligne Agent Observability avec le SDK Python ou Node.js. Consultez les [exemples d'expériences Node.js exécutables][7].

## Prérequis {#prerequisites}

Pour exécuter des expériences hors ligne, vous avez besoin d'une [clé d'API][12] Datadog et d'une [clé d'application][13] Datadog.

## Configurer Agent Observability {#set-up-agent-observability}

Si vous n'avez pas encore configuré Agent Observability, sélectionnez l'onglet Python ou Node.js et suivez les instructions correspondant au langage de votre application.

Remplacez `site` dans les exemples suivants par votre site Datadog : {{< region-param key="dd_site" code="true" >}}.

1. Installez le SDK Agent Observability :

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

2. Activer Agent Observability:

    {{< tabs >}}
{{% tab "Python" %}}
Transmettez `api_key` et `app_key` à `LLMObs.enable()`, ou définissez les variables d'environnement `DD_API_KEY` et `DD_APP_KEY` :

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
Définissez `DD_API_KEY` et `DD_APP_KEY` dans votre environnement. Le client Offline Experiments utilise ces variables pour l'authentification. Choisissez ensuite l'une des méthodes d'initialisation suivantes.

**Initialisation dans le code**

Initialisez `dd-trace` dans le point d'entrée de votre application :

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

Configurez les noms du projet et de l'application indépendamment :

- `projectName` identifie le projet qui contient vos jeux de données et vos expériences hors ligne. S'il est omis, il prend la valeur par défaut `default-project`.
- `mlApp` identifie l'application LLM utilisée pour les traces Agent Observability. Ni `mlApp` ni `service` ne déterminent le nom du projet Offline Experiments.

**Initialisation en ligne de commande**

Vous pouvez également initialiser `dd-trace` depuis la ligne de commande au lieu d'appeler `require('dd-trace').init(...)` dans votre application. Définissez les variables d'environnement de configuration et d'authentification lors du démarrage de votre application :

```shell
DD_SITE=<YOUR_DATADOG_SITE> DD_API_KEY=<YOUR_API_KEY> DD_APP_KEY=<YOUR_APP_KEY> \
DD_LLMOBS_ENABLED=1 DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME> DD_LLMOBS_PROJECT_NAME=<YOUR_PROJECT> \
NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_APP_ENTRYPOINT>
```

Pour plus d'informations, consultez la [configuration du traceur Node.js en ligne de commande][1].

[1]: /fr/llm_observability/instrument/sdk?tab=nodejs#command-line-setup

{{% /tab %}}
{{< /tabs >}}

### Corrélation des traces APM {#apm-trace-correlation}

Pour corréler les spans d'expérience avec les [traces APM][9], exécutez Agent Observability via le Datadog Agent. L'Agent transfère les données de trace à l'APM.

{{< tabs >}}
{{% tab "Python" %}}
La corrélation des traces APM nécessite `agentless_enabled=False`, qui est la valeur par défaut :

```python
LLMObs.enable(
    api_key="<YOUR_API_KEY>",
    app_key="<YOUR_APP_KEY>",
    site="datadoghq.com",
    agentless_enabled=False,  # default — required for APM trace correlation
    project_name="<YOUR_PROJECT>",
)
```

Pour fonctionner sans Datadog Agent, définissez `agentless_enabled` sur `True`. Les exécutions Agentless ne génèrent pas de spans APM correspondants pour les spans d'expérience.
{{% /tab %}}

{{% tab "Node.js" %}}
La corrélation des traces APM nécessite `agentlessEnabled: false`, qui est la valeur par défaut. Si vous avez utilisé l'exemple d'initialisation dans le code de la section de configuration, faites passer `agentlessEnabled` de `true` à `false` :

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

Pour fonctionner sans Datadog Agent, définissez `agentlessEnabled` sur `true`. Les exécutions Agentless ne génèrent pas de spans APM correspondants pour les spans d'expérience.
{{% /tab %}}
{{< /tabs >}}

## Créer un projet {#create-a-project}

Les projets organisent vos jeux de données et vos expériences hors ligne. Vous pouvez créer un projet dans l'interface Datadog ou via l'API. Pour créer un projet avec un SDK, spécifiez un nom de projet qui n'existe pas encore.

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

Définissez le projet par défaut avec `llmobs.projectName` ou la variable d'environnement `DD_LLMOBS_PROJECT_NAME`. Le client Offline Experiments crée le projet lors de son premier accès.

Pour utiliser un projet différent pour une opération spécifique, transmettez `projectName` à cette opération. Par exemple, transmettez-le à `pullDataset()` pour récupérer un jeu de données depuis un autre projet. Lors de la création d'un jeu de données et de son expérience, utilisez le même nom de projet pour les deux :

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

## Créez un jeu de données {#create-a-dataset}

Un jeu de données est une collection d'entrées, de sorties attendues et de métadonnées qui représentent les scénarios sur lesquels vous souhaitez tester votre agent. Chaque jeu de données appartient à un projet.

- **Entrée** (obligatoire) : représente toutes les informations auxquelles l'agent peut accéder lors d'une tâche.
- **Sortie attendue** (facultatif) : représente la réponse idéale que l'agent devrait fournir. La sortie attendue est également appelée _vérité terrain_. Vous pouvez utiliser la _sortie attendue_ pour stocker la sortie réelle de l'application, ainsi que tout résultat intermédiaire que vous souhaitez évaluer.
- **Métadonnées** (facultatif) : contiennent des informations permettant de catégoriser l'enregistrement pour une analyse ultérieure, telles que des sujets, des tags, des descriptions et des notes.

Créez un jeu de données à l'aide de l'exemple correspondant à votre SDK :

{{< tabs >}}
{{% tab "Python" %}}
Pour créer un jeu de données à partir d'un fichier CSV, utilisez `LLMObs.create_dataset_from_csv()` :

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
Le SDK Node.js n'inclut pas d'assistant spécifique aux fichiers CSV. Analysez le fichier CSV avec la bibliothèque de votre choix, puis transmettez les enregistrements à `createDataset()` :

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

Consultez [Datasets][1] pour obtenir des informations sur la création, la récupération et la gestion des jeux de données, ainsi que sur la manière dont Datadog conserve les versions des jeux de données.

## Créez une expérience {#create-an-experiment}

Une expérience exécute votre agent dans les scénarios d'un jeu de données et utilise des évaluateurs pour mesurer ses performances. Comparez les expériences hors ligne pour évaluer les performances de différentes configurations d'application.

Une expérience comporte les composants suivants :

- **Task** : définit le workflow principal que vous souhaitez évaluer. Cela peut aller d'un simple appel LLM à un flux plus complexe impliquant plusieurs appels LLM et étapes RAG. La tâche est exécutée séquentiellement sur tous les enregistrements du jeu de données.
- **Évaluateur** : une fonction, exécutée sur chaque enregistrement, qui mesure les performances du modèle ou de l'agent. Les évaluateurs vous permettent de comparer la sortie à la sortie attendue ou à l'entrée d'origine.
- **Évaluateurs de résumé** : fonctions facultatives exécutées sur toutes les données de l'expérience (entrée, sortie, sortie attendue et résultats des évaluateurs). Les évaluateurs de résumé vous permettent de calculer des métriques plus avancées, comme la précision, le rappel et l'exactitude, sur l'ensemble de votre jeu de données.

Pour créer une expérience :

### 1. Charger un jeu de données {#1-load-a-dataset}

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

### 2. Définir une fonction de tâche qui traite un seul enregistrement de jeu de données {#2-define-a-task-function-that-processes-a-single-dataset-record}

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

Une tâche peut accepter n'importe quel type non nul comme `input_data` ou `inputData` (chaîne, nombre, booléen, objet ou tableau). Les évaluateurs peuvent utiliser une sortie de n'importe quel type. Cet exemple renvoie une chaîne. Pour inclure des résultats intermédiaires pour l'évaluation, renvoyez un dictionnaire ou un objet.

En option, votre fonction de tâche peut accepter des métadonnées provenant de l'enregistrement du jeu de données :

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

Tracez certaines parties de la tâche de votre expérience, par exemple les workflows ou les appels d'outils, à l'aide des mêmes API de traçage que celles que vous utilisez en production. Agent Observability trace et annote également automatiquement les appels vers les frameworks et bibliothèques LLM pris en charge.

{{< tabs >}}
{{% tab "Python" %}}
Pour un traçage personnalisé, utilisez les [décorateurs de traçage Python][2]. Pour une instrumentation automatique, consultez les [frameworks Python pris en charge][3].

[2]: /fr/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[3]: /fr/llm_observability/instrument/auto_instrumentation?tab=python

{{% /tab %}}

{{% tab "Node.js" %}}
Pour un traçage personnalisé, utilisez `llmobs.trace()`. Pour une instrumentation automatique, consultez les [frameworks Node.js pris en charge][1].

[1]: /fr/llm_observability/instrument/auto_instrumentation?tab=nodejs

{{% /tab %}}
{{< /tabs >}}

#### Utilisation des spans OpenTelemetry dans les expériences hors ligne {#using-opentelemetry-spans-inside-offline-experiments}

Si votre application utilise l'[instrumentation OpenTelemetry][6], vous pouvez créer des spans OTel dans votre task d'expérience. Avec `DD_TRACE_OTEL_ENABLED=1`, le traceur Datadog agit comme le TracerProvider OpenTelemetry, de sorte que les spans OTel apparaissent automatiquement comme des spans enfants du span de l'expérience.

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
Installez l'API OpenTelemetry si elle n'est pas déjà une dépendance :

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

Pour inclure des spans OpenTelemetry dans vos traces d'expérience, définissez `DD_TRACE_OTEL_ENABLED` sur `1` lors de l'exécution de votre expérience :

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

### 3. Définissez les évaluateurs {#3-define-evaluators}

Les évaluateurs mesurent les performances de votre modèle ou agent sur chaque enregistrement. Les deux SDK prennent en charge les évaluateurs locaux définis sous forme de fonctions ou de classes. Le SDK Node.js prend également en charge les évaluateurs distants gérés, qui exécutent des évaluations configurées dans Datadog.

Pour des informations détaillées sur la création d'évaluateurs, y compris la référence complète du modèle de données et les meilleures pratiques, consultez le [Evaluation Developer Guide][4].

Datadog prend en charge les types de retour des évaluateurs suivants :

- **Booléen** : renvoie true ou false
- **Score** : renvoie une valeur numérique (flottante)
- **Catégoriel** : renvoie une catégorie étiquetée (chaîne)
- **JSON** : renvoie des données structurées (dict ou objet)

Par défaut, les comparaisons d'expériences considèrent que les scores numériques plus élevés sont meilleurs. Pour les métriques où les valeurs les plus faibles sont préférables (comme le nombre d'erreurs ou les faux positifs), renvoyez un `EvaluatorResult` avec `metadata={"higher_is_better": False}` (Python) ou `metadata: { higher_is_better: false }` (Node.js) afin que les diminutions apparaissent comme des améliorations lors de la comparaison des exécutions.

{{< tabs >}}
{{% tab "Python" %}}
#### Évaluateurs basés sur des fonctions {#function-based-evaluators}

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

#### Évaluateurs basés sur des classes {#class-based-evaluators}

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
#### Évaluateurs basés sur des fonctions {#function-based-evaluators-1}

Renvoyez un booléen, un nombre, une chaîne ou un objet sérialisable en JSON. Utilisez un objet de correspondance pour attribuer explicitement des noms aux évaluateurs.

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

#### Évaluateurs basés sur des classes {#class-based-evaluators-1}

Pour les évaluateurs réutilisables, étendez `experiments.BaseEvaluator`. La méthode `evaluate` reçoit un `EvaluatorContext` et peut renvoyer une valeur ou une Promise. Renvoyez `experiments.EvaluatorResult` pour joindre un raisonnement, une évaluation, des métadonnées ou des balises à la métrique d'évaluation.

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

#### Évaluateurs distants gérés {#managed-remote-evaluators}

Utilisez `experiments.RemoteEvaluator` pour exécuter une [évaluation LLM-as-a-judge][1] personnalisée configurée dans Datadog. Définissez `evalName` sur le nom d'évaluation configuré. Le mappage d'entrée par défaut inclut l'entrée et la sortie de la tâche, la sortie attendue, les métadonnées de l'enregistrement, ainsi que les ID de span et de trace de l'expérience. Vous pouvez fournir `transformFn` pour personnaliser la requête envoyée à Datadog.

```javascript
const remoteEvaluator = new experiments.RemoteEvaluator({
  evalName: '<YOUR_EVALUATOR_NAME>',
})

const experiment = experiments.experiment({
  // ...name, dataset, and task...
  evaluators: [remoteEvaluator],
})
```

Vous pouvez combiner des évaluateurs distants gérés avec des évaluateurs locaux basés sur des fonctions ou des classes dans la même expérience.

[1]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/
{{% /tab %}}
{{< /tabs >}}

### 4. (Facultatif) Définissez les évaluateurs de résumé {#4-optional-define-summary-evaluators}

Les évaluateurs de résumé reçoivent les résultats agrégés une fois que tous les évaluateurs au niveau de l'enregistrement ont terminé. Utilisez-les pour calculer des statistiques au niveau du jeu de données, telles que des moyennes ou des taux de réussite. Les deux SDK prennent en charge les évaluateurs de résumé basés sur des fonctions et sur des classes.

{{< tabs >}}
{{% tab "Python" %}}
#### Évaluateurs de résumé basés sur des fonctions {#function-based-summary-evaluators}

Les fonctions d'évaluateurs de résumé peuvent accepter une liste de n'importe quel type non nul comme `inputs` (chaîne, nombre, booléen, objet ou tableau) ; `outputs` et `expected_outputs` peuvent être des listes de n'importe quel type. `evaluators_results` est un dictionnaire de listes de résultats provenant des évaluateurs, indexé par le nom de la fonction d'évaluateur.

```python
def num_exact_matches(inputs, outputs, expected_outputs, evaluators_results):
    return evaluators_results["exact_match"].count(True)
```

#### Évaluateurs de résumé basés sur des classes {#class-based-summary-evaluators}

Pour plus de détails sur l'implémentation de `BaseSummaryEvaluator`, consultez le [Guide du développeur d'évaluation][1].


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

[1]: /fr/llm_observability/investigate/evaluations/evaluation_developer_guide

{{% /tab %}}

{{% tab "Node.js" %}}
#### Évaluateurs de résumé basés sur des fonctions {#function-based-summary-evaluators-1}

Les fonctions d'évaluateurs de résumé reçoivent les entrées, les sorties, les sorties attendues et un objet contenant les résultats de chaque évaluateur. Le cinquième argument optionnel contient les métadonnées de l'enregistrement.

```javascript
function num_exact_matches (inputs, outputs, expectedOutputs, evaluatorResults, metadata) {
  return (evaluatorResults.exact_match || []).filter(Boolean).length
}
```

#### Évaluateurs de résumé basés sur des classes {#class-based-summary-evaluators-1}

Pour des évaluateurs de résumé réutilisables, étendez `experiments.BaseSummaryEvaluator`. Le `SummaryEvaluatorContext` inclut les entrées, les sorties, les sorties attendues, les résultats des évaluateurs et les métadonnées de l'enregistrement.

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

Ajoutez des évaluateurs de résumé basés sur des classes à `summaryEvaluators` aux côtés des évaluateurs basés sur des fonctions.
{{% /tab %}}
{{< /tabs >}}

### 5. Créer et exécuter l'expérience {#5-create-and-run-the-experiment}

Créez une expérience avec votre jeu de données, votre tâche et vos évaluateurs, puis exécutez-la et examinez les résultats :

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

Configurez l'exécution de l'expérience en utilisant les options prises en charge par votre SDK :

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
Le SDK Node.js exécute les enregistrements du jeu de données de manière séquentielle. Pour gérer la concurrence, implémentez-la dans votre fonction de tâche. Pour arrêter l'expérience si une erreur se produit, définissez `throwOnErrors` sur `true` :

```javascript
const results = await experiment.run({
  throwOnErrors: true,
})
```
{{% /tab %}}
{{< /tabs >}}

### 6. Examiner les résultats de votre expérience dans Datadog {#6-review-your-experiment-results-in-datadog}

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

**Remarque :** les traces des expériences hors ligne sont conservées pendant 90 jours.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/improve/datasets
[4]: /fr/llm_observability/investigate/evaluations/evaluation_developer_guide
[6]: /fr/llm_observability/instrument/otel_instrumentation
[7]: https://github.com/DataDog/llm-observability/tree/main/experiments/nodejs
[9]: /fr/llm_observability/instrument/agent_observability_and_apm/
[12]: /fr/account_management/api-app-keys/#add-an-api-key-or-client-token
[13]: /fr/account_management/api-app-keys/#add-application-keys