---
aliases:
- /ja/tests/setup/bazel/go/
code_lang: go
code_lang_weight: 60
description: Bazel の Go テストターゲット向けに Test Optimization を設定します。
further_reading:
- link: /tests/setup/bazel/
  tag: ドキュメント
  text: Bazel での Test Optimization の設定
- link: /tests/explorer/
  tag: ドキュメント
  text: テスト結果とパフォーマンスの確認
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: Test Optimization のトラブルシューティング
title: Go テスト用の Bazel ルール
type: multi-code-lang
---
Datadog は、Go の Test Optimization 向けに公式の Bazel ルールを提供しています。これらのルールは、[`ddtest instrument`][3] が準備する Go SDK を使用して、計測された各テストをビルドします。Go モジュールの `go.mod` に Datadog への依存関係を追加する必要はなく、計測のためにホストに Go をインストールする必要もありません。ガイド付きブートストラップは、推奨される Test Optimization のデフォルト設定で Datadog の `dd_topt_go_test` マクロを呼び出すローカルの `dd_go_test` ラッパーを作成します。ブートストラップを実行した後、パッケージの `BUILD.bazel` ファイルで `dd_go_test` を使用します。独自のラッパーを管理する場合は、`dd_topt_go_test` を直接使用します。

## 互換性{#compatibility}

サポートされているテストフレームワーク: 

- `testing` パッケージ
- [Testify][4] スイート

以下の最小バージョンを使用します: 

| コンポーネント | バージョン |
|---|---|
| `datadog-rules-test-optimization` | `>=2.0.0` |
| `datadog-rules-test-optimization-go` | `>=2.0.0` |
| `rules_go` | `>=0.59.0` |
| Go | `>=1.25.0` |
| `github.com/DataDog/dd-trace-go/v2`(プロジェクトが依存している場合) | `>=2.10.0` |

ルールが使用する `ddtest` のリリースは固定されているため、`ddtest` をインストールする必要はありません。

## 前提条件{#prerequisites}

Bazel で Go テスト向けの Test Optimization を設定する前に、以下を確認します: 

- CI のシークレットストアに Datadog API キーを設定します。
- `DD_SITE` を `datadoghq.com` などの Datadog サイトに設定します。
- `datadog-rules-test-optimization` モジュールを解決できる Bazel ワークスペースを使用します。
- テスト対象の Go パッケージには Go モジュールを使用します。

## モジュールの追加 {#add-modules}

コアモジュール、Go コンパニオンモジュール、`rules_go` を `MODULE.bazel` に追加します: 

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "2.0.0")
archive_override(
    module_name = "datadog-rules-test-optimization",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0",
)

bazel_dep(name = "datadog-rules-test-optimization-go", version = "2.0.0")
archive_override(
    module_name = "datadog-rules-test-optimization-go",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0/modules/go",
)

bazel_dep(name = "rules_go", version = "0.60.0")
```

コアモジュールと Go コンパニオンモジュールには、同じアーカイブとチェックサムを使用します。

## `WORKSPACE` モードの使用 {#use-workspace-mode}

Bzlmod が無効な場合は、まずアップストリームの `rules_go` を `io_bazel_rules_go` として宣言し、次にコアリポジトリを宣言します。公開されている Go ヘルパーを使用して、Go コンパニオンリポジトリを宣言します。`rules_go` のセットアップ後、`topt_go_ddtest_workspace_repositories` を呼び出して、インストルメント化された Go SDK を宣言し、そのツールチェーンを登録します。

```starlark
load("@bazel_tools//tools/build_defs/repo:http.bzl", "http_archive")

http_archive(
    name = "io_bazel_rules_go",
    integrity = "sha256-htPcj1nSU1JPkzqvLzwFiWywtgX8NbRgwLSwOZlhJMY=",
    urls = ["https://github.com/bazel-contrib/rules_go/releases/download/v0.60.0/rules_go-v0.60.0.zip"],
)

http_archive(
    name = "datadog-rules-test-optimization",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0",
)

