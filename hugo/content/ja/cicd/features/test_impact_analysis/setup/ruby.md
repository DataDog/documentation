---
aliases:
- /ja/intelligent_test_runner/setup/ruby
- /ja/tests/test_impact_analysis/setup/ruby/
code_lang: ruby
code_lang_weight: 20
further_reading:
- link: /tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスを調査する
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: テスト最適化のトラブルシューティング
title: Ruby 向け Test Impact Analysis
type: multi-code-lang
---
## 互換性 {#compatibility}

Test Impact Analysis は、以下のバージョンおよびテストフレームワークでのみサポートされています。

* `datadog-ci >= 1.0`
* `Ruby >= 2.7`
* `rspec >= 3.0.0`
* `minitest >= 5.0.0`
* `cucumber >= 3.0.0`

## セットアップ {#setup}

### テスト最適化 {#test-optimization}

Test Impact Analysis をセットアップする前に、[Ruby 向けテスト最適化][1]をセットアップします。エージェント経由でデータを報告する場合は、v6.40 以降または v7.40 以降を使用します。

{{% ci-itr-activation-instructions %}}

## Test Impact Analysis を有効にしてテストを実行する {#run-tests-with-test-impact-analysis-enabled}

セットアップ完了後、通常どおりにテストを実行します。

## 既知の制限事項 {#known-limitations}

Test Impact Analysis は、コードカバレッジデータを使用して、テストをスキップするかどうかを判断します。状況によっては、コードカバレッジデータだけではテストをスキップすべきかどうかを判断するのに不十分な場合があります。

### カバレッジの制限事項 {#coverage-limitations}

コードカバレッジの収集には、以下の制限事項が適用されます。

* **Ruby 以外のファイルはデフォルトでは追跡されません**: フィクスチャ、YAML 構成ファイル、i18n 翻訳ファイル、その他のデータファイルなど、Ruby 以外のファイルへの変更はコードカバレッジでは検出されません。これらのファイルからデータを読み取るテストは、これらのファイルが変更されたときに誤ってスキップされる可能性があります。
* **スイートレベルのフック**: スイートレベルのフック(RSpec の `before(:all)` や `before(:context)` など)のコードカバレッジは、個々のテストではなくテストスイート全体に帰属します。これは、これらのフックで実行されるセットアップに依存するテストのスキップ判断に影響を与える可能性があります。
* **フォークされたプロセス**: テストごとのコードカバレッジは、メインプロセスのカバレッジのみを収集します。子プロセスを生成するテストや、フォークして実行するテストでは、それらのプロセスで実行されるコードのカバレッジは収集されません。

### 外部依存関係 {#external-dependencies}

外部システムと対話するテストは、誤ってスキップされる可能性があります。

* 外部 API やサービス(リモート REST API など)を呼び出すテスト
* 外部プロセスやシェルコマンドを実行するテスト
* グローバルな共有状態(別のテストやプロセスによって作成されたキャッシュ、データベース、ファイルなど)に依存するテスト

### 推奨事項 {#recommendations}

これらの制限がある場合は、次の方法を検討します。

