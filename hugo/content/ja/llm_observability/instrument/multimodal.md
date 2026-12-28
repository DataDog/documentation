---
description: Agent Observability の LLM スパンに音声や画像を添付し、自動または手動のインスツルメンテーションによってトレースビューにインラインで表示します。
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: ドキュメント
  text: Agent Observability SDK リファレンス
- link: /llm_observability/instrument/auto_instrumentation/
  tag: ドキュメント
  text: Agent Observability の自動インスツルメンテーション
- link: /llm_observability/instrument/api/
  tag: ドキュメント
  text: Agent Observability HTTP API リファレンス
- link: https://www.datadoghq.com/blog/agent-observability-voice-agent/
  tag: ブログ
  text: Datadog Agent Observability で音声エージェントをトレースする
- link: https://www.datadoghq.com/blog/audio-image-evaluators/
  tag: ブログ
  text: Datadog で音声および画像エージェントの品質を評価する
title: マルチモーダルサポート
---
## 概要 {#overview}

LLM スパンに画像や音声を添付することで、音声エージェントや画像を処理するエージェントのトラブルシューティングを行います。モデルが受け取った画像を確認したり、入力および出力音声をトレースビューで他のスパンデータと並べて直接再生したりできます。ログや別のストレージからやり取りを再構築する必要はありません。音声会話の場合、各ターンのトランスクリプトを音声と並べて表示します。

{{< youtube id="P_rIkL5lVcs" title="Datadog Agent Observability で音声 AI エージェントをデバッグする" >}}
<br/>

{{< img src="llm_observability/instrumentation/image_example.png" alt="Agent Observability のトレースビューに表示された LLM スパンです。入力の USER メッセージには、プロンプト「What is in this image?」が表示されています。黒い子犬の写真がインラインで表示され、出力の ASSISTANT メッセージでは、木製の表面にいる黒いラブラドール・レトリバーの子犬だと説明されています。" style="width:100%;" >}}

