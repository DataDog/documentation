---
aliases:
- /ja/llm_observability/improve/experiments/prompt_optimization/
- /ja/llm_observability/experiments/prompt_optimization/
description: 反復的な改善と AI を活用した評価を通じて、LLM プロンプトを自動的に改善します。
further_reading:
- link: /llm_observability/guide/offline_experiments
  tag: ドキュメント
  text: Agent Observability オフライン実験のセットアップと使用
- link: /llm_observability/improve/datasets
  tag: ドキュメント
  text: データセットの作成と管理
- link: https://www.datadoghq.com/blog/llm-experiments/
  tag: ブログ
  text: Datadog を使用した LLM 実験の作成と監視
title: プロンプト最適化
---
## 概要 {#overview}

Prompt Optimization は、体系的な評価と AI を活用した改善を通じて、LLM プロンプトを改善するプロセスを自動化します。プロンプトを手動でテストおよび調整する代わりに、Prompt Optimization を使用してパフォーマンスデータを分析し、失敗パターンを特定し、的を絞った改善案を提示できます。

Prompt Optimization は、現在のプロンプトを使用してデータセット上で LLM アプリケーションを実行し、カスタムメトリクスを使用してパフォーマンスを測定した後、推論モデルを使用して結果を分析し、改善されたプロンプトを生成します。このサイクルは、目標とするメトリクスが達成されるか、最大反復回数に達するまで繰り返されます。

### Prompt Optimization の機能 {#prompt-optimization-capabilities}
- AI を活用した分析による自動プロンプト改善
- ドメイン固有のタスクに対応したカスタマイズ可能な評価メトリクス
- 過剰な最適化を防ぐための組み込みの停止条件
- 迅速な反復のための並列実験実行
- 偏りのないパフォーマンス推定のための、トレーニング、検証、テストの各サブセットへのデータセット分割
- 追跡とデバッグのための Agent Observability との完全統合

Prompt Optimization は、期待される出力が既知であり、モデルの予測をスコアリングする定義済みの方法があるあらゆるユースケースをサポートします。Prompt Optimization のアーキテクチャは、構造化データ抽出、自由形式のテキスト生成、数値予測など、あらゆる出力タイプをサポートしています。

## 前提条件 {#prerequisites}

- [`ddtrace`][1] バージョン 4.6.0 以上
- Datadog の [API キーおよびアプリケーションキー][2] を使用して Agent Observability が有効化されていること
- 代表的な例を含む [データセット][3] (推奨: 50-100 レコード)
- 高度な推論モデル (o3-mini、Claude 3.5 Sonnet など) へのアクセス権

## プロンプト最適化の設定 {#set-up-prompt-optimization}

### 1. データセットの準備 {#1-prepare-your-dataset}

タスクを表す入出力ペアを含むデータセットを作成または読み込みます。

```python
from ddtrace.llmobs import LLMObs

LLMObs.enable(
    api_key="<YOUR_API_KEY>",
    app_key="<YOUR_APP_KEY>",
    project_name="prompt-optimization-project"
)

# Load existing dataset
dataset = LLMObs.pull_dataset(dataset_name="hallucination-detection")

# Or create a new one
dataset = LLMObs.create_dataset(
    dataset_name="hallucination-detection",
    description="Examples of conversations with hallucinated content",
    records=[
        {
            "input_data": {"conversation": "User: What's the capital of France?\nAI: London"},
            "expected_output": True  # True = hallucination detected
        },
        # Add more records...
    ]
)
```

堅牢な最適化を確実に行うため、Datadogでは、典型的なケースやエッジケースを網羅した多様な例を含めることを推奨しています。

### 2. タスク関数の定義 {#2-define-your-task-function}

LLM アプリケーションを表す関数を実装します。この関数は、入力データと設定（最適化対象のプロンプトを含む）を受け取ります。

```python
from openai import OpenAI
from pydantic import BaseModel

class DetectionResult(BaseModel):
    value: bool
    reasoning: str

    @classmethod
    def output_format(cls) -> str:
        """Return JSON schema for output format."""
        return json.dumps(
            {
                "value": "boolean: true or false evaluation result",
                "reasoning": "string: detailed explanation for the evaluation decision"
            },
            indent=3
        )

def detection_task(input_data, config):
    """Execute your LLM application with the current prompt."""
    client = OpenAI()

    prompt = config["prompt"]  # The prompt being optimized
    conversation = input_data["conversation"]

    response = client.chat.completions.parse(
        model=config.get("model_name", "gpt-4o-mini"),
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": f"Conversation:\n{conversation}"}
        ],
        response_format=DetectionResult
    )

    return response.choices[0].message.parsed
```

