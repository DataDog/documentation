---
aliases:
- /ja/continuous_integration/intelligent_test_runner/go/
- /ja/continuous_integration/intelligent_test_runner/setup/go/
- /ja/intelligent_test_runner/setup/go
- /ja/tests/test_impact_analysis/setup/go/
code_lang: go
code_lang_weight: 0
further_reading:
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスの調査
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
title: Go 向け Test Impact Analysis
type: multi-code-lang
---
## 互換性 {#compatibility}

Test Impact Analysisには `ddtest >= 1.14.0` が必要です。

## セットアップ {#setup}

### Test Optimization {#test-optimization}

Test Impact Analysis をセットアップする前に、[Test Optimization for Go][1] をセットアップします。Agent 経由でデータを報告している場合は、v6.40 以降または v7.40 以降を使用します。

{{% ci-itr-activation-instructions %}}

## Test Impact Analysis を有効にしたテストの実行 {#run-tests-with-test-impact-analysis-enabled}

セットアップ完了後、以下のコードカバレッジオプションを指定して `ddtest instrument go test` でテストを実行します。

```bash
ddtest instrument go test -cover -covermode=count -coverpkg=./... ./...
```

1. `-cover`: Test Impact Analysis 機能は Go に組み込まれたコードカバレッジプロセッサを使用するため、`go test` コマンドでコードカバレッジ収集を有効にする必要があります。

2. `-covermode`: `count` または `atomic` である必要があります。`set` はサポートされていないため、この値を設定すると Test Impact Analysis は無効になります。

3. `-coverpkg`: 各テストのコードカバレッジ分析は、テスト対象のパッケージだけでなく、すべてのパッケージ依存関係に適用されるように構成する必要があります。このようにすることで、依存関係に変更があった場合に、その変更の影響を受けるテストを追跡できます。プロジェクトのルート (go.mod ファイルがある場所) からテストコマンドを実行する場合は、`./...` ワイルドカードを使用できます。そうでない場合は、すべてのパッケージ依存関係をカンマ区切りで手動で列挙する必要があります (`pattern1, pattern2, pattern3, ...`)。そのためには、`go list ./...` コマンドを使用してすべてのパッケージ名を取得できます。

<div class="alert alert-danger">-coverpkg の値が正しくないと、Test Impact Analysis がテストカバレッジを正しく追跡できなくなります。</div>

## 特定のテストのスキップの無効化 {#disable-skipping-for-specific-tests}

Test Impact Analysis の動作を上書きし、特定のテストがスキップされないようにすることができます。これらのテストは、スキップ不可テストと呼ばれます。

### テストをスキップ不可にする理由{#why-make-tests-unskippable}

Test Impact Analysis は、コードカバレッジデータを使用して、テストをスキップするかどうかを判断します。場合によっては、このデータだけでは判断を下すのに十分でないことがあります。

例を以下に示します。

- テキストファイルからデータを読み取るテスト。
- テスト対象のコード外にある API (アプリケーションプログラミングインターフェース) (リモートの REST (Representational State Transfer) API など) とやり取りするテスト。
- テストをスキップ不可に指定すると、カバレッジデータに関係なく Test Impact Analysis がそれらのテストを実行します。

### テストのスキップ不可への設定 {#marking-tests-as-unskippable}

#### 個別のテストケース {#individual-test-case}

テストケースに `//dd:test.unskippable` コメントを追加して、スキップ不可としてマークします。

```go
import (
	"testing"
)

//dd:test.unskippable
func TestMyCustomTest(t *testing.T) {
  ...
}

```

#### テストスイート {#test-suite}

ファイルの先頭に `//dd:suite.unskippable` コメントを追加して、スキップ不可としてマークします。

スイートがスキップ不可としてマークされている場合、そのスイートのテストケースは Test Impact Analysis によってスキップされません。

```csharp
import (
	"testing"
)

//dd:suite.unskippable

func TestMyCustomTest(t *testing.T) {
  ...
}

func TestMyCustomTest2(t *testing.T) {
  ...
}
```

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/continuous_integration/tests/go