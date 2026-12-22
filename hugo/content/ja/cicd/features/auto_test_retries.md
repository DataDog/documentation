---
aliases:
- /ja/tests/auto_test_retries
- /ja/tests/flaky_test_management/auto_test_retries
- /ja/tests/flaky_tests/auto_test_retries/
description: 不安定なテストによるビルド失敗を避けるため、失敗したテストケースを再試行します。
further_reading:
- link: /tests
  tag: ドキュメント
  text: Test Optimization について学ぶ
- link: /tests/flaky_test_management
  tag: ドキュメント
  text: Flaky Test Management について学ぶ
title: 自動テスト再試行
---
## 概要 {#overview}

Test Optimization の Auto Test Retries 機能を使用すると、不安定なテストによるビルド失敗を避けるために、失敗したテストを最大 N 回再試行できます: 
失敗したテストケースは、成功するか、再試行回数がなくなるまで再試行されます(再試行回数がなくなった場合、ビルドは失敗します)。

Auto Test Retries によって追加された再試行は、テストスパンとして課金されません。詳細については、[CI/CD Optimization Billing][9] を参照します。

## セットアップ {#setup}

テスト実行に対して [Test Optimization][1] が構成されていることを確認します。

{{< tabs >}}

{{% tab "Java" %}}

### 互換性 {#compatibility}

`dd-trace-java >= 1.34.0`

テストフレームワークの互換性は `Scala Weaver` を除き、[Test Optimization Compatibility][3] と同じです。

### 構成 {#configuration}
Test Optimization をセットアップした後、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1] で Auto Test Retries を構成します。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="[CI/CD Settings](CI/CD 設定) の [Auto Test Retries] トグル。" style="width:100%" >}}

この機能のデフォルトの動作では、失敗したテストケースを最大 5 回まで再試行します。
この動作は、以下の環境変数で微調整できます。

* `DD_CIVISIBILITY_FLAKY_RETRY_ONLY_KNOWN_FLAKES` - この環境変数が `true` に設定されている場合、Test Optimization が [不安定][2] と判断したテストケースのみが再試行されます。
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT`- テストケースごとの最大再試行回数を変更するために、負ではない任意の数値を設定できます。

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[2]: /ja/tests/flaky_test_management/
[3]: /ja/tests/setup/java/#compatibility
{{% /tab %}}

{{% tab "JavaScript" %}}

### 互換性 {#compatibility-1}

`dd-trace-js >= v5.19.0`

### 構成 {#configuration-1}

Test Optimization をセットアップした後、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1] で Auto Test Retries を構成します。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="[CI/CD Settings] の [Auto Test Retries] トグル。" style="width:100%" >}}

この機能のデフォルトの動作では、失敗したテストケースを最大 5 回まで再試行します。
この動作は、以下の環境変数で微調整できます。

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - リモート設定が有効な場合でも再試行を明示的に無効にするには、0 または false に設定します(デフォルト: true)。
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT`- テストケースごとの最大再試行回数を変更するための 0 以上の数値(デフォルト: 5)。

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories

{{% /tab %}}

{{% tab "Ruby" %}}

### 互換性 {#compatibility-2}

`datadog-ci-rb >= 1.4.0`

### 構成 {#configuration-2}

Test Optimization をセットアップした後、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1] で Auto Test Retries を構成します。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="[CI/CD Settings] の [Auto Test Retries] トグル。" style="width:100%" >}}

この機能のデフォルトの動作では、失敗したテストケースを最大 5 回まで再試行します。
この動作は、以下の環境変数で微調整できます。

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - リモート設定が有効な場合でも再試行を明示的に無効にするには、0 または false に設定します(デフォルト: true)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - テストケースごとの最大再試行回数を変更するための 0 以上の数値(デフォルト: 5)。
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT`- 再試行する失敗したテストの合計数の上限を設定するための 0 以上の数値(デフォルト: 1000)


[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
{{% /tab %}}

{{% tab ".NET" %}}

### 互換性 {#compatibility-3}

`dd-trace-dotnet >= 3.4.0`

### 構成 {#configuration-3}

Test Optimization をセットアップした後、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1] で Auto Test Retries を構成します。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="[CI/CD Settings] の [Auto Test Retries] トグル。" style="width:100%" >}}

デフォルトでは、この機能は失敗したテストケースを最大 5 回まで再試行します。
以下の環境変数を使用して、Auto Test Retries をカスタマイズします。

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - リモート設定が有効な場合でも再試行を明示的に無効にするには、`0` または `false` に設定します(デフォルト: true)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - テストケースごとの最大再試行回数を変更するための 0 以上の数値(デフォルト: 5)。
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT`- 再試行する失敗したテストの合計数の上限を設定するための 0 以上の数値(デフォルト: 1000)


