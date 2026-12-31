---
aliases:
- /ja/tests/test_parallelization/configuration/
description: テスト並列化の環境変数、並列度の選択、ワーカー設定、およびプランアーティファクトを設定します。
further_reading:
- link: /tests/test_parallelization/setup/
  tag: ドキュメント
  text: テスト並列化のセットアップ
- link: /tests/test_parallelization/troubleshooting/
  tag: ドキュメント
  text: テスト並列化のトラブルシューティング
- link: /tests/test_parallelization/best_practices/
  tag: ドキュメント
  text: テスト並列化のベストプラクティス
title: テスト並列化の設定
---
ガイド付きセットアップについては、[テスト並列化のセットアップ](/tests/test_parallelization/setup/)を参照してください。

## 環境変数 {#environment-variables}

ほとんどの `ddtest` 設定は、CLI フラグまたは環境変数として渡すことができます。CLI フラグは環境変数よりも優先されます。フレームワークを明示的に設定すると、プラットフォームも設定されます。検出時に複数のプラットフォームまたはフレームワークが一致した場合は、明示的に選択します。

`ruby` は `rspec` または `minitest` と、`python` は `pytest` と、`javascript` は以下に記載されている JavaScript フレームワークと組み合わせて使用します。計画時と実行時で同じ設定を維持します。

`DD_TEST_OPTIMIZATION_RUNNER_PLATFORM`
: プログラミング言語。<br/>
**CLI フラグ:** `--platform`<br/>
**デフォルト:** 現在のディレクトリから自動検出<br/>
**サポートされている値:** `ruby`、`python`、`javascript`

`DD_TEST_OPTIMIZATION_RUNNER_FRAMEWORK`
: テストフレームワーク。<br/>
**CLI フラグ:** `--framework`<br/>
**デフォルト:** 現在のディレクトリから自動検出<br/>
**サポートされている値:** `rspec`、`minitest`、`pytest`、`cucumber`、`cypress`、`jest`、`mocha`、`playwright`、`vitest`、`webdriverio` (エイリアス: `wdio`)

