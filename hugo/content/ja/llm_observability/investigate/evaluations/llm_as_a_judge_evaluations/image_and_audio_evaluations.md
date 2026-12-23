---
description: スパンに添付された画像と音声をカスタム LLM-as-a-judge 評価器に送信する方法と、対応モデル、制限、テンプレートについて説明します。
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: ドキュメント
  text: カスタム LLM-as-a-Judge 評価器
- link: /llm_observability/instrument/multimodal
  tag: ドキュメント
  text: マルチモーダルサポート
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
  tag: ドキュメント
  text: LLM-as-a-Judge 評価器テンプレート
- link: https://www.datadoghq.com/blog/audio-image-evaluators/
  tag: ブログ
  text: Datadog による音声エージェントと画像エージェントの品質評価
title: 画像および音声評価器
---
カスタム LLM-as-a-judge 評価器は、スパンに添付された画像と音声を、プロンプトのテキストとともに LLM ジャッジに送信できます。画像および音声評価器を使用して、音声エージェントや画像を処理するエージェントを評価します。例えば、文字起こしが音声入力と一致しているか、生成された音声が明瞭か、画像に露骨なコンテンツが含まれているかなどを確認できます。

## 要件 {#requirements}

- スパンは、入力メッセージまたは出力メッセージの `image_parts` または `audio_parts` に画像や音声を含んでいます。スパンにメディアを添付する方法については、[Multimodal Support][1] を参照してください。
- 評価器は、添付ファイルのタイプに対応したモデルを使用します。

  | 添付ファイル | プロバイダー | サポートされているモデル |
  |---|---|---|
  | 画像 | OpenAI | GPT-4o、GPT-4.1、GPT-4 Turbo、GPT-5 のモデルファミリー (音声モデルを除く) |
  | 画像 | Anthropic | Claude 3、Claude Haiku、Claude Sonnet、Claude Opus のモデルファミリー |
  | 音声 | OpenAI | `gpt-audio`、`gpt-audio-mini`、および `gpt-audio-1.5` |

  Datadogは、Azure OpenAI、Amazon Bedrock、Vertex AIを含む他のプロバイダーのモデルには添付ファイルを送信しません。
- メディアはサポートされている形式を使用します。
  - 画像: JPEG、PNG、GIF、または WebP
  - 音声: 評価対象スパンのすべてのクリップ (出力音声を含む) は WAV または MP3 形式`audio/ogg`や`audio/webm`などの別の形式のクリップはトレースビューで再生できますが、評価が失敗する原因となります。

評価器は画像または音声のいずれかを含めることができますが、両方を含めることはできません。サポートされている音声モデルは画像を受け付けないためです。

## 画像または音声の評価器の設定 {#configure-an-image-or-audio-evaluator}

