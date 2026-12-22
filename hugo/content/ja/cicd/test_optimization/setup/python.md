---
aliases:
- /ja/continuous_integration/setup_tests/python
- /ja/continuous_integration/tests/python
- /ja/continuous_integration/tests/setup/python
- /ja/tests/setup/python/
code_lang: python
code_lang_weight: 40
further_reading:
- link: /continuous_integration/tests/containers/
  tag: ドキュメント
  text: コンテナ内のテストに対する環境変数の転送
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスの調査
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: テスト最適化のトラブルシューティング
title: Python テスト
type: multi-code-lang
---
## 互換性 {#compatibility}

サポートされている言語

| 言語 | バージョン |
|---|---|
| Python 2 | >= 2.7 |
| Python 3 | >= 3.6 |

サポートされているテストフレームワーク

| テストフレームワーク | バージョン |
|---|---|
| `pytest` | >= 3.0.0 |
| `pytest-benchmark` | >= 3.1.0 |
| `unittest` | >= 3.7 |

<div class="alert alert-info">Bazel を使用して Python テストを実行する場合は、Datadog <a href="/tests/setup/bazel/python/">Python テスト用 Bazel ルール</a>を使用します。</div>

## レポート方法の設定 {#configuring-reporting-method}

テスト結果を Datadog にレポートするには、Datadog Python ライブラリを設定する必要があります。

{{< tabs >}}
{{% tab "自動インスツルメンテーションをサポートする CI プロバイダー" %}}
{{% ci-autoinstrumentation %}}
{{% /tab %}}

{{% tab "その他のクラウド CI プロバイダー" %}}
{{% ci-agentless %}}
{{% /tab %}}

{{% tab "オンプレミス CI プロバイダー" %}}
{{% ci-agent %}}
{{% /tab %}}
{{< /tabs >}}

## Python トレーサーのインストール {#installing-the-python-tracer}

以下のコマンドを実行して Python トレーサーをインストールします。

{{< code-block lang="shell" >}}
pip install -U ddtrace
{{< /code-block >}}

詳細については、[Python tracer installation documentation][1] を参照してください。

## テストのインスツルメンテーション{#instrumenting-your-tests}

{{< tabs >}}
{{% tab "pytest" %}}

`pytest` テストのインスツルメンテーションを有効にするには、`pytest` の実行時に `--ddtrace` オプションを追加します。

{{< code-block lang="shell" >}}
pytest --ddtrace
{{< /code-block >}}

フレームチャートでより多くの情報を取得するために他の APM インテグレーションも有効にする場合は、`--ddtrace-patch-all` オプションを追加します。

{{< code-block lang="shell" >}}
pytest --ddtrace --ddtrace-patch-all
{{< /code-block >}}

その他の設定については、[Configuration Settings][3] を参照してください。

### テストへのカスタムタグの追加{#adding-custom-tags-to-tests}

テストにカスタムタグを追加するには、テストの引数として `ddspan` を宣言します。

```python
from ddtrace import tracer

# Declare `ddspan` as argument to your test
def test_simple_case(ddspan):
    # Set your tags
    ddspan.set_tag("test_owner", "my_team")
    # test continues normally
    # ...
```

これらのタグに対してフィルターや `group by` フィールドを作成するには、まずファセットを作成する必要があります。タグの追加に関する詳細については、Python カスタムインスツルメンテーションドキュメントの [Adding Tags][1] セクションを参照してください。

### テストへのカスタムメジャーの追加{#adding-custom-measures-to-tests}

タグと同様に、テストにカスタムメジャーを追加するには、現在アクティブなスパンを使用します: 

```python
from ddtrace import tracer

# Declare `ddspan` as an argument to your test
def test_simple_case(ddspan):
    # Set your tags
    ddspan.set_tag("memory_allocations", 16)
    # test continues normally
    # ...
```
カスタムメジャーの詳細については、[Add Custom Measures Guide][2] を参照してください。

[1]: /ja/tracing/trace_collection/custom_instrumentation/python?tab=locally#adding-tags
[2]: /ja/tests/guides/add_custom_measures/?tab=python
[3]: #configuration-settings
{{% /tab %}}

{{% tab "pytest-benchmark" %}}

`pytest-benchmark` でベンチマークテストをインスツルメントするには、`pytest` の実行時に `--ddtrace` オプションを付けてベンチマークテストを実行すると、Datadog が `pytest-benchmark` からメトリクスを自動的に検出します: 

