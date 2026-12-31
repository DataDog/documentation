---
aliases:
- /ja/llm_observability/improve/experiments/advanced_runs/
- /ja/llm_observability/experiments/advanced_runs/
description: モデルの変動性を考慮するために、データセットのサブセットに対してオフライン実験を複数回実行し、CI/CD pipeline で実験の実行を自動化してください。
title: 高度な実験実行
---
このページでは、[複数回の実験実行](#multiple-runs)や[CI/CDでのオフライン実験の設定](#setting-up-your-experiment-in-cicd)など、オフライン実験を実行する際の高度なトピックについて説明します。

## データセットのサブセットで実験を実行する {#run-an-experiment-on-a-subset-of-your-dataset}

まず、データセットのレコードにタグを追加してください。これらのタグは、一意の識別子（例: `name:test_use_case_1`）にすることも、シナリオのプロパティ（例: `difficulty:hard`）を表すこともできます。

次に、`LLMObs.pull_dataset()` の `tags` 引数を使用してデータセットを関連するレコードにフィルタリングし、実験を実行してください。

例

```
prod_dataset = LLMObs.pull_dataset(dataset_name="my-dataset", tags=["env:prod", "version:1.0"])

experiment = LLMObs.experiment(
    name="example-experiment",
    dataset=prod_dataset,
    task=topic_relevance,
    evaluators=[exact_match, false_confidence]
)
experiment.run()
```

## 複数回の実行 {#multiple-runs}

モデルの非決定性を考慮するために、同じ実験を複数回実行できます。[Agent Observability Python SDK][1] または [Offline Experiments API][2] を使用して実行する反復回数を指定できます。その後、各データセットレコードは、同じタスクと評価器を使用してその回数分実行されます。

### Python SDKを使用した複数回の実行{#multiple-runs-with-the-python-sdk}
<div class="alert alert-info">Agent Observability Python SDK v4.1以降が必要です。</div>

次の例に示すように、実験メソッドでオプションの `runs` パラメータを定義します。

{{< highlight py "hl_lines=7" >}}
experiment = LLMObs.experiment(
    name="example-experiment",
    dataset=dataset,
    task=topic_relevance,
    evaluators=[exact_match, false_confidence],
    config={"model": "gpt-4o-mini", "temperature": 0.3, "personality": "helpful"},
    runs=5
)

{{< /highlight >}}

`runs`を定義しない場合、実験はデフォルトで1回繰り返されます。

### Offline Experiments APIを使用した複数回の実行{#multiple-runs-with-the-offline-experiments-api}

次の例に示すように、リクエストボディに `run_count` フィールドを含めてください。
{{< highlight json "hl_lines=9" >}}
{
  "data": {
    "type": "experiments",
    "attributes": {
        "project_id": "<project_id>",
        "dataset_id": "<dataset_id>",
        "name": "example-experiment",
        "description": "",
        "run_count": 5,
        "metadata": {
            "team": ""
        },
        "config": {"model": "gpt-4o-mini", "temperature": 0.3, "personality": "helpful"}
    }
  }
}

{{< /highlight >}}

`run_count`を定義しない場合、実験はデフォルトで1回繰り返されます。

### Datadogでの複数回実行した実験の結果の分析{#analyzing-multiple-run-experiment-results-in-datadog}

Datadogで [Offline Experiments][3] に移動し、複数回実行された実験を選択します。

{{< ui >}}Summary{{< /ui >}}レベルでは、評価とメトリクスは次のように計算されます。
- スコアベースの評価の場合、レコード平均の平均値
- カテゴリ評価の場合、各レコードの最頻値の最頻値

{{< ui >}}Record{{< /ui >}}レベルでは、評価とメトリクスは次のように計算されます。
- スコアベースの評価の場合、入力に対する実行全体の平均
- カテゴリ評価の場合、入力に対する実行全体の最頻値

#### 検索とフィルタリング {#searching-and-filtering}

複数回の実行について評価またはメトリクスでフィルタリングするには、スコアベースの評価には `@multi_run_avg` を、カテゴリ評価には `@multi_run_mode` を使用してください。

たとえば、次のようにします。

```
@multi_run_avg.@evaluations.custom.random_evaluator:>0.5  @multi_run_mode.@evaluations.custom.sentient_evaluator:positive
```

{{< img src="llm_observability/evaluations/multi-run-query.png" alt="複数実行フィルターを使用した検索クエリを表示する実験レコードビュー。検索バーには、クエリ @multi_run_avg.@evaluations.custom.random_evaluator:>=0.5 @multi_run_mode.@evaluations.custom.sentiment_evaluator:positive が表示されます。左側のサイドバーには、Duration、Status、Custom Evaluations のフィルターがチェックボックスと範囲スライダーとともに表示されます。メインテーブルには、フィルタリングされた127件のレコードのうち8件が表示されており、入力プロンプト、期待される出力、exact_match、false_confidence、random_evaluatorのスコア、sentiment_evaluatorの値を含む評価結果、所要時間、推定コストの列があります。" style="width:100%;" >}}

`@multi_run_avg.`列と通常の`@trace.`列を混在させるクエリは**サポートされていません**。

例えば、以下のようになります。
- サポート対象: `@multi_run_avg.@trace.total_tokens:>1000` (平均トークン数が1000トークンを超えるすべてのレコード)
- サポート対象: `run_iteration:1 @trace.total_tokens:>1000` (最初の実行における合計トークン数が1000を超えた、最初の実行内のすべてのレコード)
- サポート対象外: `@multi_run_avg.@trace.total_tokens:>1000 @trace.estimated_total_cost:>0.01` (すべての実行にわたる平均トークン数が1000を超え、かつ最初の実行のコストが1セントを超えたすべてのレコード)

#### 実験実行の比較 {#comparing-experiment-runs}

単一実行のオフライン実験を比較できるのと同様に、特定の実行を選択することで、複数実行のオフライン実験を比較できます。たとえば、Experiment A の Run 1 と Experiment B の Run 4 を比較して、実行間の変動を分析できます。

{{< img src="llm_observability/evaluations/multi-run-compare.png" alt="2つの複数実行オフライン実験を比較している実験比較インターフェース。上部セクションには、answer_correctness、random_evaluator、sentiment_evaluator、exact_match、false_confidence、平均所要時間など、各実験の集計メトリクスを示す比較テーブルが表示されます。その下の詳細な比較表示では、Run 1 から Run 7 のリストから Run 4 を選択したドロップダウンメニューが展開されており、各実験の特定の実行を比較できます。データセットレコードセクションには、選択した実行の評価メトリクスとともに、入力、期待される出力、および生成された出力の列が並べて表示されます。" style="width:100%;" >}}

## CI/CD pipeline での実験のセットアップ {#setting-up-your-experiment-in-cicd}
実験を手動で実行することも、CI/CD pipeline で自動的に実行するように構成することもできます。たとえば、変更のたびにデータセットに対して実験を実行し、結果をベースラインと比較して、潜在的なリグレッションを検出してください。

### GitHub Actions {#github-actions}
以下の Python スクリプトと GitHub Actions ワークフローをテンプレートとして使用すると、コードがリポジトリにプッシュされるたびに実験を自動的に実行できます。

**注**：ワークフローファイルは`.github/workflows`ディレクトリに配置し、`.yml`拡張子を持つYAML構文を使用する必要があります。

```python
from ddtrace.llmobs import LLMObs
from ddtrace.llmobs import EvaluatorResult
from typing import Dict, Any, Optional, List

LLMObs.enable(
    api_key="<YOUR_API_KEY>",  # defaults to DD_API_KEY environment variable
    app_key="<YOUR_APP_KEY>",  # defaults to DD_APP_KEY environment variable
    site="datadoghq.com",      # defaults to DD_SITE environment variable
    project_name="<YOUR_PROJECT>"  # defaults to DD_LLMOBS_PROJECT_NAME environment variable, or "default-project" if the environment variable is not set
)


dataset = LLMObs.create_dataset(
    dataset_name="capitals-of-the-world",
    project_name="capitals-project",  # optional, defaults to project_name used in LLMObs.enable
    description="Questions about world capitals",
    records=[
        {
            "input_data": {
                "question": "What is the capital of China?"
            },  # required, JSON or string
            "expected_output": "Beijing",  # optional, JSON or string
            "metadata": {"difficulty": "easy"},  # optional, JSON
        },
        {
            "input_data": {
                "question": "Which city serves as the capital of South Africa?"
            },
            "expected_output": "Pretoria",
            "metadata": {"difficulty": "medium"},
        },
    ],
)

def task(input_data: Dict[str, Any], config: Optional[Dict[str, Any]] = None, metadata: Optional[Dict[str, Any]] = None) -> str:
    question = input_data["question"]
    difficulty = metadata.get("difficulty", "unknown") if metadata else "unknown"
    # Your LLM or processing logic here
    return "Beijing" if "China" in question else "Unknown"


def exact_match(
    input_data: Dict[str, Any], output_data: str, expected_output: str
) -> bool:
    return output_data == expected_output


def overlap(
    input_data: Dict[str, Any], output_data: str, expected_output: str
) -> float:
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


def num_exact_matches(inputs, outputs, expected_outputs, evaluators_results):
    return evaluators_results["exact_match"].count(True)


experiment = LLMObs.experiment(
    name="capital-cities-test",
    task=task,
    dataset=dataset,
    evaluators=[exact_match, overlap, fake_llm_as_a_judge],
    summary_evaluators=[num_exact_matches],  # optional
    description="Testing capital cities knowledge",
    config={"model_name": "gpt-4", "version": "1.0"},
)

results = experiment.run(jobs=4, raise_errors=True)

print(f"View experiment: {experiment.url}")
```

```yaml
name: Experiment SDK Test

on:
  push:
    branches:
      - main

jobs:
  test:
    runs-on: ubuntu-latest
    environment: protected-main-env # The job uses secrets defined in this environment
    steps:
      - uses: actions/checkout@v4
      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.13.0' # Or your desired Python version
      - name: Install Dependencies
        run: pip install ddtrace>=4.1.0 dotenv
      - name: Run Script
        run: python ./experiment_sdk_demo/main.py
        env:
          DD_API_KEY: ${{ secrets.DD_API_KEY }}
          DD_APP_KEY: ${{ secrets.DD_APP_KEY }}
```

### APIを介したCI/CD実行のクエリと比較 {#querying-and-comparing-cicd-runs-via-the-api}
CI/CD pipeline 用のオフライン実験を作成する際は、`name` フィールドに共通の論理 pipeline 名と実行ごとのサフィックス（例：`my-pipeline-<run-id>`）を含め、`metadata` フィールドにコミット、ブランチ、またはその他の pipeline コンテキスト（例：`"metadata": {"commit": "abc123", "branch": "feat/foo"}`）を指定してください。

API を通じて実行を取得して比較するには、これらのフィルターを使用して `GET /api/v2/llm-obs/v1/experiments` を呼び出してください。
- `filter[experiment]=<pipeline-name>` は、同じ論理 pipeline 名を共有するすべての実行を返します。
- `filter[metadata]={"branch":"main"}`は、メタデータにそれらのキーと値のペアが含まれる実行を返します。
- 両方のフィルターを組み合わせて比較を絞り込んでください。例：`?filter[experiment]=my-pipeline&filter[metadata]={"commit":"abc123"}`。
- `filter[parent_experiment_id]=<uuid>`は、特定のベースライン実験に対して実行されたすべてのオフライン実験を返します。複数のベースラインIDに対して繰り返すことができます。

一致する各実験には、事前計算された評価スコア分布、トークンコスト、エラー率を含む`aggregate_data`が含まれているため、個々のスパンをクエリすることなく実行を比較できます。

`filter[experiment]`は、`experiment` 列に格納されている共通の論理 pipeline 名と一致します（例: `my-pipeline`）。これは、実行ごとに一意の`name`フィールド（例: `my-pipeline-<run-id>`）とは異なります。

```http
# Create experiment tagged with pipeline context
POST /api/v2/llm-obs/v1/experiments
{
  "data": {
    "type": "experiments",
    "attributes": {
      "project_id": "<project_id>",
      "dataset_id": "<dataset_id>",
      "name": "my-pipeline-<run-id>",
      "metadata": {"commit": "abc123", "branch": "feat/foo"}
    }
  }
}

# Compare all runs of the same pipeline on main branch
GET /api/v2/llm-obs/v1/experiments?filter[experiment]=my-pipeline&filter[metadata]={"branch":"main"}

# Retrieve a specific commit's run
GET /api/v2/llm-obs/v1/experiments?filter[experiment]=my-pipeline&filter[metadata]={"commit":"abc123"}
```

[1]: /ja/llm_observability/instrument/sdk?tab=python
[2]: /ja/llm_observability/guide/offline_experiments_api
[3]: https://app.datadoghq.com/llm/experiments