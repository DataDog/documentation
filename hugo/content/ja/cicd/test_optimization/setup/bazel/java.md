---
aliases:
- /ja/tests/setup/bazel/java/
code_lang: java
code_lang_weight: 10
description: Bazel の Java テストターゲット向けに Test Optimization を設定します。
further_reading:
- link: /tests/setup/bazel/
  tag: ドキュメント
  text: Bazel で Test Optimization を設定する
- link: /tests/explorer/
  tag: ドキュメント
  text: テスト結果とパフォーマンスを調べる
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: Test Optimization のトラブルシューティング
title: Java テスト用の Bazel ルール
type: multi-code-lang
---
Datadog は、Java Test Optimization 向けの公式 Bazel ルールを提供しています。`dd_topt_java_test` を使用して、Java テストターゲットが Datadog Java トレーサーを使用して実行され、Bazel のテスト実行中に Test Optimization のペイロードを書き込むように設定します。

## 互換性 {#compatibility}

以下の最小バージョンを使用します: 

| コンポーネント | バージョン |
|---|---|
| `datadog-rules-test-optimization` | `>=1.2.0` |
| `datadog-rules-test-optimization-java` | `>=1.2.0` |
| Java ランタイムの例 | `>=17` |
| `dd-java-agent` 例 | `>=1.60.0` |

Datadog の Bazel ルールは、Bazel で実行される Java テストに Test Optimization を設定するための公式の方法です。

## 前提条件 {#prerequisites}

Bazel で Java テストの Test Optimization を設定する前に: 

- Datadog API キーを CI シークレットストアに設定します。
- `DD_SITE` を `datadoghq.com` などの Datadog サイトに設定します。
- `datadog-rules-test-optimization` モジュールを解決できる Bazel ワークスペースを使用します。
- `dd-java-agent` JAR を Bazel で利用できるようにします。

## モジュールを追加 {#add-modules}

コアモジュールと Java コンパニオンモジュールを `MODULE.bazel` に追加します: 

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

bazel_dep(name = "datadog-rules-test-optimization-java", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization-java",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    strip_prefix = "modules/java",
)
```

コアモジュールと Java コンパニオンモジュールには、同じコミット SHA を使用します。

## `WORKSPACE` モードを使用 {#use-workspace-mode}

Bzlmod が無効な場合は、`WORKSPACE` でコアリポジトリを宣言します。次に、公開されている Java ヘルパーを使用して Java コンパニオンリポジトリを宣言します: 

```starlark
load("@bazel_tools//tools/build_defs/repo:git.bzl", "git_repository")

