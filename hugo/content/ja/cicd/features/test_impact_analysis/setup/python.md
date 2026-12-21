---
aliases:
- /ja/continuous_integration/intelligent_test_runner/python/
- /ja/continuous_integration/intelligent_test_runner/setup/python/
- /ja/intelligent_test_runner/setup/python
- /ja/tests/test_impact_analysis/setup/python/
code_lang: python
code_lang_weight: 30
further_reading:
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスの調査
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI可視性のトラブルシューティング
title: Python用テストインパクト分析
type: multi-code-lang
---
## 互換性{#compatibility}

テストインパクト分析は、以下のバージョンおよびテストフレームワークでのみサポートされています。

* `pytest>=7.2.0`
  * `ddtrace>=2.1.0`以降。
  * `Python>=3.7`以降。
  * `coverage>=5.5`が必要です。
  * `pytest-cov`とは互換性がありません([既知の制限事項](#known-limitations)を参照します)
* `unittest`
  * `ddtrace>=2.2.0`以降。
  * `Python>=3.7`以降。
* `coverage`
  * カバレッジ収集には対応していません([既知の制限事項](#known-limitations)を参照します)

## セットアップ{#setup}

### テスト最適化{#test-optimization}

テストインパクト分析をセットアップする前に、[Python 用テスト最適化][1]をセットアップします。Agent 経由でデータを報告する場合は、v6.40 以降または v7.40 以降を使用します。

{{% ci-itr-activation-instructions %}}

### 必要な依存関係{#required-dependencies}

テストインパクト分析には[`coverage` パッケージ][2]が必要です。

たとえば、関連する要件ファイルで指定するか、`pip`を使用して、CI テスト環境にパッケージをインストールします。

{{< code-block lang="shell" >}}
pip install coverage
{{< /code-block >}}

すでに`coverage`パッケージや`pytest-cov`のようなプラグインを使用している場合は、[既知の制限事項](#known-limitations)を参照します。

## テストインパクト分析を有効にしてテストを実行する{#running-tests-with-test-impact-analysis-enabled}

Datadog統合がアクティブな状態でテストを実行すると、テストインパクト分析が有効になります。次のコマンドでテストを実行します。

{{< tabs >}}

{{% tab "Pytest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app pytest --ddtrace
{{< /code-block >}}

{{% /tab %}}

{{% tab "Unittest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app ddtrace-run python -m unittest
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

### テストインパクト分析を一時的に無効にする{#temporarily-disabling-test-impact-analysis}

テストインパクト分析は、環境変数`DD_CIVISIBILITY_ITR_ENABLED`を`false`または`0`に設定することで、ローカルで無効にできます。

`DD_CIVISIBILITY_ITR_ENABLED`(オプション)
: テストインパクト分析のカバレッジおよびテストスキップ機能を有効にする<br />
**デフォルト**: `(true)`

テストインパクト分析を無効にするには、次のコマンドを実行します。

{{< tabs >}}

{{% tab "Pytest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app DD_CIVISIBILITY_ITR_ENABLED=false pytest --ddtrace
{{< /code-block >}}

{{% /tab %}}

{{% tab "Unittest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app DD_CIVISIBILITY_ITR_ENABLED=false ddtrace-run python -m unittest
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## 特定のテストのスキップを無効にする{#disabling-skipping-for-specific-tests}

テストインパクト分析の動作を上書きして、特定のテストがスキップされないようにすることができます。これらのテストは、スキップ不可のテストと呼ばれます。

### テストをスキップ不可にする理由{#why-make-tests-unskippable}

テストインパクト分析は、コードカバレッジデータを使用して、テストをスキップするかどうかを判断します。場合によっては、このデータだけでは判断を下すのに十分ではないことがあります。

例を以下に示します。

* テキストファイルからデータを読み取るテスト
* テスト対象のコード外にあるAPI（リモートのREST APIなど）とやり取りするテスト

テストをスキップ不可として指定することで、カバレッジデータに関係なくテストインパクト分析がそれらを実行するようにします。


{{< tabs >}}

{{% tab "Pytest" %}}

### 互換性{#compatibility-1}

スキップ不可のテストは、以下のバージョンでサポートされています。

* `pytest`
  * `ddtrace>=1.19.0`以降。

### テストをスキップ不可としてマークする {#marking-tests-as-unskippable}

[`pytest`][1]の[`skipif` マーク][2]を使用すると、テストインパクト分析が個々のテストやモジュールをスキップするのを防ぐことができます。`condition`を`False`として、`reason`を`"datadog_itr_unskippable"`として指定します。

#### 個々のテスト {#individual-tests}

個々のテストは、次のように`@pytest.mark.skipif`デコレータを使用してスキップ不可としてマークできます。

```python
import pytest

@pytest.mark.skipif(False, reason="datadog_itr_unskippable")
def test_function():
    assert True
```
#### モジュール {#modules}

モジュールは、次のように[`pytestmark`グローバル変数][3]を使用してスキップできます。

```python
import pytest

pytestmark = pytest.mark.skipif(False, reason="datadog_itr_unskippable")

def test_function():
    assert True
```

**注**: これは、他の`skip`マークや、`True`と評価される`condition`を持つ`skipif`マークを上書きするものではありません。

[1]: https://pytest.org/
[2]: https://docs.pytest.org/en/latest/reference/reference.html#pytest-mark-skipif-ref
[3]: https://docs.pytest.org/en/latest/reference/reference.html#globalvar-pytestmark

{{% /tab %}}

{{% tab "Unittest" %}}

### 互換性{#compatibility-2}

スキップ不可のテストは、以下のバージョンでサポートされています。

* `unittest`
  * `ddtrace>=2.2.0`以降。

### `unittest`でテストをスキップ不可としてマークする {#marking-tests-as-unskippable-in-unittest}

[`unittest`][1]の[`skipif` マーク][2]を使用すると、テストインパクト分析が個々のテストをスキップするのを防ぐことができます。`condition`を`False`として、`reason`を`"datadog_itr_unskippable"`として指定します。

#### 個々のテスト {#individual-tests-1}

個々のテストは、次のように`@unittest.skipif`デコレータを使用してスキップ不可としてマークできます。

```python
import unittest

class MyTestCase(unittest.TestCase):
  @unittest.skipIf(False, reason="datadog_itr_unskippable")
  def test_function(self):
      assert True
```


`@unittest.skipif`を使用しても、他の`skip`マークや、`True`と評価される`condition`を持つ`skipIf`マークは上書きされません。

[1]: https://docs.python.org/3/library/unittest.html
[2]: https://docs.python.org/3/library/unittest.html#unittest.skipIf

{{% /tab %}}

{{< /tabs >}}

## 既知の制限事項 {#known-limitations}

### コードカバレッジの収集 {#code-coverage-collection}

#### カバレッジツールとの連携 {#interaction-with-coverage-tools}

テストインパクト分析が有効な場合、カバレッジデータが不完全に見えることがあります。これらのテストがスキップされると、通常はテストでカバーされるはずのコード行がカバーされません。

#### カバレッジパッケージとの連携 {#interaction-with-the-coverage-package}

テストインパクト分析は、[`coverage`][2]パッケージの API を使用してコードカバレッジを収集します。`ddtrace`が`Coverage`クラスを使用しているため、`coverage run`からのデータや`pytest-cov`のようなプラグインからのデータは不完全になります。

テストの実行順序を変更したり並列化を導入したりする`pytest`プラグイン（`pytest-xdist`など）を使用すると、競合状態により例外が発生する場合があります。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/tests/python
[2]: https://pypi.org/project/coverage/