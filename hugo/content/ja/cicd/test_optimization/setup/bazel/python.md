---
aliases:
- /ja/tests/setup/bazel/python/
code_lang: python
code_lang_weight: 30
description: Bazel の Python テストターゲット向けに Test Optimization を設定します。
further_reading:
- link: /tests/setup/bazel/
  tag: ドキュメント
  text: Bazel で Test Optimization を設定する
- link: /tests/explorer/
  tag: ドキュメント
  text: テスト結果とパフォーマンスを確認する
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: テスト最適化のトラブルシューティング
title: Python テスト用の Bazel ルール
type: multi-code-lang
---
Datadog は、Python 向けの Test Optimization の公式 Bazel ルールを提供しています。`dd_topt_py_test` を使用して `pytest` ターゲットを設定し、Bazel テストの実行中に同期済みの Test Optimization メタデータを読み取り、ペイロードを書き込みます。

## 互換性 {#compatibility}

サポートされているテストフレームワーク: 

- `pytest`

以下の最小バージョンを使用します: 

| コンポーネント | バージョン |
|---|---|
| `datadog-rules-test-optimization` | `>=1.2.0` |
| `datadog-rules-test-optimization-python` | `>=1.2.0` |
| Python ランタイムの例 | `>=3.12` |

Bazel ルールを使用するリポジトリが、Python ツールチェーン、`pytest`、`ddtrace`、およびロックファイルを管理します。

## 前提条件 {#prerequisites}

Bazel で Python テスト向けの Test Optimization を設定する前に: 

- CI シークレットストアに Datadog API キーを設定します。
- `DD_SITE` を `datadoghq.com` などの Datadog サイトに設定します。
- `datadog-rules-test-optimization` モジュールを解決できる Bazel ワークスペースを使用します。
- テストターゲットで使用する Python 依存関係リポジトリに `pytest` と `ddtrace` を追加します。

## モジュールの追加 {#add-modules}

コアモジュールと Python コンパニオンモジュールを `MODULE.bazel` に追加します: 

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

bazel_dep(name = "datadog-rules-test-optimization-python", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization-python",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    strip_prefix = "modules/python",
)
```

コアモジュールと Python コンパニオンモジュールには、同じコミット SHA を使用します。

## `WORKSPACE`モードを使用する{#use-workspace-mode}

Bzlmod が無効になっている場合は、`WORKSPACE` でコアリポジトリを宣言します。次に、公開されている Python ヘルパーを使用して、Python コンパニオンリポジトリを宣言します: 

```starlark
load("@bazel_tools//tools/build_defs/repo:git.bzl", "git_repository")

