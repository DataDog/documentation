---
aliases:
- /ja/tests/early_flake_detection
- /ja/tests/flaky_test_management/early_flake_detection
- /ja/tests/flaky_tests/early_flake_detection/
description: Early Flake Detection を使用して、デフォルトブランチに影響が出る前に不安定なテストを検出します。
further_reading:
- link: /tests
  tag: ドキュメント
  text: Test Optimization について
- link: /tests/flaky_test_management
  tag: ドキュメント
  text: Flaky Test Management について
- link: /pr_gates
  tag: ドキュメント
  text: PR Gates について
title: Early Flake Detection
---
## 概要 {#overview}

Early Flake Detection は、開発サイクルの早い段階で[不安定なテスト][1]を特定することでコード品質を向上させる、Datadog のテストの不安定性に対するソリューションです。不安定なテストの詳細については、[Flaky Test Management][2]を参照してください。

新しく追加されたテストを複数回実行することで、Datadog はこれらのテストがデフォルトブランチにマージされる前に不安定性を検出できます。調査によると、このアプローチでは不安定なテストの最大[75%][3]を特定できます。

既知のテスト
: Datadog のバックエンドは、特定のテストサービスに対する一意のテストを保存します。テストセッションが実行される前に、Datadog ライブラリはこれらの既知のテストのリストを取得します。

新しいテストの検出
: テストが既知のテストリストに含まれていない場合、それは **新しい**テストとみなされ、最大 10 回まで自動的に再試行されます。

不安定性の特定
: テストを複数回実行することで、テストが断続的に成功したり失敗したりする原因となる競合状態などの問題を明らかにするのに役立ちます。テストの試行が一度でも失敗すると、そのテストは自動的に不安定なテストとしてタグ付けされます。

テストを複数回実行することで、不安定性を引き起こすランダムな条件を明らかにする可能性が高まります。Early Flake Detection は、安定した信頼性の高いテストのみがデフォルトブランチに統合されるようにします: 

{{< img src="continuous_integration/early_flake_detection_commit_new_test_explanation_new.png" alt="コミットにおける Early Flake Detection の仕組み" style="width:100%">}}

[PR Gate][4]を使用して、フィーチャーブランチのマージをブロックできます。詳細については、[PR Gates のドキュメント][5]を参照してください。

Early Flake Detection によって追加された再試行は、テストスパンとして課金されません。詳細については、[CI/CD Optimization の請求][10]を参照してください。

## 個別のテストを再試行から除外する{#exclude-individual-tests-from-retries}

コードアノテーションを使用して、Early Flake Detection、Auto Test Retries、および Attempt to Fix の再試行から個別のテストを除外します。テストフレームワークで構成された明示的な再試行は引き続き利用可能です。例やバージョン要件については、[Control Test Automation with Code Annotations][11]を参照してください。

## セットアップ{#setup}

Early Flake Detection を実装する前に、開発環境で [Test Optimization][6]を設定する必要があります。Datadog Agent を通じてデータを報告している場合は、v6.40 以降または 7.40 以降を使用します。

### 設定{#configuration}

Test Optimization 用に Datadog ライブラリを設定した後、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][7]で Early Flake Detection を設定します。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

{{< img src="continuous_integration/early_flake_detection_test_settings-1.png" alt="CI/CD 設定の Early Flake Detection トグル。" style="width:100%" >}}

1. [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][7]を開きます。
1. 設定を適用する場所を選択します: 
   - {{< ui >}}Organization{{< /ui >}}タブを選択して、組織のデフォルトを更新します。
   - {{< ui >}}Repository-specific{{< /ui >}}タブを選択して、単一のリポジトリで組織のデフォルト設定を上書きするか、そのリポジトリのテストサービスのいずれかに上書き設定を適用します。
1. {{< ui >}}Prevention{{< /ui >}}で{{< ui >}}Early Flake Detection{{< /ui >}}をオンにします。

## 互換性 {#compatibility}
{{< tabs >}}
{{% tab "JavaScript/TypeScript" %}}

`dd-trace-js>=5.23.0`

テストフレームワークの互換性は[Test Optimization Compatibility][1]と同じですが、`playwright`は例外であり、`>=1.38.0`以降でのみサポートされています。

[1]: /ja/tests/setup/javascript/?tab=cloudciprovideragentless#compatibility
{{% /tab %}}

{{% tab "Java" %}}

`dd-trace-java>=1.34.0`

