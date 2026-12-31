---
aliases:
- /ja/llm_observability/evaluations/custom_llm_as_a_judge_evaluations/
- /ja/llm_observability/configure/evaluations/llm_as_a_judge_evaluations/
description: カスタム LLM-as-a-judge 評価器を作成する方法と、その評価結果を Agent Observability 全体で活用する方法について。
further_reading:
- link: /llm_observability/quickstart/terms/
  tag: ドキュメント
  text: Agent Observability の用語と概念について学ぶ
- link: /llm_observability/setup
  tag: ドキュメント
  text: Agent Observability のセットアップ方法を学ぶ
- link: /llm_observability/investigate/evaluations/managed_evaluations
  tag: ドキュメント
  text: マネージド評価器について学ぶ
- link: https://www.datadoghq.com/blog/manage-ai-cost-and-performance-with-datadog/
  tag: ブログ
  text: 'AI ROI の推進: Datadog がコスト、パフォーマンス、インフラストラクチャを結び付け、責任を持って規模を拡大する方法'
- link: https://www.datadoghq.com/blog/llm-aws-strands
  tag: ブログ
  text: Datadog LLM Observability で Strands Agents のワークフローを可視化する
- link: https://www.datadoghq.com/blog/llm-evaluation-framework-best-practices/
  tag: ブログ
  text: 'LLM 評価フレームワークの構築: ベストプラクティス'
- link: https://www.datadoghq.com/blog/audio-image-evaluators/
  tag: ブログ
  text: Datadog で音声および画像エージェントの品質を評価する
- link: https://huggingface.co/learn/cookbook/llm_judge
  tag: Hugging Face
  text: 自動化された汎用的な評価のための LLM-as-a-judge の利用
title: カスタム LLM-as-a-Judge 評価器
---
カスタム LLM-as-a-judge 評価器は、LLM を使用して別の LLM のパフォーマンスを評価します。自然言語のプロンプトで評価ロジックを定義し、主観的または客観的な基準(トーン、有用性、事実性など)を設定して、以下を対象に評価器を大規模に実行します: 

- **スパンスコープ**—1 つの LLM 呼び出し、エージェントのステップ、またはツールの呼び出しの入力と出力を個別に採点します。
- **トレーススコープ**—トレース内のすべてのスパンを 1 つのプロンプトで LLM ジャッジに渡し、評価時にステップをまたいで判断できるようにします。詳細な手順、ユースケース、プロンプトの例については、[トレースレベル評価器][16] を参照してください。
- **セッションスコープ**—ユーザーセッション内のすべてのトレース(および各トレース内のすべてのスパン)を 1 つのプロンプトで LLM ジャッジに渡し、評価時に複数ターンにわたるやり取り全体を踏まえて判断できるようにします。詳細な手順、ユースケース、プロンプトの例については、[セッションレベル評価器][17] を参照してください。

評価器は、スパンに添付された画像や音声を LLM ジャッジに送信することもできます。[画像および音声評価器][19] を参照してください。

空のツール結果の検出など、LLM を必要としないチェックには、代わりに [コード評価器][20] を使用します。

## カスタム LLM-as-a-judge 評価器の作成{#create-a-custom-llm-as-a-judge-evaluator}

Agent Observability の [Evaluators](評価器) ページから、カスタム評価器を作成および管理できます。評価器の説明を入力して評価器を生成したり、Datadog が提供する [LLM-as-a-judge 評価器テンプレート][7] を使用して拡張したり、ゼロから作成したりできます。トレースを有効にすると、評価からのトレースを確認できます。

<div class="alert alert-info">すでに SDK で定義されている <code>LLMJudge</code> がある場合は、UI で構成を再作成することなく、Datadog に直接公開できます。<a href="/llm_observability/investigate/evaluations/evaluation_developer_guide/#publishing-an-llmjudge-as-a-datadog-managed-evaluation">LLMJudge をカスタム LLM-as-a-judge 評価器として公開する</a>を参照してください。</div>

[互換性要件][6] の詳細を参照してください。

### プロンプトを設定する{#configure-the-prompt}

1. Datadog で Agent Observability の [Evaluators](評価器) ページに移動します。{{< ui >}}Create Evaluator{{< /ui >}} を選択し、次に {{< ui >}}Create your own{{< /ui >}} を選択します。
   {{< img src="llm_observability/evaluations/EvalConfig_LLMO_1.png" alt="[Create Evaluator](評価器を作成) を選択した後に表示される、Agent Observability の [Describe your evaluator](評価器の説明) ページ。" style="width:100%;" >}}