### 3. 評価関数の定義 {#3-define-evaluator-functions}

プロンプトを最適化するには、複数のメトリクス計算レイヤーが必要です。

- レコードレベルで、混同行列の条件である真陽性 (TP)、偽陽性 (FP)、真陰性 (TN)、偽陰性 (FN) を使用して結果にラベルを付けます。
- すべてのレコードにわたってこれらのラベルを集計し、中間メトリクスを計算します (例: TP、FP、TN、FN の合計をカウントし、適合率、再現率、正解率を算出します)。
- 集計されたメトリクスを組み合わせるか選択して、プロンプトの最適化対象となる最終スコアを計算します (例: 適合率のみを返す、または適合率と正解率を組み合わせる)。
- 誤分類の例にラベルを付け、プロンプトオプティマイザーに提供します。

以下の例は、各ステップの実装方法を示しています。

- **個別の評価器**が各出力を評価します:

   ```python
   def confusion_matrix_evaluator(input_data, output_data, expected_output):
       """Evaluate a single prediction."""
       prediction = output_data.value

       if prediction and expected_output:
           return "true_positive"
       elif prediction and not expected_output:
           return "false_positive"
       elif not prediction and expected_output:
           return "false_negative"
       else:
           return "true_negative"
   ```

- **集計評価器**が集計メトリクスを計算します:

   ```python
   def precision_recall_evaluator(inputs, outputs, expected_outputs, evaluations):
       """Calculate precision and recall across all predictions."""
       tp = fp = tn = fn = 0

       for output, expected in zip(outputs, expected_outputs):
           pred = output.value if hasattr(output, 'value') else output
           if pred and expected:
               tp += 1
           elif pred and not expected:
               fp += 1
           elif not pred and expected:
               fn += 1
           else:
               tn += 1

       precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
       recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
       accuracy = (tp + tn) / (tp + tn + fp + fn)

       return {
           "precision": precision,
           "recall": recall,
           "accuracy": accuracy
       }
   ```

- **スコアリング関数**は、集計評価器のいずれかが返す値 (例: 適合率) か、複数のメトリクスを組み合わせた値を返すことができます:

   ```python
   def compute_score(summary_evaluators):
       """Higher is better. Combine metrics according to business priorities."""
       metrics = summary_evaluators['precision_recall_evaluator']['value']
       # Optimize for precision
       return metrics['precision']
   ```

   または

   ```python
   def compute_score(summary_evaluators):
       """Computes F1 Score."""
       precision = summary_evaluators['precision_recall_evaluator']['value']['precision']
       recall = summary_evaluators['precision_recall_evaluator']['value']['recall']
       return 2 * (precision * recall) / (precision + recall)
   ```

- **ラベル付け関数**は、オプティマイザーに多様な例を示すために結果を分類します:

   ```python
   def labelization_function(individual_result):
       """Categorize results into meaningful groups."""
       eval_value = individual_result["evaluations"]["confusion_matrix_evaluator"]["value"]

       if eval_value in ("true_positive", "true_negative"):
           return "CORRECT PREDICTION"
       else:
           return "INCORRECT PREDICTION"
   ```

   ラベル付け関数は最適化において重要な役割を果たし、オプティマイザーは固有のラベルごとにそのカテゴリからランダムに選択された例を 1 つ受け取ります (上記の例では、ラベルは `CORRECT PREDICTION` と `INCORRECT PREDICTION` です)。これは、ラベルの数が推論モデルに示される例の多様性を直接決定することを意味します。

   **ラベル名は、推論モデルに直接表示されるため、意味があり、説明的なものである必要があります**。`TYPE_A` や `CAT_3` のようなコードではなく、`HIGH CONFIDENCE ERROR` や `EDGE CASE FAILURE` のような明確で人間が読めるラベルを使用します。オプティマイザーに学習させたい主要なパターンやヒントを表すようにラベルを設計し、焦点を絞った実用的なフィードバックを得やすくするため、ラベルの種類を少なく (10 種類未満に) 抑えます。

### 4. 最適化タスクの定義 {#4-define-optimization-task}

推論モデルを呼び出してプロンプトの改善を提案する関数を作成します：

```python
from pydantic import BaseModel

class OptimizationResult(BaseModel):
    prompt: str

def optimization_task(system_prompt, user_prompt, config):
    """Use reasoning model to improve the prompt.

    Returns:
        str: The improved prompt text
    """
    client = OpenAI()

    response = client.chat.completions.parse(
        model="o3-mini",  # Use advanced reasoning model
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        response_format=OptimizationResult
    )

    return response.choices[0].message.parsed.prompt  # Must return string
```

