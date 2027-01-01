---
aliases:
- /ja/llm_observability/evaluations/custom_llm_as_a_judge_evaluations/session_level_evaluations/
- /ja/llm_observability/configure/evaluations/llm_as_a_judge_evaluations/session_level_evaluations/
description: ユーザーセッション全体に対してカスタムLLM-as-a-Judgeを実行する方法と、トレーススコープやスパンスコープではなくセッションスコープを使用する場合の例を紹介します。
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: ドキュメント
  text: カスタムLLM-as-a-Judge評価器
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/trace_level_evaluations
  tag: ドキュメント
  text: トレースレベル評価器
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: ドキュメント
  text: プロンプトテンプレート
- link: /llm_observability/instrument/sdk/#tracking-user-sessions
  tag: ドキュメント
  text: ユーザーセッションの追跡
title: セッションレベル評価器
---
セッションレベルの評価器は[ユーザーセッション][9]ごとに1回実行され、すべてのトレース（およびそれらのトレース内のすべてのスパン）が単一のプロンプトでLLMジャッジに提供されます。セッションは、関連するやり取りを共有の`session_id`（例：チャットの会話）の下にグループ化するもので、継続的なやり取りにおける複数のトレースを含めることができます。

セッションスコープでは、エージェントのパフォーマンスやユーザーの行動について、やり取り全体にわたる疑問に答えられますが、トレースレベルやスパンレベルのジャッジは、単一のリクエストやスパンからは答えられません。

<div class="alert alert-info">セッションレベルの評価器では、スパンに以下のタグ付けが必要です。 <code>session_id</code>。アプリケーションの計測については、<a href="/llm_observability/instrument/sdk/#tracking-user-sessions">ユーザーセッションの追跡</a>を参照してください。</div>

## セッションレベルの評価器を設定する{#configure-a-session-level-evaluator}

以下のウォークスルーでは、セッションスコープに固有の設定箇所を強調しています。設定のその他の部分（アカウント、モデル、出力タイプ、評価基準）は、スパンまたはトレーススコープの評価器と同じです。

1. Agent Observabilityの[Evaluatorsページ][1]に移動して{{< ui >}}Create Evaluator{{< /ui >}}を選択し、`Evaluate On`で{{< ui >}}Session{{< /ui >}}を選択します。([評価器テンプレート][2]から開始することもできます。)
1. カスタムLLM-as-a-Judge評価器の場合と同様に、{{< ui >}}evaluator name{{< /ui >}}、{{< ui >}}account{{< /ui >}}、および{{< ui >}}model{{< /ui >}}を入力します。

   {{< img src="llm_observability/evaluations/session_level_evaluation_scope.png" alt="[Evaluate On](評価対象) スコープピッカーで [Session](セッション) が選択されている状態。" style="width:100%;" >}}

   <div class="alert alert-info">セッションは、最新のスパンから 30 分間、そのセッションに新しいスパンが到着しないと完了とみなされ、その時点で評価が実行されます。前のスパンから 30 分を超えて到着したスパンは、評価に含まれません。</div>

1. {{< ui >}}Query{{< /ui >}}と{{< ui >}}Sampling Rate{{< /ui >}}を追加して、評価するセッションを制御します。クエリは、セッションの最初のトレースのルートスパン（開始時間が最も早いルートスパン）に対して照合されます。
1. {{< ui >}}System Prompt{{< /ui >}} フィールドに、LLM ジャッジへの固定の指示(ジャッジが使用する基準や生成する出力など)を入力します。[System Prompt](システムプロンプト) は、`{{ ... }}`プレースホルダーを展開しません。
1. {{< ui >}}User{{< /ui >}}メッセージに、`を使用してセッションデータを注入するプロンプトを記述します。{{traces...}}` paths. The autocomplete dropdown adapts to session scope and lists fields available on the selected sample session. The `{{span_input}}` and `{{span_output}}` aliases are not available in session scope—reference span data through the `traces`配列を代わりに使用します。一般的なパターン: 

   ```
   {{traces}}                                              # JSON of every trace in the session
   {{traces[0].spans[0].meta.input.value}}                 # First span of the first trace
   {{traces[*].spans[*].name}}                             # All span names, joined with newlines
   {{traces[*].spans[meta.span.kind:llm].meta.output.value}}  # LLM outputs across the session
   {{*}}                                                   # Entire session payload as JSON
   ```

   See [Prompt Templating][3] for the full reference.

   {{< img src="llm_observability/evaluations/session_level_prompt_editor.png" alt="セッションレベルの評価器のユーザープロンプトエディター。開き括弧を 2 つ入力すると、traces で始まるフィールドがオートコンプリートのドロップダウンに表示されます。" style="width:100%;" >}}