メディアは LLM スパン内の個々のメッセージに属します。[自動インスツルメンテーション](#automatic-instrumentation)は、サポートされているライブラリからメディアをキャプチャします。その他のライブラリでは、[手動インスツルメンテーション](#manual-instrumentation)を使用してメディアを添付します。OpenTelemetry スパンについては、[OpenTelemetry インスツルメンテーション](#opentelemetry-instrumentation)を参照します。

## 要件 {#requirements}

以下の Datadog SDK バージョンは、メッセージへのメディアの添付をサポートしています。自動キャプチャについては、[インテグレーション固有の要件](#automatic-instrumentation)を参照してください。

| 機能 | Python SDK (`ddtrace`) | Node.js SDK (`dd-trace`) |
| ---------- | --------------------- | ----------------------- |
| Audio on messages | >= 4.12.0 | v6: >= 6.7.0; v5: >= 5.118.0 |
| メッセージの画像 | >= 4.13.0 | v6: >= 6.10.0; v5: >= 5.121.0 |

[Agent Observability HTTP API][1] または [OpenTelemetry インスツルメンテーション][2] には、Datadog SDK の最小バージョン要件はありません。OpenTelemetry インスツルメンテーションは、[サポートされている GenAI メッセージパーツ](#opentelemetry-instrumentation)を出力する必要があります。

## 自動インスツルメンテーション{#automatic-instrumentation}

以下のライブラリからメディアをキャプチャするには、[自動インスツルメンテーション][3]を有効にします。

{{< tabs >}}
{{% tab "Python" %}}

| インテグレーション | キャプチャされるメディア | Datadog SDK バージョン |
| ----------- | -------------- | ------------------- |
| OpenAI チャット補完 | 入力 `input_audio` コンテンツおよび出力音声（モデルの音声トランスクリプトを含む）| >= 4.12.0 |
| OpenAI Realtime API | ターンごとの入力および出力音声、トランスクリプト、トークン使用量、ツール呼び出し | >= 4.13.0 |
| OpenAI Agents Realtime SDK | WebSocket での会話および SIP/WebRTC 通話のアタッチメントにおける、ターンごとの入力および出力音声、トランスクリプト、トークン使用量、ツール呼び出し | >= 4.19.0 |
| Amazon Nova 2 Sonic (`aws-sdk-bedrock-runtime`) | ターンごとの入力および出力音声、トランスクリプト、トークン使用量、ツール呼び出し | >= 4.17.0 |
| ElevenLabs Agents (WebSocket) | 会話の入力および出力音声、トランスクリプト、クライアントツール呼び出し | >= 4.17.0 |
| LiteLLM | OpenAI チャット補完形式による入力および出力音声 | >= 4.12.0 |
| OpenAI チャット補完および Responses API | インラインの base64 エンコード画像 | >= 4.15.0 |
| OpenAI Agents | インラインの base64 エンコード画像 | >= 4.15.0 |
| Anthropic | インラインの base64 エンコード画像 | >= 4.15.0 |

Nova 2 Sonic および ElevenLabs には、`ddtrace` 4.17 以降が必要です。Nova 2 Sonic には Python 3.12+ および `aws-sdk-bedrock-runtime` 0.11.0+ も必要で、ElevenLabs には `elevenlabs` 2.70.0+ が必要です。

OpenAI Agents Realtime には `openai-agents` 0.2.0 以降(SIP/WebRTC 通話のアタッチメントには 0.5.0 以降)および `websockets` 14.0 以降が必要です。通話のアタッチメントに対する追加の音声取得を無効にするには、`DD_OPENAI_REALTIME_SIDEBAND_AUDIO_RETRIEVAL_ENABLED=false`を設定します。

ストリーミングのチャット補完(`stream=True`)内の音声はキャプチャされません。

{{% /tab %}}
{{% tab "Node.js" %}}

| インテグレーション | キャプチャされるメディア | Datadog SDK バージョン |
| ----------- | -------------- | ------------------- |
| OpenAI チャット補完 | 入力 `input_audio` コンテンツおよび出力音声(モデルの音声トランスクリプトを含む) | v6: >= 6.7.0; v5: >= 5.118.0 |
| OpenAI Agents | OpenAI チャット補完形式による入力および出力音声 | v6: >= 6.7.0; v5: >= 5.118.0 |
| OpenAI Realtime API | ターンごとの入力および出力音声、トランスクリプト、トークン使用量、ツール呼び出し | v6: >= 6.17.0; v5: >= 5.128.0 |
| OpenAI Agents Realtime SDK | WebSocket および SIP サイドバンド接続におけるターンごとの入力および出力音声、トランスクリプト、トークン使用量、ツール呼び出し | v6: >= 6.25.0; v5: >= 5.136.0 |
| Amazon Nova 2 Sonic (`@aws-sdk/client-bedrock-runtime`) | ターンごとの入力および出力音声、トランスクリプト、トークン使用量、ツール呼び出し | v6: >= 6.22.0; v5: >= 5.133.0 |
| ElevenLabs Agents (WebSocket) | 会話の入力および出力音声、トランスクリプト、クライアントツール呼び出し | v6: >= 6.25.0; v5: >= 5.136.0 |

OpenAI Agents Realtime SDK のインスツルメンテーションには、`@openai/agents-realtime` 0.20.0 以降が必要です。SIP サイドバンド向けにトレーサーが発行する音声取得を無効にするには、`DD_OPENAI_REALTIME_SIDEBAND_AUDIO_RETRIEVAL_ENABLED=false`を設定します。

ストリーミングのチャット補完内の音声はキャプチャされません。

{{% /tab %}}
{{< /tabs >}}

{{< img src="llm_observability/instrumentation/voice_conversation_playback.png" alt="音声再生タイムライン、ユーザーとエージェントの発話区間、応答遅延バッジ、ターンごとの文字起こしを備えた Agent Observability の音声会話。" caption="自動インストゥルメンテーションでキャプチャされた音声会話の再生とターンごとの文字起こし。" style="width:100%;" >}}

インテグレーションは、リモート URL やファイル ID で参照される画像を取得しません。アプリケーションが base64 データとしてインラインで送信する画像のみをキャプチャします。インテグレーションがメディアをキャプチャできない場合、メッセージ内に `[image]` や `[audio]` のようなテキストマーカーを記録します。

## OpenTelemetry インスツルメンテーション{#opentelemetry-instrumentation}

Datadog は、以下の [GenAI メッセージパーツ][7] を含む [OpenTelemetry スパン][2] からメディアを抽出します。アプリケーションがすでにこれらのパーツを出力している場合、追加のインスツルメンテーションは不要です。

- `mime_type` とインラインのバイトデータを含む `blob` パーツは、画像または音声パーツになります。パーツで `modality` が省略されている場合、Datadog は MIME タイプからそれを推測します。
- `data:image/png;base64,...` のような base64 画像データ URI を保持する `uri` パーツは、画像パーツになります。

base64 バイトとしてインラインで保持されるメディアのみがレンダリングされます。リモート URL はテキスト参照として記録され、取得されることはありません。音声再生には、`blob` パーツで音声を送信します。規約ではインラインの base64 データに `blob` が指定されているため、音声と画像の両方に `blob` を優先して使用します。

完全なマッピングについては、[Media in messages][8] を参照します。

## 手動インスツルメンテーション{#manual-instrumentation}

`input_data` または `output_data` のメッセージに `image_parts` または `audio_parts` を追加して、LLM スパンにメディアを添付します。

各メディアパーツには、以下のフィールドが必要です。

| フィールド| タイプ| 必須| 説明|
| ----- | ---- | -------- | ----------- |
| `mime_type` | string | はい | 添付ファイルのメディアタイプ(`image/png` や `audio/wav` など)。|
| `content` | string | はい | base64 エンコードされたメディア。|

Datadogは、取り込み時にメディアを個別に保存し、トレースビューで必要に応じて読み込みます。インラインメディアもスパンイベントのサイズ制限に含まれます。メディアを添付する前に、[サポートされている形式](#supported-formats) と [サイズ制限](#limits-and-behavior) を確認します。

これらの例ではアノテーションに焦点を当てており、SDK のセットアップとモデルの呼び出しは省略しています。SDK のセットアップについては、[Agent Observability SDK reference][6] を参照します。

{{< tabs >}}
{{% tab "Python" %}}

**画像を添付する**

```python
import base64
from ddtrace.llmobs import LLMObs
from ddtrace.llmobs.decorators import llm

@llm(model_name="gpt-4o", model_provider="openai")
def describe_image(image_bytes):
    resp = ...  # multimodal (vision) LLM call
    LLMObs.annotate(
        input_data=[
            {
                "role": "user",
                "content": "What is in this image?",
                "image_parts": [
                    {"mime_type": "image/png", "content": base64.b64encode(image_bytes).decode("utf-8")}
                ],
            }
        ],
        output_data=[{"role": "assistant", "content": "The image shows a golden retriever puppy."}],
    )
    return resp
```

**音声とトランスクリプトを添付する**

```python
import base64
from ddtrace.llmobs import LLMObs
from ddtrace.llmobs.decorators import llm

@llm(model_name="gpt-realtime", model_provider="openai")
def voice_turn(user_audio_bytes):
    resp = ...  # multimodal (audio) LLM call
    LLMObs.annotate(
        input_data=[
            {
                "role": "user",
                "content": "Hey, how are you?",  # transcript of the input audio
                "audio_parts": [
                    {"mime_type": "audio/wav", "content": base64.b64encode(user_audio_bytes).decode("utf-8")}
                ],
            }
        ],
        output_data=[
            {
                "role": "assistant",
                "content": "Hey! I'm doing great, thanks for asking. How about you?",
                "audio_parts": [
                    {"mime_type": "audio/wav", "content": base64.b64encode(resp.audio_bytes).decode("utf-8")}
                ],
            }
        ],
    )
    return resp
```

メディアパーツに `mime_type` または `content` が欠落している場合、アノテーションは失敗します。

{{% /tab %}}
{{% tab "Node.js" %}}

Node.js では、camelCase のフィールド名 `imageParts` と `audioParts` を使用し、各パーツに `mimeType` を指定します。

**画像を添付する**

```javascript
function describeImage (imageBytes) {
  const resp = ... // multimodal (vision) LLM call
  llmobs.annotate({
    inputData: [
      {
        role: 'user',
        content: 'What is in this image?',
        imageParts: [{ mimeType: 'image/png', content: imageBytes.toString('base64') }]
      }
    ],
    outputData: [{ role: 'assistant', content: 'The image shows a golden retriever puppy.' }]
  })
  return resp
}
describeImage = llmobs.wrap({ kind: 'llm', modelName: 'gpt-4o', modelProvider: 'openai' }, describeImage)
```

**音声とトランスクリプトを添付する**

```javascript
function voiceTurn (userAudioBytes) {
  const resp = ... // multimodal (audio) LLM call
  llmobs.annotate({
    inputData: [
      {
        role: 'user',
        content: 'Hey, how are you?', // transcript of the input audio
        audioParts: [{ mimeType: 'audio/wav', content: userAudioBytes.toString('base64') }]
      }
    ],
    outputData: [
      {
        role: 'assistant',
        content: "Hey! I'm doing great, thanks for asking. How about you?",
        audioParts: [{ mimeType: 'audio/wav', content: resp.audioBuffer.toString('base64') }]
      }
    ]
  })
  return resp
}
voiceTurn = llmobs.wrap({ kind: 'llm', modelName: 'gpt-audio', modelProvider: 'openai' }, voiceTurn)
```

`mimeType` または `content` が欠落しているメディアパーツは破棄されます。メッセージの残りの部分は引き続き記録されます。

{{% /tab %}}
{{% tab "API" %}}

[Spans API endpoint][1] に送信するメッセージオブジェクトに `audio_parts` と `image_parts` を含めます。フィールド名は Python SDK と一致しています。

```json
{
  "role": "user",
  "content": "What is in this image?",
  "image_parts": [
    {
      "mime_type": "image/png",
      "content": "iVBORw0KGgoAAAANSUhEUgAA..."
    }
  ]
}
```

完全なメッセージスキーマについては、[Agent Observability HTTP API reference][3] の [Message][2] を参照します。

[1]: /ja/llm_observability/instrument/api/#spans-api
[2]: /ja/llm_observability/instrument/api/#message
[3]: /ja/llm_observability/instrument/api/
{{% /tab %}}
{{< /tabs >}}

## 画像を表示し、音声を再生する{#view-images-and-play-audio}

[Trace Explorer][4] でトレースを開き、LLM スパンを選択します。スパンのメッセージに添付されたメディアは、それが属するメッセージ内にレンダリングされます。

画像はサムネイルとして表示されます。サムネイルを選択すると、画像をフルサイズで開くことができます。1 メッセージにつき最大 12 枚の画像がレンダリングされます。

音声はプレーヤーとして表示され、メッセージテキストがその横に表示されます。音声会話の場合、そのテキストはターンのトランスクリプトになります。プレーヤーを選択して、音声を読み込み再生します。

{{< img src="llm_observability/instrumentation/audio_example.png" alt="Agent Observability のトレースビューに表示された LLM スパン。USER からの入力メッセージには、トランスクリプト「やあ、元気？」とともにインライン音声プレーヤーが表示され、ASSISTANT の出力メッセージには、トランスクリプト「やあ！元気だよ。聞いてくれてありがとう。そっちはどう？」とともに [Click to play audio](音声を再生) コントロールが表示されます。" style="width:100%;" >}}

### サポートされている形式{#supported-formats}

画像は、MIME タイプが `image/png`、`image/jpeg`、`image/webp`、または `image/gif` のいずれかであり、宣言された MIME タイプがエンコードされたバイトと一致する場合にレンダリングされます。SVG 画像はレンダリングされません。トレースビューはアウトバウンドリクエストを行わないため、リモート URL で参照される画像は取得されず、テキストとして表示されます。

音声はブラウザのネイティブオーディオプレーヤーで再生されます。サポートされているコンテナには、`audio/wav`、`audio/mpeg`、`audio/ogg`、`audio/webm` が含まれます。`pcm16`、`g711_ulaw`、`g711_alaw` などの生の形式は再生されません。生の音声は、添付する前に WAV に変換します。OpenAI Realtime API、Nova 2 Sonic、および ElevenLabs の自動インテグレーションは、サポートされている生の音声を WAV に変換します。

## 制限と動作{#limits-and-behavior}

- **スパンイベントのサイズ**スパンイベントの上限は 5 MB です。スパンが上限を超えると、その入力と出力はプレースホルダーに置き換えられ、`dropped_io` がスパンの `collection_errors` 属性に追加されます。スパン自体は保持されます。
- **パーツごとのサイズ**Python の自動インスツルメンテーションでは、単一のインラインメディアパーツの上限は 4 MiB です。上限を超えると、インテグレーションは `[audio]` や `[image omitted: too large]` のようなテキストマーカーを記録し、周囲のメッセージテキストとモデルの応答を保持します。
- **Sensitive Data Scanner**メディアコンテンツは [Sensitive Data Scanner][5] によってスキャンされません。メッセージテキスト、ツール引数、およびツール結果は通常通りスキャンされます。

## ベストプラクティス{#best-practices}

- **型指定されたメディアフィールドの使用**メッセージの `content` に base64 文字列を埋め込むのではなく、`image_parts` と `audio_parts` を使用してメディアを添付します。型指定されたフィールドのみがトレースビューでレンダリングされます。
- **音声とトランスクリプトの添付**音声を再生する前でもスパンを読んだり検索したりでき、評価者が利用できるように、メッセージの `content` をターンのトランスクリプトに設定します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/instrument/api/
[2]: /ja/llm_observability/instrument/otel_instrumentation/
[3]: /ja/llm_observability/instrument/auto_instrumentation/
[4]: https://app.datadoghq.com/llm/traces
[5]: /ja/security/sensitive_data_scanner/
[6]: /ja/llm_observability/instrument/sdk/
[7]: https://github.com/open-telemetry/semantic-conventions-genai/blob/main/model/gen-ai/gen-ai-input-messages.json
[8]: /ja/llm_observability/instrument/otel_instrumentation/#media-in-messages