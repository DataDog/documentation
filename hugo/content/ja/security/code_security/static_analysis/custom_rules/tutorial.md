---
description: Datadog でカスタムルールを定義する方法を学びます。
title: 静的コード解析カスタムルール作成チュートリアル
---
このチュートリアルでは、コードをチェックするためのカスタムルールの作成方法を説明します。このチュートリアルでは、`foo` という関数への Python の関数呼び出しに `bar` という引数が含まれるかどうかをチェックする、非常にシンプルなルールを使用します。

検出したいサンプルコードは以下の通りです。

```python
foo(bar)
```


## ステップ 1: ルールセットの作成 {#step-1-create-a-ruleset}

[カスタムルールセット][1]に移動し、`tutorial` という名前の新しいルールセットを作成します。

{{< img src="/security/code_security/custom_rule_tutorial_ruleset.png" alt="ルールセットの作成完了" style="width:100%;" >}}

## ステップ 2: ルールの作成 {#step-2-create-a-rule}

`tutorial-rule` という名前のルールを作成します。言語として `Python` を選択します。

### ステップ 2.1: 例を使用したルールのテスト {#step-21-test-the-rule-with-an-example}

ルールをテストするためのコード例を追加します。ルール (tree-sitter キャプチャ
またはテストコード) を変更または更新するたびに、Datadog はコードに対してルールを実行し、フィードバックを提供します。

ファイル名 `test.py` を入力し、以下のコードを追加します。

```python
foo(bar)
foo(baz)
```

### ステップ 2.2: tree-sitter クエリの作成 {#step-22-write-a-tree-sitter-query}

コード内でキャプチャするノードを定義する [tree-sitter クエリ][2]を作成します。現在の例では、
関数名が `foo` で、引数のいずれかが `bar` である関数呼び出しをキャプチャすることが目標です。

tree-sitter クエリを以下に示します。これには 3 つのキャプチャがあります。
 - `funcName` は関数名をキャプチャし、述語を実行してその名前を確認します。
 - `arg` は引数名をキャプチャします。
 - `func` はすべての引数を含む関数呼び出しをキャプチャします。これはコード内の違反を報告するために使用されます。

```
(call
    function: (identifier) @funcName
    arguments: (argument_list
        (identifier) @arg
    )
    (#eq? @funcName "foo")
    (#eq? @arg "bar")
)@func
```

### Step 2.3: Write JavaScript rule code {#step-23-write-javascript-rule-code}

違反を報告するための JavaScript コードを記述します。このコードはまずキャプチャ (`func` と `funcName`) を取得し、次に関数名が `foo` と異なるかどうかを確認して、異なる場合は処理を終了します。最後に、違反を報告します。

この違反はルールに設定された重大度とカテゴリを使用するため、`buildError` はそれらを引数として受け取りません。

```javascript
function visit(query, filename, code) {
  // Get the func captures so that we can know the line/col where to put a violation
  const func = query.captures["func"];

  // Get the funcname to later get the name of the function
  const funcNameNode = query.captures["funcName"];

  // Check if the name of the function is not foo. This is already done in the tree-sitter query
  // and here only to show how to use getCodeForNode
  const funcNameFromCode = getCodeForNode(funcNameNode, code);
  if (funcNameFromCode !== "foo") {
    return;
  }

  // Report a violation
  addError(
    buildError(
      func.start.line, func.start.col,
      func.end.line, func.end.col,
      "do not use bar as argument"
    )
  )
}
```


{{< img src="/security/code_security/custom_rule_tutorial_rule_created.png" alt="ルールの作成完了" style="width:100%;" >}}


## ステップ 3: ルールの使用 {#step-3-use-the-rule}

ルールを使用するには、次のいずれかを行います。
 - ルールセットを含む `code-security.datadog.yaml` ファイルをリポジトリのルートに作成します。
 - 組織全体またはリポジトリレベルの設定として、[設定][3]にルールを追加します。


このルールセットのみを使用し、他のルールセットは使用しない場合の有効な設定は、以下のようになります。この設定では、AI-native SAST ルールセットを含むすべてのデフォルトルールセットを意図的に無効にします。

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - tutorial
```

{{< img src="/security/code_security/custom_rule_tutorial_configuration2.png" alt="カスタムルールを含む設定" style="width:100%;" >}}

[1]: https://app.datadoghq.com/ci/code-analysis/static-analysis/custom-rulesets
[2]: https://tree-sitter.github.io/tree-sitter/using-parsers/queries/index.html
[3]: https://app.datadoghq.com/security/configuration/code-security/settings