load(
    "@datadog-rules-test-optimization//tools/go:workspace_repositories.bzl",
    "datadog_go_test_optimization_workspace_repositories",
)

datadog_go_test_optimization_workspace_repositories(
    rto_commit = "4ee137661f3c1c5360cf5e9a35b286f280837779",
    datadog_fetch = "archive",
    rto_archive_url = "https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz",
    rto_archive_sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    rto_archive_prefix = "rules_test_optimization-2.0.0",
)

load("@io_bazel_rules_go//go:deps.bzl", "go_register_toolchains", "go_rules_dependencies")

go_rules_dependencies()

load("@rules_shell//shell:repositories.bzl", "rules_shell_dependencies", "rules_shell_toolchains")

rules_shell_dependencies()

rules_shell_toolchains()

go_register_toolchains(version = "1.25.0")

load(
    "@datadog-rules-test-optimization-go//:topt_go_ddtest_repository.bzl",
    "topt_go_ddtest_workspace_repositories",
)

topt_go_ddtest_workspace_repositories(go_version = "1.25.0")
```

インストルメント化された Go SDK リポジトリは `rules_go` を `io_bazel_rules_go` という名前で読み込むため、他の名前を指定するとヘルパーは失敗します。残りのセットアップを生成するには、[大規模リポジトリ](#large-repositories)で説明されているように、`--workspace-mode` を指定してブートストラップを実行します。

## ガイド付きブートストラップの実行 {#run-guided-bootstrap}

単一サービスの Go ワークスペースの場合は、ガイド付きブートストラップを実行します: 

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --guided \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --write-bazelrc
```

ブートストラップによって、ローカルラッパーターゲットと `test-optimization` という名前の管理対象 `.bazelrc` 設定が作成されます。Go モジュールを変更したり、Go コマンドを実行したりすることはありません。

ブートストラップは、計測する Go SDK を選択する管理対象ブロックを `MODULE.bazel` に追加します。`--runtime-version` はその SDK の Go バージョンを設定します: 

```starlark
topt_go_ddtest = use_extension(
    "@datadog-rules-test-optimization-go//:topt_go_ddtest_extension.bzl",
    "topt_go_ddtest",
)
topt_go_ddtest.sdk(go_version = "1.25.0")
```

ブートストラップを使用しない場合は、これらの行をルートの `MODULE.bazel` に追加し、[インストールリファレンス][5] の説明に従って、メタデータ同期、`test-optimization` Bazel 設定、ドクターとアップローダーのターゲットを設定します。代わりに `go.mod` ファイルから Go バージョンを読み取るには、`topt_go_ddtest.sdk(go_mod = "//:go.mod")` を使用します。`go.mod` ファイルのディレクトリは、Bazel パッケージである必要があります。

Go モジュールがワークスペースのルートより下にある場合は、そのパスを渡します: 

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --guided \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --go-module-dir path/to/go-module \
  --write-bazelrc
```

## テストターゲットの設定{#configure-test-targets}

ブートストラップがローカルラッパーを書き込んだ後、パッケージの `BUILD.bazel` ファイルで、生成された `dd_go_test` ラッパーを使用します。ラッパーは `dd_topt_go_test` を呼び出します: 

```starlark
load("@rules_go//go:def.bzl", "go_library")
load("//tools/build:dd_go_test.bzl", "dd_go_test")

go_library(
    name = "pkg_lib",
    srcs = ["main.go"],
)

dd_go_test(
    name = "pkg_go_test",
    srcs = ["main_test.go"],
    embed = [":pkg_lib"],
)
```

`WORKSPACE` モードでは、`@io_bazel_rules_go//go:def.bzl` から `go_library` を読み込みます。

`embed = [":pkg_lib"]` を使用して、マクロが `rules_go` プロバイダーから Go のインポートパスを推論し、一致するモジュールごとの Test Optimization メタデータを選択できるようにします。

ガイド付きブートストラップの代わりに手動ラッパーを使用する場合は、`dd_topt_go_test` を呼び出します: 

