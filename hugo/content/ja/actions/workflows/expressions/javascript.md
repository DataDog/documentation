---
code_lang: javascript
code_lang_weight: 10
description: App Builder における JavaScript 式の機能と制限
title: JavaScript Expressions
type: multi-code-lang
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation は、選択した Datadog サイトでプレビュー版として提供されています({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

JavaScript (JS) は、インライン式を使用するか、専用の JS {{< ui >}}Function{{< /ui >}} および {{< ui >}}Expression{{< /ui >}} アクションを通じて、ワークフロー内で利用できます。

## インライン JavaScript 式 {#inline-javascript-expressions}

JS 式をワークフローのステップ内で直接使用することで、専用の JS ステップを含めることなく、幅広いデータ変換を実行できます。

ワークフローでインライン式を使用するには、式を `${}` で囲みます。例えば、文字列 ID (`Trigger.stringId`) を整数に変換するには、`${ parseInt(Trigger.stringId) }` を使用します。

[Lodash][1] のユーティリティライブラリは、インライン式で使用できます。Lodash のアンダースコアプレフィックス (`_`) は省略可能です。例えば、`${ _.toNumber("1") }` と `${ toNumber("1") }` はどちらも有効なインライン式です。

### 例{#examples}

#### タイムスタンプの取得 {#retrieve-a-timestamp}

次の例では、{{< ui >}}Get hosts total{{< /ui >}} ステップ内で Lodash の `now()` 関数を使用して、過去 1 分間のホスト数を取得します。

このアクションでは、{{< ui >}}From{{< /ui >}} フィールドで次のインライン式を使用します。

```js
${ Math.floor(now() / 1000) - 60 }
```

{{< img src="/actions/workflows/expressions/javascript/timestamp.png" alt="now() Lodash 関数を使用したインライン式" style="width:90%;" >}}

#### 値のインクリメント {#increment-a-value}

次の例では、{{< ui >}}Set desired capacity{{< /ui >}} ステップ内の希望する容量を 1 増やします。

このアクションでは、{{< ui >}}Desired capacity{{< /ui >}} フィールドで次のインライン式を使用します。

```js
${ Steps.Describe_auto_scaling_group.autoScalingGroup.DesiredCapacity + 1 }
```

{{< img src="/actions/workflows/expressions/javascript/increment.png" alt="希望する容量を 1 増やすインライン式" style="width:90%;" >}}

## JavaScript expression actions {#javascript-expression-actions}

[[Expression](#expression-step)] および [[Function](#function-step)] アクションは、JavaScript を使用してワークフロー内でカスタムデータ変換を実行します。ワークフロー内で利用可能なコンテキスト変数の値を、`$.Steps.<step_name>.<variable>` という構文を使用して JavaScript 式や関数の入力として使用します。

これらのアクションによって返されたデータは、ワークフローの以降のステップで参照できます。

アンダースコア (`_`) を使用すると、式や関数ステップで [Lodash][1] を利用できます。例えば、HTTP リクエストステップ (`Make_request`) の HTTP リクエストステータス変数 (`status`) を参照するには、次のコンテキスト変数を使用します。

```
$.Steps.Make_request.status
```

また、`Array_function` によって返された配列に `Bits` という名前が含まれているかどうかを判断するには、次の構文で `_.includes` Lodash 関数を適用します。

```
_.includes($.Steps.Array_function.data, "Bits")
```
### 関数ステップ{#function-step}

関数アクションでは、変数の割り当てや、複数の式を必要とする複雑なデータ変換が可能です。

関数アクションを追加するには: 
- 新しいワークフローで、{{< ui >}}Add step{{< /ui >}}をクリックし、`function`を検索します。{{< ui >}}Function{{< /ui >}}アクションを選択して、ワークフローに追加します。
- 既存のワークフローで、{{< ui >}}\+{{< /ui >}}をクリックし、`function`を検索します。{{< ui >}}Function{{< /ui >}}アクションを選択して、ワークフローに追加します。

#### AI を使用した関数ステップの作成 {#write-function-steps-with-ai}

Bits AI を使用して、{{< ui >}}Function{{< /ui >}} ステップの JavaScript の作成を支援できます。この機能を使用するには、以下の手順を実行します。

1. {{< ui >}}Function{{< /ui >}} ステップをワークフローに追加します。
1. {{< ui >}}General{{< /ui >}} の {{< ui >}}Script{{< /ui >}} フィールドで、{{< ui >}}<i class="icon-bits-ai"></i> Write with Bits AI{{< /ui >}} をクリックします。
1. {{< ui >}}Describe your transformation script{{< /ui >}} フィールドに、スクリプトで実行したい内容の説明を入力します。上矢印 ({{< ui >}}↑{{< /ui >}}) をクリックして、説明を送信します。
1. {{< ui >}}Replace script{{< /ui >}}、{{< ui >}}Insert in script{{< /ui >}}、または {{< ui >}}Copy to clipboard{{< /ui >}} のオプションを選択します。
1. スクリプトを確認し、必要に応じて目的に合わせて変更します。

### 式ステップ{#expression-step}

ほとんどの場合、専用の式ステップではなく、インライン式を使用します。式アクションでは、1 行のコードを受け付けます。例えば、`[1, 2, 3].filter(x => x < 3)` です。式では変数代入は使用できません。

式アクションを追加するには: 
- 新しいワークフローで、{{< ui >}}Add step{{< /ui >}}をクリックし、`expression`を検索します。{{< ui >}}Expression{{< /ui >}}アクションを選択して、ワークフローに追加します。
- 既存のワークフローで、{{< ui >}}\+{{< /ui >}}をクリックし、`expression`を検索します。{{< ui >}}Expression{{< /ui >}}アクションを選択して、ワークフローに追加します。

式ステップでは、実行時に利用可能なすべての変数の _コピー_ が使用されます。ステップ内で変数を変更しても、ステップ外の変数の値には影響しません。式の計算結果を変数に代入するには、[変数とパラメータ][2] を参照します。

## 式と関数のテスト {#test-expressions-and-functions}

前のステップを実行せずに [ワークフローのステップをテスト][3] するには、テストダイアログの {{< ui >}}Resolve variables{{< /ui >}} の下にサンプル出力を入力します。式または関数内の変数参照は変更しないでください。

例えば、次の式をテストする場合: 

```js
_.includes($.Steps.Array_function.data, "Bits")
```

{{< ui >}}Resolve variables{{< /ui >}} の下に、`$.Steps.Array_function` のサンプル出力を入力します: 

```json
{"data": ["Bits", "Logs"]}
```

{{< ui >}}Test{{< /ui >}} をクリックします。その式は `true` を返します。`false` のケースをテストするには、サンプル出力を次のように変更します: 

```json
{"data": ["Logs"]}
```

[1]: https://lodash.com/
[2]: /ja/actions/workflows/variables/
[3]: /ja/actions/workflows/test_and_debug/#test-a-step