[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
{{% /tab %}}

{{% tab "Go" %}}

### 互換性 {#compatibility-4}

`ddtest >= 1.14.0`

### 構成 {#configuration-4}

Test Optimization をセットアップした後、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1] で Auto Test Retries を構成します。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="[CI/CD Settings] の [Auto Test Retries] トグル。" style="width:100%" >}}

デフォルトでは、この機能は失敗した各テストケースを最大 5 回まで再試行します。
以下の環境変数を使用して、Auto Test Retries をカスタマイズします。

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - リモート設定が有効な場合でも再試行を明示的に無効にするには、`0` または `false` に設定します(デフォルト: true)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - テストケースごとの最大再試行回数を変更するための 0 以上の数値(デフォルト: 5)。
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT`- 再試行する失敗したテストの合計数の上限を設定するための 0 以上の数値(デフォルト: 1000)


[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
{{% /tab %}}

{{% tab "Python" %}}

### 互換性 {#compatibility-5}

`dd-trace-py >= 3.0.0` (`pytest >= 7.2.0`)

### 構成 {#configuration-5}

Test Optimization をセットアップした後、[{{< ui >}}CI/CD Settings{{< /ui >}}][1] で Auto Test Retries を構成します。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="[CI/CD Settings] の [Auto Test Retries] トグル。" style="width:100%" >}}

この機能のデフォルトでは、失敗したテストケースを最大 5 回再試行します。Pytest で最初のセットアップ、ティアダウン、またはフィクスチャが失敗したテストは、再試行されません。

以下の環境変数を使用して、この動作を微調整できます。

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - リモート設定が有効な場合でも再試行を明示的に無効にするには、`0` または `false` に設定します(デフォルト: `true`)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - テストケースごとの最大再試行回数を変更するための 0 以上の数値(デフォルト: `5`)。
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT`- 再試行する失敗したテストの合計数の上限を設定するための 0 以上の数値(デフォルト: `1000`)

### Dynamic Auto Test Retries {#dynamic-auto-test-retries}

`dd-trace-py >= 4.15.0`

デフォルトでは、Auto Test Retries は失敗したすべてのテストに同じ再試行回数の上限を適用します。Dynamic Auto Test Retries (Dynamic ATR) は、最初の試行でテストの実行にかかった時間に基づいて再試行回数を決定します。実行時間が短いテストは再試行回数が多く、長いテストは少なくなります。

テストの再試行予算は、最初の試行にかかった時間に基づいて一度だけ決定され、その後のすべての再試行に適用されます。再試行が成功した時点で、そのテストの再試行は停止します。

デフォルトの所要時間バケットは以下の通りです。

| 最初の試行の所要時間 | デフォルトの再試行回数 |
| ---------------------- | --------------- |
| 5 秒以下 | 10 |
| 5 秒を超え 10 秒以下 | 5 |
| 10 秒を超え 30 秒以下 | 3 |
| 30 秒を超え 5 分以下 | 2 |
| 5 分超 | 1 |

失敗したすべてのテストは、所要時間に関係なく、少なくとも 1 回は再試行されます。

Dynamic Auto Test Retries を有効にするには、以下の環境変数を設定します: 

* `DD_CIVISIBILITY_DYNAMIC_ATR_ENABLED` - `true` に設定すると、再試行回数は固定の `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` 上限ではなく、テストの初回試行にかかった時間に基づいて決定されます(デフォルト: `false`)。Dynamic ATR が有効な間は固定の上限が無視されます。Auto Test Retries は [{{< ui >}}CI/CD Settings{{< /ui >}}][1] で有効にする必要があります。
* `DD_CIVISIBILITY_DYNAMIC_ATR_BUCKETS`- `1` から `20` までのカンマ区切りの 5 つの整数で、前の表のデフォルトの予算を上書きし、所要時間が最も短いバケットから最も長いバケットの順に指定します (例: `10,4,1,1,1`)。この変数が設定されていないか空の場合、前の表のデフォルト予算が使用されます。`DD_CIVISIBILITY_DYNAMIC_ATR_BUCKETS` に無効な値が含まれている場合、ライブラリはそれを無視し、警告をログに記録して、デフォルトの予算を使用します。

**注**: Dynamic ATR が有効な場合でも、セッションレベルの制限 `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` が適用されます。

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories

