---
algolia:
  tags:
  - llmobs
  - ai agents
  - llm
aliases:
- /ja/real_user_monitoring/correlate_with_other_telemetry/llm_observability/
description: RUM(リアルユーザーモニタリング) セッションと Agent Observability を関連付け、フロントエンドからバックエンドの
  AI(人工知能) 処理まで、ユーザーと AI エージェントのやり取りを追跡します。
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: ドキュメント
  text: Agent Observability SDK(ソフトウェア開発キット) リファレンス
title: Agent Observability と RUM を関連付ける
---
## 概要 {#overview}

RUM セッションと Agent Observability セッションを関連付けることで、Web アプリケーションが AI エージェントとどのようにやり取りしているかをより詳しく把握できます。この関連付けにより、フロントエンドでのユーザーのやり取りとバックエンドの AI 処理が結び付けられます。

RUM と Agent Observability の関連付けは、RUM セッション ID(識別子) を Agent Observability SDK に転送することで作成されます。

## 前提条件 {#prerequisites}

開始する前に、以下が必要です。

- [RUM Browser SDK][1] が Web アプリケーションにインストールされ、設定されていること
- [Agent Observability SDK][2] がバックエンドサービスにインストールされていること
- [RUM][3] と [Agent Observability][4] が有効な Datadog アカウント
- Web アプリケーションから呼び出し可能な AI エージェントのエンドポイント

## セットアップ {#setup}

### ステップ 1: RUM Browser SDK を設定する {#step-1-configure-your-rum-browser-sdk}

Web アプリケーションで RUM Browser SDK を初期化します。詳細なセットアップ手順については、[RUM Browser セットアップガイド][1]を参照します。

Web アプリケーションから AI エージェントへのすべての呼び出しで、RUM セッション ID を送信する必要があります。以下の例を参照します。

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
  /* RUM Browser SDK configuration */
});
```

### ステップ 2: フロントエンドの AI 呼び出しを変更する {#step-2-modify-your-frontend-ai-calls}

AI エージェントへのすべての呼び出しに RUM セッション ID を含めるよう、Web アプリケーションを更新します。RUM セッション管理の詳細については、[セッションの管理][3]を参照します。

```javascript
 /**
 * Example call to an AI Agent.
 *
 * We send the `session_id` in the body of the request. If the call to the AI agent
 * needs to be a GET request, the `session_id` can be sent as a query param.
 */
 const response = await fetch("/ai-agent-endpoint", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ message, session_id: datadogRum.getInternalContext().session_id }),
});
```

### ステップ 3: バックエンドハンドラーを更新する {#step-3-update-your-backend-handler}

サーバー側のコードを変更してセッション ID を抽出し、Agent Observability SDK に渡します。Agent Observability の詳細なセットアップについては、[Agent Observability セットアップガイド][2]を参照します。

```python
import json

async def handle_message(request_body):
    # Read the session_id sent by the web application
    message_data = json.loads(request_body)
    session_id = message_data.get("session_id")

    # Pass the session_id to your AI agent
    return await agent_loop(
        message=message_data.get("message", ""),
        session_id=session_id,
        # Other arguments your agent needs
    )
```

Agent Observability SDK を使用してエージェントとツールをインストルメント化し、`session_id` を SDK に渡します。

### ステップ 4: AI エージェントをインストルメント化する {#step-4-instrument-your-ai-agent}

Agent Observability SDK を使用してエージェントをインストルメント化し、RUM セッションと関連付けます。詳細については、[Agent Observability SDK ドキュメント][5]を参照します。

```python
async def agent_loop(
    session_id,
    # Other kwargs
):
    LLMObs.annotate(
        span=None,
        tags={"session_id": session_id},
    )
    # Rest of your agent code
```

## RUM と Agent Observability 間の移動 {#navigating-between-rum-and-agent-observability}

設定が完了すると、関連付けられたデータ間を移動できるようになります。

- **RUM から LLM(大規模言語モデル) へ**: RUM セッションで、サイドパネルのヘッダーにある {{< ui >}}LLM Traces{{< /ui >}} ボタンをクリックすると、関連する AI とのやり取りを表示できます。
- **LLM から RUM へ**: LLM トレースで、{{< ui >}}RUM Session{{< /ui >}} リンクをクリックすると、対応するユーザーセッションのリプレイを表示できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/install/?platform=browser
[2]: /ja/llm_observability/instrument/
[3]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser
[4]: /ja/llm_observability/
[5]: /ja/llm_observability/instrument/sdk/