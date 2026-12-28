---
description: Agent Tracking を使用して、エージェント、そのバージョン、各バージョンのコストを監視します。
further_reading:
- link: /llm_observability/instrument/prompt_tracking
  tag: ドキュメント
  text: Prompt Tracking
- link: /llm_observability/guide/agent_monitoring
  tag: ドキュメント
  text: Agent Monitoring
title: Agent Tracking
---
## 概要 {#overview}

Agent Tracking は、アプリケーション内のスパンを、それらを生成したエージェントごとにグループ化するため、各エージェントを監視し、そのバージョンを比較し、バージョン間で構成がどのように変わったかを確認できます。

Agent Tracking を使用すると、次のことができます。
- アプリケーション内のすべてのエージェントを、呼び出し回数、レイテンシ、トークン数、推定コスト、エラー率とともに表示する
- 最もコストが高く、最も低速なエージェントを見つける
- エージェントのアクティビティをバージョン別に分析する
- 2つのバージョンを並べて比較し、指示、ツール、モデルの差分を確認する
- エージェントまたは特定のバージョンのスパンにジャンプする

{{< img src="llm_observability/monitoring/agent-tracking-hero.png" alt="Agent Observability のアプリの [Overview](概要) にある [Agents](エージェント) セクション。ここには [Agent Usage](エージェントの使用状況)、[Recent agents](最近のエージェント)、[Most Expensive Agents](最もコストの高いエージェント)、[Highest Latency Agents](最もレイテンシの高いエージェント) が表示されています。" style="width:100%;" >}}

Agent Tracking は、次の 3 つのデータに基づいています。

| データ | 機能 | 設定方法 |
|------|--------------|---------------|
| エージェントへの帰属 | 各 LLM、ツール、埋め込みのスパンを、担当するエージェントに関連付けます | 自動 |
| エージェントのバージョン | どのバージョンのエージェントがトレースを生成したかを識別します | 手動 |
| エージェントマニフェスト | エージェントの構成（指示、ツール、モデル、モデル設定）を記述します | 一部のフレームワークでは自動、または手動 |

## Agent Tracking のセットアップ {#set-up-agent-tracking}

### エージェントへの帰属 {#agent-attribution}

エージェントへの帰属にはコードの変更は必要ありません。スパンが開始されると、SDK は最も近い `agent` の祖先を見つけ、そのエージェントの名前とスパン ID を、そのスパンの `meta.agent_attribution` の下に記録します。エージェントへの帰属情報は、分散トレーシングヘッダーを通じてサービス間で伝播されます。

`agent` を祖先に持たないスパンは、エージェントに帰属しません。

#### サポートされているSDKバージョン{#supported-sdk-versions}

| SDK | 最小バージョン|
|-----|-----------------|
| Python | 4.13.0 |
| Node.js | 5.121.0 または 6.10.0 |
| Java | 1.66.0 |

### エージェントのバージョン{#agent-version}

エージェントスパンにバージョンを設定します。バージョンは、エージェントスパンおよび同じプロセス内でその下に開始されたスパンに、`agent_version`タグとして設定されます。Agent Tracking は、エージェントの LLM スパンと埋め込みスパンのタグを使用して、バージョン別にトークン数とコストを集計します。

{{< tabs >}}
{{% tab "Python" %}}
`ddtrace` v4.14.0以降が必要です。

**注**: v4.17.0 より前のバージョンでは、子スパンに自動的にタグが付けられません。バージョン別にトークン数とコストを集計するには、`LLMObs.annotation_context(tags={"agent_version": "v2"})` で子スパンにタグを付けます。

```python
from ddtrace.llmobs import LLMObs

with LLMObs.agent(name="travel_planner", version="v2"):
    ...
```

`agent={"version": "v2"}` を `LLMObs.annotate()` または `LLMObs.annotation_context()` に渡すこともできます。
{{% /tab %}}
{{% tab "Node.js" %}}
`dd-trace` v5.134.0+ または v6.23.0+ が必要です。

```javascript
const { llmobs } = require('dd-trace')

llmobs.trace({ kind: 'agent', name: 'travel_planner', version: 'v2' }, () => {
  // ...
})
```

バージョンにカンマを含めることはできません。`llmobs.annotate({ agent: { version: 'v2' } })` または `llmobs.annotationContext({ agent: { version: 'v2' } }, fn)` を使用して宣言することもできます。
{{% /tab %}}
{{% tab "Java" %}}
`dd-trace-java` v1.66.0+ が必要です。

```java
LLMObsSpan agentSpan = LLMObs.startAgentSpan("travel_planner", null, null, "v2");
```

バージョンは、`startAgentSpan`に渡された場合にのみ伝播します。後から`setTag`で`agent_version`タグを設定しても、そのスパンにのみタグ付けされます。
{{% /tab %}}
{{< /tabs >}}

### エージェントマニフェスト {#agent-manifest}

エージェントマニフェストは、エージェントがどのように構成されているかを記述します。Agent Tracking はこれを使用して、バージョン間で変更された内容を表示します。

#### 自動{#automatic}

Python SDK は、サポートされているフレームワークで構築されたエージェントのマニフェストを自動的に報告します。各統合は、対応するフレームワークで利用できるマニフェストのフィールドを報告するため、フィールドはフレームワークによって異なる場合があります。サポートされているフレームワークには、PydanticAI、OpenAI Agents SDK、CrewAI、LangGraph、Google ADK、Claude Agent SDK が含まれます。

