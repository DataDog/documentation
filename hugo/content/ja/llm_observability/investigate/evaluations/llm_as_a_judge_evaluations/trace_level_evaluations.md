---
aliases:
- /ja/llm_observability/evaluations/custom_llm_as_a_judge_evaluations/trace_level_evaluations/
- /ja/llm_observability/configure/evaluations/llm_as_a_judge_evaluations/trace_level_evaluations/
description: トレーススコープをスパンスコープより優先すべき場合の例を交え、カスタム LLM-as-a-judge をトレース全体で実行します。
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: ドキュメント
  text: カスタムLLM-as-a-Judge評価器
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: ドキュメント
  text: プロンプトテンプレート
- link: /llm_observability/quickstart/terms/
  tag: ドキュメント
  text: Agent Observability の用語と概念
title: トレースレベル評価器
---
トレースレベル評価器はトレースごとに 1 回実行され、トレース内のすべてのスパンが単一のプロンプトで LLM (大規模言語モデル) ジャッジに提供されます。これは、質問への回答がスパン間の相互作用に依存する場合（エージェントが目標に到達したか、ツールが正しい順序で呼び出されたか、マルチターン会話がトピックから逸脱していないかなど）に最適な選択肢です。

対照的に、スパンレベル評価器は一致するスパンごとに 1 回実行され、そのスパンの入力と出力のみを参照します。

## トレーススコープをスパンスコープより優先すべき場合{#when-to-use-trace-scope-over-span-scope}

評価に複数のスパンからのコンテキストが必要な場合は、{{< ui >}}Trace{{< /ui >}} スコープを使用します。

- 回答が一連のステップ (ツール呼び出しの後に、そのツールの出力を使用した LLM の応答が続くなど) に依存する場合。
- 判定者が中間の推論を踏まえて最終的な回答を確認する必要がある場合。
- 「合格」がトレース内でそれ以前に起きたこと（検索、ガードレール、拒否など）に依存する場合。

評価を単一のスパンだけで判断できる場合は、{{< ui >}}Span{{< /ui >}} スコープを使用します。例えば、1 つの LLM 応答の品質をスコアリングする、ルートスパンでユーザーの意図を分類する、またはツールが適切な形式の引数を受け取ったかを確認する場合などです。

## ユースケースと例{#use-cases-and-examples}

### 1. マルチステップエージェントの目標達成{#1-goal-completion-for-a-multi-step-agent}

ツール呼び出しと推論ステップの全シーケンスに基づき、エージェントがユーザーの要求を完了したかどうかをスコアリングします。

**システムプロンプト**

```
You are evaluating an AI agent that helps users complete tasks. You will see the full trace of an agent run, including every LLM call, tool invocation, and intermediate response.

Your job is to decide whether the agent achieved the user's goal. Consider:
- Did the agent understand the user's request?
- Did the tool calls and reasoning steps actually progress toward the goal?
- Is the final response a complete answer, or does it leave the request unfinished?

Respond with one of: completed, partially_completed, failed.
```

**ユーザー**

```
// {{spans[0].meta.input.value}} → input of the trace's first span (the user goal).
User goal: {{spans[0].meta.input.value}}

// {{spans}} → JSON of every span in the trace, in order.
Agent steps:
{{spans}}
```

### 2. ツールの使用が適切か{#2-tool-use-correctness}

エージェントがユーザーの質問に対して、適切な引数で正しいツールを呼び出したかどうかを確認します。

**システムプロンプト**

```
You will see a trace where an LLM agent decides which tool to call and with what arguments. Decide whether the chosen tool and its arguments were appropriate for the user's request.

Score from 1 (clearly wrong tool or arguments) to 5 (perfect tool choice and arguments).
```

**ユーザー**

```
// First span's input—the user's original question.
User question: {{spans[0].meta.input.value}}

// `[meta.span.kind:tool]` filter → keeps only spans whose kind is "tool".
// `.meta.input.parameters` → the arguments passed to each matching tool call.
Tool calls made during this trace:
{{spans[meta.span.kind:tool].meta.input.parameters}}

// `[*]` wildcard → fan out across every span; outputs are joined with newlines.
Final response:
{{spans[*].meta.output.value}}
```

### 3. RAG (検索拡張生成) ワークフローにおける忠実性{#3-faithfulness-in-a-rag-workflow}

最終的な回答が、トレース内で以前に取得されたドキュメントに基づいているかどうかを確認します。

**システムプロンプト**

```
You will see a trace from a retrieval-augmented generation pipeline. The retrieval step provides context documents, and a downstream LLM step produces an answer.

Decide whether the final answer is supported by the retrieved documents. Mark `true` only if every factual claim in the answer can be traced back to one of the documents.
```

**ユーザー**

