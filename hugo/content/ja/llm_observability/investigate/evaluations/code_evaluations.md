---
description: LLM ジャッジを呼び出す代わりに、スパン、トレース、またはセッションに対して JavaScript 関数を実行するカスタム評価器を作成します。
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: ドキュメント
  text: カスタム LLM-as-a-judge 評価器について学ぶ
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: ドキュメント
  text: プロンプトテンプレートのリファレンス
- link: /llm_observability/investigate/evaluations/managed_evaluations
  tag: ドキュメント
  text: マネージド評価器について学ぶ
title: コード評価器
---
## 概要 {#overview}

コード評価器は、LLM ジャッジにプロンプトを送信する代わりに、作成した JavaScript 関数を実行するカスタム評価器です。以下のような明確な答えがあるチェックに使用します。

- 空または不正な形式のツール結果の検出
- ユーザー入力またはモデル出力にキーワードが含まれているかの確認
- トレース内のスパン、ツール呼び出し、または再試行のカウント
- セッション内のトレース全体にわたるレートの計算

LLM を呼び出さないため、コード評価器は [LLM プロバイダーアカウント][1] を必要とせず、LLM トークンを消費せず、同じ入力に対して毎回同じ結果を返します。

コード評価器は、[カスタム LLM-as-a-judge 評価器][2] と同じスコープ(スパン、トレース、セッション)で実行されます。結果は、他の評価とともに Agent Observability 全体に表示されます。

## コード評価器を作成する {#create-a-code-evaluator}

1. Datadog で、Agent Observability の [評価器ページ][3] に移動します。{{< ui >}}Create Evaluator{{< /ui >}} を選択します。
1. 以下のいずれかの方法で評価器の作成を開始します。
   - {{< ui >}}Templates{{< /ui >}} の下で、{{< ui >}}Code Evaluations{{< /ui >}} グループからテンプレートを選択します。エディターが開き、{{< ui >}}Type{{< /ui >}} が {{< ui >}}Code (deterministic){{< /ui >}} に設定されます。
   - {{< ui >}}Scratch{{< /ui >}} の下で、{{< ui >}}Code{{< /ui >}} を選択します。エディターが開き、{{< ui >}}Type{{< /ui >}} が {{< ui >}}Code (deterministic){{< /ui >}} に設定された状態で、最小限のひな形となる関数が表示されます。
1. 明確でわかりやすい {{< ui >}}Name{{< /ui >}}(例: `empty-tool-result`)を入力します。名前はアプリケーション内で一意である必要があります。
1. {{< ui >}}Runs on{{< /ui >}} で、評価するアプリケーション、評価対象(スパン、トレース、またはセッション)、およびサンプリングレートを選択します。ツールスパンのみを評価するために、`@meta.span.kind:tool` などのフィルタリング条件を追加できます。詳細については、[評価範囲の定義][4] を参照してください。
1. (オプション)開始点を変更するには、{{< ui >}}Template{{< /ui >}} ピッカーを使用します。
   - {{< ui >}}Create from scratch{{< /ui >}}: 最小限の関数から開始します。
   - {{< ui >}}Empty tool result{{< /ui >}}: 空の結果を返すツール呼び出しにフラグを立てます。
   - {{< ui >}}User input contains text{{< /ui >}}: ユーザー入力に特定の文字列が含まれているかどうかを確認します。

   テンプレートには、各スコープ用のバージョンがあります。テンプレートのコードを編集する前にスコープを変更すると、エディターは新しいスコープ用のテンプレートバージョンに切り替わります。編集したコードは置き換えられません。