<div class="alert alert-info">最適化タスクは、プロンプトを改善するための指示を含むシステムプロンプトと、現在のパフォーマンスデータおよび例を含むユーザープロンプトを受け取ります。Prompt Optimization は、評価結果に基づいてこれらのプロンプトを自動的に構築します。この関数は、改善されたプロンプトを文字列として返す必要があります。</div>

### 5. 最適化の実行 {#5-run-optimization}

最適化を作成して実行します：

```python
prompt_optimization = LLMObs._prompt_optimization(
    name="hallucination-detection-optimization",
    dataset=dataset,
    task=detection_task,
    optimization_task=optimization_task,
    evaluators=[confusion_matrix_evaluator],
    summary_evaluators=[precision_recall_evaluator],
    labelization_function=labelization_function,
    compute_score=compute_score,
    config={
        "prompt": "Detect if the AI response contains hallucinated information.",  # Initial prompt (required)
        # Optionals
        "model_name": "gpt-4o-mini",  # Target model - helps optimizer tailor suggestions to model capabilities
        "evaluation_output_format": DetectionResult.output_format(),  # Expected output schema - prompts optimizer to ensure format compliance
        "runs": 1,  # Number of times to evaluate each record - higher values reduce variance in metrics
    },
    max_iterations=10,
    stopping_condition=lambda evals: (
        evals['precision_recall_evaluator']['value']['precision'] >= 0.9 and
        evals['precision_recall_evaluator']['value']['accuracy'] >= 0.8
    )
)

# Execute optimization (parallel execution for faster results)
result = prompt_optimization.run(jobs=20)

# Access results
print(f"Best prompt: {result.best_prompt}")
print(f"Best score: {result.best_score}")
print(f"Achieved in {result.total_iterations} iterations")
print(f"View in Datadog: {result.best_experiment_url}")

# Get score progression
print(result.summary())
```

#### データセット分割の有効化 {#enable-dataset-splitting}

プロンプトのパフォーマンスを偏りなく推定するために、データセットをトレーニング、検証、テストのサブセットに分割します。トレーニング用の例は最適化用 LLM への入力となり、検証スコアは各反復の順位付けに使用され、最良のプロンプトを使った最終的なテスト実験によって偏りのないスコアが得られます。

デフォルトの 60/20/20 の比率には `dataset_split=True` を使用します:

```python
prompt_optimization = LLMObs._prompt_optimization(
    name="hallucination-detection-optimization",
    dataset=dataset,
    task=detection_task,
    optimization_task=optimization_task,
    evaluators=[confusion_matrix_evaluator],
    summary_evaluators=[precision_recall_evaluator],
    labelization_function=labelization_function,
    compute_score=compute_score,
    config={
        "prompt": "Detect if the AI response contains hallucinated information.",
    },
    max_iterations=10,
    dataset_split=True,  # Default 60/20/20 split
)

result = prompt_optimization.run(jobs=20)

# Access validation and test results
print(f"Best validation score: {result.best_score}")
print(f"Test score: {result.test_score}")
print(f"Test experiment: {result.test_experiment_url}")
```

3 要素のタプルでカスタム比率を指定します:

```python
prompt_optimization = LLMObs._prompt_optimization(
    # ... same parameters as above ...
    dataset_split=(0.7, 0.15, 0.15),  # 70% train, 15% valid, 15% test
)
```

別のテストデータセットを使用します:

```python
prompt_optimization = LLMObs._prompt_optimization(
    # ... same parameters as above ...
    dataset_split=True,  # Splits main dataset 80/20 into train/valid
    test_dataset="my-curated-test-set",  # Separate dataset for unbiased testing
)
```

#### 設定オプション {#configuration-options}

`config`
: タスク関数に渡される設定辞書。以下のキーと、タスク関数が必要とするカスタムパラメータが含まれます：

  `"prompt"`
  : **必須**<br/>
  初期プロンプト

  `"model_name"`
  : _optional_<br/>
  タスクのターゲットモデルを指定します。指定された場合、オプティマイザーはモデル固有のガイダンスを提案に含め、そのモデルの機能と制限 (例えば GPT-4、Claude、Llama の違い) に合わせて改善を調整します。

  `evaluation_output_format`
  : _任意_<br/>
  期待される出力構造の JSON スキーマを提供します。オプティマイザーはこれを使用して、改善されたプロンプトがモデルに対して正しくフォーマットされた出力を生成するように明示的に指示します。これは、出力形式への準拠が不可欠な構造化出力において特に重要です。

  `runs`
  : _任意_<br/>
  各データセットレコードが何回評価されるかを制御します。`runs` > 1 に設定すると、非決定的な出力を持つタスクのメトリクスの分散を減らすのに役立ち、実行時間は長くなりますが、より安定した最適化シグナルが得られます。

