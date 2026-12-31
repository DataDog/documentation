---
aliases:
- /ja/security_platform/cloud_security_management/guide/writing_rego_rules/
further_reading:
- link: /security/default_rules
  tag: ドキュメント
  text: デフォルトの Posture Management クラウド設定検出ルールを探索する
- link: /security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: ガイド
  text: フレームワークと業界のベンチマークについて学ぶ
is_beta: true
title: Rego を使用したカスタムルールの作成
---
## 概要 {#overview}

Open Policy Agent (OPA) は、クラウドのセキュリティポスチャを判断するための汎用的なリソース検査機能を備えたオープンソースのポリシー言語である [Rego][1] を提供しています。Datadog では、Rego を使用してカスタムルールを作成し、インフラストラクチャーのセキュリティを制御できます。

## テンプレートモジュール {#the-template-module}

ルールの定義は、[モジュール][3] 内で定義された Rego [ポリシー][2] から始まります。Cloud Security Misconfigurations では、ルールの作成を簡素化するために、以下のようなモジュールテンプレートを使用します。

```rego
package datadog

import data.datadog.output as dd_output

import future.keywords.contains
import future.keywords.if
import future.keywords.in

eval(resource) = "skip" if {
    # Logic that evaluates to true if the resource should be skipped
} else = "pass" {
    # Logic that evaluates to true if the resource is compliant
} else = "fail" {
    # Logic that evaluates to true if the resource is not compliant
}

# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}

```

このモジュールの各部分を詳しく見て、その仕組みを理解してください。

### インポートステートメント {#import-statements}

最初の行には `package datadog` の宣言が含まれています。[パッケージ][4] は Rego モジュールを単一の名前空間にグループ化し、モジュールを安全にインポートできるようにします。現在、ユーザーモジュールのインポートはカスタムルールの機能ではありません。すべてのポスチャ管理ルールは `datadog` 名前空間の下にグループ化されます。結果を適切に返すには、ルールを `package datadog` 名前空間の下にグループ化してください。

```rego
import future.keywords.contains
import future.keywords.if
import future.keywords.in
```

次の3つのステートメントは、OPA が提供するキーワード [`contains`][5]、[`if`][6]、および [`in`][7] をインポートします。これらのキーワードを使用すると、より表現力豊かな構文でルールを定義でき、可読性が向上します。**注：** `import future.keywords` を使用してすべてのキーワードをインポートすることは [推奨されません][8]。

```rego
import data.datadog.output as dd_output
```

次の行は Datadog ヘルパーメソッドをインポートします。これは、Datadog ポスチャ管理システムの仕様に合わせて結果をフォーマットします。`datadog.output` は、最初の引数としてリソースを、2番目の引数として検査結果を説明する文字列 `pass`、`fail`、または `skip` を期待する format メソッドを持つ Rego モジュールです。

### ルール {#rules}

インポートステートメントの後に、テンプレートモジュールの最初のルールが続きます：

```rego
eval(resource) = "skip" if {
    resource.skip_me
} else = "pass" {
    resource.should_pass
} else = "fail" {
    true
}
```

このルールはリソースを評価し、リソースの状態に応じて結果を文字列として提供します。必要に応じて、`pass`、`fail`、および`skip`の順序を変更できます。リソース内で`skip_me`と`should_pass`がfalseであるか存在しない場合、上記のルールはデフォルトとして`fail`を持ちます。あるいは、`pass` をデフォルトにすることもできます：

```rego
eval(resource) = "skip" if {
    resource.skip_me
} else = "fail" {
    resource.should_fail
} else = "pass" {
    true
}
```

### 結果 {#results}

テンプレートモジュールの最後のセクションでは、結果のセットを構築します：

```rego
# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}
```

このセクションでは、メインリソースタイプのすべてのリソースを順に処理し、評価します。これは、ポスチャ管理システムによって処理される結果の配列を作成します。[some][9]キーワードは、メインリソースの配列から取得されるローカル変数`resource`を宣言します。`eval`ルールはすべてのリソースに対して実行され、`pass`、`fail`、または`skip`を返します。`dd_output.format`ルールは、クラウドセキュリティによって処理されるようにリソースと評価を正しくフォーマットします。

ポリシーのこのセクションを変更する必要はありません。その代わり、ルールを複製する際に{{< ui >}}Choose your main resource type{{< /ui >}}ドロップダウンでメインリソースタイプを選択すると、それがポリシーのこのセクションに挿入されます。また、`input.resources.some_resource_type` を通じてリソースの配列にアクセスすることもできます。その際、`some_resource_type` を、選択したメインリソースタイプ（例：`gcp_iam_policy`）に置き換えてください。

## ルールを記述するその他の方法 {#other-ways-to-write-rules}