```
// `[meta.span.kind:retrieval]` filter → only retrieval spans (the documents fetched).
// `.meta.output.documents[*].text` → the text of every document the retrieval returned,
//                                     joined with newlines.
Retrieved context:
{{spans[meta.span.kind:retrieval].meta.output.documents[*].text}}

// `[meta.span.kind:llm]` filter → outputs of the LLM call(s) that produced the answer.
Final answer:
{{spans[meta.span.kind:llm].meta.output.value}}
```

### 4. ターン間の会話品質{#4-conversation-quality-across-turns}

単一の応答の品質ではなく、ターン間の整合性を考慮して、マルチターン会話の全体的な品質を評価します。

**システムプロンプト**

```
You will see a multi-turn conversation between a user and an assistant. Evaluate the conversation as a whole on:
- Coherence across turns
- Whether the assistant remembered relevant context from earlier turns
- Whether the assistant's tone stayed consistent

Output one of: excellent, good, mixed, poor.
```

**ユーザー**

```
// `meta.input.messages[*].content` → fans out over each LLM span's input messages
//                                     and joins their content with newlines.
Conversation:
{{spans[meta.span.kind:llm].meta.input.messages[*].content}}

// Same pattern, but on the LLM output messages—the assistant's replies.
Assistant responses:
{{spans[meta.span.kind:llm].meta.output.messages[*].content}}
```

## トレース完了の仕組み{#how-trace-completion-works}

トレースレベルの評価は、Datadog がトレースを完了とみなした後にトリガーされます。トレースは、**3 分間**の非アクティブ状態が続くと**完了**とみなされます。つまり、そのトレースに新しいスパンが 3 分間到着していない状態です。

トレース上の前のスパンから 3 分を超えて到着したスパンは、トレースレベルの評価には含まれません。アプリケーションが長時間実行されるエージェントを発出し、そのステップの間隔が 3 分を超える場合は、遅れて到着するスパンが除外されることを想定します。

## トレースレベル評価器の設定{#configure-a-trace-level-evaluator}

以下の手順では、トレーススコープに固有の設定箇所を説明します。その他の設定（アカウント、モデル、出力タイプ、評価基準）は、スパンスコープの評価器と同じです。

1. Agent Observability の [Evaluators ページ][1] に移動して {{< ui >}}Create Evaluator{{< /ui >}} を選択し、`Evaluate On` で {{< ui >}}Trace{{< /ui >}} を選択します。([評価器テンプレート][2] から開始することもできます。)
1. カスタム LLM-as-a-judge 評価器の場合と同様に、{{< ui >}}evaluator name{{< /ui >}}、{{< ui >}}account{{< /ui >}}、{{< ui >}}model{{< /ui >}} を入力します。
1. {{< ui >}}Evaluation Type{{< /ui >}} > で、{{< ui >}}Trace{{< /ui >}} を選択します。

   {{< img src="llm_observability/evaluations/trace_level_evaluation_scope.png" alt="[Evaluate On](評価対象) スコープピッカーでは [Trace](トレース) が選択され、代替オプションとして [Span](スパン) が表示されています。" style="width:100%;" >}}

   <div class="alert alert-info">トレースは、<strong>3 分間</strong>の非アクティブ状態 (そのトレースに新しいスパンが到着しない状態) が続くと完了とみなされ、その時点で評価が実行されます。前のスパンから 3 分を超えて到着したスパンは、評価に含まれません。</div>

1. {{< ui >}}Query{{< /ui >}} と {{< ui >}}Sampling Rate{{< /ui >}} を追加して、評価するトレースを制御します。クエリはトレースのルートスパンと照合されます。たとえば、`@name:agent.workflow` はルートスパンの名前が `agent.workflow` であるトレースのみを評価します。
1. {{< ui >}}System Prompt{{< /ui >}} フィールドに、LLM ジャッジへの静的な指示を入力します。たとえば、ジャッジが使用する基準や生成する出力を指定します。[System Prompt](システムプロンプト) は `{{ ... }}` プレースホルダーを解決しません。
1. {{< ui >}}User{{< /ui >}} メッセージに、`{{spans...}}` paths. The autocomplete dropdown adapts to trace scope and lists every field available on the selected sample trace. The `{{span_input}}` and `{{span_output}}` aliases are not available in trace scope—reference span data through the `spans` 配列を使用します。一般的なパターン: 

   ```
   {{spans}}                                                                        # JSON of every span in the trace
   {{spans[0].meta.input.value}}                                                    # First span only
   {{spans[*].name}}                                                                # All span names, joined with newlines
   {{spans[name:my-span].meta.input.value}}                                         # Filter spans by attribute
   {{spans[meta.span.kind:llm].meta.output.value}}                                  # All LLM-kind spans' outputs
   {{spans[meta.span.kind:tool].(name,status,meta.input,meta.output,meta.error)}}   # Paired fields per tool span
   {{spans[meta.span.kind:tool].(-meta.metadata)}}                                  # Tool spans without metadata
   {{*}}                                                                            # Entire trace payload as JSON
   ```

   See [Prompt Templating][3] for the full reference.

   {{< img src="llm_observability/evaluations/trace_level_prompt_editor.png" alt="開き波括弧を 2 つ入力すると、オートコンプリートのドロップダウンに `spans` で始まるフィールドが表示される、トレースレベル評価器のユーザープロンプトエディタ。" style="width:100%;" >}}