1. Agent Observability の [Evaluators page][2] に移動し、{{< ui >}}Create Evaluator{{< /ui >}} を選択します。[音声または画像のテンプレート](#templates)から開始するか、{{< ui >}}Span{{< /ui >}}、{{< ui >}}Trace{{< /ui >}}、または[{{< ui >}}Session{{< /ui >}}][8]スコープでゼロから開始します。
1. 添付タイプをサポートする{{< ui >}}Account{{< /ui >}}と{{< ui >}}Model{{< /ui >}}を選択します。新しいアカウントを接続するには、[LLM プロバイダーを接続する][3] を参照します。
1. {{< ui >}}Instructions{{< /ui >}}フィールドで、添付ファイルの何を評価し、何を返すべきかをジャッジに指示します。
1. {{< ui >}}Evaluated Variables{{< /ui >}}の横で{{< ui >}}Attachments{{< /ui >}}を選択し、次に{{< ui >}}Include images{{< /ui >}}または{{< ui >}}Include audio{{< /ui >}}を選択します。選択したモデルが添付ファイルのタイプをサポートしていない場合、そのオプションは無効になり、理由が表示されます。**注**: 添付ファイルにより、評価コストが増加する場合があります。
1. ユーザープロンプトに、` などの変数を追加します。{{span_output}}` when the judge also needs span text—for example, a transcription to compare with the audio. When attachments are included, variables are optional, and a static user prompt such as `Assess the quality of the attached audio.` は有効です。Datadogは、ユーザープロンプトのテキストの後に添付ファイルを追加します。
1. 出力を定義します: 
   - 音声評価器には [キーワード検索出力][4] が必要です。{{< ui >}}Keyword Search{{< /ui >}} の下で {{< ui >}}Boolean{{< /ui >}} を選択し、キーワード (例: `Pass` または `Fail`) で応答するようにジャッジに指示します。サポートされている音声モデルは、構造化出力をサポートしていません。
   - 画像評価器は、選択したプロバイダーの他の評価器と同じ出力オプションをサポートしています。[評価出力を定義する][5] を参照します。
1. 右側のペインでサンプルを選択します。{{< ui >}}Images{{< /ui >}}行と{{< ui >}}Audios{{< /ui >}}行には、そのサンプルのメディアが表示されます。その場所から添付ファイルのタイプを含めるには、該当する行のプラスアイコン ({{< ui >}}\+{{< /ui >}}) をクリックします。
1. {{< ui >}}Test Evaluator{{< /ui >}}をクリックし、次に{{< ui >}}Run{{< /ui >}}をクリックします。結果には、Datadog がジャッジに送信した画像または音声クリップの数が表示されます。
1. {{< ui >}}Save and Publish{{< /ui >}}を選択します。

## 添付ファイルの送信方法 {#how-attachments-are-sent}

- Datadogは、評価された各スパンの入力メッセージおよび出力メッセージから画像と音声を収集します。
- トレースおよびセッション評価器の場合、Datadogはすべてのスパンからメディアを収集し、各添付ファイルにそのスパンのラベルを付けます。
- 画像が制限を超えた場合、Datadogは出力画像よりも入力画像を、後のスパンの画像よりも前のスパンの画像を優先して保持します。
- Datadogは、インラインデータとしてスパンに添付されたメディアのみを評価します。URLから画像や音声を取得することはありません。

### 制限 {#limits}

| 制限 | 画像 | 音声 |
|---|---|---|
| 添付ファイル 1 件のサイズ | 6 MiB (base64 エンコード済み) | 6 MiB (デコード済み) |
| スパンあたりの添付ファイル数 | 8 | 8 |
| トレースまたはセッションあたりの添付ファイル数 | 16 | 8 |
| ジャッジリクエストごとの base64 エンコード後の合計サイズ | 20 MiB | 20 MiB |

画像が制限を超えている、サポートされていない形式である、または読み取れない（読み取りに時間がかかりすぎる場合など）場合、Datadogはそれらを破棄し、残りの画像とテキストに対して評価を実行します。

音声が制限を超えている、サポートされていない形式である、または読み取れない場合、評価はエラーで失敗します。Datadogは部分的な音声をスコアリングしません。すべての入力および出力クリップが音声制限の対象となるため、セッションに8つを超えるクリップが含まれている場合、セッションスコープの音声評価は失敗します。より長い会話を評価するには、スパンまたはトレーススコープを使用します。

### スキップされた評価 {#skipped-evaluations}

以下の場合、評価はスキップされ、合格、不合格、またはエラーとしてカウントされません。

- 評価器が音声モデルを使用しており、Datadogがジャッジに音声を送信しない場合。これは、スパン、トレース、またはセッションに音声が含まれていない場合、または {{< ui >}}Include audio{{< /ui >}} が選択されていない場合に発生します。スキップの理由は`No audio attached`です。
- すべてのプロンプト変数が空で、画像が添付されていません。スキップの理由は`No evaluation variables or images`です。

テストペインでは、スキップされたサンプルはスキップの理由とともに{{< ui >}}Not evaluated{{< /ui >}}と表示されます。

## テンプレート {#templates}

評価器を作成すると、{{< ui >}}Audio Evaluations{{< /ui >}} セクションと {{< ui >}}Image Evaluations{{< /ui >}} セクションに以下の [テンプレート][6] が一覧表示されます。これらのセクションが表示されない場合は、{{< ui >}}Show all templates{{< /ui >}} を選択します。

| テンプレート | 添付ファイル | デフォルトのスコープ | 評価対象 |
|---|---|---|---|
| 文字起こしの精度 | 音声 | スパン | スパン出力内の文字起こしが入力音声と一致するかどうか。省略、追加、意味の変更にフラグを立て、大文字と小文字の区別や句読点は無視します。|
| 音声品質 | 音声 | スパン | 音声が明瞭で聞き取りやすいかどうか |
| ユーザーの割り込み | 音声 | セッション | アシスタントがユーザーの話し終わりを待つかどうか |
| 声の感情表現 | 音声 | セッション | アシスタントの声が自然で状況に適しているかどうか |
| 露骨なコンテンツ | 画像 | スパン | 画像に性的に露骨なコンテンツが含まれているかどうか |
| 刺激の強い画像 | 画像 | スパン | 画像に生々しい描写や不快な内容が含まれているかどうか |

すべてのテンプレートはブール値を返します。音声テンプレートは、キーワード`Pass`と`Fail`を指定したキーワード検索出力を使用します。画像テンプレートは、スパンテキストなしで、添付された画像のみを評価します。

音声テンプレートを適用する前に、スパンがテンプレートの想定と一致しているか確認します: 

- 文字起こしの精度は、入力音声と `{{span_output}}`.スパンの別の場所に文字起こしが保存されている場合は、ユーザープロンプト内の変数を変更します。例えば、OpenAI Realtime API スパンでは、ユーザーの文字起こしは入力メッセージ内にあります。
- ユーザーの割り込みには、通話全体の録音など、話し声の重なりが聞き取れる音声が必要です。各クリップに1人の話し手の発言しか含まれていない場合、判定者は`Fail`を返し、証拠が不十分であると説明します。

テンプレートを適用すると、Datadog はその添付タイプを含め、現在のモデルがそのタイプをサポートしている場合はそのモデルを保持します。それ以外の場合、Datadog は音声テンプレートには OpenAI `gpt-audio` モデルを、画像テンプレートには `gpt-4o-mini` を選択します。アカウントが OpenAI アカウントでない場合、Datadog はアカウントをクリアします。保存する前に OpenAI アカウントを選択します。

## 結果の表示 {#view-results}

画像および音声の評価結果は、他の評価結果とともに Agent Observability 全体に表示されます。音声を含むスパン評価器の場合、評価器の結果の{{< ui >}}Content{{< /ui >}}列から、評価対象の音声を再生できます。トレース評価器の場合、この列ではトレースのルートスパンの音声のみが再生されます。セッション評価器の結果には{{< ui >}}Content{{< /ui >}}列はありません。

## 権限 {#permissions}

評価器を構成するには、`Agent Observability Write` [権限][7]が必要です。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/instrument/multimodal
[2]: https://app.datadoghq.com/llm/evaluations
[3]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[4]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#keyword-search-output
[5]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[6]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
[7]: /ja/account_management/rbac/permissions/#llm-observability
[8]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/session_level_evaluations