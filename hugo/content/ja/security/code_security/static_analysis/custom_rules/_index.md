---
algolia:
  tags:
  - static analysis
  - datadog static analysis
  - code quality
  - SAST
  - custom rule
description: コードのセキュリティと品質をチェックするための静的解析カスタムルールを作成します。
is_beta: false
title: 静的コード解析（SAST）カスタムルール
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
    コードセキュリティは、次の {{< region-param key="dd_site_name" >}} サイトでは利用できません。
</div>
{{% /site-region %}}




[Datadog Static Code Analysis][1]を使用すると、静的解析ルールをカスタムルールとして定義できます。これらのカスタムルールは、組織内で共有できます。

## ルールの構成{#rule-organization}

SASTルールは、ルールセットにまとめられています。ルールセットは、ルールの集合体です。ルールセット内でのルールの構成方法
には制約はありません。例えば、言語別にルールセットを設けるユーザーもいれば、カテゴリ別に設けるユーザーもいるでしょう。

ルールセットには、英数字とハイフン（`-`）のみを使用した一意の名前を付ける必要があります。有効なルールセット名の例は、
`python-security`、`cobra-team-checks`、または`my-company-security-checks`です。

## VS Code 拡張機能でのルール作成{#write-rules-with-the-vs-code-extension}

[Datadog VS Code Extension][6]には、カスタムルールを対話的に作成およびテストするためのDDSAルールエディタが含まれています。

{{< img src="security/code_security/static_analysis/rule-editor-vscode.mp4" alt="VS CodeでのDDSAルールエディタ" video=true style="width:100%;" >}}

### 前提条件{#prerequisites}

VS Code マーケットプレイスから [Datadog VS Code Extension][6] をインストールし、最新の状態に保ちます。

### エディターの起動{#open-the-editor}

**新しいルールを作成するには**、コマンドパレット ({{< ui >}}Cmd+Shift+P{{< /ui >}} / {{< ui >}}Ctrl+Shift+P{{< /ui >}}) を開いて以下を実行します: 

```
Datadog: New DDSA Rule
```

**既存のルールを編集するには**、エクスプローラーで任意の`.yaml`ルールファイルを右クリックし、{{< ui >}}Datadog Code Security{{< /ui >}} > {{< ui >}}Open in DDSA Rule Editor{{< /ui >}}を選択します。

