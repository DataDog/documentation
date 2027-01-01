---
aliases:
- /ja/llm_observability/playground/
description: Agent Observability Playground を使用して、接続済みの任意のモデルプロバイダーに対してプロンプトを対話的にテストし、ブラウザベースのインターフェースから評価器を使用してオフライン実験を実行します。
further_reading:
- link: /llm_observability/improve/offline_experiments
  tag: ドキュメント
  text: Agent Observability オフライン実験
- link: /llm_observability/improve/datasets
  tag: ドキュメント
  text: データセット
- link: /llm_observability/guide/analyzing_experiment_results
  tag: ドキュメント
  text: オフライン実験結果の分析
title: Playground
---
[Playground][1] は、LLM プロンプトをテストおよび評価するためのブラウザベースのインターフェースです。コードを書くことなく、任意の入力でプロンプトを任意の接続済みモデルプロバイダーに対してテストしたり、データセットを読み込んで評価器を設定し、結果をプレビューして、構成を再現可能な実験として保存したりできます。

Playground は 2 つのフローをサポートしています。
- **[任意の入力でプロンプトをテストする](#test-a-prompt-with-arbitrary-input)**: カスタム入力値を使用して単一のプロンプトを送信し、モデルの応答を検査します。
- **[Playground から実験を実行する](#run-an-experiment-from-the-playground)**: データセット全体でプロンプトを実行し、評価器で各行を採点して、その結果を [実験][2] として保存します。

## 前提条件 {#prerequisites}

Playground を使用する前に、[{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][3] で少なくとも 1 つのモデルプロバイダー統合を接続します。

サポートされているプロバイダー:
- OpenAI
- Anthropic
- Azure OpenAI
- Amazon Bedrock
- Vertex AI
- Baseten
- Fireworks AI
- Together AI
- Custom Provider

## 任意の入力でプロンプトをテストする {#test-a-prompt-with-arbitrary-input}

{{< img src="llm_observability/playground/playground-arbitrary-input.png" alt="{{category}} および {{approach}} 変数プレースホルダーを含むユーザーメッセージと、出力パネルのモデル応答を表示する Agent Observability Playground。" style="width:100%;" >}}

[Prompts](プロンプト) モードを使用して、固定された入力セットでプロンプトを繰り返し調整します。

1. [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Playground{{< /ui >}}][1] に移動します。
1. メッセージエディタでシステムプロンプトとユーザープロンプトを作成します。入力をパラメータ化するには、任意のメッセージで `{{variable_name}}` を使用します。
1. 上部バーを使用して{{< ui >}}Model configuration{{< /ui >}}パネルを開きます。
1. 設定パネルで、{{< ui >}}Provider{{< /ui >}}、{{< ui >}}Account{{< /ui >}}、{{< ui >}}Model{{< /ui >}} を選択します。
1. (オプション) {{< ui >}}Edit Response Structure{{< /ui >}} をクリックして、モデルに構造化出力を要求します。
1. (オプション) {{< ui >}}Model Parameters{{< /ui >}} をクリックして、モデルのパラメータを指定します。
1. (オプション) {{< ui >}}Tools{{< /ui >}} の横にある {{< ui >}}Add New{{< /ui >}} をクリックして、JSON 関数スキーマ形式でツール定義を追加します。提供されている例 (Weather、Web Search、Email、Stock Price) を出発点として使用します。
1. ユーザープロンプトとシステムプロンプトで定義したパラメータを置き換えるために、{{< ui >}}Variables{{< /ui >}} セクションの各変数に値を入力できます。
1. {{< ui >}}Done{{< /ui >}} をクリックして設定を保存し、モーダルを閉じます。
1. {{< ui >}}Run{{< /ui >}} をクリックしてプロンプトを送信し、モデルの応答を表示します。

メッセージ、変数の値、またはモデル設定を編集し、{{< ui >}}Run{{< /ui >}} を再度クリックして調整を続けます。

## Playground から実験を実行 {#run-an-experiment-from-the-playground}

{{< img src="llm_observability/playground/playground-experiment-preview.png" alt="実験モードの Agent Observability Playground で、すべてのステップが完了し、[Save and Run as experiment](保存して実験として実行) が有効になっています。Experiment Preview テーブルには OUTPUT、EVAL_EXPECTED_OUTPUT、INPUT、EXPECTEDOUTPUT の各列が表示され、各行には [PASS](合格) または [FAIL](不合格) のバッジが付き、「20 件中 6 件が合格」と記載されたサマリーバナーが表示されます。" style="width:100%;" >}}

[Offline Experiments](オフライン実験) モードを使用して、データセット全体でプロンプトをテストし、評価器で結果を採点し、構成を再現可能な実験として保存します。

### プロンプトの構成 {#configure-your-prompt}

プロンプトを作成する際は、`{{variable_name}}` placeholders where dataset values will be substituted. Use dot notation to reference nested dataset fields—for example, `{{input.question}}` to reference a field named `question` をレコードの入力セクションで使用します。

### 1. データセットの追加 {#1-add-a-dataset}

プロジェクトからデータセットを選択します。データセットは、Playground がプロンプトを実行する対象となるレコードを提供します。

データセットを作成するには、[Datasets][4] を参照します。

### 2. 変数の追加 {#2-add-variables}

データセットの列を、プロンプトで使用可能なセクションにマッピングします。

| セクション | 説明 |
|---------|-------------|
| {{< ui >}}Input{{< /ui >}} | 各レコードの入力セクションにある列で、`{{input.*}}` variables. If the input value is a JSON object, its top-level keys are exposed as individual variables (for example, `{{input.question}}` and `{{input.category}}`). If the input value is a plain string or number, the whole field is available as `{{input}}`. |
| {{< ui >}}Expected Output{{< /ui >}} | モデルの出力を採点するために評価器が使用する正解値。値が JSON オブジェクトの場合、最上位のキーを個別に使用できます (例: `{{expected_output.answer}}`). Available as `{{expected_output}}` for plain values. |
| {{< ui >}}Metadata{{< /ui >}} | 追加のコンテキスト列。JSON オブジェクトの最上位のキーは、`{{metadata.*}}` 変数として使用できます。|

{{< ui >}}Use this dataset{{< /ui >}} をクリックしてプレビュー段階に進みます。

<div class="alert alert-warning">変数がデータセット内に存在しないパスを参照している場合、たとえば<code>{{question}}</code> の代わりに <code>{{input.question}}</code>—モデルはリテラルテンプレート文字列を受け取ります。プロンプトに戻り、上の表に示されている列と一致するように変数パスを修正します。</div>

### 3. 評価器を追加 {#3-add-evaluators}

評価器は、プレビュー実行後に各行をスコアリングします。ツールバーの {{< ui >}}Add Evaluators{{< /ui >}} をクリックして、評価器設定モーダルを開きます。

Playground は {{< ui >}}String Check{{< /ui >}} 評価器をサポートしています。複数の評価器を追加して、1回の実行で出力のさまざまな側面をスコアリングします。

{{% collapse-content title="文字列チェック評価器のオプション" level="h4" expanded=false %}}

| フィールド | 説明 |
|-------|-------------|
| {{< ui >}}Operator{{< /ui >}} | 適用する比較：`equals`、`not equals`、または`contains`。|
| {{< ui >}}Case sensitive{{< /ui >}} | 有効にすると、比較で大文字と小文字が区別されます。|
| {{< ui >}}Strip whitespace{{< /ui >}} | 有効にすると、比較の前に先頭と末尾の空白がトリミングされます。|
| {{< ui >}}Left operand{{< /ui >}} | 評価する値。デフォルトはモデル出力 (`output`) です。|
| {{< ui >}}Right operand{{< /ui >}} | 比較対象の値。デフォルトは期待される出力です。ネストされたフィールドのドット表記をサポートしています。|
| {{< ui >}}Name{{< /ui >}} | 結果テーブルの列ヘッダーとして表示されるエイリアス。|

{{% /collapse-content %}}

### 4. プレビューを実行する {#4-run-a-preview}

{{< ui >}}Run Preview{{< /ui >}} をクリックすると、最大 20 件のデータセットレコードに対してプロンプトが実行されます。

プレビュー完了後:
- 各行には、各評価器の {{< ui >}}PASS{{< /ui >}} または {{< ui >}}FAIL{{< /ui >}} バッジが表示されます。
- 列ヘッダーには、合格および不合格の合計数が表示されます。
- 概要バナーに全体の結果が表示されます。

{{< ui >}}FAIL{{< /ui >}} バッジをクリックすると、実際の出力、演算子、期待値、コンテキストヒントを示すポップオーバーが開きます。例えば、出力に期待値が部分文字列として含まれているために `equals` チェックが失敗した場合、ポップオーバーには `contains` への切り替えが提案されます。

### プロンプトと評価設定を繰り返し調整する {#iterate-on-prompt-and-evaluator-configuration}

{{< img src="llm_observability/playground/playground-stale-preview.png" alt="プロンプト編集後に古いプレビュー状態が表示されているAgent Observability Playground。警告バナーには、「前回のプレビュー以降にプロンプトまたは設定が変更されました。データセット全体を実行する前に、プレビューを再実行してください」と表示され、[Re-run Preview](プレビューを再実行) ボタンが付いています。結果テーブルには、前回の実行時の [PASS] および [FAIL] バッジが表示されます。" style="width:100%;" >}}

結果を確認した後、プロンプトまたは評価設定を編集してスコアを改善します。編集を行うと、プレビュー結果は古いものとしてマークされます。{{< ui >}}Re-run Preview{{< /ui >}}をクリックして、更新された設定で再実行します。

一般的な反復パターン: 
- ほとんどの行が `equals` で失敗する場合は、`contains` と大文字と小文字を区別しない比較のどちらがタスクに適しているかを確認します。
- 変数値が出力にリテラルとして表示される場合 (例: `{{input.question}}`)、プロンプト内の変数パスを修正します。
- プロンプトの文言を調整し、再実行して合格率への影響を確認します。

### 5. 実験を保存 {#5-save-the-experiment}

プレビュー結果が期待通りになったら、上部のツールバーにある {{< ui >}}Save & Run as experiment{{< /ui >}} をクリックして、データセット全体で実行します。

ダイアログで: 

1. {{< ui >}}Experiment name{{< /ui >}} を入力します。
1. {{< ui >}}Project{{< /ui >}} を選択します。
1. {{< ui >}}Save{{< /ui >}} をクリックします。

実験は、20 レコードのプレビューサンプルだけでなく、データセット内のすべてのレコードに対して実行されます。完了したら、[{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Offline Experiments{{< /ui >}}][2] で結果を確認します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/playground
[2]: https://app.datadoghq.com/llm/testing/experiments
[3]: https://app.datadoghq.com/llm/settings/integrations
[4]: /ja/llm_observability/improve/datasets