{{% /tab %}}

{{% tab "Swift" %}}

### 互換性 {#compatibility-6}

`dd-sdk-swift-testing >= 2.5.2`

### 設定 {#configuration-6}

テスト最適化をセットアップした後、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1]で自動テスト再試行を設定します。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="[CI/CD Settings](CI/CD 設定) の [Auto Test Retries](自動テスト再試行) トグル。" style="width:100%" >}}

この機能のデフォルトの動作では、失敗したテストケースを最大 5 回まで再試行します。
この動作は、以下の環境変数で微調整できます。

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - リモート設定が有効な場合でも再試行を明示的に無効にするには、0 または false に設定します（デフォルト: true）
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - テストケースごとの最大再試行回数を変更するための 0 以上の数値 (デフォルト: 5)。
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT`- 再試行する失敗したテストの総数の上限を設定するための 0 以上の数値 (デフォルト: 1000)


[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
{{% /tab %}}

{{< /tabs >}}

### Failed Test Replay {#failed-test-replay}

<div class="alert alert-info">Failed Test Replay は、Java、JavaScript、および .NET でのみサポートされています。</div>

Failed Test Replay では、失敗したテストの自動再試行に加え、テストエラーのスタックトレースの最上位フレームでローカル変数データを確認できます。

Failed Test Replay では、再試行されたテスト実行から変数データをキャプチャするため、Auto Test Retries を有効にする必要があります。

[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][4] の {{< ui >}}Mitigation{{< /ui >}} > {{< ui >}}Failed Test Replay{{< /ui >}} で Failed Test Replay を有効にします。この設定は、組織、リポジトリ、またはテストサービスレベルで適用できます。

#### ログインデックスの作成{#create-a-logs-index}

Failed Test Replay は、Datadog に送信され、通常のアプリケーションログと並んで表示されるログを作成します。

[除外フィルター][5] を使用する場合は、Failed Test Replay ログがフィルターで除外されないようにしてください。

1. ログインデックスを作成し、**サンプリングなし**で必要な保持期間に[設定します][6]。
2. フィルターを `source:dd_debugger` タグに一致するように設定します。すべての Failed Test Replay ログにはこのソースがあります。
3. 最初に一致したインデックスが適用されるため、新しいインデックスが、そのタグに一致するフィルターを持つ他のすべてのインデックスより優先されるようにします。

この機能を有効にすると、失敗したテストでローカル変数データを確認できるようになります。

{{< img src="continuous_integration/failed_test_replay_local_variables.png" alt="Failed Test Replay" style="width:100%" >}}

#### 既知の制限事項{#known-limitations}

[jest-image-snapshot][7] は、`customSnapshotIdentifier` を `toMatchImageSnapshot` に渡さない限り、`jest.retryTimes` と互換性がありません ([jest-image-snapshot のドキュメント][8]を参照)。したがって、`customSnapshotIdentifier` が使用されない限り、自動テストの再試行は機能しません。

## Test Optimization Explorer で結果を調査{#explore-results-in-the-test-optimization-explorer}

[テスト最適化エクスプローラー][2] で再試行されたテストをクエリできます。それらには `@test.is_retry` タグが `true` に設定されています（一部のテストでは `@test.is_new` も `true` に設定されている場合があり、これは[早期不安定性検出][3]機能によって再試行されたことを示します）。

## トラブルシューティング{#troubleshooting}

Auto Test Retries に問題があると思われる場合は、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][4] を開き、リポジトリまたはサービスを見つけて、Auto Test Retries をオフに切り替えます。

## 個別のテストを再試行から除外する{#exclude-individual-tests-from-retries}

コードアノテーションを使用して、個別のテストを Auto Test Retries、Early Flake Detection、Attempt to Fix の再試行から除外します。テストフレームワークで設定された明示的な再試行は引き続き利用できます。例とバージョン要件については、[コードアノテーションによるテスト自動化の制御][10]を参照します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/setup/
[2]: /ja/tests/explorer/
[3]: /ja/tests/flaky_test_management/early_flake_detection
[4]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[5]: /ja/logs/log_configuration/indexes/#exclusion-filters
[6]: /ja/logs/log_configuration/indexes/#add-indexes
[7]: https://www.npmjs.com/package/jest-image-snapshot
[8]: https://github.com/americanexpress/jest-image-snapshot?tab=readme-ov-file#jestretrytimes
[9]: /ja/account_management/billing/ci_visibility/#test-spans-generated-by-test-optimization-features
[10]: /ja/tests/flaky_management/code_annotations/