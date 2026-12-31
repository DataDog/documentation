---
aliases:
- /ja/continuous_integration/intelligent_test_runner/swift/
- /ja/continuous_integration/intelligent_test_runner/setup/swift/
- /ja/intelligent_test_runner/setup/swift
- /ja/tests/test_impact_analysis/setup/swift/
code_lang: swift
code_lang_weight: 40
further_reading:
- link: /tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスを調査する
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: Test Optimisation のトラブルシューティング
title: Swift 向け Test Impact Analysis
type: multi-code-lang
---
## 互換性 {#compatibility}

Test Impact Analysis は、バージョン `2.2.0`+ の [`dd-sdk-swift-testing`][1] でのみサポートされています。

### Swift Testing {#swift-testing}

Test Impact Analysis は、シリアルモードでのみ Swift Testing フレームワークをサポートします。並列化を無効にする必要があります: 

- Xcode で、テストプランまたはスキームの設定で並列実行を無効にします。
- Swift Package Manager で実行する場合は、`--no-parallel` フラグを渡します: 

```shell
swift test --no-parallel
```

SDK は並列化が無効かどうかを自動的に検出し、それに応じて Swift Testing の Test Impact Analysis を有効にします。この検出を上書きするには、`DD_SWIFT_TESTING_TEST_IMPACT_ANALYSIS_ENABLED` 環境変数を `true` または `false` に設定します。

## セットアップ {#setup}

### Test Optimization {#test-optimization}

Test Impact Analysis をセットアップする前に、[Test Optimization for Swift][2] をセットアップします。{{< ui >}}code coverage{{< /ui >}} オプションもスキームまたはテストプランのテスト設定で有効にするか、Swift テストコマンドに `--enable-code-coverage` を追加する必要があります (SPM ターゲットを使用している場合)。

Agent を通じてデータを報告する場合は、v6.40 以降または v7.40 以降を使用します。

{{% ci-itr-activation-instructions %}}

## Test Impact Analysis を有効にしてテストを実行する {#run-tests-with-test-impact-analysis-enabled}

セットアップが完了したら、通常どおりにテストを実行します。

## 特定のテストのスキップを無効にする {#disabling-skipping-for-specific-tests}

Test Impact Analysis の動作を変更し、特定のテストがスキップされないようにすることができます。これらのテストは、スキップ不可テストと呼ばれます。

### テストをスキップ不可にする理由{#why-make-tests-unskippable}

Test Impact Analysis はコードカバレッジデータを使用して、テストをスキップすべきかどうかを判断します。場合によっては、このデータだけでは判断を下すのに十分ではないことがあります。

例は次のとおりです: 

* テキストファイルからデータを読み取るテスト
* テスト対象のコード外の API (リモート REST API など) とやり取りするテスト
* 外部プロセスを実行するテスト
* グローバルな共有状態に依存するテスト (たとえば、別のテストやプロセスによって作成されたキャッシュ)
* フォークされたプロセスを使用するテスト (テストごとのコードカバレッジでは、メインプロセスのカバレッジのみを収集します)
* capybara または selenium-webdriver を使用する統合テスト

テストをスキップ不可として指定すると、Test Impact Analysis はカバレッジデータに関係なく、そのテストを実行します。

### テストをスキップ不可としてマークする {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "XCTest" %}}

```swift
import XCTest
import DatadogSDKTesting

class SomeTestCase: XCTestCase {
  func testMethod() {}
}

extension SomeTestCase: ExtendableTaggedType {
  static func extendableTypeTags() -> ExtendableTypeTags {
    withTagger { tagger in
      // Mark all class unskippable
      tagger.set(type: .tiaSkippable, to: false)
      // Set only one method unskippable
      tagger.set(instance: .tiaSkippable, to: false, method: #selector(testMethod))
    }
  }
}
```

{{% /tab %}}
{{% tab "Swift Testing" %}}

```swift
import Testing
import DatadogSDKTesting

// Mark an entire suite as unskippable
@Suite(.tags(.dd.tia.unskippable))
struct SomeSuite {
  @Test func testMethod() {}
}

// Mark only a specific test as unskippable
@Suite
struct SomeSuite {
  @Test(.tags(.dd.tia.unskippable))
  func testMethod() {}
}
```

{{% /tab %}}
{{< /tabs >}}

### Test Impact Analysis を一時的に無効にする {#temporarily-disabling-test-impact-analysis}

Test Impact Analysis は、`DD_TEST_IMPACT_ANALYSIS_ENABLED` 環境変数を `false` または `0` に設定することで、ローカルで無効にできます。

`DD_TEST_IMPACT_ANALYSIS_ENABLED`(オプション)
: Test Impact Analysis のカバレッジ機能とテストスキップ機能を有効にする<br />
**デフォルト**: `(true)`

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-swift-testing
[2]: /ja/tests/setup/swift