```python
def square_value(value):
    return value * value


def test_square_value(benchmark):
    result = benchmark(square_value, 5)
    assert result == 25
```

その他の設定については、[Configuration Settings][1] を参照してください。

[1]: #configuration-settings
{{% /tab %}}

{{% tab "unittest" %}}

`unittest` テストのインスツルメンテーションを有効にするには、`unittest` コマンドの先頭に `ddtrace-run` を付加してテストを実行します。

{{< code-block lang="shell" >}}
ddtrace-run python -m unittest
{{< /code-block >}}

あるいは、`unittest` のインスツルメンテーションを手動で有効にする場合は、`patch()` を使用してインテグレーションを有効にします: 

{{< code-block lang="python" >}}
from ddtrace import patch
import unittest
patch(unittest=True)

class MyTest(unittest.TestCase):
def test_will_pass(self):
assert True
{{< /code-block >}}

その他の設定については、[Configuration Settings][1] を参照してください。

[1]: #configuration-settings
{{% /tab %}}

{{% tab "手動インスツルメンテーション (ベータ版)" %}}

### 手動テスト API {#manual-testing-api}

<div class="alert alert-warning">テスト最適化手動テスト API は <strong>ベータ版</strong>であり、変更される可能性があります。</div>

バージョン `2.13.0` 以降、[Datadog Python SDK][1] は、必要に応じてテスト最適化結果を送信するためのテスト最適化 API (`ddtrace.ext.test_visibility`) を提供しています。

#### API 実行 {#api-execution}

この API はクラスを使用して、テスト最適化イベントを送信するための名前空間付きメソッドを提供します。

テスト実行には 2 つのフェーズがあります。
- 検出: API に想定される項目を通知する
- 実行: 結果を送信する (開始と終了の呼び出しを使用)

検出フェーズと実行フェーズを分けることで、テストランナープロセスがテストを収集してからテストが開始されるまでの間にギャップを設けることができます。

API ユーザーは、API の状態ストレージ内でテスト最適化アイテムの参照として使用される、一貫した識別子 (後述) を提供する必要があります。

##### 有効化 `test_visibility` {#enable-test-visibility}

テスト最適化 API を使用する前に、`ddtrace.ext.test_visibility.api.enable_test_visibility()` 関数を呼び出す必要があります。

データを確実に適切にフラッシュするため、プロセス終了前に `ddtrace.ext.test_visibility.api.disable_test_visibility()` 関数を呼び出します。

#### ドメインモデル{#domain-model}

この API は、テストセッション、テストモジュール、テストスイート、テストという 4 つの概念に基づいています。

モジュール、スイート、テストは Python テスト最適化 API において階層を形成しており、アイテム識別子の親子関係によって表現されます。

##### テストセッション {#test-session}

テストセッションはプロジェクトのテスト実行を表し、通常はテストコマンドの実行に対応します。Test Optimization プログラムの実行において、検出、開始、終了できるセッションは 1 つだけです。

`ddtrace.ext.test_visibility.api.TestSession.discover()` を呼び出してセッションを検出し、テストコマンド、指定されたフレームワーク名、およびバージョンを渡します。

`ddtrace.ext.test_visibility.api.TestSession.start()` を呼び出してセッションを開始します。

テストが完了したら、`ddtrace.ext.test_visibility.api.TestSession.finish()` を呼び出します。


##### テストモジュール {#test-module}

テストモジュールは、プロジェクトのテスト実行内におけるより小さな作業単位 (ディレクトリなど) を表します。

`TestModuleId` を作成するには、モジュール名をパラメータとして渡して `ddtrace.ext.test_visibility.api.TestModuleId()` を呼び出します。

`ddtrace.ext.test_visibility.api.TestModule.discover()` を呼び出し、引数として `TestModuleId` オブジェクトを渡してモジュールを検出します。

`ddtrace.ext.test_visibility.api.TestModule.start()` を呼び出し、引数として `TestModuleId` オブジェクトを渡してモジュールを開始します。

モジュール内のすべての子アイテムが完了した後、`ddtrace.ext.test_visibility.api.TestModule.finish()` を呼び出し、引数として `TestModuleId` オブジェクトを渡します。


##### テストスイート {#test-suite}

テストスイートは、プロジェクトのモジュール内のテストのサブセット (`.py` ファイルなど) を表します。

`TestSuiteId` を作成するには、親モジュールの `TestModuleId` とスイート名を引数として渡して `ddtrace.ext.test_visibility.api.TestSuiteId()` を呼び出します。