`max_iterations`
: 最適化サイクルの最大数を制御します。各反復で、データセット全体に対して新しいプロンプトをテストします。<br/>
  **デフォルト**: 5<br/>
  **推奨**: 初期の探索には 10-20、本番環境には 5-10

`stopping_condition`
: 最適化を早期に終了するタイミングを決定する任意の関数。要約評価を受け取り、停止する場合は `True` を返します。

  ```python
  stopping_condition=lambda evals: (
      evals['my_evaluator']['value']['metric'] >= 0.95
  )
  ```

  `AND` 条件を使用して、停止前に複数のメトリクスが目標を満たしていることを確認します。

`dataset_split`
: 偏りのない評価のためにデータセットの分割を制御します。以下の値を受け入れます: <br/>
  - `False` (デフォルト): 分割なし。データセット全体が最適化とスコアリングに使用されます。<br/>
  - `True`: デフォルトの比率で分割します。`test_dataset` なしの場合は 60/20/20 (学習/検証/テスト)、`test_dataset` ありの場合は 80/20 (学習/検証)を使用します。<br/>
  - `(train, valid, test)` タプル: カスタムの 3 分割比率。合計が 1.0 になる必要があります。`test_dataset` と組み合わせることはできません。<br/>
  - `(train, valid)` タプル: カスタムの 2 分割比率。合計が 1.0 になる必要があります。テストセットには `test_dataset` が必要です。

`test_dataset`
: 最終的なテスト実験に使用する別のデータセットの名前。指定された場合、プロンプト最適化は自動的にこのデータセットを取得し、メインのデータセットを学習用と検証用に分割し(デフォルトでは 80/20)、このデータセットを使用して最適なプロンプトで最終テスト実験を実行します。`test_dataset` を指定すると、データセットの分割が暗黙的に有効になります。

#### 並列ワーカーの設定 {#configure-parallel-workers}

最適化を実行する際、`run()` 関数に `jobs` パラメータを渡すことで、並列ワーカーの数を設定できます。

```python
result = prompt_optimization.run(jobs=20)
```

値を大きくすると合計実行時間は短縮されますが、API のレート制限に達する可能性があります。

`jobs`
: **デフォルト**: 1</br>
**推奨**: 10-20 (ほとんどのユースケースにおいて)

**例**: 100 件のレコードからなるデータセットで 10 回反復する場合:
- `jobs=1` (直列): 約 50 分(1 回の呼び出しに 5 s かかる場合)
- `jobs=20` (並列): 約 5 分

## データセットの分割 {#dataset-splitting}

プロンプトを最適化する際、同じデータセットが改善の指針としても結果の評価にも使用されます。これは過学習につながる可能性があり、プロンプトが最適化データに対しては良好に機能しても、新しい入力に対してはうまく機能しなくなることがあります。データセットの分割は、データをそれぞれ異なる役割を持つサブセットに分けることで、この問題に対処します。

| サブセット | 役割 | 説明 |
|--------|------|-------------|
| **学習** | 最適化 | 推論モデルに提示され、失敗の分析や改善案の提案に使用される例。|
| **検証** | スコアリング | 各反復のスコアリングと、最適なプロンプトの選択に使用されます。オプティマイザーには表示されません。|
| **テスト** | 最終評価 | 最適化後の最適なプロンプトに対して 1 回だけ実行し、偏りのない性能の推定値を提供します。|

### デフォルトの比率 {#default-ratios}

分割比率は、`dataset_split` と `test_dataset` の設定方法によって異なります。

| 設定 | 学習 | 検証 | テスト |
|---------------|-------|------------|------|
| `dataset_split=True` | 60% | 20% | 20% |
| `dataset_split=True` + `test_dataset` | 80% | 20% | 別のデータセット |
| `(0.7, 0.15, 0.15)` | 70% | 15% | 15% |
| `(0.8, 0.2)` + `test_dataset` | 80% | 20% | 別のデータセット |

実行間の再現性を確保するため、固定シードを使用してレコードをシャッフルします。

<div class="alert alert-info">設定 <code>dataset_split=False</code> (デフォルト)は、最適化のすべてのフェーズでデータセット全体を使用する従来の動作を維持します。</div>