[テンプレートリポジトリ](#manage-rules-with-the-template-repository)には、一致するルールYAMLファイルをエディターで自動的に開く`.ddsainclude`ファイルが含まれています。

### エディターパネル{#editor-panels}

エディターには 4 つのパネルがあります: 

| パネル| 説明|
|-------|-------------|
| 左上| Tree-sitterクエリ|
| 右上| コードサンプルとスキャン結果|
| Bottom-left | JavaScript rule logic |
| 右下| ASTビューアーとコンソール出力|

### ルールのテスト{#test-your-rule}

記述中、コードサンプルパネルに違反がリアルタイムで波線として表示されます。ルールをディレクトリ全体に対して実行するには、右上のパネルにある {{< ui >}}Scan results{{< /ui >}} タブに切り替えます。

### ルールメタデータ{#rule-metadata}

折りたたみ可能なサイドバーを使用すると、エクスポート前に名前、説明、カテゴリ、重大度、言語などのルールメタデータを設定できます。

### ルールの保存{#save-your-rule}

- **Cmd/Ctrl+S**: 現在のファイルに保存
- **Shift+Cmd/Ctrl+S**: 新しいファイルとして保存
- **エクスポートボタン**: 必須フィールドを検証し、YAMLファイルとして保存します

## テンプレートリポジトリでのルール管理{#manage-rules-with-the-template-repository}

Datadogでカスタムルールを管理する代わりに、[datadog-custom-rules-template][5] GitHubリポジトリを使用すると、Gitベースのワークフローでカスタムルールをコードとして管理できます。これは [VS Code 拡張機能](#write-rules-with-the-vs-code-extension)と連携し、拡張機能でルールを作成してテストした後、`main` にプッシュすると Datadog に自動的に同期されます。

### 開始手順{#get-started}

1. [datadog-custom-rules-template][5]リポジトリで**Use this template**をクリックして、独自のコピーを作成します。
2. Datadogの認証情報をGitHubシークレットとして追加します。[認証](#authentication)を参照します。
3. `rulesets/my-custom-rules/`の名前を変更するか、`rulesets/`の下に新しいルールセットディレクトリを追加します。
4. `main`にプッシュします。GitHub Actionがルールを自動的にアップロードします。

### 認証{#authentication}

1. GitHubリポジトリで、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Secrets and variables{{< /ui >}} > {{< ui >}}Actions{{< /ui >}}に移動します。
2. 3つのシークレットを追加します。
   - `DD_API_KEY` — Datadog APIキー
   - `DD_APP_KEY` — Datadogアプリケーションキー
   - `DD_SITE` — [Datadog サイト][7]のホスト名 (例: `datadoghq.com`、`datadoghq.eu`、または `us3.datadoghq.com`)

### 同期の仕組み {#how-sync-works}

`main`へのプッシュごとに、GitHub Actionが `upload.py` を実行し、以下の処理を行います。
- **作成** リポジトリに新しく追加されたルールセットとルールを作成します。
- **更新** コンテンツが変更されたルールセットとルールを更新します。
- **削除** リポジトリから削除されたルールセットとルールを削除します。

変更されたルールのみが API 呼び出しをトリガーし、変更されていないルールはスキップされます。

手動で同期を実行するには、GitHubリポジトリにログインし、{{< ui >}}Actions{{< /ui >}}タブに移動して、{{< ui >}}Upload Custom Rules{{< /ui >}}を選択し、{{< ui >}}Run workflow{{< /ui >}}をクリックします。

### ルールファイル形式{#rule-file-format}

各ルールセットディレクトリには、`ruleset.yaml`と、ルールごとの個別の`.yaml`ファイルが含まれています。

**`ruleset.yaml`**

```yaml
name: my-org-custom-rules
short_description: One-line summary
description: Longer description of what this ruleset covers.
```

**ルールファイル**

```yaml
name: your-rule-name
short_description: One-line summary
description: Detailed description.
category: BEST_PRACTICES     # SECURITY | BEST_PRACTICES | CODE_STYLE | ERROR_PRONE | PERFORMANCE
severity: ERROR              # ERROR | WARNING | NOTICE | INFO
language: JAVASCRIPT
tree_sitter_query: <TREE_SITTER_QUERY>    # See Anatomy of a custom rule
code: |-                                  # See Anatomy of a custom rule
  function visit(node, filename, code) { <RULE_LOGIC> }
tests: []
is_published: false          # Set to true when the rule is ready for scans
```

## カスタムルールの構造{#anatomy-of-a-custom-rule}

カスタムルールは、主に3つのコンポーネントで構成されています。
 - **tree-sitterクエリ**は、チェックするAST要素をキャプチャします。
 - **JavaScriptコード**は、AST要素を処理し、違反を報告します。
 - **テストコード**は、ルールをテストするためのものです。

### Tree-sitterクエリ{#tree-sitter-query}

カスタムルールは、[tree-sitter クエリ][3]を使用してコードの抽象構文木 (AST) をクエリし、分析対象の要素を取得します。ASTの要素は、`@`演算子を使用してクエリによってキャプチャされます。

tree-sitterクエリからキャプチャされたすべてのノードは、JavaScriptコードに注入され、さらに処理されて
違反を生成します。

### JavaScript code {#javascript-code}

JavaScriptコードは、`visit`関数で定義されます。この関数は、tree-sitterクエリが一致するたびにトリガーされます。
tree-sitterクエリが関数呼び出しをキャプチャし、分析対象のコードに10個の関数呼び出しが含まれている場合、`visit`関数は10回呼び出され、各呼び出しには対応する関数呼び出しのキャプチャが渡されます。

`visit`関数には`visit(node, path, code)`というシグネチャがあります。
 - `node`は、マッチング対象のtree-sitterコンテキストです。
 - `path`は分析対象のパスです（パスやファイル名に基づいて違反をフィルタリングするのに便利です）。
 - `code`は分析対象のコードです。

キャプチャされたノードを取得するには、`visit`関数の第1引数の`captures`属性を使用します。例えば、以下のコードはtree-sitterクエリから`functionName`を取得します。各要素には以下の属性が含まれます。

 - `cstType`: ノードのtree-sitter型。
 - `start`: ノードの開始位置。この位置には`line`属性と`col`属性が含まれます。
 - `end`: ノードの終了位置。この位置には`line`属性と`col`属性が含まれます。
 - `text`: ノードの内容。

<div class="alert alert-danger"><code>line</code> および <code>col</code> 属性は 1 から始まります。結果で <code>line</code> または <code>col</code> が 0 に設定されている場合、その結果は無視されます。</div>

```javascript
function visit(node, filename, code) {
  const functionNameNode = node.captures["functionName"];
  console.log("cst type");
  console.log(functionNameNode.cstType);
  console.log("start line");
  console.log(functionNameNode.start.line);
}
```

アナライザーには、ルール作成を支援するいくつかのヘルパー関数が含まれています。
 - `buildError(startLine, startCol, endLine, endCol, message)` はエラーを構築します。
 - `addError(error)` はエラーを報告します。
 - `ddsa.getParent(node)` は、指定されたノードの親を返し、ノードがルートノードの場合は `undefined` を返します。
 - `ddsa.getChildren(node)` は、指定されたノードの子の配列を返し、ノードがリーフノードの場合は空の配列を返します。

### ルールの例 {#rule-examples}

Datadog のデフォルトルールはすべて、[Code Security][4] で利用できます。それらを簡単に分析してコピーし、独自のカスタムルールを作成できます。


[1]: https://app.datadoghq.com/ci/code-analysis
[2]: https://tree-sitter.github.io/
[3]: https://tree-sitter.github.io/tree-sitter/using-parsers/queries/index.html
[4]: https://app.datadoghq.com/ci/code-analysis/static-analysis/default-rulesets
[5]: https://github.com/DataDog/datadog-custom-rules-template
[6]: https://marketplace.visualstudio.com/items?itemName=Datadog.datadog-vscode
[7]: /ja/getting_started/site/