git_repository(
    name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

load(
    "@datadog-rules-test-optimization//tools/java:workspace_repositories.bzl",
    "datadog_java_test_optimization_workspace_repositories",
)

datadog_java_test_optimization_workspace_repositories(
    rto_commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    rules_java_repo_name = "rules_java",
)
```

利用側のリポジトリが、Java ルール、Java ツールチェーン、テストフレームワークの依存関係、および `dd-java-agent` アーティファクトを管理します。

## Test Optimization のメタデータを設定 {#configure-test-optimization-metadata}

`MODULE.bazel` で同期リポジトリを設定します: 

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_sync.bzl",
    "test_optimization_sync_extension",
)

topt.test_optimization_sync(
    name = "test_optimization_data",
    service = "<SERVICE_NAME>",
    runtime_name = "java",
    runtime_version = "17",
)

use_repo(topt, "test_optimization_data")
```

`dd-java-agent` JAR を Bazel のファイル依存関係として宣言します。`dd_topt_java_test` マクロには `agent_jar` ラベルが必要です: 

```starlark
http_file = use_repo_rule("@bazel_tools//tools/build_defs/repo:http.bzl", "http_file")

http_file(
    name = "dd_java_agent",
    downloaded_file_path = "dd-java-agent.jar",
    urls = ["https://repo1.maven.org/maven2/com/datadoghq/dd-java-agent/1.60.0/dd-java-agent-1.60.0.jar"],
)
```

## doctor と uploader のターゲットを追加 {#add-doctor-and-uploader-targets}

doctor と uploader のペアを追加します。大規模なリポジトリでは、これらのターゲットを `//tools/test_optimization` のような軽量パッケージに配置します。

```starlark
load("@datadog-rules-test-optimization//tools/core:test_optimization_targets.bzl", "dd_test_optimization_targets")

dd_test_optimization_targets(
    name = "test_optimization",
    sync_repo_name = "test_optimization_data",
    expected_targets = [
        "//java/pkg:pkg_java_test",
    ],
)
```

このマクロは以下を作成します: 

- `//tools/test_optimization:dd_test_optimization_doctor`
- `//tools/test_optimization:dd_upload_payloads`

## Java テストターゲットを設定 {#configure-java-test-targets}

パッケージの `BUILD.bazel` ファイルで `dd_topt_java_test` を使用します: 

```starlark
load("@datadog-rules-test-optimization-java//:topt_java_test.bzl", "dd_topt_java_test")
load("@test_optimization_data//:export.bzl", "topt_data")

java_library(
    name = "pkg_lib",
    srcs = ["Hello.java"],
)

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    deps = [":pkg_lib"],
    test_class = "com.example.pkg.HelloTest",
    stage_sources = True,
    topt_data = topt_data,
    agent_jar = "@dd_java_agent//file",
)
```

このマクロは `-javaagent` で Datadog Java トレーサーを注入し、エージェント JAR をテストのランタイムデータに追加します。また、Java テストプロセスで Test Optimization を有効にし、ペイロードを `TEST_UNDECLARED_OUTPUTS_DIR` の下に JSON ファイルとして書き込むように設定します。

### オプションのパラメータ {#optional-parameters}

`dd_topt_java_test` は以下のオプションパラメータを受け入れます: 

| パラメータ | デフォルト | 説明 |
|---|---|---|
| `stage_sources` | `false` | `true` の場合、Java トレーサーが `test.source.file`、`test.source.start`、`test.source.end` のタグに値を設定できるよう、ターゲットが直接参照する `srcs` をテストの runfiles に追加します。これがない場合でもテストは合格し、ペイロードはアップロードされますが、ソースの場所に関するメタデータは存在しません。|
| `java_test_rule` | `java_test` | 基盤となる `java_test` ルールをオーバーライドします。これは、カスタムテストマクロをラップする場合にのみ設定します。[リポジトリ独自の Java ラッパーを使用する](#use-a-repository-owned-java-wrapper)を参照します。|

## リポジトリ独自の Java ラッパーを使用する {#use-a-repository-owned-java-wrapper}

リポジトリですでに Java テストラッパーを管理している場合は、`java_test_rule` を使用してそれを渡します: 

```starlark
load("@datadog-rules-test-optimization-java//:topt_java_test.bzl", "dd_topt_java_test")
load("@test_optimization_data//:export.bzl", "topt_data")
load("//tools/build:java_test.bzl", "repo_java_test")

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    deps = [":pkg_lib"],
    test_class = "com.example.pkg.HelloTest",
    java_test_rule = repo_java_test,
    stage_sources = True,
    topt_data = topt_data,
    agent_jar = "@dd_java_agent//file",
)
```

リポジトリのラッパーは、`dd_topt_java_test` から渡される `env`、`jvm_flags`、`data`、`tags`、および可視性の値を保持し、実際の Java テストプロセスを実行する必要があります。リポジトリ固有の機能フラグ、スケジューリング、不安定なテストのポリシー、フレームワークの選択は、ラッパーレイヤーで管理します。

## テストの実行と検証 {#run-and-validate-tests}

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

テストを実行し、ローカルペイロードとエンリッチメントを検証して、アップロードします: 

```bash
bazel test --config=test-optimization //java/pkg:pkg_java_test
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

アップロード認証情報、アップロードエンドポイント、`DD_GIT_*` の値を `--test_env` 経由で渡さないようにします。

## マルチサービス設定 {#multi-service-setup}

1 つの Bazel ワークスペースから複数の Datadog サービスの Java テストを報告する場合は、マルチ同期拡張機能を使用します: 

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_multi_sync.bzl",
    "test_optimization_multi_sync_extension",
)

topt.test_optimization_multi_sync(
    name = "test_optimization_data",
    services = ["java-service-a", "java-service-b"],
    runtime_name = "java",
    runtime_version = "17",
)

use_repo(
    topt,
    "test_optimization_data",
    "test_optimization_data_java_service_a",
    "test_optimization_data_java_service_b",
)
```

テストターゲットで `topt_data_by_service` を渡し、サービスを選択します: 

```starlark
load("@test_optimization_data//:export.bzl", "topt_data_by_service")

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    test_class = "com.example.pkg.HelloTest",
    stage_sources = True,
    topt_data = topt_data_by_service,
    topt_service = "java_service_a",
    agent_jar = "@dd_java_agent//file",
)
```

## 既知の制限事項 {#known-limitations}

- Bazel の [Test Impact Analysis][1] はサポートされていません。
- `dd_topt_java_test``agent_jar` ラベルが必要です。
- Bazel の自動 [カバレッジ設定][2] はサポートされていません。

## トラブルシューティング {#troubleshooting}

### `agent_jar` の欠落によるテストターゲットの失敗 {#the-test-target-fails-because-agent-jar-is-missing}

これは、`dd_topt_java_test` が Datadog Java トレーサー JAR を指すラベルを受け取らない場合に発生する可能性があります。

この問題を解決するには、`http_file`、`maven_install`、またはリポジトリが管理する filegroup で JAR を宣言し、そのラベルを `agent_jar` に渡します。

### テストは実行されるが Datadog に結果が表示されない {#tests-run-but-datadog-does-not-show-results}

これは、テストターゲットが `java_test` ルールをそのまま使用している場合に発生する可能性があります。また、ペイロードファイルがローカルにダウンロードされていない場合や、アップローダーが同期されたコンテキストデータを受け取らなかった場合にも発生する可能性があります。

この問題を解決するには: 

1. ターゲットが `dd_topt_java_test` を使用していることを確認します。
1. リモート実行の場合は、`.bazelrc` に `test:test-optimization --remote_download_outputs=all` を追加します。
1. アップロード前に doctor ターゲットを実行します。
1. 実際のアップロードの前に、アップローダーのドライランによるエンリッチメント検証を実行します。

### doctor による Git メタデータの欠落報告 {#the-doctor-reports-missing-git-metadata}

これは、メタデータの同期中にリポジトリ URL、コミット SHA、ブランチ、またはタグのメタデータが利用できない場合に発生する可能性があります。

この問題を解決するには、`--test_env` ではなく `--repo_env` を通じて Git メタデータを渡します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/test_impact_analysis/
[2]: /ja/code_coverage/configuration/