1. 右側のパネルからサンプルセッションを選択します。このペインには、そのセッション内のトレースが一覧表示され、プロンプトで参照されているフィールドが強調表示されます。

   {{< img src="llm_observability/evaluations/session_level_sample_session_trace_view.png" alt="セッションスコープの設定ページでは、右側のサンプルセッションペインにトレースと強調表示されたスパンフィールドが表示されています。" style="width:100%;" >}}


1. {{< ui >}}Test Evaluator{{< /ui >}}をクリックして、選択したセッションに対してプロンプトを実行し、保存前にLLMジャッジの出力をプレビューします。
1. 残りの[評価器設定][5](出力タイプ、評価基準)を行い、{{< ui >}}Save and Publish{{< /ui >}}をクリックして、新しいセッションに対する評価器の実行を開始します。

## セッションの完了{#session-completion}

セッションレベルの評価は、Datadogがセッションを完了とみなした後にトリガーされます。セッションは、最新のスパンから 30 分間、そのセッションに新しいスパンが到着しない場合に完了とみなされます。

セッションが完了すると、そのセッションのすべてのトレースと、それらのトレース内のすべてのスパンをジャッジプロンプトで使用して、評価が1回実行されます。セッションの前のスパンから 30 分を超えて到着したスパンは、セッションレベルの評価には含まれません。

## 結果を表示{#view-results}

セッションが完了すると、その評価結果がセッションに添付され、Agent Observability全体でほぼリアルタイムに利用可能になります。セッションがまだ 30 分間の非アクティブ期間内にある間、結果はサイドパネルに {{< ui >}}Pending{{< /ui >}} として表示され、セッションが完了すると、保留中の行が最終結果に置き換わります。

セッションの{{< ui >}}Session evaluations{{< /ui >}}を展開すると、そのセッションに対して実行されたすべての評価と、設定時に{{< ui >}}Enable Reasoning{{< /ui >}}が有効になっていた場合のLLMジャッジの推論が表示されます。推論には、ジャッジがその値を出した *理由* と、判断の根拠とした特定のトレースまたはスパンのフィールドが示されるため、個々の失敗の原因を調べ、プロンプトを改善するか判定を受け入れるかを決める際に使用します。

{{< img src="llm_observability/evaluations/session_level_eval_results.png" alt="[Session evaluations](セッション評価) セクションを展開したセッション詳細パネル。この表には、目標達成度、有害性、トピックの関連性、ツール選択、感情、プロンプトインジェクションなど 8 つの評価が一覧表示され、それぞれに、[True](真)、[Not Toxic](有害ではない)、[On Topic](トピックに沿っている) などの色付きバッジで示された結果値と、LLM ジャッジの推論のプレビューが表示されます。" style="width:100%;" >}}

## プロンプトの例{#example-prompts}

### セッションの目標達成度{#session-goal-completeness}

個別のトレースにおけるフォローアップのやり取りを含め、セッション全体を通してユーザーが目的を達成できたかどうかをスコアリングします。

**[System Prompt]**

```
You are evaluating an LLM chatbot session. You will see every trace in the session, including all user messages and assistant responses across turns.

Decide whether the user's goals were fully met by the end of the session. Consider:
- All distinct intents the user expressed during the session
- Whether follow-up questions indicate unresolved needs
- Whether the final state of the conversation leaves the user satisfied

Respond with one of: completed, partially_completed, failed.
```

**ユーザー**

```
Session traces:
{{traces}}
```

[目標達成度][11]評価器テンプレートは、このパターンを実装しています。

### マルチターンの会話品質{#multi-turn-conversation-quality}