#### 手動{#manual}

{{< tabs >}}
{{% tab "Python" %}}
`ddtrace` v4.16.0+ が必要です。`agent` 辞書をエージェントスパンの `LLMObs.annotate()` に渡すか、`LLMObs.annotation_context()` に渡してブロック内のすべてのエージェントスパンに適用します: 

```python
from ddtrace.llmobs import LLMObs

with LLMObs.agent(name="travel_planner") as span:
    LLMObs.annotate(
        span=span,
        agent={
            "version": "v2",
            "instructions": "You help users plan trips.",
            "model": "gpt-4o",
            "model_settings": {"temperature": 0.2},
            "tools": [
                {
                    "name": "search_flights",
                    "description": "Search for flights between two cities.",
                    "parameters": {"origin": {"type": "string", "required": True}},
                },
            ],
        },
    )
```
{{% /tab %}}
{{% tab "Node.js" %}}
`dd-trace` v5.132.0+ または v6.21.0+ が必要です。

```javascript
llmobs.trace({ kind: 'agent', name: 'travel_planner' }, () => {
  llmobs.annotate({
    agent: {
      version: 'v2',
      instructions: 'You help users plan trips.',
      model: 'gpt-4o',
      modelSettings: { temperature: 0.2 },
      tools: [{ name: 'search_flights', description: 'Search for flights between two cities.' }]
    }
  })
})
```
{{% /tab %}}
{{% tab "Java" %}}
`dd-trace-java` v1.67.0+ が必要です。

```java
agentSpan.annotateAgentManifest(
    LLMObs.AgentManifest.builder()
        .instructions("You help users plan trips.")
        .model("gpt-4o")
        .tools(List.of(LLMObs.AgentTool.from("search_flights")))
        .build());
```
{{% /tab %}}
{{< /tabs >}}

すべてのマニフェストフィールドは任意です。以下の表にないキーは削除され、後続の各アノテーションは自身が指定したフィールドのみを更新します。

| フィールド| 説明|
|-------|-------------|
| `name` | エージェントの名前。デフォルトはエージェントスパンの名前です。|
| `instructions` | エージェントが実行するシステム指示。|
| `model` | エージェントが呼び出すように構成されたモデル。|
| `model_settings` | `temperature`、`max_tokens`、`top_p`などの推論パラメータ。プロバイダー固有のキーは削除されます。|
| `tools` | エージェントが呼び出せるツール。各ツールには `name` が必須で、`description` と `parameters` は任意です。|

{{< img src="llm_observability/monitoring/agent-version-manifest.png" alt="エージェントサイドパネル内の単一のエージェントバージョン。ツール、使用状況、コスト、レイテンシのチャートが表示されます。" style="width:100%;" >}}

## Agent Observability での Agent Tracking の使用 {#use-agent-tracking-in-agent-observability}

Agent Observability でアプリを表示し、{{< ui >}}Overview{{< /ui >}} を開きます。{{< ui >}}Agents{{< /ui >}}セクションには以下が含まれます。

- {{< ui >}}Agent Usage{{< /ui >}}: エージェントごとの呼び出し回数を時系列で表示するチャート
- {{< ui >}}Recent agents{{< /ui >}}: 各エージェントの最終確認時刻、バージョン数、p95 レイテンシ、トークン数、推定コスト、スパン数、エラー率
- {{< ui >}}Most Expensive Agents{{< /ui >}}: 推定コスト順にランク付けされたエージェント
- {{< ui >}}Highest Latency Agents{{< /ui >}}: p95 の所要時間順にランク付けされたエージェント

トークン数とコストは、各エージェントに帰属する LLM スパンと埋め込みスパンの値を合計したものです。

エージェントをクリックすると、バージョン別に分類されたメトリクスが表示されるサイドパネルが開きます。バージョンを選択して、その指示とマニフェストを表示します。

{{< img src="llm_observability/monitoring/agent-version-details.png" alt="バージョン別の使用状況を示すエージェントサイドパネルと、スパン、トークン、コスト、レイテンシ、エラー率を含むバージョンテーブル。" style="width:100%;" >}}

{{< ui >}}Compare{{< /ui >}} をクリックすると、2 つのバージョンの指示、ツール、モデルの差分を並べて確認できます。

{{< img src="llm_observability/monitoring/agent-version-compare.png" alt="2 つのエージェントバージョンを並べて比較し、指示の差分とバージョン別の使用状況を表示します。" style="width:100%;" >}}

{{< ui >}}View Spans{{< /ui >}}をクリックすると、そのエージェントまたはバージョンでフィルタリングされた[Trace Explorer][1]が開きます。

## Agent Tracking の制限 {#agent-tracking-limitations}

- **最も近いエージェントのみ**: スパンは、最も近い祖先エージェントに帰属します。あるエージェントが別のエージェントを呼び出す場合、内側のエージェントによる LLM 呼び出しは、外側のエージェントではなく、内側のエージェントのみにカウントされます。
- **エージェントは名前で識別されます**: 同じ名前の 2 つのエージェントは統合され、エージェントの名前を変更すると新しい履歴が開始されます。
- **バージョンの伝播はプロセス内で行われます**: `agent_version` はサービス間では伝播しません。
- **バージョン比較**: 差分には指示、ツール、モデルが含まれます。その他のマニフェストフィールドは表示されますが、比較はされません。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/traces