```starlark
load("@rules_go//go:def.bzl", "go_library")
load("@datadog-rules-test-optimization-go//:topt_go_test.bzl", "dd_topt_go_test")
load("@test_optimization_data//:export.bzl", "topt_data")

go_library(
    name = "pkg_lib",
    srcs = ["main.go"],
)

dd_topt_go_test(
    name = "pkg_go_test",
    srcs = ["main_test.go"],
    embed = [":pkg_lib"],
    topt_data = topt_data,
)
```

## テストの実行と検証{#run-and-validate-tests}

生成された Bazel 設定を使用してテストを実行します。設定によってテスト出力が ZIP 形式に圧縮されるため、ドクターとアップローダーはテスト実行のビルドイベントファイルを通じてそれらを読み取ります: 

```bash
BEP_FLAGS="--bep-json=$PWD/bep.json --freshness-source=bep --freshness-mode=required --artifact-source=bep --artifact-staging-dir=$PWD/.topt/artifacts"
bazel test --config=test-optimization --build_event_json_file="$PWD/bep.json" //...
bazel run --config=test-optimization //:dd_test_optimization_doctor -- $BEP_FLAGS
bazel run --config=test-optimization //:dd_upload_payloads -- $BEP_FLAGS --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //:dd_upload_payloads -- $BEP_FLAGS
```

ドクターとアップローダーは、今回の呼び出しで実行されたテストの結果のみを受け入れます。すべてのテスト結果が Bazel キャッシュからのものである場合、ドクターは検証すべき新しい結果がないと報告します。

Test Optimization のランタイム変数を手動で設定する必要はありません。`dd_topt_go_test` マクロは、以下の変数を生成されるテストターゲットに追加します: 

`DD_CIVISIBILITY_ENABLED`
: Go テストプロセスで Test Optimization を有効にします。

`DD_TEST_OPTIMIZATION_MANIFEST_FILE`
: Go テストプロセスが、同期済みの Test Optimization メタデータを参照するように設定します。

`DD_TEST_OPTIMIZATION_PAYLOADS_IN_FILES`
: ペイロードが `TEST_UNDECLARED_OUTPUTS_DIR` 以下に JSON ファイルとして書き込まれるように設定します。

`env` 属性を `dd_topt_go_test` に渡す場合は、これらの変数をマクロ用に予約します。

## 大規模リポジトリ{#large-repositories}