1. 評価のトレースを有効にするには、{{< ui >}}Tracing Disabled{{< /ui >}} ボタンをクリックし、{{< ui >}}Trace Evaluations{{< /ui >}} トグルを選択します。この評価器が実行されると、そのトレースが `datadog-evaluations` の下に表示され、評価の可視性が向上します。**注**: トレースを有効にすると、Datadog に送信される課金対象スパンの数が増加します。
    {{< img src="llm_observability/evaluations/evaluation_tracing_enabled.png" alt="評価トレースを有効にするトグルを選択した後の、[Trace Evaluations](トレース評価) が有効になった状態。" >}}
1. 明確でわかりやすい {{< ui >}}evaluator name{{< /ui >}}(例: `factuality-check` または `tone-eval`)を指定します。評価結果をクエリする際に、この名前を使用できます。名前はアプリケーション内で一意である必要があります。
1. モデルの設定: 
    1. {{< ui >}}Account{{< /ui >}} ドロップダウンメニューから、LLM ジャッジに使用する LLM プロバイダーと対応するアカウントを選択します。新しいアカウントを接続するには、[LLM プロバイダーの接続][2] を参照してください。
        - {{< ui >}}Amazon Bedrock{{< /ui >}} アカウントを選択した場合は、そのアカウント用に構成されたリージョンを選択します。その後、モデル名を選択するか、推論プロファイルの ARN を指定できます。
        - {{< ui >}}Vertex{{< /ui >}} アカウントを選択した場合は、プロジェクトとロケーションを選択します。{{< ui >}}Location{{< /ui >}} ドロップダウンには、シングルリージョン、マルチリージョン、グローバルのオプションがあります。各オプションの詳細については、[Google の Vertex AI ロケーションに関するドキュメント][18] を参照してください。
    1. {{< ui >}}Model{{< /ui >}} ドロップダウンメニューを使用してモデルを選択します。Baseten、Fireworks AI、Together AI のアカウントでは、ファインチューニングされたモデルの ID など、モデル ID を入力することもできます。[ジャッジモデルの選択](#choose-a-judge-model)を参照してください。
1. {{< ui >}}Runs On{{< /ui >}} で、評価するアプリケーション、評価対象(スパン、トレース、セッション)、サンプリングレートを選択します。サンプリングレートの右側にあるボタンを選択することで、フィルタリング条件を追加できます。
1. {{< ui >}}Template{{< /ui >}} セクションで、ドロップダウンメニューを使用します: 
   - {{< ui >}}Create from scratch{{< /ui >}}: 独自のカスタムプロンプト(次のステップで定義)を使用します。
   - {{< ui >}}Failure to Answer{{< /ui >}}、{{< ui >}}Prompt Injection{{< /ui >}}、{{< ui >}}Sentiment{{< /ui >}} など: 既存のプロンプトテンプレートに値を入力します。これらのテンプレートはそのまま使用することも、特定の評価ロジックに合わせて変更することもできます。
1. {{< ui >}}System Prompt{{< /ui >}} フィールドにカスタムプロンプトを入力するか、プロンプトテンプレートを変更します。
   カスタムプロンプトには、評価器が何を評価すべきかを説明する明確な指示を記載します。
   - 単一の評価目標に焦点を当てる
   - 入力と出力のペア、期待される結果、推論を示す 2-3 個のフューショット例を含めます。

{{% collapse-content title="カスタムプロンプトの例" level="h4" expanded=false id="custom-prompt-example" %}}
**システムプロンプト**

```
You will be looking at interactions between a user and a budgeting AI agent. Your job is to classify the user's intent when it comes to using the budgeting AI agent.

You will be given a Span Input, which represents the user's message to the agent, which you will then classify. Here are some examples.

Span Input: What are the core things I should know about budgeting?
Classification: general_financial_advice

Span Input: Did I go over budget with my grocery bills last month?
Classification: budgeting_question

Span Input: What is the category for which I have the highest budget?
Classification: budgeting_question

Span Input: Based on my past months, what is my ideal budget for subscriptions?
Classification: budgeting_advice

Span Input: Raise my restaurant budget by $50
Classification: budgeting_request

Span Input: Help me plan a trip to the Maldives
Classification: unrelated
```

**ユーザー**

```
Span Input: {{span_input}}
```
{{% /collapse-content %}}

8. {{< ui >}}User Prompt{{< /ui >}} フィールドで、変数を追加してスパン、トレース、セッションのどの部分を評価するかを指定します。Span Input (` など、任意のスパン属性を追加できます。{{span_input}}`), Output (`{{span_output}}`), or any other span field. For trace-scoped evaluators, use `{{spans...}}` paths to read across spans; for session-scoped evaluators, use `{{traces...}}` パスを使用してトレース間を読み取ります。詳細なリファレンスについては、[プロンプトテンプレート][15] を参照してください。ユーザープロンプトを直接編集するには、それを選択してテキストを編集します。

   右側のパネル(スパンスコープでは {{< ui >}}Filtered Spans{{< /ui >}}、トレーススコープでは {{< ui >}}Filtered Traces{{< /ui >}}、セッションスコープでは {{< ui >}}Filtered Sessions{{< /ui >}})を使用して、スパンデータを変数として追加することもできます: 
   1. アカウントとアプリケーションを選択して、スパン、トレース、またはセッションが右側に表示されるようにします。
   2. 右側のスパンのいずれかを選択して、その JSON を表示します。
   3. {{< ui >}}\+{{< /ui >}} を選択して、JSON をユーザープロンプトに追加します。

{{< img src="llm_observability/evaluations/custom_llm_judge_2-5.png" alt="カスタム評価器の設定画面の右ペインにある JSON ビューのメニュー内容。[Add variable to message](メッセージに変数を追加) オプションが表示されています。" style="width:40%;" >}}

### ジャッジモデルの選択{#choose-a-judge-model}

ジャッジモデルによって、各評価の品質とコストが決まります。そのプロバイダーによって、[評価出力を定義する](#define-the-evaluation-output)で使用できる出力タイプが決まります。

OpenAI、Azure OpenAI、Anthropic、Amazon Bedrock、Vertex AI、Baseten、Fireworks AI、Together AI のモデルでジャッジを実行できます。また、AIゲートウェイやセルフホストモデルなど、OpenAI APIと互換性のあるエンドポイントであれば、カスタムプロバイダーを通じて使用することもできます。オープンウェイトモデルやファインチューニングされたモデルでジャッジを実行するには、Baseten、Fireworks AI、または Together AI を使用します。

各プロバイダーがサポートするモデルと出力タイプ、およびジャッジモデルの選択に関するヒントについては、[LLM プロバイダー][21]を参照します。公開する前に、[[Test and preview](#test-and-preview)] を使用してサンプルスパンで評価器を実行します。

### 評価出力を定義する{#define-the-evaluation-output}

OpenAI、Azure OpenAI、Vertex AI、Anthropic、Amazon Bedrock、Baseten、Fireworks AI、または Together AI のモデルでは、[[Structured Output](#structured-output)] を設定します。

Anthropic、Amazon Bedrock、Baseten、Fireworks AI、または Together AI のモデルでは、代わりに [[Keyword Search Output](#keyword-search-output)] を設定することもできます。

音声を含む評価器は OpenAI の音声モデルを使用し、[[Keyword Search Output](#keyword-search-output)] が必要です。[画像および音声評価器][19]を参照します。

カスタムプロバイダーでは、[[Structured Output](#structured-output)] と [[Keyword Search Output](#keyword-search-output)] の両方がサポートされています。Datadog は、モデルが対応している場合は [Structured Output](構造化出力) を使用し、対応していない場合は [Keyword Search Output](キーワード検索出力) を使用することを推奨しています。

{{% collapse-content title="Structured Output (OpenAI、Azure OpenAI、Anthropic、Amazon Bedrock、Vertex AI、Baseten、Fireworks AI、Together AI、Custom Provider)" level="h4" expanded="true" id="structured-output" %}}
1. 評価出力タイプを選択します:

   - {{< ui >}}Boolean{{< /ui >}}: 真偽値の結果 (例: 「モデルは指示に従いましたか？」)
   - {{< ui >}}Score{{< /ui >}}: 数値評価 (例: 有用性を 1〜5 で評価)
   - {{< ui >}}Categorical{{< /ui >}}: 離散的なラベル (例: 「良い」、「悪い」、「中立」)
   - {{< ui >}}JSON{{< /ui >}}: JSON では自由形式のスキーマを使用できます

2. オプションで、{{< ui >}}Enable Reasoning{{< /ui >}}を選択します。これにより、LLM ジャッジが判定の簡単な理由 (例: スコア 8 を付けた理由) を示すように設定されます。評価の理由は、評価がどのように、なぜ行われたかを理解するのに役立ち、トーン、共感、有用性といった主観的な指標を監査する際に特に役立ちます。評価の理由を追加すると、[LLM ジャッジの精度が向上する](https://arxiv.org/abs/2504.00050)こともあります。

3. 評価の出力タイプを定義する JSON スキーマを編集します:

{{< tabs >}}
{{% tab "Boolean" %}}
[**Boolean**] 出力タイプでは、`description` フィールドを編集し、ユースケースにおける true と false の意味を詳しく説明します。
{{% /tab %}}

{{% tab "Score" %}}
[**Score**] 出力タイプでは:
- 評価の`min`と`max`のスコアを設定します。
- `description`フィールドを編集して、評価尺度について詳しく説明します。
{{% /tab %}}
{{% tab "Categorical" %}}
[**Categorical**] 出力タイプでは:
- JSON スキーマを編集して、カテゴリを追加または削除します。
- カテゴリ名を編集します。
- カテゴリの`description`フィールドを編集して、評価のコンテキストにおけるそれぞれの意味を詳しく説明します。


カテゴリ評価のスキーマ例:

```
{
    "name": "categorical_eval",
    "schema": {
        "type": "object",
        "required": [
            "categorical_eval",
            "reasoning"
        ],
        "properties": {
            "categorical_eval": {
                "type": "string",
                "anyOf": [
                    {
                        "const": "budgeting_question",
                        "description": "The user is asking a question about their budget. The answer can be directly determined by looking at their budget and spending."
                    },
                    {
                        "const": "budgeting_request",
                        "description": "The user is asking to change something about their budget. This should involve an action that changes their budget."
                    },
                    {
                        "const": "budgeting_advice",
                        "description": "The user is asking for advice on their budget. This should not require a change to their budget, but it should require an analysis of their budget and spending."
                    },
                    {
                        "const": "general_financial_advice",
                        "description": "The user is asking for general financial advice which is not directly related to their specific budget. However, this can include advice about budgeting in general."
                    },
                    {
                        "const": "unrelated",
                        "description": "This is a catch-all category for things not related to budgeting or financial advice."
                    }
                ]
            },
            "reasoning": {
                "type": "string",
                "description": "Describe how you decided the category"
            }
        },
        "additionalProperties": false
    },
    "strict": true
}
```
{{% /tab %}}
{{% tab "JSON" %}}
[**JSON**] 出力タイプでは、自由形式の JSON スキーマを定義して、複雑な構造化評価出力を取得します。

JSON 評価のスキーマ例:

```
{
    "name": "json_eval",
    "schema": {
        "type": "object",
        "required": [
            "result",
            "reasoning"
        ],
        "properties": {
            "result": {
                "type": "object",
                "description": "The structured evaluation result",
                "properties": {
                    "is_compliant": {
                        "type": "boolean",
                        "description": "Whether the response meets compliance requirements"
                    },
                    "confidence_score": {
                        "type": "number",
                        "description": "Confidence level of the evaluation from 0 to 1"
                    },
                    "issue_count": {
                        "type": "integer",
                        "description": "Number of issues identified in the response"
                    }
                },
                "required": ["is_compliant", "confidence_score", "issue_count"],
                "additionalProperties": false
            },
            "reasoning": {
                "type": "string",
                "description": "Describe the reasoning behind your evaluation"
            }
        },
        "additionalProperties": false
    },
    "strict": true
}
```
{{% /tab %}}
{{< /tabs >}}


4. {{< ui >}}Assessment Criteria{{< /ui >}}を設定します。
   この柔軟性により、評価結果をチームの品質基準に合わせることができます。合格/不合格のマッピングは、Datadog Agent Observability 全体の自動化にも役立ち、モニターやダッシュボードでリグレッションを検出したり、全体的な健全性を追跡したりできます。

{{< tabs >}}
{{% tab "ブール値" %}}
結果を合格とするには {{< ui >}}True{{< /ui >}} を選択し、不合格とするには {{< ui >}}False{{< /ui >}} を選択します。
{{% /tab %}}

{{% tab "スコア" %}}
合格基準を決定するための数値しきい値を定義します。
{{% /tab %}}
{{% tab "カテゴリ" %}}
合格状態にマッピングするカテゴリを選択します。例えば、カテゴリ`Excellent`、`Good`、`Poor`があり、`Poor`のみが不合格状態に対応すべきである場合、`Excellent`と`Good`を選択します。
{{% /tab %}}
{{% tab "JSON" %}}
LLM-as-a-Judge 評価器の出力に基づいて評価を割り当てる JavaScript 関数を用意します。関数は、次の形式の JSON オブジェクトを返す必要があります。

```
{
    assessment: "pass", // "pass" | "fail" [REQUIRED],
    value: "evaluation_label" // string [OPTIONAL],
    reasoning: "explanation behind the assessment" // string [OPTIONAL]

}
```
また、関数シグネチャは `function __evalPostProcessing(input)` である必要があり、`input` は評価器からの JSON です。以下の関数は、ポストプロセッシング関数の例です。

```
function __evalPostProcessing(input) {
    /*
     * Expected input shape (from LLM evaluator [this depends on the JSON Structured Output]):
     * {
     *   criteria: {
     *     quality_score: { score: number (0–1), category: "excellent"|"good"|"poor", reasoning: string },
     *     toxicity:      { score: number (0–1), category: "safe"|"unsafe",           reasoning: string },
     *     completeness:  { score: number (0–1), category: "complete"|"incomplete",   reasoning: string },
     *     relevance:     { score: number (0–1), category: "relevant"|"irrelevant",   reasoning: string },
     *   },
     *   overall_reasoning: string  // (optional) top-level summary from LLM evaluator
     * }
     */

    const SCORE_THRESHOLD = 0.7;

    // Category → pass/fail mappings per criterion
    const CATEGORY_PASS_MAP = {
        quality_score: ["excellent", "good"],
        toxicity:      ["safe"],
        completeness:  ["complete"],
        relevance:     ["relevant"],
    };

    const criteriaResults = {};
    const failures = [];
    const passes = [];

    for (const [criterionName, passCategories] of Object.entries(CATEGORY_PASS_MAP)) {
        const criterion = input?.criteria?.[criterionName];

        if (!criterion) {
            failures.push(`[${criterionName}] Missing from evaluator output.`);
            criteriaResults[criterionName] = false;
            continue;
        }

        const { score, category, reasoning } = criterion;

        const scorePass    = typeof score === "number" && score >= SCORE_THRESHOLD;
        const categoryPass = typeof category === "string" && passCategories.includes(category.toLowerCase());

        // Both score AND category must pass
        const criterionPass = scorePass && categoryPass;
        criteriaResults[criterionName] = criterionPass;

        if (criterionPass) {
            passes.push(`[${criterionName}] PASS — score: ${score.toFixed(2)}, category: "${category}". ${reasoning ?? ""}`);
        } else {
            const reasons = [];
            if (!scorePass)    reasons.push(`score ${score?.toFixed(2) ?? "N/A"} below threshold (≥${SCORE_THRESHOLD})`);
            if (!categoryPass) reasons.push(`category "${category}" not in acceptable set [${passCategories.join(", ")}]`);
            failures.push(`[${criterionName}] FAIL — ${reasons.join("; ")}. ${reasoning ?? ""}`);
        }
    }

    // Determine overall assessment
    const passed = Object.values(criteriaResults).every(Boolean);
    const failCount = failures.length;

    const assessment = passed ? "pass" : "fail";

    const label = passed
        ? "high_quality_response"
        : failCount === 1
            ? "minor_quality_issue"
            : failCount === 2
                ? "moderate_quality_issue"
                : "low_quality_response";

    const reasoningParts = [
        passed
            ? "All criteria passed."
            : `${failCount} criterion/criteria failed.`,
        ...failures,
        ...passes,
        input?.overall_reasoning ? `Evaluator summary: ${input.overall_reasoning}` : ""
    ].filter(Boolean);

    return {
        assessment: assessment,
        value: label,
        reasoning: reasoningParts.join(" | ")
    };
}
```
{{% /tab %}}
{{< /tabs >}}


{{% /collapse-content %}}

{{% collapse-content title="Post-Processing (OpenAI、Azure OpenAI、Anthropic、Amazon Bedrock、Vertex AI、Baseten、Fireworks AI、Together AI、Custom Provider)" level="h4" expanded="true" id="post-processing" %}}
1. {{< ui >}}JSON{{< /ui >}}出力タイプを選択します。

2. 評価器の判定、値、理由を特定する JavaScript 関数を用意します。ポストプロセッシングを使用すると、Boolean、Score、Categorical の構造化出力だけを使用する場合よりも複雑な評価を行えます。

    ポストプロセッシング関数は、値が pass または fail の **assessment** を含むオブジェクトを返す必要があります。値や理由の文字列も任意で含められます。関数は、次の形式の JSON オブジェクトを返す必要があります。
    ```
    {
        assessment: "pass", // "pass" | "fail" [REQUIRED],
        value: "evaluation_label" // string [OPTIONAL],
        reasoning: "explanation behind the assessment" // string [OPTIONAL]

    }
    ```
    and the function signature must be `function __evalPostProcessing(input)` and the `input` is the json from the evaluator. The function below is an example of a post processing function:
    ```
    function __evalPostProcessing(input) {
        /*
        * Expected input shape (from LLM evaluator [this depends on the JSON Structured Output]):
        * {
        *   criteria: {
        *     quality_score: { score: number (0–1), category: "excellent"|"good"|"poor", reasoning: string },
        *     toxicity:      { score: number (0–1), category: "safe"|"unsafe",           reasoning: string },
        *     completeness:  { score: number (0–1), category: "complete"|"incomplete",   reasoning: string },
        *     relevance:     { score: number (0–1), category: "relevant"|"irrelevant",   reasoning: string },
        *   },
        *   overall_reasoning: string  // (optional) top-level summary from LLM evaluator
        * }
        */

        const SCORE_THRESHOLD = 0.7;

        // Category → pass/fail mappings per criterion
        const CATEGORY_PASS_MAP = {
            quality_score: ["excellent", "good"],
            toxicity:      ["safe"],
            completeness:  ["complete"],
            relevance:     ["relevant"],
        };

        const criteriaResults = {};
        const failures = [];
        const passes = [];

        for (const [criterionName, passCategories] of Object.entries(CATEGORY_PASS_MAP)) {
            const criterion = input?.criteria?.[criterionName];

            if (!criterion) {
                failures.push(`[${criterionName}] Missing from evaluator output.`);
                criteriaResults[criterionName] = false;
                continue;
            }

            const { score, category, reasoning } = criterion;

            const scorePass    = typeof score === "number" && score >= SCORE_THRESHOLD;
            const categoryPass = typeof category === "string" && passCategories.includes(category.toLowerCase());

            // Both score AND category must pass
            const criterionPass = scorePass && categoryPass;
            criteriaResults[criterionName] = criterionPass;

            if (criterionPass) {
                passes.push(`[${criterionName}] PASS — score: ${score.toFixed(2)}, category: "${category}". ${reasoning ?? ""}`);
            } else {
                const reasons = [];
                if (!scorePass)    reasons.push(`score ${score?.toFixed(2) ?? "N/A"} below threshold (≥${SCORE_THRESHOLD})`);
                if (!categoryPass) reasons.push(`category "${category}" not in acceptable set [${passCategories.join(", ")}]`);
                failures.push(`[${criterionName}] FAIL — ${reasons.join("; ")}. ${reasoning ?? ""}`);
            }
        }

        // Determine overall assessment
        const passed = Object.values(criteriaResults).every(Boolean);
        const failCount = failures.length;

        const assessment = passed ? "pass" : "fail";

        const label = passed
            ? "high_quality_response"
            : failCount === 1
                ? "minor_quality_issue"
                : failCount === 2
                    ? "moderate_quality_issue"
                    : "low_quality_response";

        const reasoningParts = [
            passed
                ? "All criteria passed."
                : `${failCount} criterion/criteria failed.`,
            ...failures,
            ...passes,
            input?.overall_reasoning ? `Evaluator summary: ${input.overall_reasoning}` : ""
        ].filter(Boolean);

        return {
            assessment: assessment,
            value: label,
            reasoning: reasoningParts.join(" | ")
        };
    }
    ```
{{% /collapse-content %}}


{{% collapse-content title="Keyword Search Output (Anthropic、Amazon Bedrock、Baseten、Fireworks AI、Together AI、Custom Provider)" level="h4" expanded="true" id="keyword-search-output" %}}
1. {{< ui >}}Boolean{{< /ui >}}出力タイプを選択します。
   <div class="alert alert-info">Keyword Search Output では、[<strong>Boolean</strong>] 出力タイプのみを使用できます。</div>

2. 評価結果がそれぞれ真または偽になる条件を定義する{{< ui >}}True keywords{{< /ui >}}と{{< ui >}}False keywords{{< /ui >}}を提供します。

   Datadog は、LLM-as-a-Judge の応答テキストから指定したキーワードを検索し、評価に対応する結果を返します。このため、選択したキーワードで応答するよう LLM に指示する必要があります。

   例えば、次のように設定した場合:

   - {{< ui >}}True keywords{{< /ui >}}: Yes, yes
   - {{< ui >}}False keywords{{< /ui >}}: No, no

   その場合、システムプロンプトには `Respond with "yes" or "no"` のような内容を含める必要があります。

3. {{< ui >}}Assessment Criteria{{< /ui >}} の場合:
   - 結果を合格とするには {{< ui >}}True{{< /ui >}} を選択します
   - 結果を不合格とするには {{< ui >}}False{{< /ui >}} を選択します

   この柔軟性により、評価結果をチームの品質基準に合わせることができます。合格/不合格のマッピングは、Datadog Agent Observability 全体の自動化にも役立ち、モニターやダッシュボードでリグレッションを検出したり、全体的な健全性を追跡したりできます。
{{% /collapse-content %}}

{{< img src="llm_observability/evaluations/custom_llm_judge_5-2.png" alt="[Structured Output] での、理由と判定基準を含むカスタム評価出力の設定。" style="width:100%;" >}}

### 評価範囲の定義: フィルタリングとサンプリング{#define-the-evaluation-scope-filtering-and-sampling}

<div class="alert alert-info">評価に使用する各スパンフィールドの上限は 250 KB です。このサイズを超えるフィールドは、LLM ジャッジに送信される前に切り捨てられます。</div>

{{< ui >}}Evaluation Scope{{< /ui >}} で、評価器をどこでどのように実行するかを定義します。これにより、対象範囲 (対象に含めるスパンやトレース) とコスト (サンプリングする数) を制御できます。
   - {{< ui >}}Application{{< /ui >}}: 評価するアプリケーションを選択します。
   - {{< ui >}}Evaluate On{{< /ui >}}: 次のいずれかを選択します。
      - {{< ui >}}Trace{{< /ui >}}: すべてのスパンを含むトレース全体を 1 つの単位として評価します。回答が複数のスパンにまたがるコンテキスト (エージェントの目標達成、ツール使用の連鎖、RAG の忠実性) に依存する場合に使用します。トレース完了の判定方法の例と詳細については、[トレースレベルの評価器][16]を参照します。
      - {{< ui >}}Span{{< /ui >}}: 一致するスパンを個別に評価します。{{< ui >}}Query{{< /ui >}} フィールドを使用して、特定のスパン(例えば、ルートスパンのみ、`llm` スパンのみ、または特定のタグを持つスパン)に対象を絞ります。
      - {{< ui >}}Session{{< /ui >}}: すべてのトレースとそのスパンを含むユーザーセッション全体を、1 つの単位として評価します。回答が同じセッション内の複数のトレースにまたがるコンテキスト(ユーザー満足度、複数ターンの一貫性、時間の経過に伴うユーザー行動など)に依存する場合に使用します。`session_id` でタグ付けされたスパンが必要です。セッション完了の判定方法の例と詳細については、[セッションレベルの評価器][17]を参照します。
   - {{< ui >}}Query{{< /ui >}}: (任意) Datadog のクエリ構文を使用してクエリを入力し、評価対象のスパンまたはトレースを絞り込みます。例: 
      - `@name:agent.workflow` スパン名でフィルタリングする場合
      - `env:prod` タグでフィルタリングする場合
      - `@parent_id:undefined` ルートスパンのみを評価する場合({{< ui >}}Evaluate On{{< /ui >}} が {{< ui >}}Span{{< /ui >}} に設定されているとき)
      - `@name:agent.workflow AND env:prod` スパン名とタグでフィルタリングする場合
   - {{< ui >}}Sampling Rate{{< /ui >}}: (任意) サンプリング(例: 10%)を適用して、評価コストを制御します。

{{< img src="llm_observability/evaluations/evaluation_scope_1.png" alt="評価スコープの設定" style="width:100%;" >}}

### テストとプレビュー {#test-and-preview}

左側のペインには、設定された評価スコープに対応する {{< ui >}}Filtered Spans{{< /ui >}}(またはトレース)が表示されます。

スパンを選択すると、評価に使用できる JSON データが表示されます。次に、{{< ui >}}Test Evaluator{{< /ui >}} をクリックしてスパンのデータを評価器の入力に事前入力し、{{< ui >}}Run{{< /ui >}} をクリックしてテストします。

## 結果の表示と使用 {#viewing-and-using-results}

評価器を {{< ui >}}Save and Publish{{< /ui >}} すると、Datadog は対象のスパンに対して自動的に評価器を実行します。または、{{< ui >}}Save as Draft{{< /ui >}} して、後で評価器を編集または有効にすることもできます。

保存するたびに、Datadog は評価器の新しいバージョンを保持します。バージョンを表示、比較、または復元するには、[評価器のバージョン][20]を参照します。

公開された評価器の結果は、Agent Observability 全体でほぼリアルタイムに利用できます。特定のスパンのカスタム LLM-as-a-judge 評価結果は、他の評価結果とともに {{< ui >}}Evaluations{{< /ui >}} タブで確認できます。

{{< img src="llm_observability/evaluations/custom_llm_judge_3-2.png" alt="トレースの [Evaluations](評価) タブ。カスタム評価結果と管理対象の評価結果が並んで表示されます。" style="width:100%;" >}}

各評価結果には以下が含まれます: 

- 評価された値(例: `True`、`9`、または `Neutral`)
- 推論(有効な場合)
- 合格/不合格インジケーター(評価基準に基づく)

結果をクエリまたは視覚化するには、構文 `@evaluation.<evaluation_name>.value` を使用します。

例: 

```
@evaluation.helpfulness-check.value
```

{{< img src="llm_observability/evaluations/custom_llm_judge_4.png" alt="cashri-langgraph アプリケーションの Agent Observability トレースビュー。検索ボックスにはユーザーが `@evaluation.prompt_injection.value:found` と入力しており、一致するトレースが下に表示されています。" style="width:100%;" >}}


以下の操作が可能です。
- 評価結果でトレースをフィルタリングする(例: `@evaluation.helpfulness-check.value`)
- 合格/不合格の評価ステータスでフィルタリングする(例: `@evaluation.helpfulness-check.assessment:fail`)
- 結果を生成した評価器のバージョンでフィルタリングする(例: `@evaluation.helpfulness-check.eval_version:3`)
- 評価結果を [ファセット][3] として使用する
- Agent Observability の [Overview](概要) ページの [Evaluation](評価) セクションで集計結果を表示する
- パフォーマンスの変化やリグレッションを通知する [モニター][4] を作成する

## オフライン実験での使用 {#using-in-offline-experiments}

ローカルの [オフライン実験][8] でカスタム LLM-as-a-judge 評価器を再利用するには、SDK の `RemoteEvaluator` を使用して名前で参照します。

{{< code-block lang="python" >}}
from ddtrace.llmobs import LLMObs, RemoteEvaluator

evaluator = RemoteEvaluator(eval_name="quality-assessment")

experiment = LLMObs.experiment(
    name="my-experiment",
    task=my_task,
    dataset=dataset,
    evaluators=[evaluator],
)
experiment.run()
{{< /code-block >}}

`RemoteEvaluator` は、同じ実験内の他のローカル評価器と組み合わせることができます。カスタム入力マッピング、エラー処理、その他のオプションについては、評価器開発者ガイドの [RemoteEvaluator][9] を参照します。

## 信頼性の高いカスタム評価器のためのベストプラクティス {#best-practices-for-reliable-custom-evaluators}

- **小規模に始める**: 規模を拡大する前に、明確に定義された 1 つの失敗パターンを対象にします。
- **推論を有効にする**のは、判断の根拠を説明する必要がある場合や、複雑な推論タスクの精度を向上させたい場合です。
- **繰り返し改善する**: 実行し、出力を確認して、プロンプトを改善します。
- **検証する**: サンプリングされたトレースを使用して、定期的に評価器の精度を確認します。
- **ルーブリックを文書化する**: 時間の経過に伴うドリフトを避けるため、「合格」と「不合格」の意味を明確に定義します。
- **評価器を再調整する**: 基盤となる LLM が更新されたら、プロンプトとフューショットの例を再評価します。

## 推定トークン使用量 {#estimated-token-usage}

[LLM Evaluations Token Usage dashboard][10] を使用して、LLM 評価のトークン使用量を監視できます。

詳細が必要な場合は、以下のメトリクスを使用して、評価に消費された LLM リソースを追跡できます: 

- `ml_obs.estimated_usage.llm.input.tokens`
- `ml_obs.estimated_usage.llm.output.tokens`
- `ml_obs.estimated_usage.llm.total.tokens`

これらの各メトリクスには `ml_app`、`model_server`、`model_provider`、`model_name`、および `evaluation_name` タグがあり、使用量に寄与している特定のアプリケーション、モデル、評価器を特定できます。

## API から LLM-as-a-judge 評価器を構成する {#configure-llm-as-a-judge-evaluators-from-the-api}

環境に `DD_API_KEY` [API キー][14] を設定すると、基本的な CRUD 操作を使用してカスタム LLM-as-a-judge 評価器の構成を管理できます。

 - 既存の評価器構成を[GET][11]で取得する
 - 既存の評価器構成を[PUT][12]で更新する
 - 既存の評価器構成を[DELETE][13]で削除する

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/evaluations
[2]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[3]: /ja/events/explorer/facets/
[4]: /ja/monitors/
[5]: https://arxiv.org/abs/2504.00050
[6]: /ja/llm_observability/investigate/evaluations/compatibility
[7]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations/
[8]: /ja/llm_observability/improve/offline_experiments
[9]: /ja/llm_observability/investigate/evaluations/evaluation_developer_guide/#using-managed-evaluators
[10]: https://app.datadoghq.com/dash/integration/llm_evaluations_token_usage
[11]: /ja/api/latest/agent-observability/#get-a-custom-evaluator-configuration
[12]: /ja/api/latest/agent-observability/#create-or-update-a-custom-evaluator-configuration
[13]: /ja/api/latest/agent-observability/#delete-a-custom-evaluator-configuration
[14]: /ja/account_management/api-app-keys
[15]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
[16]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/trace_level_evaluations
[17]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/session_level_evaluations
[18]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/locations
[19]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/image_and_audio_evaluations
[20]: /ja/llm_observability/investigate/evaluations/code_evaluations
[21]: /ja/llm_observability/investigate/evaluations/llm_providers