`DD_TEST_OPTIMIZATION_RUNNER_COMMAND`
: デフォルトのテストコマンドを上書きします。`ddtest`選択されたテストファイルとフレームワーク固有の設定を提供します。RSpec、Minitest、pytest、Cucumber.js、Cypress、Jest、Mocha、Playwright、WebdriverIO でサポートされています。Vitest はこの設定を拒否します。詳細については、[カスタムテストコマンド](#custom-test-commands)を参照してください。<br/>
**CLI フラグ:** `--command`<br/>
**デフォルト:** 空<br/>
**例:** `bundle exec rspec --profile`、`pnpm jest --runInBand`、`pytest`

`DD_TEST_OPTIMIZATION_RUNNER_VITEST_CONFIG`
: 計画と実行に使用する Vitest 設定ファイルです。相対パスは作業ディレクトリからのパスとして解決されます。この設定はそのディレクトリを変更しません。<br/>
**CLI フラグ:** `--vitest-config`<br/>
**デフォルト:** 空 (Vitest の設定検出を使用)<br/>
**例:** `vitest.ci.config.ts`

`DD_TEST_OPTIMIZATION_RUNNER_MIN_PARALLELISM`
: 計画時に `ddtest` が考慮する CI ノード数またはワーカー数の最小値です。最大値以下の正の整数を使用します。<br/>
**CLI フラグ:** `--min-parallelism`<br/>
**デフォルト:** 物理 CPU 数<br/>
**例:** `1`

`DD_TEST_OPTIMIZATION_RUNNER_MAX_PARALLELISM`
: 計画時に `ddtest` が考慮する CI ノード数またはワーカー数の最大値です。使用可能なリソースの上限内で正の整数を指定します。<br/>
**CLI フラグ:** `--max-parallelism`<br/>
**デフォルト:** 物理 CPU 数<br/>
**例:** `8`

`DD_TEST_OPTIMIZATION_RUNNER_CI_JOB_OVERHEAD`
: CI ノードまたはワーカーを追加するごとにモデル化される、負でないオーバーヘッドです。値が高いほど、ランナーの数が少ない方が優先されます。<br/>詳細については、[並列度の選択](#parallelism-selection)を参照してください。<br/>
**CLI フラグ:** `--ci-job-overhead`<br/>
**デフォルト:** `25s`<br/>
**例:** `25s`、`45s`、`1m`、`1500ms`、`0s`

`DD_TEST_OPTIMIZATION_RUNNER_TARGET_TIME`
: 選択された分割の目標ウォールタイムです。`ddtest`は、このウォールタイム以下の分割を優先的に考慮します。設定された並列度の範囲内で目標を満たす分割がない場合、`ddtest` は予想ウォールタイムが最も短い分割を選択します。詳細については、[並列度の選択](#parallelism-selection)を参照してください。<br/>
**CLI フラグ:** `--target-time`<br/>
**デフォルト:** `0s`<br/>
**例:** `10m`、`300s`、`1500ms`、`0s`

`DD_TEST_OPTIMIZATION_RUNNER_CI_NODE`
: CI ノード `N` に割り当てられたファイルのみを実行します。`N` のインデックスは 0 から始まります。<br/>
**CLI フラグ:** `--ci-node`<br/>
**デフォルト:** `-1` (CI ノードモードは無効)<br/>
**例:** `0`

`DD_TEST_OPTIMIZATION_RUNNER_CI_NODE_WORKERS`
: この CI ノードで開始するワーカーの数。正の整数を指定するか、`ncpu` を指定して、使用可能なすべての物理 CPU を使用します。<br/>
**CLI フラグ:** `--ci-node-workers`<br/>
**デフォルト:** `1`<br/>
**例:** `2`、`ncpu`

`DD_TEST_OPTIMIZATION_RUNNER_WORKER_ENV`
: 各ワーカープロセスの環境変数を設定します。` を使用します。{{nodeIndex}}` and `{{workerIndex}}` placeholders to give each worker a unique value. For more information, see [Worker environment variables](#worker-environment-variables).<br/>
**CLI flag:** `--worker-env`<br/>
**Default:** Empty<br/>
**Example:** `DB_NAME=testdb{{nodeIndex}}_{{workerIndex}};FIXTURE=fixture{{nodeIndex}}`

`DD_TEST_OPTIMIZATION_RUNNER_TESTS_LOCATION`
: テストファイルに一致する1つのグロブ。デフォルトは、RSpec では `spec/**/*_spec.rb`、Minitest では `test/**/*_test.rb`、pytest では pytest の設定または `**/{test_*,*_test}.py`、JavaScript フレームワークではネイティブの設定です。グロブを引用符で囲み、中括弧を使用してルートを結合します。<br/>**CLI フラグ: **`--tests-location`<br/>**エイリアス: **`KNAPSACK_PRO_TEST_FILE_PATTERN`<br/>**デフォルト: **フレームワークのデフォルト<br/>**例: **`custom/spec/**/*_spec.rb`、`tests/**/*_test.py`、`packages/**/__tests__/**/*.test.ts`

`DD_TEST_OPTIMIZATION_RUNNER_TESTS_EXCLUDE_PATTERN`
: テストファイルの検出から除外するために使用されるグロブパターン。<br/>
**CLI フラグ:** `--tests-exclude-pattern`<br/>
**エイリアス:** `KNAPSACK_PRO_TEST_FILE_EXCLUDE_PATTERN`<br/>
**デフォルト:** 空<br/>
**例:** `spec/system/**/*_spec.rb`

`DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE`
: 復元されたテスト検出キャッシュファイルへのパス。`ddtest`は計画前にそれをインポートし、完全な検出が成功した後に内部検出キャッシュを更新します。<br/>
**CLI フラグ:** `--test-discovery-cache`<br/>
**デフォルト:** 空<br/>
**例:** `.ddtest-cache/tests-discovery.json`

`DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE`
: Ruby と Python のテスト影響分析で、スキップする単位を制御します。Ruby のスイートレベルのスキップには、`datadog-ci` 1.34.0 以降が必要です。Python のスイートモードは、pytest の収集を実行せずにファイルを検出します。[pytest スイートモード](#pytest-suite-mode)を参照してください。計画ジョブとテストジョブの両方で環境変数を設定します。無効な値は`test`にフォールバックします。<br/>
**CLI(コマンドラインインターフェース) フラグ:** `--test-skipping-mode`<br/>
**デフォルト:** `test`<br/>
**サポートされている値:** `test`、`suite`

`DD_TEST_OPTIMIZATION_RUNNER_FORCE_FULL_TEST_DISCOVERY`
: フレームワークがサポートしている場合、スイートレベルのスキップモードやテスト影響分析が無効な場合も含め、完全なテスト検出を要求します。有効な検出キャッシュは引き続き再利用可能です。テストを再収集するには、[検出キャッシュの更新](/tests/test_parallelization/best_practices/#cache-test-discovery)を参照してください。<br/>
**CLI フラグ:** `--force-full-test-discovery`<br/>
**デフォルト:** `false`<br/>
**サポートされている値:** `true`、`false`

`DD_TEST_OPTIMIZATION_RUNNER_STRICT_DISCOVERY`
: 完全なテスト検出でエラーが発生した場合、計画処理を失敗させます。完全な検出がタイムアウトなどでキャンセルされた場合でも、`ddtest` は失敗せずに高速テストファイル検出にフォールバックします。<br/>
**CLI フラグ:** `--strict-discovery`<br/>
**デフォルト:** `false`<br/>
**例:** `true`

`DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS`
: スキップ可能なテストの取得に使用されるランタイムタグを上書きする JSON(JavaScript Object Notation) 文字列`ddtest` がスキップ可能なテストの計算に使用される CI(継続的インテグレーション) 環境の外で実行される場合に使用します。<br/>
**CLI フラグ:** `--runtime-tags`<br/>
**エイリアス:** `DD_TEST_OPTIMIZATION_RUNTIME_TAGS`<br/>
**デフォルト:** 空<br/>
**例:** `{"os.platform":"linux","os.version":"7.8.9","runtime.name":"ruby","runtime.version":"3.3.0"}`

`DD_TEST_OPTIMIZATION_RUNNER_REPORT_ENABLED`
: コマンドの実行後に `ddtest` が人間に読める形式のレポートを出力するかどうかを制御します。この設定は環境変数としてのみ利用可能です。<br/>
**CLI フラグ:** なし<br/>
**デフォルト:** `true`<br/>
**例:** `false`

## 並列処理の選択 {#parallelism-selection}

`ddtest plan` は、実行可能な各テストファイルにかかる時間を推定し、`--min-parallelism` と `--max-parallelism` の範囲内で有用な並列度の値を比較します。両方の境界値は、デフォルトでプロセスが利用できる物理 CPU(中央処理装置) の数に設定されます。プランナーが予算内で選択できるように、両方を明示的に設定します。

CI ノードモードでは、この値は CI ノード数です。単一の CI ノードでは、この値はワーカー数です。

実行時間の推定値には、利用可能な場合は Datadog のテストスイートの p50 実行時間を使用し、それ以外の場合はローカルで検出された重みを使用します。各候補数は、予想される最も遅いワーカーの時間に、ノード数と `--ci-job-overhead` の積を加えた値で評価されます。

スコアが同点の場合、`ddtest` は CI ノードまたはワーカーが少ない方を優先し、次に予想される実経過時間が短い方、その次にワーカー間の不均衡が小さい方を優先します。

`ddtest``--ci-job-overhead` 設定を使用して、常に最大数の CI ノードが選択されるのを防ぎます。デフォルト値は `25s` です。これは計画上の推定値であり、CI 環境の測定値ではありません。

使用する CI ノード数を減らすには、`--ci-job-overhead` を増やします。実経過時間の短縮を優先するには、値を小さくします。`25s`、`1m`、`1500ms` などの時間値を使用します。オーバーヘッドによるペナルティをなくすには、`0s` を設定します。これによって最大数が強制されるわけではありません。有効なファイル分割と同点時の優先順位は引き続き適用されます。

`ddtest` がまずその目標以下の分割を評価するように、`--target-time` に負でない値を設定します。`10m`、`300s`、`1500ms` などの時間値を使用します。デフォルト値の `0s` は、目標を無効にします。

目標を満たす分割がない場合、`ddtest` は警告をログに記録します。CI ジョブのオーバーヘッドを無視して、予想される実経過時間が最も短い分割を選択します。

## カスタムテストコマンド {#custom-test-commands}

RSpec、Minitest、pytest、Cucumber.js、Cypress、Jest、Mocha、Playwright、または WebdriverIO の基本コマンドを上書きするには、`--command` を使用します。この上書きは、計画と実行の両方に適用されます。Vitest は Node.js API を使用し、`--command` と `DD_TEST_OPTIMIZATION_RUNNER_COMMAND` の両方を拒否します。代わりに、`--vitest-config` と [Vitest 設定](/tests/test_parallelization/best_practices/#vitest)を使用します。

{{< code-block lang="bash" >}}
bin/ddtest run --platform ruby --framework rspec --command "bundle exec rspec --tag smoke"
{{< /code-block >}}

タグ、シード、フォーマッタなどのオプションは保持します。テストファイルの選択をカスタマイズするには、`DD_TEST_OPTIMIZATION_RUNNER_TESTS_LOCATION` でファイルを含め、`DD_TEST_OPTIMIZATION_RUNNER_TESTS_EXCLUDE_PATTERN` で除外します。どちらも `spec/requests/**/*_spec.rb` のようなファイルパターンを受け付けます。

`ddtest`割り当てられたファイルと検出フラグを提供します。コマンドは選択したフレームワークの引数をサポートする必要があり、任意のシェルコマンドチェーンや複数のフレームワークを実行するスクリプトはサポートされていません。

フレームワークの実行可能ファイルの前にあるラッパーの区切り記号は保持されます(例: `npx -- jest --runInBand`)。フレームワーク独自の `--` は、そのオプションの終わりを示します。検出フラグはその前に配置され、実行時にはその後の位置引数による選択が割り当てられたファイルに置き換えられます。

RSpec の場合、テストが複数のワーカーで実行されないように、カスタムコマンドと `.rspec` からテストファイルとディレクトリのパスを削除します。上記の包含・除外設定を使用し、他のオプションは保持します。

Mocha の場合、スイートパスと共有の `--file` および `--require` の設定をカスタムコマンド内に保持します。`ddtest` は検出中にスイートパスを使用し、実行中にそれらを各ワーカーに割り当てられたファイルに置き換えます。

pytest の場合、デフォルトは `python -m pytest <files>` です。`--command` は、`-m pytest` を追加せずにその基本コマンドを置き換えます。追加の pytest オプションは `PYTEST_ADDOPTS` に保持します。`ddtest` はその値を保持し、`--ddtrace` を追加します。

テストワーカーは非対話的に実行されます。標準入力は閉じられています。プロンプトや対話型デバッガーはサポートされていません。

### 位置引数によるファイルの選択{#positional-file-selections}

ネイティブフレームワークの検出範囲を絞り込むには、ファイル、ディレクトリ、または引用符で囲んだグロブを `ddtest plan` に渡します:

{{< code-block lang="bash" >}}
bin/ddtest plan tests/unit tests/integration --min-parallelism 1 --max-parallelism 4
bin/ddtest run
{{< /code-block >}}

`--tests-location` とは異なり、位置引数による選択ではディレクトリを指定できます。`ddtest run` は、保存されたプランが存在しない場合にのみ、位置引数による選択を受け付けます。保存された選択を変更するには、新しいプランを生成し、位置引数なしで実行します。

## Pytest テスト検出 {#pytest-test-discovery}

pytest の場合、`ddtest` は次の優先順位でテストファイルを検出します:

1. `--tests-location` (設定されている場合)。
2. `pytest.ini`、`pyproject.toml`、`tox.ini`、または `setup.cfg` に含まれる Pytest 設定。`testpaths` と `python_files` を使用します。
3. 組み込みパターン `**/{test_*,*_test}.py`。

`ddtest`pytestを呼び出す前に、候補のグロブを明示的なファイルに解決します。複数の `testpaths` エントリと `python_files` エントリが結合されます。カスタムルートや `-c` で選択した代替設定を使用する場合は、`'{tests/unit,tests/integration}/**/test_*.py'` など、それに対応する `--tests-location` を設定します。両方のフェーズで pytest の収集オーバーライドを `PYTEST_ADDOPTS` に保持します。候補のグロブは pytest の設定を置き換えません。

Ruby および Python の完全検出は、トレーサーが存在しない場合や収集に失敗した場合に、ファイル検出にフォールバックできます。`--strict-discovery` を指定すると完全検出の失敗は致命的なエラーとして扱われますが、完全検出がキャンセルされた場合は引き続きファイル検出にフォールバックします。通常はファイルを使用するモードでも完全検出が必要な場合は、`--force-full-test-discovery` を使用します。

### Pytest スイートモード{#pytest-suite-mode}

テストモジュールや `conftest.py` ファイルをインポートせずにテストファイルを検出するには、計画ジョブとテストジョブの両方でスキップモードを `suite` に設定します。

{{< code-block lang="bash" >}}
export DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite
bin/ddtest plan --platform python --framework pytest --min-parallelism 1 --max-parallelism 10
bin/ddtest run --platform python --framework pytest
{{< /code-block >}}

あるいは、両方のコマンドに `--test-skipping-mode suite` を渡します。デフォルトは `test` です。テストレベルのスキップに戻るには、`test` を選択してプランを再生成します。

スイートモードでは、pytest の収集をスキップすることでプランニングのオーバーヘッドが削減されます。スイートモードでは、個々のテストをスキップする代わりにスイート全体をスキップします。また、プランニング中は個々のテスト数を取得できません。`ddtest` は、スイートが新しい場合や Test Optimization からの対応するソースファイルメタデータがない場合に、ファイルを実行可能な状態に保ちます。プラン内で Test Impact Analysis のスキップを適用するため、Datadog ライブラリは実行中に保持されたファイルを再度スキップしません。テストレポートとカバレッジ収集は有効なままです。

ファイル検出では、設定されたファイルパターンとフィルターを使用して `.py` ファイルを検索します。明示的に選択された場合でも、`.venv`、`venv`、`.tox`、`__pycache__`、`node_modules`、`site-packages`、および `.git` の下にあるファイルは除外されます。

Pytest のセレクターと終了コードは次のように動作します。

- 通常のファイルのみのプランニングでは、`-k` や `-m` のようなセレクターは適用されません。Pytestは実行中にそれらを適用します。
- プランニング中に pytest の収集が実行されると、これらのセレクターも適用されます。
- キャッシュされた検出機能は、以前の選択を再利用できます。セレクターを変更した後は、[それらをキャッシュキーに含めてキャッシュを更新します](/tests/test_parallelization/best_practices/#cache-test-discovery)。
- 一致するテストがないワーカーはスイートモードで成功するため、完全に選択解除された実行でも成功する可能性があります。ワーカーからのテスト失敗や収集エラーは、引き続き実行を失敗させます。
- テストモードではワーカーからの pytest 終了コード 5 の失敗が保持されますが、空のプランは pytest を開始せずに成功する可能性があります。

リテラルの `datadog_itr_unskippable` マーカーを含むファイルは、それを含む `conftest.py` の下にあるファイルと同様に、実行可能なままです。この保守的なテキストチェックは、コメントも認識します。動的に構築またはインポートされたマーカーについては、影響を受けるファイルまたは祖先の `conftest.py` に `datadog_itr_unskippable` を含むコメントを追加します。このようなコメントは `ddtest` プランニングを保護します。pytest を Test Impact Analysis と併用して直接実行する場合は、実際の pytest のスキップ不可マーカーを使用します。

複数のスイートを 1 つのファイルにグループ化するカスタムコレクターには、テストモードを使用します。スイートモードは、完全検出キャッシュを読み取ったり更新したりしません。`--force-full-test-discovery` は、スイートレベルのスキップルールを変更することなく、収集とキャッシュの更新を復元します。`--strict-discovery` 単独では収集は有効になりません。

## JavaScript テストの検出とインストルメンテーション {#javascript-test-discovery-and-instrumentation}

JavaScript の検出には、各フレームワークのネイティブ構成が使用されます。フレームワークが Test Impact Analysis をサポートしている場合、スキップはスイートレベルで動作します。WebdriverIO は、Test Impact Analysis によるスキップなしでバランシングをサポートしています。

| フレームワーク | 検出動作 | 実行動作 |
| --------- | ------------------ | ------------------ |
| Cucumber.js | シリアルドライランを実行し、Cucumber Messages を使用して、パス、プロファイル、タグ、名前フィルターによって選択されたフィーチャーファイルを特定します。| 位置引数のパスと再実行ファイルを、ワーカーに割り当てられたフィーチャーファイルに置き換えます。|
| Cypress | テストタイプやスペックパターンを含む、有効な Cypress プロジェクトと構成を解決します。| `--spec` をワーカーに割り当てられたスペックファイルに置き換えます。|
| Jest | `--listTests` を使用して Jest を実行します。| `--runTestsByPath` とワーカーに割り当てられたファイルを追加します。|
| Mocha | Mocha の有効な構成を読み込み、その `spec` 入力を解決します。| 構成された `spec` 入力を、ワーカーに割り当てられたファイルに置き換えます。|
| Playwright | `ddtest` レポーターを使用して `playwright test --list` を実行し、選択オプションと位置フィルターを保持し、複数のプロジェクトに含まれるファイルを重複排除します。| 位置引数のフィルターを、ワーカーに割り当てられたファイルを正確に指定するフィルターに置き換え、`--shard` と対話型 UI オプションを削除します。|
| Vitest | インストールされた `vitest/node` API を通じて Vitest/Vite 設定を読み込みます。| 割り当てと一致する正規ファイルパスを持つプロジェクト/プール仕様のみを実行します。1つのファイルを複数の選択されたプロジェクトで実行できます。|
| WebdriverIO | 有効な WebdriverIO 設定を読み込み、選択されたケイパビリティのスペックファイルを解決します。グループ化された仕様は拒否されます。| 各ケイパビリティの選択を保持し、ネイティブシャーディングを無効にした状態で、割り当てられたファイルを実行します。|

Vitest と WebdriverIO を除き、`ddtest` は利用可能な場合 `node_modules/.bin` 配下のローカルフレームワーク実行可能ファイルを使用し、パッケージマネージャーにフォールバックします。WebdriverIO はデフォルトでプロジェクトローカルの `node_modules/.bin/wdio` 実行可能ファイルを使用します。カスタムコマンドは、必要に応じてパッケージマネージャーを介して、フレームワークを直接呼び出す必要があります。`--tests-location` および `--tests-exclude-pattern` は、検出されたファイルをさらに制限します。

Vitest には、プロジェクトにインストールされたパッケージが必要です。両方のフェーズで同じ `--vitest-config` を使用します。設定や検出でエラーが発生した場合、より広範なファイルシステムスキャンにフォールバックするのではなく、失敗します。`ddtest` が分割を管理している場合は、ネイティブシャーディングを削除します。

実行にあたり、`ddtest` は以下の順序で Datadog トレーサーを選択します。

1. `NODE_OPTIONS` 内に既存の Datadog CI の require 指定。
2. インストルメンテーションアクションまたは環境によって設定されている場合、`DD_TRACE_PACKAGE` 内の絶対プリロードパス。
3. プロジェクトで解決可能な `dd-trace/ci/init`。

明示的に指定されたプリロードが無効な場合、実行は失敗します。アクションによってインストールされたトレーサーは、プロジェクトの依存関係や `NODE_PATH` を必要としません。既存の Node.js オプションとプロジェクトローダーはそのまま維持されます。

Vitest と WebdriverIO にも Datadog レジスターのインポートが必要です。`ddtest` は既存のインポートを保持し、次に `DD_TRACE_ESM_IMPORT`、外部トレーサーに隣接する `register.js`、およびプロジェクトローカルの `dd-trace/register.js` をチェックします。検出時には、ファイルの一覧取得がテスト実行として報告されるのを防ぐため、Datadog のプリロードを削除します。

## ワーカー環境変数 {#worker-environment-variables}

`--worker-env` を使用して、各ワーカーの環境変数を設定します。この値は、`{{nodeIndex}}` and `{{workerIndex}}` プレースホルダーをサポートしています。

`{{nodeIndex}}`
: `--ci-node` or `DD_TEST_OPTIMIZATION_RUNNER_CI_NODE`. In single-node runs, the value is `0` から取得した CI ノードのインデックス。

`{{workerIndex}}`
: 現在の CI ノード内のワーカープロセスのインデックス（`0` から開始）。

形式は `ENV=value` です。複数の値を `;` で区切ります。

例えば、各ワーカーに独自のテストデータベースを割り当てます: 

{{< code-block lang="bash" >}}
bin/ddtest run \
  --platform ruby \
  --framework rspec \
  --worker-env "DB_NAME=testdb{{nodeIndex}}_{{workerIndex}}"
{{< /code-block >}}

`ddtest` は、変数が設定されていない場合、各ワーカーの `DD_TEST_SESSION_NAME` を自動的に `<DD_SERVICE>-node-<nodeIndex>-worker-<workerIndex>` に設定します。`DD_TEST_SESSION_NAME` を設定した場合、`ddtest` はその値を保持し、各ワーカーの開始前に同じプレースホルダーを展開します。

## ランタイムタグの安定化{#stabilize-runtime-tags}

Test Impact Analysis でスキップ可能なテストは、OS、アーキテクチャ、Ruby のバージョンなどのランタイムタグによってスコープが決まります。`ddtest` がスキップされたテストは 0 件と頻繁に報告する場合、ランタイムタグが CI ランナー間で異なるか確認します。例えば、AWS ランナーはジョブ間で異なる `os.version` 値を報告することがあります。

テスト実行環境を表す値を使用します。異なるランタイム環境を統合せずに、プランニングとワーカーで同じオーバーライドを設定します。例: 

{{< code-block lang="bash" >}}
export DD_TEST_OPTIMIZATION_RUNTIME_TAGS='{"os.architecture":"x86_64","os.platform":"linux","os.version":"6.8.0-aws","runtime.name":"ruby","runtime.version":"3.3.0"}'
bin/ddtest run
{{< /code-block >}}

`os.platform`、`os.architecture`、`os.version`、`runtime.name`、`runtime.version` をすべて指定すると、プランニング中のランタイムプローブがスキップされます。部分的なオーバーライドは、検出された値とマージされます。

`ddtest`また、ランナー固有の `DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS` 環境変数と `--runtime-tags` CLI フラグも使用できます。

### CI ランタイムタグをローカルで使用{#use-ci-runtime-tags-locally}

CI での Test Impact Analysis の判定をローカルマシンで再利用するには、対象の CI 環境のランタイムタグを指定します。例えば、Linux CI と macOS の開発マシンではランタイムタグが異なるため、スキップ可能なテストは自動的には共有されません。

1. CI のテスト実行を [Test Optimization Explorer](https://app.datadoghq.com/ci/test-runs) で開きます。テスト詳細パネルで、`os` セクションと `runtime` セクションを探します。
2. その CI 実行で報告されたとおりに、`os.architecture`、`os.platform`、`os.version`、`runtime.name`、`runtime.version` をコピーします。
3. ローカルの変更をコミットしてから、`ddtest` を実行します。Test Impact Analysis は、コミットされた変更を使用して、スキップ可能なテストを判断します。
4. コピーしたタグを JSON オブジェクトとして `--runtime-tags` に渡すか、`DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS` を設定します。

例えば、CI 環境が以下の値を報告する場合: 

{{< code-block lang="bash" >}}
bin/ddtest run --runtime-tags '{"os.architecture":"x86_64","os.platform":"linux","os.version":"6.8.0-aws","runtime.name":"ruby","runtime.version":"3.3.0"}'
{{< /code-block >}}

Python の場合、`runtime.name` は `CPython` のような実装名で、`runtime.version` はインタープリターのバージョンです。JavaScript の場合、`runtime.name` には `node` を使用し、Node.js のバージョンでは `v22.16.0` のように先頭の `v` を保持します。

## プランアーティファクト{#plan-artifacts}

`ddtest plan` は、現在の作業ディレクトリに `.testoptimization/` ディレクトリを作成します。隠しファイルを含むディレクトリ全体を、`ddtest run` を実行する、またはそのファイルリストを使用するすべてのジョブにコピーします。各ワークフロー、スイート、実行環境ごとに新しいプランを生成します。依存関係キャッシュにあるプランは再利用しません。パスは、プランニングが実行されたディレクトリからの相対パスです。

ほとんどの統合では、`.testoptimization/` を生成されたアーティファクトとして扱います。外部の利用者向けに安定して提供されるファイルは以下のとおりです: 

| ファイル | 説明 |
| ---- | ----------- |
| `.testoptimization/manifest.txt` | プランレイアウトのバージョン。|
| `.testoptimization/runner/test-files.txt` | 実行するテストファイルの改行区切りリスト。各ファイルには、スキップされていないテストが少なくとも 1 つ含まれています。|
| `.testoptimization/runner/parallel-runners.txt` | 選択された CI ノード数またはワーカー数。この値は、プランに実行するテストがない場合でも、少なくとも 1 になります。テストジョブをスキップするには、`has_tests` を使用します。|
| `.testoptimization/runner/skippable-percentage.txt` | Test Impact Analysis によってスキップされたテスト時間の割合。|
| `.testoptimization/runner/tests-split/runner-N` | インデックス `N` に割り当てられたファイルの改行区切りリスト。|
| `.testoptimization/github/config` | `ddtest` が GitHub Actions を検出したときに書き込まれる、GitHub Actions のマトリックス出力。|
| `.testoptimization/circleci/parameters.json` | `ddtest` が CircleCI を検出したときに書き込まれる、CircleCI の継続パラメータ (`parallelism` とブール値の `has_tests`)。|

GitHub Actions では、`ddtest plan` は `matrix` と `has_tests` を `$GITHUB_OUTPUT` に書き込みます。`.testoptimization/github/config` ファイルには `matrix` 出力のみが含まれます。`has_tests` は、プランに実行するテストファイルが少なくとも 1 つ含まれる場合は `true`、それ以外の場合は `false` です。実行するものがない場合にテストジョブをスキップするには、[CI セットアップの例][1]を参照します。

`.testoptimization/cache/http/` 配下の HTTP キャッシュは、Datadog SDK に Test Optimization のデータを提供します。プランとともに保持します。`runner/cache/` と `tests-discovery/` 配下のファイルは `ddtest` の内部用です。カスタム統合には、サポートされているファイルリストを使用します。

## 別のテストランナーでプランを使用{#use-a-plan-with-another-test-runner}

別のランナーが選択されたファイルを実行する場合は、`ddtest` プランを使用します。Test Optimization のインストルメンテーションを有効に保ちます。パーティショニングの担当を 1 つに決めます。そのランナーに実行可能なファイルの全リストを渡して分割させるか、スイート全体を再度分割せずに各 `runner-N` の割り当てを使用します。

別のランナーが使用できる `test-files.txt` ファイルとランナーごとの `tests-split/runner-N` ファイルについては、[プランアーティファクト](#plan-artifacts) を参照します。

例えば、Knapsack Pro で `.testoptimization/runner/test-files.txt` を使用します: 

{{< code-block lang="bash" >}}
KNAPSACK_PRO_TEST_FILE_LIST_SOURCE_FILE=.testoptimization/runner/test-files.txt bundle exec rake knapsack_pro:queue:rspec
{{< /code-block >}}

pytest の場合は、`ddtrace` プラグインを `PYTEST_ADDOPTS` で有効にし、ファイルリストを `python -m pytest` に渡します: 

{{< code-block lang="bash" >}}
export PYTEST_ADDOPTS="${PYTEST_ADDOPTS:+$PYTEST_ADDOPTS }--ddtrace"
if [ -s .testoptimization/runner/test-files.txt ]; then
  xargs python -m pytest < .testoptimization/runner/test-files.txt
fi
{{< /code-block >}}

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/test_parallelization/setup/#ci-examples