* **テストをスキップ不可としてマークする**: 外部呼び出しを行う、プロセスをフォークする、またはグローバルな共有状態に依存するテストについては、[それらをスキップ不可としてマークし](#marking-tests-as-unskippable)、常に実行されるようにします。
* **カスタムの影響ファイルを追加する**: Ruby 以外のどのファイルがテストやスイートに影響を与えるかを特定できる場合は、[それらのファイルをテストまたはスイートに関連付けます](#add-custom-impacted-files)。ファイルのいずれかが変更されると、Test Impact Analysis はテストセット全体を実行する代わりに、関連付けられたテストを実行します。
* **追跡対象ファイルを構成する**: Ruby 以外のファイルが多くのテストに影響を与える可能性があり、特定のテストやスイートに関連付けることができない場合は、そのファイルを[追跡対象ファイルの構成][2]に追加します。これにより、そのファイルが変更されたときにすべてのテストが実行されるようになります。

## カスタムの影響ファイルを追加する {#add-custom-impacted-files}

カスタムの影響ファイルは`datadog-ci >= 1.36.0`でサポートされています。

Ruby のコードカバレッジは、Ruby プロセス外で実行されるファイルを監視できません。例えば、Capybara テストはブラウザで JavaScript、TypeScript、またはテンプレートを読み込むことができます。これらのファイルのいずれかが変更され、カバレッジ対象の Ruby ファイルが変更されない場合、Test Impact Analysis はその変更の影響を受けるテストをスキップする可能性があります。

これらの依存関係をカスタムの影響ファイルとして登録し、テストまたはスイートに関連付けます。これにより、Test Impact Analysis はより完全なカバレッジデータを得られると同時に、関連のないテストのスキップによる実行コストの削減も維持できます。

### テスト用のファイルを追加する {#add-files-for-a-test}

`Datadog::CI.active_test.add_impacted_files`を`before`または`after`フックから呼び出します。個々のテストに影響を与えるファイルには、この API を使用します。次の RSpec の例では、ブラウザから収集されたフロントエンドファイルを登録しています。

```ruby
RSpec.configure do |config|
  config.after do
    loaded_frontend_files = javascript_files_loaded_by_browser.map do |path|
      File.expand_path(path, Dir.pwd)
    end

    Datadog::CI.active_test&.add_impacted_files(loaded_frontend_files)
  end
end
```

### スイート用のファイルを追加する {#add-files-for-a-suite}

共有フロントエンドのセットアップなど、スイート内のすべてのテストに影響を与えるファイルについては、`Datadog::CI.active_test_suite.add_impacted_files`を呼び出します。

```ruby
RSpec.configure do |config|
  config.before(:context) do
    Datadog::CI.active_test_suite&.add_impacted_files(
      [
        "app/frontend/test_setup.js",
        "app/frontend/components/shared_layout.tsx"
      ]
    )
  end
end
```

Test Impact Analysis は、デフォルトでテストレベルのスキップを使用します。このモードでは、スイート内の最初のテストが開始される前に、スイートレベルのファイルを追加します。RSpec の場合は、`before(:context)`フックを使用します。テスト開始後にスイートレベルのファイルを追加すると、`RuntimeError`が発生します。

### ファイルパスの要件{#file-path-requirements}

パスの配列を`add_impacted_files`に渡します。呼び出しごとに、すでに登録されているファイルにファイルが追加されます。Datadogは、カバレッジデータを送信する際に重複するパスを削除します。

パスは Git リポジトリ内で解決可能であり、以下のいずれかの形式である必要があります。

* リポジトリルートからの相対パス（例: `app/frontend/components/checkout.tsx`）。
* リポジトリ内のファイルへの絶対パス。

パスに冗長な`.`または`..`セグメントを含めることはできません。コレクターがプロセスの作業ディレクトリからの相対パスを返す場合は、`File.expand_path(path, Dir.pwd)`を使用して正規化された絶対パスに変換します。Datadogは、リポジトリ外の絶対パスを無視します。ファイルを登録する際に、そのファイルが存在している必要はありません。

## Rails システムテスト {#rails-system-tests}

Test Impact Analysis は、サーバーがテストコードと同じプロセスで実行される限り、`ActionDispatch::SystemTestCase`または`ApplicationSystemTestCase`を使用する Rails システムテストをサポートします。これは、Rails システムテストにおけるデフォルトの動作です。

## スキップ不可のテスト{#unskippable-tests}

Test Impact Analysis の動作を上書きして、特定のテストがスキップされないようにすることができます。これらのテストは、スキップ不可のテストと呼ばれます。

### テストをスキップ不可としてマークする{#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "RSpec" %}}
RSpec で特定のブロック内のテストがスキップされないようにするには、値を`true`に設定したメタデータキー`datadog_itr_unskippable`を追加します。`describe`、`context`、または`it`ブロックにそのキーを追加します。これにより、そのブロック内のすべてのテストがスキップ不可としてマークされます。

```ruby
# mark the whole file as unskippable
RSpec.describe MyClass, datadog_itr_unskippable: true do
  describe "#my_method" do
    context "when called without arguments" do
      it "works" do
      end
    end
  end
end

# mark one test as unskippable
RSpec.describe MyClass do
  describe "#my_method" do
    context "when called without arguments" do
      it "works", datadog_itr_unskippable: true do
      end
    end
  end
end

# mark specific block as unskippable
RSpec.describe MyClass do
  describe "#my_method", datadog_itr_unskippable: true do
    context "when called without arguments" do
      it "works" do
      end
    end
  end
end
```

{{% /tab %}}
{{% tab "Cucumber" %}}
Cucumber でフィーチャーファイル全体をスキップ不可としてマークするには、`@datadog_itr_unskippable`タグを使用します。これにより、Test Impact Analysis はそのフィーチャーファイルで定義されたどのシナリオもスキップしなくなります。

特定のシナリオのみをスキップ不可にするには、目的のシナリオに直接このタグを適用します。

```ruby
@datadog_itr_unskippable
Feature: Unskippable feature
  Scenario: Say greetings
    When the greeter says greetings
    Then I should have heard "greetings"

Feature: An unskippable scenario

  @datadog_itr_unskippable
  Scenario: Unskippable scenario
    When the ITR wants to skip this scenario
    Then it will never be skipped

  Scenario: Skippable scenario
    When the ITR wants to skip this scenario
    Then it will be skipped
```

{{% /tab %}}
{{% tab "Minitest" %}}
Minitest のサブクラス全体をスキップ不可にするには、`datadog_itr_unskippable`メソッドを使用します。サブクラス内の特定のテストをスキップ不可としてマークする場合は、それらのテストメソッド名を`datadog_itr_unskippable`メソッド呼び出しの引数として指定します。

```ruby
# mark the whole class unskippable
class MyTest < Minitest::Test
  datadog_itr_unskippable

  def test_my_method
  end
end

# here only test1 and test2 are unskippable
class MyTest < Minitest::Test
  datadog_itr_unskippable "test1", "test2"

  def test1
  end

  def test2
  end

  def test3
  end
end
```

{{% /tab %}}
{{< /tabs >}}

### Test Impact Analysis を一時的に無効にする {#temporarily-disabling-test-impact-analysis}

Test Impact Analysis は、`DD_CIVISIBILITY_ITR_ENABLED`環境変数を`false`または`0`に設定することで、ローカルで無効にできます。

`DD_CIVISIBILITY_ITR_ENABLED`(オプション)
: Test Impact Analysis のカバレッジとテストスキップ機能を有効にする<br />
**デフォルト**: `(true)`

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/setup/ruby
[2]: /ja/tests/test_impact_analysis/#tracked-files