単一のやり取りではなく、セッション全体を通して一貫性、文脈の保持、トーンを評価します。

**[System Prompt]**

```
You will see a multi-turn chat session between a user and an assistant across multiple traces.

Evaluate the session as a whole on:
- Coherence across turns
- Whether the assistant remembered relevant context from earlier turns
- Whether tone and helpfulness stayed consistent

Output one of: excellent, good, mixed, poor.
```

**ユーザー**

```
User and assistant messages across the session:
{{traces[*].spans[meta.span.kind:llm].meta.input.messages[*].content}}
{{traces[*].spans[meta.span.kind:llm].meta.output.messages[*].content}}
```

### ユーザーの行動と不満の兆候{#user-behavior-and-frustration-signals}

セッション全体を表示したときにのみ現れる行動パターンを検出します。

**[System Prompt]**

```
Analyze this user session for signs of frustration, confusion, or abandonment.

Look for:
- Repeated or rephrased questions on the same topic
- Explicit expressions of dissatisfaction
- The user stopping after an incomplete or unhelpful answer

Output one of: no_issues, mild_frustration, high_frustration, abandoned.
```

**ユーザー**

```
Full session:
{{traces}}
```

### セッション全体を通じたエージェントの一貫性{#agent-consistency-across-a-session}

エージェントがセッション内のすべてのターンで品質を保ち、ポリシーを遵守していたかを確認します。

**[System Prompt]**

```
You will see all traces from one agent session. Assess whether the agent performed consistently:

- Did later turns contradict earlier correct answers?
- Did the agent recover from errors, or repeat the same mistake?
- Were safety and policy guidelines followed on every turn?

Respond with: consistent, mixed, inconsistent.
```

**ユーザー**

```
Session traces (chronological):
{{traces}}
```

## 適切なスコープの選択 {#choosing-the-right-scope}

| スコープ | ジャッジが参照する内容 | 典型的な見落とし |
|---|---|---|
| スパン | 1つのスパンの入力と出力 | スパン間やトレース間の文脈は含まれない |
| トレース| 1つのトレース内のすべてのスパン| 同じチャットセッション内の前後のターンは含まれない|
| セッション| セッション内のすべてのトレース（およびスパン）| — |

同じユーザーセッション内の複数のトレースにまたがる文脈が評価に必要な場合は、{{< ui >}}Session{{< /ui >}} スコープを使用します: 

- ユーザー満足度 — 最後の返信だけでなく、セッション全体としてユーザーの意図を満たせたかどうか。
- マルチターンの一貫性 — アシスタントが話題から逸れず、トーンを保ち、異なるトレースにまたがるターン間で関連する文脈を引き継げたかどうか。
- 時間の経過に伴うユーザーの行動 — 不満、混乱、トピックの切り替え、またはエージェントが支援を完了する前に諦めるなどのパターン。
- セッション全体を通じたエージェントのパフォーマンス — 一貫性、ツール障害後の性能低下、またはエージェントが後のターンでミスから立て直せたかどうか。

回答が 1 つのリクエスト内のステップに依存する場合は、{{< ui >}}Trace{{< /ui >}} スコープを使用します。たとえば、ツール呼び出しの順序、1 回のワークフロー実行における RAG(検索拡張生成) の忠実度、1 回のエージェント呼び出しにおける目標の達成を評価する場合です。[トレースレベルの評価器][10]を参照します。

1 つのスパンだけで評価できる場合は、{{< ui >}}Span{{< /ui >}} スコープを使用します。たとえば、1 つの LLM(大規模言語モデル) 応答のスコアリング、1 つのメッセージの意図分類、1 回の呼び出しで渡されたツール引数の検証です。

## 権限{#permissions}

評価器を構成するには、`Agent Observability Write` [権限][4]が必要です。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/evaluations
[2]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
[3]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
[4]: /ja/account_management/rbac/permissions/#llm-observability
[5]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[6]: /ja/events/explorer/facets/
[7]: /ja/monitors/
[8]: /ja/llm_observability/investigate/annotation_queues
[9]: /ja/llm_observability/instrument/sdk/#tracking-user-sessions
[10]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/trace_level_evaluations
[11]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations/#goal-completeness