`ddtrace.ext.test_visibility.api.TestSuite.discover()` を呼び出し、引数として `TestSuiteId` オブジェクトを渡してスイートを検出します。

`ddtrace.ext.test_visibility.api.TestSuite.start()` を呼び出し、引数として `TestSuiteId` オブジェクトを渡してスイートを開始します。

スイート内のすべての子アイテムが完了した後、`ddtrace.ext.test_visibility.api.TestSuite.finish()` を呼び出し、引数として `TestSuiteId` オブジェクトを渡します。

##### テスト {#test}

テストは、テストスイートの一部として実行される単一のテストケースを表します。

`TestId` を作成するには、親スイートの `TestSuiteId` とテスト名を引数として渡して `ddtrace.ext.test_visibility.api.TestId()` を呼び出します。`TestId()` メソッドは、オプションの `parameters` 引数として JSON として解析可能な文字列を受け入れます。`parameters` 引数は、名前は同じでもパラメータ値が異なるパラメータ化されたテストを区別するために使用できます。

`ddtrace.ext.test_visibility.api.Test.discover()` を呼び出し、`TestId` オブジェクトを引数として渡して、テストを検出します。`Test.discover()` クラスメソッドは、デフォルト値が `TestId` の `name` であるオプションの `resource` パラメータとして文字列を受け取ります。

`ddtrace.ext.test_visibility.api.Test.start()` を呼び出し、`TestId` オブジェクトを引数として渡して、テストを開始します。

`ddtrace.ext.test_visibility.api.Test.mark_pass()` を呼び出し、`TestId` オブジェクトを引数として渡して、テストが正常に合格したことを記録します。
`ddtrace.ext.test_visibility.api.Test.mark_fail()` を呼び出し、`TestId` オブジェクトを引数として渡して、テストが失敗したことをマークします。`mark_fail()` は、オプションの `TestExcInfo` オブジェクトを `exc_info` パラメータとして受け取ります。
`ddtrace.ext.test_visibility.api.Test.mark_skip()` を呼び出し、`TestId` オブジェクトを引数として渡して、テストがスキップされたことをマークします。`mark_skip()` は、オプションの文字列を `skip_reason` パラメータとして受け取ります。

###### 例外情報 {#exception-information}

`ddtrace.ext.test_visibility.api.Test.mark_fail()` クラスメソッドは、テストが失敗した際に発生した例外に関する情報を保持します。

`ddtrace.ext.test_visibility.api.TestExcInfo()` メソッドは、3 つの位置引数を受け取ります。
- `exc_type`: 発生した例外の型
- `exc_value`: 例外の `BaseException` オブジェクト
- `exc_traceback`: 例外の `Traceback` オブジェクト

###### コード所有者情報 {#codeowner-information}

`ddtrace.ext.test_visibility.api.Test.discover()` クラスメソッドは、オプションの文字列リストを `codeowners` パラメータとして受け取ります。

###### テストソースファイル情報 {#test-source-file-information}

`ddtrace.ext.test_visibility.api.Test.discover()` クラスメソッドは、オプションの `TestSourceFileInfo` オブジェクトを `source_file_info` パラメータとして受け取ります。`TestSourceFileInfo` オブジェクトは、特定のテストのパスと、オプションで開始行と終了行を表します。

`ddtrace.ext.test_visibility.api.TestSourceFileInfo()` メソッドは、3 つの位置引数を受け取ります。
- `path`: `pathlib.Path` オブジェクト(`Test Optimization` API によってリポジトリのルートからの相対パスに変換されます)
- `start_line`: ファイル内のテストの開始行を表すオプションの整数
- `end_line`: ファイル内のテストの終了行を表すオプションの整数

###### テスト検出後のパラメータ設定 {#setting-parameters-after-test-discovery}

`ddtrace.ext.test_visibility.api.Test.set_parameters()` クラスメソッドは、`TestId` オブジェクトと JSON として解析できる文字列を引数として受け取り、テストの `parameters` を設定します。

**注:** これはテストに関連付けられたパラメータを上書きしますが、`TestId` オブジェクトの `parameters` フィールドは変更しません。

テストが検出された後にパラメータを設定するには、`parameters` フィールドが設定されていなくても、`TestId` オブジェクトが一意である必要があります。

#### コード例 {#code-example}

