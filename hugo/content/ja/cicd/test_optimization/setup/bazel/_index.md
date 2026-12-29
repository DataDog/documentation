---
aliases:
- /ja/tests/setup/bazel/
description: Datadog の公式 Bazel ルールを使用して、Bazel テストターゲットの Test Optimization を構成します。
further_reading:
- link: /tests/setup/
  tag: ドキュメント
  text: Test Optimization の構成
- link: /tests/explorer/
  tag: ドキュメント
  text: テスト結果とパフォーマンスの調査
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: テスト最適化のトラブルシューティング
title: Bazel を使用した Test Optimization の構成
---
Datadog は、Test Optimization のための公式 Bazel ルールを提供しています。これらのルールを使用して、Bazel テストターゲットを構成します。これらのルールは、Test Optimization のメタデータを読み取り、テスト実行中にローカルのペイロードファイルを書き込み、Bazel テストの完了後にテスト結果を Datadog にアップロードします。[`DataDog/rules_test_optimization`リポジトリ](https://github.com/DataDog/rules_test_optimization)ですべてのルールを確認します。

Bazel 統合では、Datadog のメタデータの取得をテスト実行外で行います。モジュールまたはリポジトリの解決中に、Bazel は Datadog から Test Optimization のメタデータを取得し、生成されたリポジトリを通じて公開します。テスト実行中、言語固有のマクロがメタデータの場所をテストプロセスに渡し、`TEST_UNDECLARED_OUTPUTS_DIR`の下にペイロードが書き込まれるように構成します。テスト終了後、`bazel run`を使用してdoctorおよびuploaderターゲットを実行します。

[Test Impact Analysis][1] および自動[カバレッジ構成][5]は、Bazel ではサポートされていません。

## 言語セットアップページ{#language-setup-pages}

Bazel テストターゲットには、言語固有のセットアップページを使用します。

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/bazel/go/" src="integrations_logos/golang-avatar.png" alt="Go" >}}
  {{< image-card href="/tests/setup/bazel/java/" src="integrations_logos/java_avatar.svg" alt="Java" >}}
  {{< image-card href="/tests/setup/bazel/python/" src="integrations_logos/python_avatar.svg" alt="Python" >}}
{{< /card-grid >}}

## 互換性{#compatibility}

このセクションには、以下の言語テストターゲットのセットアップページが含まれています。

| 言語| Bazel マクロ| 備考|
|---|---|---|
| Java | `dd_topt_java_test` | `dd-java-agent` JAR ラベルが必要です。[Java の互換性][2]を参照します。|
| Python | `dd_topt_py_test` | 管理対象の`pytest`ランナーと、リポジトリが所有する pytest ラッパーをサポートしています。[Python の互換性][3]を参照します。|
| Go | `dd_topt_go_test` | 各テストを`ddtest instrument`が準備する Go SDK でビルドします。[Go の互換性][4]を参照します。|

各言語のセットアップページに記載されている`datadog-rules-test-optimization`バージョンとピンを使用します。

## Bazel セットアップフローの仕組み{#how-the-bazel-setup-flow-works}

詳細なセットアップガイドについては、[言語別のセットアップページ](#language-setup-pages)を参照します。大まかに言うと、Bazel のセットアップは 4 つのパートで構成されています: 

1. `datadog-rules-test-optimization`モジュールと、お使いの言語用のコンパニオンモジュールを`MODULE.bazel`に追加します。
1. Datadog サービス名、ランタイム名、ランタイムバージョンを使用して、同期リポジトリを設定します。
1. 計装する各テストターゲットで、言語のテストルールを Datadog Bazel マクロに置き換えます。
1. テストを実行し、doctor ターゲットでローカルペイロードを検証し、uploader のドライランでエンリッチメントを検証してから、ペイロードをアップロードします。

リモート実行の場合は、テスト出力をローカルにダウンロードするように Bazel を設定します: 

```text
test:test-optimization --remote_download_outputs=all
```

ローカルの`test.outputs`ディレクトリがないと、doctor と uploader は`bazel test`後にペイロードファイルを検査できません。

## ペイロードのアップロード {#upload-payloads}

Bazel テストの完了後に、アップロードフローを実行します。`//tools/test_optimization`を、doctor ターゲットと uploader ターゲットを宣言したパッケージに置き換えます: 

```bash
bazel test --config=test-optimization //...
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

`DD_API_KEY`、`DD_SITE`、`DD_GIT_*`、またはアップロードエンドポイント変数は、`--test_env`経由で渡しません。同期メタデータを`--repo_env`で転送し、アップロード用の認証情報は uploader の実行時にのみ渡します。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/test_impact_analysis/
[2]: /ja/tests/setup/bazel/java/#compatibility
[3]: /ja/tests/setup/bazel/python/#compatibility
[4]: /ja/tests/setup/bazel/go/#compatibility
[5]: /ja/code_coverage/configuration/