大規模な WORKSPACE リポジトリでは、bootstrap `--workspace-mode` を使用して、リポジトリの設定全体を出力します。`io_bazel_rules_go` 宣言は残し、[`WORKSPACE` モードの使用](#use-workspace-mode)にあるブロックを、出力の残りの部分に置き換えます。Go コンパニオンリポジトリがすでに宣言されていると、ヘルパーが失敗するためです。出力には `rules_shell` 呼び出しが含まれていないため、`go_rules_dependencies()` の後に残します: 

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --workspace-mode \
  --print-workspace-snippet \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --sync-repo-name test_optimization_data \
  --rto-commit 4ee137661f3c1c5360cf5e9a35b286f280837779 \
  --datadog-fetch archive \
  --rto-archive-url https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz \
  --rto-archive-sha256 2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f \
  --rto-archive-prefix rules_test_optimization-2.0.0
```

次に、`--print-workspace-snippet` なしで bootstrap を実行し、ローカルのひな形を書き出します。Bootstrap は `WORKSPACE` を編集しません: 

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --workspace-mode \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --sync-repo-name test_optimization_data \
  --write-bazelrc \
  --write-wrapper-template \
  --wrapper-file dd_go_test.bzl
```

このモードでは、Bootstrap はドクターとアップローダーのターゲットを作成しません。`//tools/test_optimization` のような軽量パッケージにドクターとアップローダーのターゲットを 1 組定義し、[テストの実行と検証](#run-and-validate-tests)にあるルートターゲットの代わりに、そのラベルを使用します。`--write-root-targets` は、これらのターゲットをルートの `BUILD` ファイルに保持する小規模なリポジトリでのみ使用します。

リポジトリ固有のスケジューリング、タグ、不安定なテストのポリシー、Docker のデフォルト設定、プラットフォームの制約は、ローカルラッパーに保持します。最適化されたラッパーでは、Test Optimization の設定のみを管理します。

### 既存の Go SDK の計測 {#instrument-an-existing-go-sdk}

デフォルトでは、ルールは各実行プラットフォーム用の公式 Go SDK をダウンロードします。リポジトリですでに宣言されている SDK を計測するには、各実行プラットフォームをその SDK のルートにあるファイルにマッピングします。`go_version` をその SDK のバージョンに設定します: 

```starlark
topt_go_ddtest.sdk(
    base_sdk_roots = {"linux_amd64": "@<GO_SDK_REPOSITORY>//:ROOT"},
    exec_platforms = ["linux_amd64"],
    go_version = "1.25.0",
)
```

SDK が Go の実験的機能を使用している場合は、それらを `experiments` に列挙します。`WORKSPACE` モードでは、同じ引数を `topt_go_ddtest_workspace_repositories` に渡します。

### SDK バリアントの追加 {#add-sdk-variants}

計測されたテストは、`data` 内のバイナリや実行ツールを含め、そのテストに依存するすべての Go ターゲットを計測済みの SDK でビルドします。デフォルトの SDK は、`sdk_version` を設定していないターゲットと、`1`、`1.25`、`1.25.0` など、その `go_version` と一致する値を持つターゲットに使用されます。

インストルメント化されたテストの下にあるターゲットが`go_cross_binary(sdk_version = "1.25.0fips")`などの別のSDKを選択する場合は、同じ`sdk_version`を持つSDKバリアントを追加します。

```starlark
topt_go_ddtest.sdk(
    experiments = ["boringcrypto"],
    go_version = "1.25.0",
    sdk_version = "1.25.0fips",
)
```

`WORKSPACE`モードでは、バリアントを`topt_go_ddtest_workspace_repositories`に渡します。

```starlark
topt_go_ddtest_workspace_repositories(
    go_version = "1.25.0",
    sdk_variants = [{
        "experiments": ["boringcrypto"],
        "go_version": "1.25.0",
        "sdk_version": "1.25.0fips",
    }],
)
```

## Orchestrion からの移行 {#migrate-from-orchestrion}

以前のバージョンのルールでは、Orchestrionと`rules_go`フォークを使用してGoテストをインストルメント化していました。ワークスペースを `ddtest instrument` に移行するには: 

1. `dd_topt_go_test`呼び出しとラッパーから`orchestrion_mode`属性と`orchestrion_pin_files`属性を削除します。これらの属性が設定されている間、ビルドは移行メッセージを表示して失敗します。
1. フォークを指す`rules_go`オーバーライドと、その`rules_go_orchestrion_tool`リポジトリを持つ`orchestrion`拡張機能を削除します。`WORKSPACE`モードでは、アップストリームの`rules_go`を宣言し、Goヘルパーの`rules_go_fetch`、`rules_go_upstream`、および`rules_go_variant`引数を削除し、`dd_topt_go_orchestrion_tool_repo`呼び出しを削除します。
1. `orchestrion.tool.go`と`orchestrion.yml`、およびバージョンの固定にのみ使用していた`go.mod`内のOrchestrionと`dd-trace-go`の要件を削除します。
1. [モジュールの追加](#add-modules)に示すようにモジュールを更新し、`--dd-trace-go-version`や`--orchestrion-version`など、削除されたフラグなしでブートストラップを再実行します。ブートストラップは `MODULE.bazel` 内の管理対象の Orchestrion ブロックを置き換えます。`WORKSPACE`モードでは、[`WORKSPACE`モードの使用](#use-workspace-mode) に示すように `topt_go_ddtest_workspace_repositories` を呼び出します。
1. 以前のバージョンで検証スクリプトが生成された場合は、`--write-validation-script` を指定してブートストラップを再実行し、スクリプトを再生成します。古いスクリプトは `rules_go` フォークのターゲットをクエリし、テストが実行される前に終了します。
1. ターゲットメタデータから `bazel.go.orchestrion.*` キーを読み取る場合は、代わりに `bazel.go.instrumentation.*` と `bazel.go.sdk.*` を読み取ります。

## 既知の制限事項 {#known-limitations}

- Bazel 向けの[テスト影響分析][1]はサポートされていません。
- Bazel 向けの自動[カバレッジ設定][2]はサポートされていません。
- Bzlmod を使用する場合、`rules_go` `0.65.0`は、`go_deps`内の`golang.org/x/mod`および`golang.org/x/sys`を、Go 1.26 を必要とするリリースに引き上げます。ターゲットがこれらに依存しており、お使いの Go SDK が 1.25 である場合は、`rules_go` `0.64.2`以前のバージョンを使用してください。

## トラブルシューティング {#troubleshooting}

### doctor によるペイロードの欠落 {#the-doctor-reports-missing-payloads} の報告

これは、インストルメント化されたテストターゲットが実行されなかった場合に発生する可能性があります。また、テスト出力がローカルにダウンロードされなかった場合や、テストターゲットがDatadogラッパーではなく生の`go_test`ルールを使用している場合にも発生する可能性があります。

この問題を解決するには: 

1. doctor を実行する前に、該当する `dd_go_test` または `dd_topt_go_test` ターゲットを実行します。
1. リモート実行の場合は、`.bazelrc` に `test:test-optimization --remote_download_outputs=all` を追加します。
1. テストコマンドに `--config=test-optimization` が含まれていることを確認します。この設定がないと、ラッパーは生の`go_test`をビルドします。

### ドクターが`full_bundle_no_match` {#the-doctor-reports-full-bundle-no-match}を報告します

これは、マクロがGoテストターゲットをモジュールごとのメタデータバンドルにマッピングできない場合に発生する可能性があります。

この問題を解決するには、マクロが`rules_go`と同じインポートパスを推論できるように、`go_library`と`embed = [":pkg_lib"]`を使用することをお勧めします。`module_label_override` は、想定されるモジュールラベルがわかっている場合にのみ使用します。

### `need a Go SDK to instrument` {#the-test-fails-with-need-a-go-sdk-to-instrument} によるテストの失敗

これは、ルートモジュールに`topt_go_ddtest.sdk(...)`タグがない場合に発生する可能性があります。他のモジュールのタグは無視されます。

この問題を解決するには、[ガイド付きブートストラップの実行](#run-guided-bootstrap)に示すようにタグを追加します。`WORKSPACE` モードでは、`topt_go_ddtest_workspace_repositories` を呼び出します。

### `No instrumented Go SDK matches sdk_version` {#the-build-fails-with-no-instrumented-go-sdk-matches-sdk-version} によるビルドの失敗

これは、インストルメント化されたテストの下位ターゲットが、インストルメント化されたSDKによって提供されない`sdk_version`を選択した場合に発生する可能性があります。

この問題を解決するには、その `sdk_version` を持つ SDK バリアントを追加します。[SDK バリアントの追加](#add-sdk-variants)を参照します。

### `base SDK` および `go_version` {#the-fetch-fails-with-base-sdk-and-go-version} によるフェッチの失敗

これは、たとえば `go.mod` 内の `go` ディレクティブの変更後に、`base_sdk_roots` 内の SDK のバージョンが `go_version` と異なる場合に発生する可能性があります。

この問題を解決するには、`go_version` をベース SDK のバージョンに設定するか、`base_sdk_roots` がそのバージョンの SDK を指すようにします。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/test_impact_analysis/
[2]: /ja/code_coverage/configuration/
[3]: /ja/tests/setup/go/
[4]: https://github.com/stretchr/testify
[5]: https://github.com/DataDog/rules_test_optimization/blob/v2.0.0/docs/Installation_Reference.md