```python
from ddtrace.ext.test_visibility import api
import pathlib
import sys

if __name__ == "__main__":
    # Enable the Test Optimization service
    api.enable_test_visibility()

    # Discover items
    api.TestSession.discover("manual_test_api_example", "my_manual_framework", "1.0.0")
    test_module_1_id = api.TestModuleId("module_1")
    api.TestModule.discover(test_module_1_id)

    test_suite_1_id = api.TestSuiteId(test_module_1_id, "suite_1")
    api.TestSuite.discover(test_suite_1_id)

    test_1_id = api.TestId(test_suite_1_id, "test_1")
    api.Test.discover(test_1_id)

    # A parameterized test with codeowners and a source file
    test_2_codeowners = ["team_1", "team_2"]
    test_2_source_info = api.TestSourceFileInfo(pathlib.Path("/path/to_my/tests.py"), 16, 35)

    parametrized_test_2_a_id = api.TestId(
        test_suite_1_id,
        "test_2",
        parameters='{"parameter_1": "value_is_a"}'
    )
    api.Test.discover(
        parametrized_test_2_a_id,
        codeowners=test_2_codeowners,
        source_file_info=test_2_source_info,
        resource="overriden resource name A",
    )

    parametrized_test_2_b_id = api.TestId(
        test_suite_1_id,
        "test_2",
        parameters='{"parameter_1": "value_is_b"}'
    )
    api.Test.discover(
      parametrized_test_2_b_id,
      codeowners=test_2_codeowners,
      source_file_info=test_2_source_info,
      resource="overriden resource name B"
    )

    test_3_id = api.TestId(test_suite_1_id, "test_3")
    api.Test.discover(test_3_id)

    test_4_id = api.TestId(test_suite_1_id, "test_4")
    api.Test.discover(test_4_id)


    # Start and execute items
    api.TestSession.start()

    api.TestModule.start(test_module_1_id)
    api.TestSuite.start(test_suite_1_id)

    # test_1 passes successfully
    api.Test.start(test_1_id)
    api.Test.mark_pass(test_1_id)

    # test_2's first parametrized test succeeds, but the second fails without attaching exception info
    api.Test.start(parametrized_test_2_a_id)
    api.Test.mark_pass(parametrized_test_2_a_id)

    api.Test.start(parametrized_test_2_b_id)
    api.Test.mark_fail(parametrized_test_2_b_id)

    # test_3 is skipped
    api.Test.start(test_3_id)
    api.Test.mark_skip(test_3_id, skip_reason="example skipped test")

    # test_4 fails, and attaches exception info
    api.Test.start(test_4_id)
    try:
      raise(ValueError("this test failed"))
    except:
      api.Test.mark_fail(test_4_id, exc_info=api.TestExcInfo(*sys.exc_info()))

    # Finish suites and modules
    api.TestSuite.finish(test_suite_1_id)
    api.TestModule.finish(test_module_1_id)
    api.TestSession.finish()
```

その他の設定については、[構成設定][2] を参照します。

[1]: https://github.com/DataDog/dd-trace-py
[2]: #configuration-settings
{{% /tab %}}

{{< /tabs >}}

## 構成設定{#configuration-settings}

SDK を構成するには、テストプロセスを開始する前に以下の環境変数を設定します。並列テストランナーの場合は、すべてのワーカーが継承できるように親プロセスで設定します。

`DD_SERVICE`(オプション)
: テスト対象のサービスまたはライブラリの名前。<br/>
**デフォルト**: リポジトリ名。利用できない場合は、pytest では `test`、unittest では `unittest` となります。<br/>
**例**: `my-python-app`

`DD_ENV` (オプション)
: テストが実行されている環境の名前。<br/>
**デフォルト**: `none`<br/>
**例**: `local`、`ci`

`DD_CIVISIBILITY_AGENTLESS_ENABLED=true` (エージェントレスモードでは必須)
: エージェントレスモードを有効にして、テスト結果を Datadog に直接送信します。<br/>
**デフォルト**: `false`

`DD_API_KEY` (エージェントレスモードでは必須)
: テスト結果のアップロードを認証するために使用する Datadog API キー。この変数はエージェントレスモードを有効にしません。<br/>
**デフォルト**: `(empty)`

`DD_SITE` (エージェントレスモードでは任意)
: テスト結果のアップロード先となる [Datadog サイト][4]。US1 以外のサイトを使用する場合にこの設定を行います。<br/>
**デフォルト**: `datadoghq.com`

`DD_TRACE_AGENT_URL` (Datadog Agent を使用する場合のみ)
: トレース収集用の Datadog Agent URL。形式は `http://hostname:port` です。<br/>
**デフォルト**: `http://localhost:8126`

