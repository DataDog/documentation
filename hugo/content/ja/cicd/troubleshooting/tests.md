---
aliases:
- /ja/tests/troubleshooting/
further_reading:
- link: /continuous_integration/tests
  tag: ドキュメント
  text: CI テストの監視方法
title: Test Optimization のトラブルシューティング
---
## 概要 {#overview}

このページでは、Test Optimization に関する問題のトラブルシューティングに役立つ情報を提供します。さらにサポートが必要な場合は、[Datadog Support][2] にお問い合わせください。

## RUM セッションとテストがリンクされていない問題 {#rum-sessions-and-tests-are-not-linked}

RUM セッションとテスト結果がリンクされていない場合は、以下の原因を確認します。

1. テストによって生成された RUM セッションがサンプリングによって除外されている可能性があります。[RUM サンプリングのベストプラクティス][24]を参照します。
2. RUM セッションが待機期間の終了前にフラッシュされていない可能性があります。`DD_CIVISIBILITY_RUM_FLUSH_WAIT_MILLIS` 環境変数に、デフォルトの 500 ms より大きい値を設定します。

## テストをインスツルメントしても Datadog にデータが表示されない問題 {#your-tests-are-instrumented-but-datadog-isnt-showing-any-data}

1. インスツルメント対象の言語の [{{< ui >}}Tests{{< /ui >}}][3] ページに移動し、使用しているテストフレームワークが **Compatibility** セクションでサポートされていることを確認します。
2. テスト結果が [{{< ui >}}Test Runs{{< /ui >}}][4] セクションに表示されているか確認します。そこに結果が表示されているにもかかわらず、リポジトリ一覧または個別のリポジトリを表示した際に [{{< ui >}}Test Health{{< /ui >}}][5] に表示されない場合は、Git 情報が欠落しています。トラブルシューティングについては、[データが [Test Runs](テスト実行) には表示されるが [Test Health](テストヘルス) には表示されない問題](#data-appears-in-test-runs-but-not-test-health)を参照します。
3. Datadog Agent 経由でデータを送信している場合は、テストを実行しているホストから Datadog Agent のホストとポートへの[ネットワーク接続][15]があることを確認します。`DD_AGENT_HOST` 環境変数に適切な Datadog Agent のホスト名を、`DD_TRACE_AGENT_PORT` 環境変数に適切なポートを設定してテストを実行します。SDK で[デバッグモード][6]を有効にすると、Datadog Agent への接続を確認できます。
4. データを Datadog に直接送信している場合(「Agentless mode」)は、テストを実行するホストから Datadog のホストへの[ネットワーク接続][16]があることを確認します。SDK で[デバッグモード][6]を有効にすると、Datadog への接続を確認できます。
5. それでも結果が表示されない場合は、トラブルシューティングについて[サポートにお問い合わせ][2]ください。

## `datadog-ci` で JUnit テストレポートをアップロードしても一部またはすべてのテストが表示されない問題 {#you-are-uploading-junit-test-reports-with-datadog-ci-but-some-or-all-tests-are-missing}
`datadog-ci` CLI を使用して JUnit テストレポートファイルをアップロードしているにもかかわらずテストが表示されない場合、レポートが不正と見なされ、テストが破棄されている可能性があります。

JUnit テストレポートが不正と見なされるのは、次の場合です。
* 報告されたテストのタイムスタンプが、レポートのアップロード時点より **71 時間**以上前である場合。
* 名前のないテストスイートがある場合。

## データが [Test Runs] には表示されるが [Test Health] には表示されない問題 {#data-appears-in-test-runs-but-not-test-health}

{{< ui >}}Test Runs{{< /ui >}} タブでテスト結果データを確認できるにもかかわらず、リポジトリ一覧や個別のリポジトリを表示したときに {{< ui >}}Test Health{{< /ui >}} にデータが表示されない場合は、Git メタデータ(リポジトリ、コミット、またはブランチ)が欠落している可能性があります。これが原因か確認するには、[{{< ui >}}Test Runs{{< /ui >}}][4] セクションでテスト実行を開き、`git.repository_url`、`git.commit.sha`、`git.branch` のいずれも存在しないことを確認します。これらのタグに値が設定されていない場合、[{{< ui >}}Test Health{{< /ui >}}][5] ページのリポジトリセクションには何も表示されません。

1. トレーサーはまず、CI プロバイダーによって設定された環境変数(存在する場合)を使用して Git 情報を収集します。各対応 CI プロバイダーについて SDK が読み取りを試みる環境変数の一覧は、[コンテナ内でのテスト実行][7]を参照します。これにより、少なくともリポジトリ、コミットハッシュ、およびブランチの情報が設定されます。
2. 次に、トレーサーはローカルの `.git` フォルダーが存在する場合、`git` コマンドを実行して Git メタデータを取得します。これにより、コミットメッセージ、作成者、コミッターの情報を含むすべての Git メタデータフィールドが設定されます。`.git` フォルダーが存在し、`git` バイナリがインストールされて `$PATH` に含まれていることを確認します。この情報は、前のステップで検出されなかった属性を設定するために使用されます。
3. 環境変数を使用して Git 情報を手動で提供することもでき、その情報は前述のいずれの手順で検出された情報よりも優先されます。

   Git 情報を提供するためにサポートされている環境変数は次のとおりです。

   `DD_GIT_REPOSITORY_URL` **(必須)**
   : コードが保存されているリポジトリのURL。HTTP と SSH の URL の両方がサポートされています。<br/>
   **例**: `git@github.com:MyCompany/MyApp.git`, `https://github.com/MyCompany/MyApp.git`

   `DD_GIT_COMMIT_SHA` **(必須)**
   : 完全なコミットハッシュ(40 文字の SHA-1 ハッシュ)。<br/>
   **例**: `a18ebf361cc831f5535e58ec4fae04ffd98d8152`

   `DD_GIT_COMMIT_AUTHOR_EMAIL` **(必須)**
   : コミット作成者のメールアドレス。<br/>
   **例**: `john@example.com`

   `DD_GIT_COMMIT_AUTHOR_NAME`
   : コミット作成者の名前。<br/>
   **例**: `John Smith`

   `DD_GIT_COMMIT_AUTHOR_DATE`
   : ISO 8601 形式のコミット作成日時。<br/>
   **例**: `2021-03-12T16:00:28Z`

   `DD_GIT_COMMIT_COMMITTER_EMAIL`
   : コミッターのメールアドレス。<br/>
   **例**: `jane@example.com`

   `DD_GIT_COMMIT_COMMITTER_NAME`
   : コミッターの名前。<br/>
   **例**: `Jane Smith`

   `DD_GIT_COMMIT_COMMITTER_DATE`
   : ISO 8601 形式のコミッターによるコミット日時。<br/>
   **例**: `2021-03-12T16:00:28Z`

   `DD_GIT_COMMIT_MESSAGE`
   : コミットメッセージ。<br/>
   **例**: `Set release number`

   `DD_GIT_BRANCH`
   : テスト対象の Git ブランチ。代わりにタグ情報を指定する場合は、空のままにします。<br/>
   **例**: `develop`

   `DD_GIT_TAG`
   : テスト対象の Git タグ(該当する場合)。代わりにブランチ情報を指定する場合は、空のままにします。<br/>
   **例**: `1.0.1`

4. CI プロバイダーの環境変数が検出されない場合、テスト結果は Git メタデータなしで送信されます。

### 合計テスト時間が空欄になる問題 {#the-total-test-time-is-empty}
合計テスト時間が表示されない場合は、テストスイートレベルの可視性が有効になっていない可能性があります。確認するには、[サポートされている機能][14]を参照し、お使いの言語がテストスイートレベルの可視性をサポートしているか確認します。テストスイートレベルの可視性がサポートされている場合は、トレーサーを最新バージョンに更新します。

SDK のバージョンを更新しても合計時間が表示されない場合は、[Datadog Support][2] にお問い合わせください。

### 合計テスト時間が想定と異なる問題 {#the-total-test-time-is-different-than-expected}

#### 合計時間の計算方法 {#how-total-time-is-calculated}
合計時間は、テストセッションの最大期間の合計として定義されます。

1. テストセッションのフィンガープリントごとにグループ化されたテストセッションの最大期間が計算されます。
2. テストセッションの最大期間が合計されます。

## Git 情報の不整合 {#inconsistent-git-information}

Datadog のネイティブテストライブラリは、次の 2 つのソースから `git.*` タグを設定します。

- CI プロバイダーの環境変数(GitHub Actions の [`GITHUB_SHA`][19] や GitLab CI/CD の [`CI_COMMIT_SHA`][20] など)。これらの値はジョブ開始時に設定され、その後ジョブがローカルのチェックアウトを変更しても更新されません。
- ローカルの Git リポジトリ(`git` 実行ファイル経由)。これは、コミットメッセージ、作成者、コミッターの詳細など、CI プロバイダーの変数には含まれない可能性のあるメタデータを提供します。このメタデータは、テスト実行時にチェックアウトされたコミットを反映します。

これらのソースは異なるコミットを記述する可能性があるため、報告される `git.*` タグに一貫性がなくなることがあります。

GitHub Actions では、[`pull_request`][21] ワークフローは `GITHUB_SHA` をマージコミットに設定します。ワークフローがテスト実行前にプルリクエストのヘッドコミットをチェックアウトする場合、`git.commit.sha` はマージコミットから取得され、`git.commit.message` はチェックアウトされたヘッドコミットから取得される可能性があります。`push` ワークフローでは、カスタムの [`actions/checkout` `ref` 入力][22] によって同様の不一致が発生する可能性があります。

GitLab CI/CD ジョブでは、[`GIT_CHECKOUT: "false"`][23] や手動のチェックアウトにより、CI が提供するメタデータがパイプラインのコミットを記述し、ローカルの Git メタデータが手動でチェックアウトされたコミットを記述するという状況が発生する可能性があります。テスト実行前の `git checkout`、`git switch`、`git reset --hard`、`git merge`、`git rebase`、または `git commit` といったコマンドも、この不一致を引き起こす可能性があります。

以下の GitHub Actions ワークフローは、Git メタデータの不一致を報告する可能性があります。

```yaml
name: test
on:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          # GITHUB_SHA still points to the pull request merge commit.
          # The local checkout points to the pull request head commit.
          ref: ${{ github.event.pull_request.head.sha }}
      - run: npm test
        # git.commit.sha can come from GITHUB_SHA.
        # git.commit.message can come from the local Git checkout.
```

以下の GitLab CI/CD ジョブでも、同様の不一致が生じる可能性があります。

```yaml
test:
  variables:
    # CI_COMMIT_SHA still points to the commit that created the pipeline.
    # The runner does not update the working tree automatically.
    GIT_CHECKOUT: "false"
  script:
    - git fetch origin "$CUSTOM_REF"
    # The local checkout points to CUSTOM_REF before tests run.
    - git checkout "$CUSTOM_REF"
    - npm test
    # git.commit.sha can come from CI_COMMIT_SHA.
    # Other git.* tags can come from the local Git checkout.
```

一貫したメタデータを報告するには、テストを実行する前に、関連する [`DD_GIT_*` 環境変数 ](#data-appears-in-test-runs-but-not-test-health) を明示的に設定します。これらの変数は、CI プロバイダーの変数やローカルの Git メタデータよりも優先されます。これらを、Datadog に報告させたいコミットメタデータ(ジョブをトリガーしたコミットや、ジョブ中にチェックアウトされたカスタムコミットなど)に設定します。

## 期待したテストステータスの件数と異なる {#the-test-status-numbers-are-not-what-is-expected}

テストステータスの数値は、収集された一意のテストに基づいて計算されます。テストの一意性は、スイート名やテスト名だけでなく、テストパラメータやテスト構成によっても定義されます。

### 予想より少ない件数 {#the-numbers-are-lower-than-expected}

数値が予想よりも低い場合、テストデータの収集に使用しているライブラリまたはツールが、テストパラメータや一部のテスト構成を収集できていない可能性があります。

1. JUnit テストレポートファイルをアップロードする場合: 
    1. 異なる環境構成で同じテストを実行している場合は、[アップロード時にそれらの構成タグが設定されていることを確認します][10]。
    2. パラメータ化されたテストを実行している場合、JUnit レポートにその情報が含まれていない可能性が非常に高いです。[ネイティブライブラリを使用してテストデータを報告します][3]。
2. それでも期待通りの結果が得られない場合は、[Datadogサポートに連絡して][2]トラブルシューティングの支援を受けてください。

### 予想と異なる合格/不合格/スキップの件数 {#the-passedfailedskipped-numbers-are-different-than-expected}

同じコミットに対して同じテストが複数回収集され、そのステータスが異なる場合、集計結果は以下の表のアルゴリズムに従います。

| **テストステータス - 初回** | **テストステータス - 再試行 #1** | **結果** |
|-----------------------------|----------------------------|------------|
| `Passed`                    | `Passed`                   | `Passed`   |
| `Passed`                    | `Failed`                   | `Passed`   |
| `Passed`                    | `Skipped`                  | `Passed`   |
| `Failed`                    | `Passed`                   | `Passed`   |
| `Failed`                    | `Failed`                   | `Failed`   |
| `Failed`                    | `Skipped`                  | `Failed`   |
| `Skipped`                   | `Passed`                   | `Passed`   |
| `Skipped`                   | `Failed`                   | `Failed`   |
| `Skipped`                   | `Skipped`                  | `Skipped`  |

## 正しくないデフォルトブランチ {#the-default-branch-is-not-correct}

### 製品への影響 {#how-it-impacts-the-product}

デフォルトブランチは、製品の次のような機能を支えるために使用されます。

- [Tests](テスト) ページのデフォルトブランチリスト: このリストにはデフォルトブランチのみが表示されます。デフォルトブランチの設定が間違っていると、デフォルトブランチリストのデータが欠落したり、不正確になったりする可能性があります。

- 新しい不安定なテスト: 現在デフォルトブランチで不安定(flaky)として分類されていないテスト。デフォルトブランチが正しく設定されていないと、検出された新しい不安定なテストの数が誤る可能性があります。

- パイプラインリスト: パイプラインリストにはデフォルトブランチのみが表示されます。デフォルトブランチの設定が間違っていると、パイプラインリストのデータが欠落したり、不正確になったりする可能性があります。

### デフォルトブランチを修正する方法 {#how-to-fix-the-default-branch}

管理者権限がある場合は、[{{< ui >}}Repository Settings Page{{< /ui >}}][11] から更新できます。

## 特定のテストケースの実行履歴が利用できない {#execution-history-is-not-available-for-a-specific-test-case}

同じ問題のその他の症状は次のとおりです。
- テストケースが不安定な動作を示しても、不安定（flaky）として分類されない。
- テストケースを [Test Impact Analysis][12] でスキップできない。

テストパラメータの 1 つ以上が非決定的(例: 現在の日付や乱数が含まれている)であるため、[テストケース構成][13] が不安定になっている可能性があります。

これを修正する最善の方法は、テスト実行間でテストパラメータが同じであることを確認することです。

## セッション履歴、パフォーマンス、コードカバレッジの各タブに実行結果が 1 件しか表示されない {#session-history-performance-or-code-coverage-tab-only-show-a-single-execution}

これは、不安定なテストセッションのフィンガープリントが原因である可能性が高いです。Datadogがテストセッション間の対応関係を確立するために確認するパラメータのセットがあります。テストの実行に使用されるテストコマンドもその1つです。テストコマンドに一時フォルダなど、実行のたびに変化する文字列が含まれている場合、Datadog はそれらのセッションを互いに無関係なものと見なします。例: 

- `yarn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `mvn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `bundle exec rspec --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `dotnet test --results-directory /var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`

これは、`DD_TEST_SESSION_NAME` 環境変数を使用することで解決できます。テストのグループを識別するには、`DD_TEST_SESSION_NAME` を使用します。このタグに設定する値の例は次のとおりです: 

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

## Test Impact Analysis で節約した時間が表示されない問題 {#test-impact-analysis-does-not-show-any-time-saved}

これも、不安定なテストセッションのフィンガープリントが原因です。詳細については、[セッション履歴、パフォーマンス、コードカバレッジの各タブに実行結果が 1 件しか表示されない](#session-history-performance-or-code-coverage-tab-only-show-a-single-execution)セクションを参照してください。

## テストイベント内での不安定なテストの管理タグの欠落または予期しない順序 {#flaky-test-management-tags-are-missing-or-have-an-unexpected-order-in-test-events}

短期間(1 秒未満)に不安定なテストを複数回再試行すると、テスト実行イベントに予期しない `@test.is_flaky`、`@test.is_known_flaky`、または `@test.is_new_flaky` タグが含まれる場合があります。これは、不安定なテスト検出システムにおける競合状態が原因で発生する既知の制限です。場合によっては、テスト実行イベントが順序どおりに処理されず、タグがイベントの論理的な順序に従わないことがあります。

## Vitest のテスト実行時間のオーバーヘッドが大きい {#vitest-test-duration-overhead-is-high}

デフォルトでは、Vitest の [`isolate`][17] オプションは `true` であるため、各テストファイルは独自のフォークまたはスレッドで実行されます。Vitest は ESM ファーストであり、計測に [import-in-the-middle][18] を使用しているため、スイートが開始されるたびにセットアップコストが発生します。分離機能を使用すると、そのセットアップコストがファイルごとに繰り返されます。セットアップ時間が実際の経過時間の大部分を占める可能性があるため、小さく高速なスイートが多数ある場合にこの影響が最大になります。

オーバーヘッドを減らすには、Vitest 設定ファイルで `isolate: false` を設定するか、テストコマンドに `--no-isolate` を渡します。

Vitest の分離を有効にしたままワーカー起動のオーバーヘッドを減らすには、`DD_EXPERIMENTAL_TEST_OPT_VITEST_NO_WORKER_INIT=true` を設定します。このオプションは `dd-trace` v5 (`5.111.0` 以降) および v6 (`6.0.0` 以降) で利用可能です。これは Vitest `3.2.6` 以降の分離された Vitest ワーカープール実行に適用され、サポートされていない構成では通常のワーカー計測にフォールバックします。

このモードでは Vitest ワーカー内で `dd-trace` が初期化されないため、以下の機能はサポートされていません: 

- カスタムテストタグ
- カスタムスパン
- テストコードからのログ相関
- Failed Test Replay

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/system-administration/viewing-logs/
[2]: /ja/help/
[3]: /ja/continuous_integration/tests/
[4]: https://app.datadoghq.com/ci/test/runs
[5]: https://app.datadoghq.com/ci/test/health
[6]: /ja/tracing/troubleshooting/tracer_debug_logs
[7]: /ja/continuous_integration/tests/containers/
[8]: https://github.com/travisjeffery/timecop
[9]: https://github.com/spulec/freezegun
[10]: /ja/continuous_integration/tests/junit_upload/?tabs=linux#collecting-environment-configuration-metadata
[11]: https://app.datadoghq.com/source-code/repositories
[12]: /ja/tests/test_impact_analysis/
[13]: /ja/tests/#parameterized-test-configurations
[14]: /ja/tests/#supported-features
[15]: /ja/agent/configuration/network/
[16]: /ja/tests/network/
[17]: https://vitest.dev/config/isolate
[18]: https://github.com/nodejs/import-in-the-middle
[19]: https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
[20]: https://docs.gitlab.com/ci/variables/predefined_variables/
[21]: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request
[22]: https://github.com/actions/checkout#usage
[23]: https://docs.gitlab.com/ci/runners/configure_runners/#git-checkout
[24]: /ja/real_user_monitoring/guide/best-practices-for-rum-sampling/