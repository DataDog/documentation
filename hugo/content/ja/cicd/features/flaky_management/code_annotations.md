---
aliases:
- /ja/tests/flaky_management/code_annotations/
description: コードアノテーションを使用して、個々のテストを Datadog の隔離、無効化、および自動再試行から保護します。
further_reading:
- link: /tests/flaky_management/
  tag: ドキュメント
  text: 不安定なテストの管理
- link: /tests/flaky_tests/auto_test_retries/
  tag: ドキュメント
  text: 自動テスト再試行の設定
- link: /tests/flaky_tests/early_flake_detection/
  tag: ドキュメント
  text: 早期不安定テスト検出の設定
title: テストコードアノテーション
---
## 概要 {#overview}

コードアノテーションを使用して、個々のテストを Datadog の自動化から除外します。例えば、重要なテストを隔離や無効化から保護したり、副作用のあるテストを Datadog が再試行しないようにしたりできます。

サポートされているテストコードアノテーションは以下の通りです。
| アノテーション | 効果 |
|------------|--------|
| 失敗の抑制を防止 | [Flaky Test Management][8] における {{< ui >}}Quarantined{{< /ui >}} および {{< ui >}}Disabled{{< /ui >}} の状態を上書きします。このアノテーションを使用すると、無効化されたテストは引き続き実行され、隔離されたテストの失敗はビルドを失敗させます。このアノテーションは再試行には影響しません。|
| 自動再試行を無効化 | Datadog の [Auto Test Retries][1]、[Early Flake Detection][2]、および [Attempt to Fix][3] による再試行からテストを除外します。テストフレームワークで設定された明示的な再試行は引き続き利用可能です。|

いずれかのアノテーションを個別に適用することも、両方を組み合わせてテストを両方の動作から除外することもできます。

## 前提条件 {#prerequisites}


アノテーションを使用するには、テストフレームワーク用の Datadog SDK で [Test Optimization][4] が設定されている必要があります。SDK はテスト実行中にアノテーションを適用しますが、JUnit XML のアップロードはテスト終了後に行われるため、[JUnit XML report uploads][9] では機能しません。

## テストコードアノテーションのスコープ {#scope-of-test-code-annotations}

コードアノテーションは、JavaScript/TypeScript および Ruby でサポートされています。その他の言語はサポートされていません。

テストコードアノテーションには、以下のスコープルールが適用されます。

- アノテーションは、Datadogライブラリがそのフレームワークに対してサポートしている自動化にのみ影響します。
- アノテーションは、個々のテスト宣言に適用されます。パラメータ化された宣言に対するアノテーションは、生成されたすべてのテストケースに適用されます。
- アノテーションは、フレームワークによるスキップ、テストフィルター、予期される失敗の扱いを変更しません。
- アノテーションは [Test Impact Analysis][5] より優先されません。Test Impact Analysis によって除外されたテストやファイルは、除外されたままとなります。
- アノテーションは、テストの検出やテストの不安定性に関するレポートを無効にしません。
- アノテーションは、テストソースコード内でのみ有効です。スパンに手動で `test.test_management.*` アノテーションタグを設定しても、テストの実行には影響しません。
- アノテーションは、Flaky Tests Management で設定されたテストの状態を変更することなく、実行を制御します。

## 言語固有のセットアップ {#language-specific-setup}

{{< tabs >}}
{{% tab "JavaScript/TypeScript" %}}

### SDK の要件 {#sdk-requirements}

サポートされている `dd-trace` バージョンを使用します:

| リリースライン | 最小バージョン |
|--------------|-----------------|
| v5 | [5.136.0][8] |
| v6 | [6.25.0][9] |

テストフレームワーク用に [Test Optimization for JavaScript and TypeScript][10] を設定します。

### アノテーション名 {#annotation-names}

`dd-trace` は、各アノテーションに対して 1 つのヘルパーを提供します。

- `preventFailureSuppression`
- `noAutoRetry`

Cucumber.js は、ヘルパーの代わりにシナリオタグ `@datadog_prevent_failure_suppression` と `@datadog_no_auto_retry` を使用します。

### テストコールバックへのアノテーションの付与 {#annotate-test-callbacks}

`dd-trace/ci/test-annotations` から `preventFailureSuppression` と `noAutoRetry` をインポートし、テストコールバックをラップします。例えば、Jest の場合:

```javascript
const { preventFailureSuppression, noAutoRetry } = require('dd-trace/ci/test-annotations')

test('critical behavior', preventFailureSuppression(noAutoRetry(() => {
  expect(2 + 2).toBe(4)
})))
```

Mocha、Vitest、Cypress、Playwright、および WebdriverIO Mocha または Jasmine のテスト宣言に渡されるコールバックで、同じヘルパーを使用します。`test.each` またはその他のパラメータ化された宣言に渡されるコールバックにそれらを適用して、生成されたすべてのケースにアノテーションを付けます。ヘルパーをインポートしてもトレーサーは初期化されません。Test Optimization のインストルメンテーションは個別に設定します。