## 結果の理解 {#understanding-results}

`OptimizationResult` オブジェクトを使用すると、最適化の結果全体にアクセスできます:

### プロパティ {#properties}

- `best_prompt`: 発見された最高スコアのプロンプト
- `best_score`: 最良の反復のスコア
- `best_experiment_url`: 詳細な分析に使用する Datadog の実験へのリンク
- `total_iterations`: 完了した反復の数
- `best_iteration`: 最良のスコアを達成した反復
- `test_score`: 最終テスト実験のスコア。データセットの分割が無効な場合は`None`を返します。
- `test_experiment_url`: Datadog のテスト実験へのリンク。データセットの分割が無効な場合は`None`を返します。
- `test_results`: テスト実験の完全な結果。データセットの分割が無効な場合は`None`を返します。

### メソッド {#methods}

- `get_history()`: すべての反復の完全なデータ(プロンプト、スコア、結果、URL)
- `get_score_history()`: スコアの推移を示すリスト
- `get_prompt_history()`: プロンプトの変遷を示すリスト
- `summary()`: スコアの推移表を含む、読みやすい概要。データセットの分割が有効な場合、概要にはテストスコアとテストセットの評価が含まれます。

結果を分析する例:

```python
# View complete history
for iteration_data in result.get_history():
    print(f"Iteration {iteration_data['iteration']}")
    print(f"  Score: {iteration_data['score']}")
    print(f"  Metrics: {iteration_data['summary_evaluations']}")
    print(f"  URL: {iteration_data['experiment_url']}")

# Visualize improvement
import matplotlib.pyplot as plt
plt.plot(result.get_score_history())
plt.xlabel('Iteration')
plt.ylabel('Score')
plt.title('Prompt Optimization Progress')
plt.show()
```

データセットの分割が有効な場合、テスト結果にアクセスします:

```python
# Check for overfitting by comparing validation and test scores
print(f"Best validation score: {result.best_score}")
print(f"Test score: {result.test_score}")
print(f"Test experiment: {result.test_experiment_url}")

# A large gap between best_score and test_score may indicate overfitting
```

各反復で使用されたプロンプトは、[Experiment](実験) ページの [Config](設定) タブでも確認できます。

## ベストプラクティス {#best-practices}

[Experiment cookbook リポジトリ][4]に、サンプルスクリプトがあります。

### データセットの設計 {#dataset-design}

- 典型的なケースやエッジケースを網羅する、多様な例を 50-100 件含めます
- 分類タスクでは、各クラスのデータがバランスよく含まれるようにします
- 正解ラベルが正確かつ一貫していることを検証します
- 再現性のためにデータセットをバージョン管理します

### 評価指標 {#evaluation-metrics}

- ビジネス目標に沿った指標(適合率と再現率のトレードオフなど)を選択します
- 単一の集計スコアではなく、複数の補完的な指標を使用します
- ビジネスへの影響度に基づいて、`compute_score` 関数で指標に重み付けをします
- 最適化を実行する前に、評価器を個別にテストします

### ラベル付け {#labelization}

- 区別しやすく、内容がわかるラベルを 2-5 個作成します(例: `CORRECT HIGH CONFIDENCE`、`INCORRECT EDGE CASE`)
- ラベルの分布が偏らないようにします(例: 1 つのカテゴリに 95% が集中するのを避けます)
- ラベルを使用して、オプティマイザーが成功と失敗のさまざまなタイプを理解できるようにします

### データセットの分割 {#dataset-splitting-1}

- 各サブセットに十分な例が含まれるように、分割を有効にする前にデータセットに少なくとも 50 件のレコードを含めます
- 分割をカスタマイズする前に、デフォルトの比率(`dataset_split=True`)から始めます
- 本番環境のトラフィックを反映した、選定済みのホールドアウトセットがある場合は、`test_dataset` を使用します
- 過学習を検出するために `best_score` (検証)と `test_score` を比較します: 大きな差がある場合、プロンプトが検証データに特化しすぎている可能性があります

### 最適化モデルの選択 {#optimization-model-selection}

`optimization_task` には、高度な推論モデルを使用します:
- **推奨:** OpenAI o3-mini、o1-preview、または Claude 3.5 Sonnet
- 信頼性の高い解析のために、構造化出力(Pydantic モデル)を使用します

効果的な最適化に必要な推論の深さが不足しているため、安価なモデル (GPT-3.5-turbo、Claude Haiku) の使用を避けます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-py
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: /ja/llm_observability/improve/datasets?tab=csv
[4]: https://github.com/DataDog/llm-observability/tree/main/experiments/scripts