テストフレームワークの互換性は[Test Optimization Compatibility][2]と同じですが、`Scala Weaver`は例外です。

[2]: /ja/tests/setup/java/#compatibility
{{% /tab %}}

{{% tab ".NET" %}}

`dd-trace-dotnet>=2.51.0`

{{% /tab %}}

{{% tab "Python" %}}

`dd-trace-py >= 3.0.0` (`pytest >= 7.2.0`)

{{% /tab %}}

{{% tab "Ruby" %}}

`datadog-ci-rb>=1.5.0`

{{% /tab %}}

{{% tab "Go" %}}

`ddtest >= 1.14.0`

{{% /tab %}}

{{% tab "Swift" %}}

`dd-sdk-swift-testing>=2.5.2`

{{% /tab %}}

{{< /tabs >}}

<div class="alert alert-warning">
100,000 件を超える既知のテストがあるテストサービスでは、既知のテストエンドポイントでのページネーションをサポートする Datadog ライブラリのバージョンが必要です。上記の最小バージョンは EFD(Early Flake Detection)の初期リリースに対応しており、ページネーションのサポートは後から追加されました。これがないと、ライブラリは既知のテストのベースラインを取得できず、そのセッションでは Early Flake Detection が実行されません。
</div>

以下の Datadog ライブラリバージョンでは、既知のテストエンドポイントでのページネーションサポートが追加されています: 

| ライブラリ                | 最小バージョン |
| ---------------------- | --------------- |
| `dd-trace-js`          | 5.94.0          |
| `dd-trace-java`        | 1.60.0          |
| `dd-trace-dotnet`      | 3.42.0          |
| `ddtrace` (Python)     | 4.6.0           |
| `datadog-ci` (Ruby)    | 1.27.0          |
| `ddtest` (Go)          | 1.14.0          |
| `dd-sdk-swift-testing` | 2.6.7           |

## Test Optimization Explorer で結果を確認する {#explore-results-in-the-test-optimization-explorer}

[Test Optimization Explorer][8]では、以下のファセットを使用して、Early Flake Detection を実行するセッションや新しいテストをクエリできます。

* **テストセッション**: Early Flake Detection を実行しているテストセッションには、`@test.early_flake.enabled`タグが `true`に設定されています。
* **新しいテスト**: 新しいテストでは`@test.is_new`タグが`true`に設定され、このテストの再試行では`@test.is_retry`タグが`true`に設定されます。

## トラブルシューティング {#troubleshooting}

Early Flake Detection に問題があると思われる場合は、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][7]を開き、リポジトリまたはテストサービスを見つけて、Early Flake Detection をオフに切り替えます。

### 新しいテストが再試行されない {#a-new-test-is-not-being-retried}

これにはいくつかの理由が考えられます。

* このテストは以前に実行されています。
* このテストは実行に5分を超える時間がかかります。遅すぎるテストを再試行すると CI パイプラインに大幅な遅延が生じる可能性があるため、そのようなテストでは Early Flake Detection を実行しない仕組みがあります。

最後に、テストサービスに 100,000 件を超える既知のテストが存在し、使用している Datadog ライブラリのバージョンが既知のテストエンドポイントでのページネーションをサポートしていない場合、ライブラリは既知のテストのベースラインを取得できず、どのテストも新しいテストとして識別されません。これを防ぐには、最新のトレーサーバージョンに更新します。

### 新しいテストではないテストが再試行された {#a-test-was-retried-that-is-not-new}

テストが 14 日を超えてアクティブでない場合、再び新しいテストとして識別される可能性があります。

Datadog ライブラリが既知のテストの全リストを取得できない場合、Datadog ライブラリは新しいテストではないテストを再試行する可能性があります。このエラーによる CI パイプラインの遅延を防ぐ仕組みはありますが、発生した場合は [Datadog Support][9]にお問い合わせください。

## 詳細はこちら {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/glossary/#flaky-test
[2]: /ja/tests/flaky_test_management
[3]: https://2020.splashcon.org/details/splash-2020-oopsla/78/A-Large-Scale-Longitudinal-Study-of-Flaky-Tests
[4]: /ja/pr_gates/
[5]: /ja/pr_gates/setup
[6]: /ja/tests
[7]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[8]: /ja/tests/explorer/
[9]: /ja/help/
[10]: /ja/account_management/billing/ci_visibility/#test-spans-generated-by-test-optimization-features
[11]: /ja/tests/flaky_management/code_annotations/