このテンプレートは、カスタムルールの記述を開始するのに役立ちます。これに従う必要はありません。代わりに、既存のデフォルトルールを複製するか、独自のルールをゼロから記述することもできます。ただし、ポスチャ管理システムが結果を解釈するには、Rego モジュール内で結果に `results` という名前を付け、次のようにフォーマットする必要があります：

```json
[
    {
        "result": "pass" OR "fail" OR "skip",
        "resource_id": "some_resource_id",
        "resource_type": "some_resource_type"
    }
]
```

## より複雑なルール {#more-complex-rules}

上記のルール例では、リソース内の `should_pass` のような基本的な true または false フラグを評価します。論理的な `OR` を表現するルールを検討してみましょう。例：

```rego
bad_port_range(resource) {
    resource.port >= 100
    resource.port <= 200
} else {
    resource.port >= 300
    resource.port <= 400
}
```

このルールは、`port` が `100` から `200` の間、または `300` から `400` の間（両端を含む）にある場合に true と評価されます。このためには、`eval` ルールを次のように定義できます。

```rego
eval(resource) = "skip" if {
    not resource.port
} else = "fail" {
    bad_port_range(resource)
} else = "pass" {
    true
}
```

これにより、リソースに `port` 属性がない場合はスキップされ、2つの「不正な」範囲のいずれかに該当する場合は失敗となります。

ルール内で複数のリソースタイプを調査したい場合があります。これを行うには、{{< ui >}}Advanced Rule Options{{< /ui >}} の下のドロップダウンで関連するリソースタイプをいくつか選択します。その後、`input.resources.related_resource_type` を通じて関連リソースの配列にアクセスできます。その際、`related_resource_type` をアクセスしたい関連リソースに置き換えてください。

複数のリソースタイプに対してポリシーを作成する場合、メインリソースごとに、関連リソースタイプのすべてのインスタンスをループ処理するのは時間がかかることがあります。次の例をご覧ください。

```rego
eval(iam_service_account) = "fail" if {
    some key in input.resources.gcp_iam_service_account_key
    key.parent == iam_service_account.resource_name
    key.key_type == "USER_MANAGED"
} else = "pass" {
    true
}

# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}
```

このルールは、ユーザー管理されており、かつ `gcp_iam_service_account`（メインリソースタイプとして選択されたリソース）と一致する `gcp_iam_service_account_key` のインスタンスが存在するかどうかを判定します。サービスアカウントにユーザー管理のキーがある場合、`fail` という結果が生成されます。`eval` ルールはすべてのサービスアカウントに対して実行され、アカウントと一致するものを探すためにすべてのサービスアカウントキーをループ処理します。その結果、計算量は `O(MxN)` となります（M はサービスアカウントの数、N はサービスアカウントキーの数）。

時間計算量を大幅に改善するには、[セット内包表記][11] を使って、ユーザー管理のキーの親の [セット][10] を構築します。

```rego
user_managed_keys_parents := {key_parent |
    some key in input.resources.gcp_iam_service_account_key
    key.key_type == "USER_MANAGED"
    key_parent = key.parent
}
```

サービスアカウントにユーザー管理のキーがあるかどうかを確認するには、`O(1)` の時間でセットをクエリします。

```rego
eval(iam_service_account) = "fail" if {
    user_managed_keys_parents[iam_service_account.resource_name]
} else = "pass" {
    true
}
```

新しい時間計算量は `O(M+N)` です。Rego には、クエリ対象となる [複合条件の値][13] を構築するのに役立つ、セット、オブジェクト、および配列の [内包表記][12] が用意されています。

## 詳細はこちら {#find-out-more}

ルール、モジュール、パッケージ、内包表記に関する詳細や、カスタムルールの記述に関する具体的なガイダンスについては、[Regoドキュメント][2]をお読みください。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.openpolicyagent.org/docs/latest/#rego
[2]: https://www.openpolicyagent.org/docs/latest/policy-language/
[3]: https://www.openpolicyagent.org/docs/latest/policy-language/#modules
[4]: https://www.openpolicyagent.org/docs/latest/policy-language/#packages
[5]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordscontains
[6]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordsif
[7]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordsin
[8]: https://www.openpolicyagent.org/docs/latest/policy-language/#future-keywords
[9]: https://www.openpolicyagent.org/docs/latest/policy-language/#some-keyword
[10]: https://www.openpolicyagent.org/docs/latest/policy-language/#sets
[11]: https://www.openpolicyagent.org/docs/latest/policy-language/#set-comprehensions
[12]: https://www.openpolicyagent.org/docs/latest/policy-language/#comprehensions
[13]: https://www.openpolicyagent.org/docs/latest/policy-language/#composite-values