1. {{< ui >}}Evaluation code{{< /ui >}} で関数を作成または編集します。[評価関数の作成](#write-the-evaluation-function)を参照してください。
1. 左側のペインを使用して評価器をテストします。[テストとプレビュー](#test-and-preview)を参照してください。
1. {{< ui >}}Publish{{< /ui >}} を選択して評価器の実行を開始するか、{{< ui >}}Save as Draft{{< /ui >}} を選択して後で完了します。

{{< ui >}}Type{{< /ui >}} が {{< ui >}}Code (deterministic){{< /ui >}} に設定されている場合、関数が評価全体を定義するため、エディターのモデル、プロンプト、および出力セクションは非表示になります。

{{< ui >}}Type{{< /ui >}} セレクターを使用して、既存の評価器を {{< ui >}}LLM judge{{< /ui >}} と {{< ui >}}Code (deterministic){{< /ui >}} の間で切り替えることができます。

## 評価関数の記述{#write-the-evaluation-function}

関数名は `__evalDeterministic` にする必要があります。この関数は 1 つの引数 `data` を受け取り、評価結果を返します: 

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

### 入力データ{#input-data}

`data` オブジェクトの構造は、評価スコープによって異なります。

| スコープ| `data` | フィールドの例|
|---|---|---|
| スパン| スパン| `data.name`、`data.span_id`、`data.meta.span.kind`、`data.meta.input.value`、`data.meta.output.value` |
| トレース| `{ spans: [...] }`、トレース内のすべてのスパン| `data.spans[0].name`、`data.spans.filter((s) => s.meta?.span?.kind === "tool")` |
| セッション| `{ session_id, traces: [{ trace_id, spans: [...] }] }`、セッション内のすべてのトレース| `data.session_id`、`data.traces[0].spans` |

使用できるフィールドを正確に確認するには、{{< ui >}}Test Evaluator{{< /ui >}} > {{< ui >}}Test Manually{{< /ui >}} を選択します。次に、エディターの左側のペインでスパン、トレース、またはセッションを選択して、その JSON を表示します。

一部のスパンではフィールドが欠落している場合があります。エラーを回避するために、オプショナルチェーン (`?.`) とデフォルト値 (`??`) を使用します。例: `data.meta?.output?.value ?? ""`。

### 戻り値{#return-value}

関数の戻り値の型によって、評価のメトリックタイプが決まります。

| 戻り値| メトリックタイプ|
|---|---|
| `true` または `false` |  ブール値 |
| 数値| スコア|
| 空ではない文字列| カテゴリ型|
| `value` または `assessment` キーを持たないオブジェクト | JSON |
| `null`、`undefined`、または`""` | 結果なし。評価はスキップされます。|

判定、理由、またはメタデータを追加するには、`value` キー、`assessment` キー、またはその両方を含むオブジェクトを返します。`value` がオブジェクトの場合、結果は JSON になります。

| キー | 説明 |
|---|---|
| `value` | 評価値。上記のルールを使用してメトリックタイプにマッピングされます。|
| `assessment` | 任意。`"pass"`または`"fail"`。|
| `reasoning` | 任意。結果を説明する文字列。|
| `metadata` | 任意。失敗したスパンの ID など、詳細情報を含むオブジェクト。|

オブジェクトに `assessment` が含まれ、`value` が含まれていない場合、結果はブール値になり、判定が `"pass"` の場合は `true`、`"fail"` の場合は `false` となります。

評価が適用されないスパン、トレース、またはセッション(ツール呼び出しではないスパンなど)をスキップするには、`null` を返します。

### エラー {#errors}

関数が以下のいずれかを返すと、評価はエラーで失敗します。

- 配列、または上記の表に記載されていないその他の型
- `"pass"` または `"fail"` 以外の `assessment`
- 文字列ではない `reasoning`
- オブジェクトではない `metadata`

### 意味的類似性{#semantic-similarity}

関数は、組み込みの `similarity(a, b)` 関数を呼び出して、2 つの文字列の意味を比較できます。この関数は -1 から 1 までの数値を返し、1 は 2 つのテキストが同じ意味であることを意味します。同一の文字列は 1 を返します。

`similarity` を使用して、出力を期待される回答と比較したり、複数の候補のうちどれがターゲットに最も近いかを見つけたりします。

`similarity`には以下の制限があります。

- 両方の引数は文字列である必要があります。
- 各文字列の長さは最大 32 KB (32,768 バイト)です。
- 文字列に NUL 文字を含めることはできません。
- 関数は、評価ごとに最大 50 回まで `similarity` を呼び出すことができます。

引数が無効な場合、または類似性リクエストが失敗した場合、`similarity` はエラーをスローします。`try`/`catch` を使用してエラーをキャッチできます。エラーをキャッチしない場合、評価でエラーが報告されます。

関連性のないテキストのスコアは通常 0.4 から 0.65 の間であり、同じ意味を持つテキストのスコアは通常 0.8 を超えます。`similarity` は、回答と参照回答など、同じ言語の自然言語テキストを比較する場合に最も効果的です。異なる数値や否定など、意味の微妙な変化を検出したり、構造化データやコードを比較したりする場合には、信頼性が低くなります。独自のデータでテストして、しきい値を選択します。

###  例: 参照回答との類似性 (スパン範囲) {#example-similarity-to-reference-answers-span-scope}

この関数は、スパン出力をいくつかの参照回答と比較し、最も高い類似性をスコアとして返します。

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

###  例: 空のツール結果 (スパン範囲) {#example-empty-tool-result-span-scope}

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

###  例: トレース内の空のツール結果 (トレース範囲) {#example-empty-tool-results-in-a-trace-trace-scope}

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

###  例: 空のツール呼び出し率 (セッション範囲) {#example-empty-tool-call-rate-session-scope}

この関数は数値を返すため、結果はスコアとなります。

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

##  テストとプレビュー {#test-and-preview}

左側のペインには、評価範囲に一致するスパン、トレース、またはセッションが表示されます。[{{< ui >}}Test Evaluator{{< /ui >}}] を選択してから、次の操作を行います。

- [{{< ui >}}Auto Test{{< /ui >}}] を選択して、一致するスパン、トレース、またはセッションのサンプルに対して関数を実行します。
- [{{< ui >}}Test Manually{{< /ui >}}] を選択して、選択したスパン、トレース、またはセッションに対して関数を実行します。

各実行について、結果パネルには戻り値、`console.log` 出力、および関数が発生させたエラーが表示されます。

##  結果の表示と使用 {#viewing-and-using-results}

コード評価器の結果は、他の評価結果と並んで、評価器の [{{< ui >}}Results{{< /ui >}}] タブに表示されます。また、他の評価と同じ構文を使用して、Agent Observability の [Traces][9] ページで検索することもできます。例: 

- `@evaluation.empty-tool-result.value:true`
- `@evaluation.empty-tool-result.assessment:fail`

詳細は [結果の表示と使用][6] を参照してください。

##  API からのコード評価器の設定 {#configure-code-evaluators-from-the-api}

[カスタム評価器構成 API][7] を使用して、コード評価器を作成および更新できます。リクエスト本文: 

- `llm_provider.integration_provider` を `deterministic` に設定し、`llm_provider.model_name` を `javascript` に設定します。
- `llm_provider.integration_account_id`、`prompt_template`、`output_schema`、および `inference_params` を省略します。
- `llm_judge_config.parsing_type` を `json` に設定し、関数を `llm_judge_config.user_specified_json_post_processing_function` に入れます。

`DD_SITE` を [Datadog サイト][8] (例: {{< region-param key="dd_site" code="true" >}}).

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

##  関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[2]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[3]: https://app.datadoghq.com/llm/evaluations
[4]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-scope-filtering-and-sampling
[5]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
[6]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#viewing-and-using-results
[7]: /ja/api/latest/agent-observability/#create-or-update-a-custom-evaluator-configuration
[8]: /ja/getting_started/site/
[9]: https://app.datadoghq.com/llm/traces