1. 右側のパネルからサンプルとなるトレースを選択します。ペインのタイトルが {{< ui >}}Spans in Selected Trace{{< /ui >}} に変わり、プロンプトで参照しているフィールドがハイライトされた状態で、そのトレースのスパンが表示されます。

   {{< img src="llm_observability/evaluations/trace_level_filtered_traces.png" alt="トレーススコープの設定ページ。右側の [Spans in Selected Trace](選択したトレース内のスパン) ペインには、1 つのスパンの入力値と出力値がハイライト表示されています。" style="width:100%;" >}}

1. {{< ui >}}Test Evaluator{{< /ui >}} をクリックして、選択したトレースに対してプロンプトを実行し、保存前に LLM ジャッジの出力をプレビューします。
1. 続けて[評価器の設定][5]の残り (出力タイプ、評価基準) を行い、{{< ui >}}Save and Publish{{< /ui >}} をクリックして新しいトレースに対する評価器の実行を開始します。

## 結果の表示 {#viewing-results}

トレースが完了すると、その評価結果がトレース自体に付加され、Agent Observability 全体でほぼリアルタイムに利用可能になります。トレースが 3 分間の非アクティブ期間内にある間、結果はサイドパネルに {{< ui >}}Pending{{< /ui >}} として表示されます。トレースが完了すると、保留中の行は最終結果に置き換わります。

### クエリ結果 {#query-results}

トレースレベルの評価結果には、スパンレベルの評価と同じクエリ構文が使用されます。これらのパターンは、Agent Observability の Traces エクスプローラー、ダッシュボード、およびモニタークエリで使用します。

| クエリ | 目的 |
|---|---|
| `@evaluation.<evaluation_name>.value:complete` | 特定の評価値を持つトレースにフィルタリングする |
| `@evaluation.<evaluation_name>.assessment:fail` | 評価器の合格基準を満たさなかったトレースに絞り込む |
| `@evaluation.<evaluation_name>.value:*` | この評価器の結果があるすべてのトレース (保留中を除く) |

`<evaluation_name>` を、評価器を作成したときに設定した名前に置き換えます。評価値は、ダッシュボードやモニターでグループ化するための[ファセット][6]としても使用できます。

### デバッグ結果 {#debug-results}

トレースの {{< ui >}}Evaluations{{< /ui >}} タブを開くと、そのトレースに対して実行されたすべての評価と、設定時に {{< ui >}}Enable Reasoning{{< /ui >}} を有効にしていた場合は LLM(大規模言語モデル) ジャッジの判断理由を確認できます。判断理由には、ジャッジが *なぜ* その値を出したかが説明され、判断に使用した特定のスパンフィールドも示されるため、個々の失敗のトリアージと、プロンプトを改善するか判定を受け入れるかの判断に使用します。

{{< img src="llm_observability/evaluations/trace_level_results_sidepanel.png" alt="完了したトレースの [Evaluations](評価) タブには、LLM ジャッジの判断理由を展開した状態で、トレースレベルの評価結果が表示されています。" style="width:100%;" >}}

### モニター結果 {#monitor-results}

トレースレベルの評価結果を[モニター][7]や[アノテーションキュー][8]に連携し、性能低下のアラートを出して、失敗したトレースを人によるレビューに回します: 

- **合格率の低下を監視する**移動期間の合格率が低下したときにアラートを出すには、次のようなクエリを使用してモニターを作成します。

  ```
  formula(100 * a / b) < 80
    where a = count(@evaluation.<evaluation_name>.assessment:pass) by {ml_app}
          b = count(@evaluation.<evaluation_name>.value:*) by {ml_app}
  over last_15m
  ```

- **失敗をアノテーションキューにルーティングする**`@evaluation.<evaluation_name>.assessment:fail` に一致するトレースを人によるレビュー用のアノテーションキューに追加する [Automation Rule][8] を構成します。これにより、ジャッジの誤りへの対応が完結し、失敗したトレースがレビューされ、誤ったラベルが修正され、その修正結果が評価器のプロンプトを改善するためのデータセットになります。

## 権限{#permissions}

評価器を構成するには、`Agent Observability Write` [権限][4]が必要です。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/evaluations
[2]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
[3]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
[4]: /ja/account_management/rbac/permissions/#llm-observability
[5]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[6]: /ja/events/explorer/facets/
[7]: /ja/monitors/
[8]: /ja/llm_observability/investigate/annotation_queues