`DD_TEST_SESSION_NAME` (オプション)
: `unit-tests`、`integration-tests`、`smoke-tests` などのテストグループを識別します。<br/>
**デフォルト**: CI ジョブ名とテストコマンド、または CI ジョブ名が利用できない場合はテストコマンド。<br/>
**例**: `unit-tests`、`integration-tests`、`smoke-tests`

`service` および `env` の予約タグの詳細については、[統合サービスタグ付け][2] を参照します。

その他の [Datadog Tracer の設定][3] オプションもすべて使用できます。

## Git メタデータの収集 {#collecting-git-metadata}

{{% ci-git-metadata %}}

## ベストプラクティス {#best-practices}

### テストセッション名 `DD_TEST_SESSION_NAME` {#test-session-name-dd-test-session-name}

`DD_TEST_SESSION_NAME` を使用して、テストセッションの名前と関連するテストグループを定義します。このタグの値の例は次のとおりです。

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

`DD_TEST_SESSION_NAME` が指定されていない場合、デフォルトは CI ジョブ名とテストコマンドになります。CI ジョブ名が利用できない場合は、テストコマンドが使用されます。

テストセッション名は、リポジトリ内で一意である必要があり、これにより異なるテストグループを区別できます。

#### `DD_TEST_SESSION_NAME`を使用するタイミング {#when-to-use-dd-test-session-name}

Datadogは、テストセッション間の対応関係を確立するために一連のパラメータを確認します。テストを実行するために使用されるテストコマンドもその 1 つです。テストコマンドに一時フォルダのように実行のたびに変化する文字列が含まれている場合、Datadogはそれらのセッションを互いに無関係なものと見なします。例: 

- `pytest --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`

テストコマンドが実行ごとに異なる場合、Datadog では `DD_TEST_SESSION_NAME` の使用を推奨します。

## 既知の制限事項 {#known-limitations}

{{< tabs >}}

{{% tab "pytest" %}}

テスト実行を変更する`pytest`用のプラグインは、予期しない動作を引き起こす可能性があります。

### 並列化 {#parallelization}

`pytest`に並列化を導入するプラグイン（[`pytest-xdist`][1]や[`pytest-forked`][2]など）は、並列化されたインスタンスごとに1つのセッションイベントを作成します。

これらのプラグインを `ddtrace` と併用するといくつかの問題が発生しますが、`dd-trace-py` の最近のバージョン(3.12.6 以降)では `pytest-xdist` について解決されています。例えば、個々のテストが失敗しても、セッション、モジュール、またはスイートが成功する場合があります。同様に、すべてのテストが成功しても、スイート、セッション、またはモジュールが失敗する場合があります。これは、これらのプラグインがワーカーサブプロセスを作成し、親プロセスで作成されたスパンが子プロセスからの結果を反映しない可能性があるために発生します。このため、現時点では **`ddtrace` と `pytest-forked` の併用はサポートされておらず、`pytest-xdist` は `ddtrace>=3.12.6` のみをサポートしています。**

各ワーカーはテスト結果を Datadog に個別に報告するため、異なるプロセスで実行されている同じモジュールのテストは、別々のモジュールイベントやスイートイベントを生成します。

テストイベントの総数（およびその正確性）は影響を受けません。個々のセッション、モジュール、またはスイートのイベントは、同じ `pytest` 実行(`pytest-forked` を使用)内の他のイベントと結果が一致しない場合があります。

### テストの順序{#test-ordering}

テストの実行順序を変更するプラグイン ([`pytest-randomly`][3] など) は、複数のモジュールイベントやスイートイベントを作成する可能性があります。モジュールイベントやスイートイベントの継続時間や結果も、`pytest` によって報告される結果と一致しない場合があります。

テストイベントの総数 (およびその正確性) に影響はありません。


[1]: https://pypi.org/project/pytest-xdist/
[2]: https://pypi.org/project/pytest-forked/
[3]: https://pypi.org/project/pytest-randomly/

{{% /tab %}}

{{% tab "unittest" %}}

場合によっては、`unittest` テストを並列実行すると、インストルメンテーションが正常に機能しなくなり、テストの最適化に影響を与える可能性があります。

Datadog では、テストの最適化への影響を防ぐため、一度に使用するプロセスを最大 1 つにすることを推奨します。

{{% /tab %}}

{{< /tabs >}}


## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/dd_libraries/python/
[2]: /ja/getting_started/tagging/unified_service_tagging
[3]: /ja/tracing/trace_collection/library_config/python/?tab=containers#configuration
[4]: /ja/getting_started/site/