git_repository(
    name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

load(
    "@datadog-rules-test-optimization//tools/python:workspace_repositories.bzl",
    "datadog_python_test_optimization_workspace_repositories",
)

datadog_python_test_optimization_workspace_repositories(
    rto_commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    rules_python_repo_name = "rules_python",
)
```

利用側のリポジトリは、Python ツールチェーン、`pip_parse` または `pip.parse`、`pytest`、`ddtrace`、およびロックファイルを管理します。

## Test Optimization メタデータを設定する {#configure-test-optimization-metadata}

`MODULE.bazel` で同期リポジトリを設定します: 

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_sync.bzl",
    "test_optimization_sync_extension",
)

topt.test_optimization_sync(
    name = "test_optimization_data",
    service = "<SERVICE_NAME>",
    runtime_name = "python",
    runtime_version = "3.12",
)

use_repo(topt, "test_optimization_data")
```

## doctor ターゲットと uploader ターゲットを追加する {#add-doctor-and-uploader-targets}

doctor と uploader のペアを追加します。大規模なリポジトリでは、これらのターゲットを `//tools/test_optimization` のような軽量なパッケージに配置します。

```starlark
load("@datadog-rules-test-optimization//tools/core:test_optimization_targets.bzl", "dd_test_optimization_targets")

dd_test_optimization_targets(
    name = "test_optimization",
    sync_repo_name = "test_optimization_data",
    expected_targets = [
        "//python/pkg:pkg_py_test",
    ],
)
```

このマクロは以下を作成します。

- `//tools/test_optimization:dd_test_optimization_doctor`
- `//tools/test_optimization:dd_upload_payloads`

## Python テストターゲットの設定 {#configure-python-test-targets}

パッケージの `BUILD.bazel` ファイルで `dd_topt_py_test` を使用します。

```starlark
load("@python_deps//:requirements.bzl", "requirement")
load("@datadog-rules-test-optimization-python//:topt_py_test.bzl", "dd_topt_py_test")
load("@test_optimization_data//:export.bzl", "topt_data")

py_library(
    name = "pkg_lib",
    srcs = ["main.py"],
)

dd_topt_py_test(
    name = "pkg_py_test",
    srcs = glob(["test_*.py"]),
    imports = ["example/python/pkg"],
    deps = [
        ":pkg_lib",
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data,
)
```

デフォルトでは、`dd_topt_py_test` は `runner_mode = "managed_pytest"` を使用します。このモードでは、マクロはバンドルされた pytest エントリポイントを実行します。`PYTEST_ADDOPTS=--ddtrace` がまだ設定されていない場合、マクロはこれを設定し、Test Optimization メタデータのパスをテストプロセスに渡します。

## リポジトリで管理する pytest ラッパーを使用する {#use-a-repository-owned-pytest-wrapper}

リポジトリですでに Python テストラッパーを管理している場合は、`runner_mode = "consumer_runner"` を使用します。

```starlark
load("@python_deps//:requirements.bzl", "requirement")
load("@datadog-rules-test-optimization-python//:topt_py_test.bzl", "dd_topt_py_test")
load("@test_optimization_data//:export.bzl", "topt_data")
load("//tools/build:py_test.bzl", "repo_py_test")

dd_topt_py_test(
    name = "pkg_py_test",
    py_test_rule = repo_py_test,
    runner_mode = "consumer_runner",
    module_identifier = "example.python.pkg",
    srcs = glob(["test_*.py"]),
    deps = [
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data,
)
```

`consumer_runner` モードでは、リポジトリで管理するラッパーが pytest を実行し、`dd_topt_py_test` から渡された環境を保持する必要があります。ラッパーが `PYTEST_ADDOPTS` を設定する場合は、`--no-ddtrace` でプラグインを意図的に無効にしない限り、`--ddtrace` を含めます。

## テストの実行と検証{#run-and-validate-tests}

必要な Bazel 設定を追加します: 

```text
common:test-optimization --repo_env=DD_API_KEY
common:test-optimization --repo_env=DD_SITE
common:test-optimization --repo_env=DD_GIT_REPOSITORY_URL
common:test-optimization --repo_env=DD_GIT_BRANCH
common:test-optimization --repo_env=DD_GIT_TAG
common:test-optimization --repo_env=DD_GIT_COMMIT_SHA
common:test-optimization --repo_env=DD_PR_NUMBER
test:test-optimization --remote_download_outputs=all
```

テストの実行、ローカルペイロードの検証、エンリッチメントの検証、およびアップロードを行います。

```bash
bazel test --config=test-optimization //python/pkg:pkg_py_test
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

アップロードの認証情報、アップロードエンドポイント、または `DD_GIT_*` の値を `--test_env` 経由で渡さないでください。

## マルチサービス設定{#multi-service-setup}

1 つの Bazel ワークスペースが複数の Datadog サービスの Python テストを報告する場合は、マルチ同期拡張機能を使用します: 

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_multi_sync.bzl",
    "test_optimization_multi_sync_extension",
)

topt.test_optimization_multi_sync(
    name = "test_optimization_data",
    services = ["py-service-a", "py-service-b"],
    runtime_name = "python",
    runtime_version = "3.12",
)

use_repo(
    topt,
    "test_optimization_data",
    "test_optimization_data_py_service_a",
    "test_optimization_data_py_service_b",
)
```

テストターゲットで `topt_data_by_service` を渡し、サービスを選択します: 

```starlark
load("@test_optimization_data//:export.bzl", "topt_data_by_service")

dd_topt_py_test(
    name = "pkg_py_test",
    srcs = glob(["test_*.py"]),
    imports = ["example/python/pkg"],
    deps = [
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data_by_service,
    topt_service = "py_service_a",
)
```

## 既知の制限事項{#known-limitations}

- Bazel 向けの [テスト影響分析][1] はサポートされていません。
- Bazel 向けの自動 [カバレッジ設定][2] はサポートされていません。
- `dd_topt_py_test``pytest` をサポートしています。
- `consumer_runner` モードでは、リポジトリで管理するラッパーが ddtrace プラグインを有効にして pytest を実行する必要があります。

## トラブルシューティング{#troubleshooting}

### ターゲットは成功するが、Datadog にテストが表示されない {#the-target-passes-but-no-tests-appear-in-datadog}

これは、カスタムラッパーが ddtrace プラグインを有効にして pytest を実行しない場合に発生する可能性があります。また、ラッパーが `dd_topt_py_test` から渡された環境を保持しない場合や、Datadog マクロの代わりに通常の `py_test` ターゲットを使用する場合にも発生する可能性があります。

この問題を解決するには: 

1. ターゲットが `dd_topt_py_test` を使用していることを確認します。
1. `consumer_runner` を使用する場合は、ラッパーが `--ddtrace` で pytest を実行していることを確認します。
1. アップロードの前に doctor ターゲットを実行します。
1. 実際のアップロードの前に、uploader のドライランでエンリッチメントを検証します。

### doctor がペイロードの欠落を報告する {#the-doctor-reports-missing-payloads}

これは、計測対象のターゲットが実行されなかった場合、テスト出力がローカルにダウンロードされなかった場合、またはペイロードが `TEST_UNDECLARED_OUTPUTS_DIR` の下に書き込まれなかった場合に発生する可能性があります。

この問題を解決するには: 

1. doctor を実行する前に、該当する `dd_topt_py_test` ターゲットを実行します。
1. リモート実行の場合は、`.bazelrc` に `test:test-optimization --remote_download_outputs=all` を追加します。
1. ターゲットが `pytest` と `ddtrace` の両方に依存していることを確認します。

### `consumer_runner`分析中に失敗する{#consumer-runner-fails-during-analysis}

これは、`runner_mode = "consumer_runner"` がリポジトリで管理する pytest ランナーなしで基本の `py_test` ルールを使用している場合に発生する可能性があります。

この問題を解決するには、`py_test_rule` でリポジトリの Python テストラッパーを渡すか、ddtrace プラグインを有効にして pytest を実行する明示的な `main` を渡すか、`runner_mode = "managed_pytest"` を使用します。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/test_impact_analysis/
[2]: /ja/code_coverage/configuration/