Playwright の場合は、テストフィクスチャを宣言するコールバックをラップします。

```javascript
import { test, expect } from '@playwright/test'
import { preventFailureSuppression, noAutoRetry } from 'dd-trace/ci/test-annotations'

test('critical behavior', preventFailureSuppression(noAutoRetry(async ({ page }) => {
  await page.setContent('<h1>Checkout</h1>')
  await expect(page.getByRole('heading')).toHaveText('Checkout')
})))
```

### Cucumber.js シナリオへのアノテーションの付与 {#annotate-cucumberjs-scenarios}

ステップ定義をラップする代わりに、ネイティブのシナリオタグを使用します。

```gherkin
@datadog_prevent_failure_suppression @datadog_no_auto_retry
Scenario: Critical behavior
  Given a customer has items in their cart
  When the customer completes checkout
  Then the order is confirmed
```

`Scenario Outline` のタグは、すべての例に適用されます。

### フレームワークの要件 {#framework-requirements}

サポートされているテストフレームワークとバージョンについては、[Test Optimizationの互換性][13] を参照してください。

`jest.retryTimes`、Mocha の再試行、Playwright の再試行設定、Cucumber.js の `--retry` など、フレームワークで明示的に設定した再試行は、`noAutoRetry` が存在する場合でも利用できます。

Playwright のシリアルグループでは、`noAutoRetry` によりグループ全体が Datadog の再試行から除外されるため、テストは前提条件を満たした状態で実行されます。明示的な Playwright の再試行設定は引き続き適用されます。

[8]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.136.0
[9]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.25.0
[10]: /ja/tests/setup/javascript/
[13]: /ja/tests/setup/javascript/#compatibility

{{% /tab %}}

{{% tab "Ruby" %}}

### SDK の要件 {#sdk-requirements-1}

`datadog-ci` gem のバージョン [1.43.0][11] 以降を使用します。[Test Optimization for Ruby][12] を設定し、テストを定義する前に Datadog のインスツルメンテーションを読み込みます。

### アノテーション名 {#annotation-names-1}

`datadog-ci` は、各動作に対して 1 つのアノテーションを提供します:

- `datadog_prevent_failure_suppression`
- `datadog_no_auto_retry`

### RSpec {#rspec}

テスト例にメタデータを追加します:

```ruby
RSpec.describe "Critical behavior" do
  it "checks a critical behavior", datadog_prevent_failure_suppression: true, datadog_no_auto_retry: true do
    expect(2 + 2).to eq(4)
  end
end
```

### Minitest {#minitest}

テストメソッドを定義した後に宣言を適用します:

```ruby
class CriticalTest < Minitest::Test
  def test_critical_behavior
    assert_equal 4, 2 + 2
  end

  datadog_prevent_failure_suppression :test_critical_behavior
  datadog_no_auto_retry :test_critical_behavior
end
```

定義されていないメソッド名は警告付きで無視されます。

### Cucumber {#cucumber}

シナリオまたはシナリオアウトラインでネイティブタグを使用します:

```gherkin
@datadog_prevent_failure_suppression @datadog_no_auto_retry
Scenario: Critical behavior
  Given a customer has items in their cart
  When the customer completes checkout
  Then the order is confirmed
```

`Scenario Outline` のタグは、すべての例に適用されます。

[11]: https://github.com/DataDog/datadog-ci-rb/releases/tag/v1.43.0
[12]: /ja/tests/setup/ruby/

{{% /tab %}}
{{< /tabs >}}

## アノテーション付きテスト実行の検索 {#find-annotated-test-runs}

アノテーション付きのテスト実行を表示するには、[Test Optimization Explorer][7] で以下のように検索します:

- `@test.test_management.prevent_failure_suppression:true`
- `@test.test_management.no_auto_retry:true`

Datadog は、各アノテーションが存在する場合は `true` として報告し、存在しない場合はそのタグを省略します。インスツルメンテーションが検出したスキップ済みテストの報告にも、アノテーションが含まれます。

Flaky Tests Management タグは、アノテーションが実行動作を上書きする場合でも、割り当てられた状態を示し続けます。例えば、**Prevent failure suppression** アノテーションが付いたテストでは、失敗によってテストコマンドが失敗しても、`test.test_management.is_quarantined:true` が維持される場合があります。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/flaky_tests/auto_test_retries/
[2]: /ja/tests/flaky_tests/early_flake_detection/
[3]: /ja/tests/flaky_management/#confirm-fixes-for-flaky-tests
[4]: /ja/tests/setup/
[5]: /ja/tests/test_impact_analysis/
[7]: /ja/tests/explorer/
[8]: /ja/tests/flaky_management/#change-a-flaky-tests-state
[9]: /ja/tests/setup/junit_xml/