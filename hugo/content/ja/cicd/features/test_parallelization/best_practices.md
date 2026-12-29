---
aliases:
- /ja/tests/test_parallelization/best_practices/
description: Ruby、Rails、Python、JavaScript のテストスイート向けに、Test Parallelization の計画とテスト検出を最適化します。
further_reading:
- link: /tests/test_parallelization/setup/
  tag: ドキュメント
  text: Test Parallelization のセットアップ
- link: /tests/test_parallelization/configuration/
  tag: ドキュメント
  text: Test Parallelization の構成
- link: /tests/test_parallelization/troubleshooting/
  tag: ドキュメント
  text: Test Parallelization のトラブルシューティング
title: Test Parallelization のベストプラクティス
---
[最初の CI(継続的インテグレーション) 実行をセットアップした](/tests/test_parallelization/setup/)後、これらのオプションを使用します。計画時と実行時でフレームワークの設定を一致させます。

## 並列実行の予算を決める {#choose-a-parallelism-budget}

`--min-parallelism`と`--max-parallelism`を`ddtest plan`に設定するか、`ddtest run`が自動的に計画する場合はそちらに設定します。CI ノードモードでは、これらの値はノード数を表します。単一ノードでは、これらの値はワーカープロセス数を表します。

CPU(中央処理装置)、メモリ、同時実行数、コストの制限内で開始します。セットアップ例にある最大 10 ノードは予算の例であり、CLI(コマンドラインインターフェース) のデフォルト値ではありません。CLI の両方の境界値は、デフォルトで利用可能な物理 CPU 数に設定されます。

代表的な CI 実行の後、実行時間とコストを比較します。ジョブがテストの実行よりも起動やリソースの競合に時間を費やす場合は、最大値を減らします。テストスイートと利用可能な処理能力から効果が見込める場合にのみ、最大値を増やします。

- `--ci-job-overhead`デフォルトは`25s`です。ランナー数を減らすには増やし、予想される経過時間を短くするには減らします。`0s`はオーバーヘッドによるペナルティをなくしますが、並列数を最大値に固定するわけではありません。
- `--target-time``10m`などの目標実行時間を設定します。設定された範囲内の分割で目標を達成できない場合、プランナーは警告を出し、オーバーヘッドによるペナルティを考慮せずに、予想実行時間が最も短い分割を選択します。
- `--ci-node-workers`各分散ノード内のプロセスを制御し、デフォルトは`1`です。リソースの分離を確認した後にのみ増やします。

評価基準については、[並列数の選択](/tests/test_parallelization/configuration/#parallelism-selection)を参照します。

## ワーカーを分離する{#isolate-workers}

テストフレームワークがワーカーを分離していない場合は、同時実行するワーカーに個別のデータベース、ポート、一時ディレクトリ、レポートパスを割り当てます。複数のワーカーがノードを共有する場合は、ノードインデックスとワーカーインデックスの両方を使用します: 

{{< code-block lang="bash" >}}
bin/ddtest run --ci-node "$CI_NODE_INDEX" --ci-node-workers 2 \
  --worker-env 'DB_NAME=testdb{{nodeIndex}}_{{workerIndex}}'
{{< /code-block >}}

`ddtest`はデータベースを作成しないため、テストの実行前に対応するリソースを作成します。アプリケーションが読み取る変数名に合わせて変更します。サービス、フィクスチャ、アプリケーションの準備状況チェック、ブラウザのインストールを、すべての実行ジョブに含めます。マシンを共有する Cypress プロセスが同じ Xvfb ディスプレイを取り合わないようにします。

他のワーカーの結果を上書きしないように、一意のレポート出力パスまたは個別のアップロード名を使用します。セッション名とテンプレートについては、[ワーカー環境変数](/tests/test_parallelization/configuration/#worker-environment-variables)を参照します。

## スイートと環境を分離する {#keep-suites-and-environments-separate}

スイートと OS(オペレーティングシステム) / ランタイムの組み合わせごとにプランを生成します。同じディレクトリから、同じ依存関係、構成、`DD_SERVICE`、Test Optimization 設定を使用して計画と実行を行います。

モノレポでは、パッケージディレクトリから実行し、そのパッケージの `.testoptimization/` ディレクトリ全体を転送します。独立したスイートには、個別のアーティファクト名またはパイプライン固有の転送キーを使用します。`ddtest`の割り当ての上に2つ目のパーティショナーを追加しないでください。

## 計画ステップを最適化する {#optimize-the-planning-step}

Test Parallelization により、実行前にテストを検出する計画ステップが追加されます。並列実行で節約した時間が計画のオーバーヘッドによって相殺されないよう、このステップを軽量に保ちます。

### Dockerでシステム依存関係をプリインストールする {#preinstall-system-dependencies-with-docker}

テストに OS パッケージが必要な場合は、CI 実行のたびにインストールするのではなく、CI ベースイメージに含めます。

{{< code-block lang="dockerfile" filename="ci/Dockerfile.test" >}}
FROM ruby:3.3
RUN apt-get update && DEBIAN_FRONTEND=noninteractive \
    apt-get install -y --no-install-recommends imagemagick libpq-dev \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
{{< /code-block >}}

### プロジェクトの依存関係をキャッシュする {#cache-project-dependencies}

**計画ジョブと実行ジョブの両方**で再利用可能な依存関係を復元します。既存のアクションまたはオーブのキャッシュを再利用し、キャッシュミスが発生した場合は依存関係をインストールします。キーをランタイムとプロジェクトの実際の依存関係ファイルに適合させます。

3 種類のデータを分けて管理します: 

| データ | 有効期間 | 使用方法 |
| --- | --- | --- |
| 依存関係 | 互換性のある実行間で再利用可能 | 既存のインストールステップの前に復元します。|
| 検出キャッシュ | 検証後に再利用可能 | 新しいプランを生成する前に検出ファイルをインポートします。|
| 実行プラン | 1 つのワークフロー、スイート、環境 | `.testoptimization/` ディレクトリ全体をテストジョブに転送します。計画中に古い計画を復元しないでください。|

GitHub Actions では、Bundler のキャッシュによって gem もインストールされます: 

{{< code-block lang="yaml" >}}
- uses: ruby/setup-ruby@v1
  with:
    ruby-version: "3.3"
    bundler-cache: true
{{< /code-block >}}

Python プロジェクトでは、pip のキャッシュとともに `actions/setup-python` を使用します: 

{{< code-block lang="yaml" >}}
- uses: actions/setup-python@v5
  with:
    python-version: "3.12"
    cache: pip
    cache-dependency-path: requirements.txt
- run: python -m pip install -r requirements.txt
{{< /code-block >}}

JavaScript プロジェクトでは、npm のキャッシュとともに `actions/setup-node` を使用します: 

{{< code-block lang="yaml" >}}
- uses: actions/setup-node@v4
  with:
    node-version: "22"
    cache: npm
    cache-dependency-path: package-lock.json
- run: npm ci
{{< /code-block >}}

プロジェクトのランタイムバージョン、パッケージマネージャー、ロックファイルを使用します。pip と npm のキャッシュにはダウンロードデータが含まれていますが、インストールの代わりにはなりません。CircleCI では、`ruby/install-deps` などの言語オーブのキャッシュを再利用するか、既存のインストールステップの前にパッケージマネージャーのダウンロードディレクトリをキャッシュします。

### 検出中のデータベースセットアップをスキップする{#skip-database-setup-during-discovery}

検出はテスト本体を実行しませんが、構成、テストモジュール、またはサポートコードを読み込むことはあります。収集に必要なセットアップを維持します。検出によって期待どおりのスイートが引き続き選択されることを確認した後にのみ、データベースのセットアップ、移行、シード、フィクスチャをスキップします。

検出中、`DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED`は`1`に設定されます。この変数を使用して、計画中の負荷の高いセットアップコードをスキップします。

例えば、Rails では: 

{{< code-block lang="ruby" >}}
# in seeds.rb
return if ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?
# your seeds here

# in rails_helper.rb
ActiveRecord::Migration.maintain_test_schema! unless ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?

RSpec.configure do |config|
  unless ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?
    config.use_transactional_fixtures = true
  else
    config.use_transactional_fixtures = false
    config.use_active_record = false
  end
end
{{< /code-block >}}

これらの変更後、テストの検出はより高速に実行でき、計画中にデータベースが利用できないことによる失敗を回避できます。

### テスト検出をキャッシュする{#cache-test-discovery}

全テストの検出に時間がかかりすぎる場合は、CI 実行間で `ddtest` 検出ファイルをキャッシュします。計画前に CI キャッシュを復元し、復元したファイルを `ddtest` に渡します: 

{{< code-block lang="bash" >}}
DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE=.ddtest-cache/tests-discovery.json bin/ddtest plan
{{< /code-block >}}

計画後、内部の検出ファイルを CI キャッシュに保存し直します: 

{{< code-block lang="bash" >}}
if [ -f .testoptimization/tests-discovery/tests.json ]; then
  mkdir -p .ddtest-cache
  cp .testoptimization/tests-discovery/tests.json .ddtest-cache/tests-discovery.json
fi
{{< /code-block >}}

`ddtest` は、キャッシュの欠落や破損、プラットフォームやフレームワークの設定の不一致、include や exclude の設定の不一致、利用できないソースコミット、実際に使用されるテストルート配下の変更を拒否します。モノレポでは、無効化はプロジェクトディレクトリに限定されます。完全な検出が成功した後にキャッシュを更新します。

依存関係、構成、`PYTEST_ADDOPTS` や RSpec タグなど収集に影響するセレクターを CI キャッシュキーに含めます。これらの設定は、テストファイルを変更せずに選択されるテストを変更する可能性があります。このキャッシュは**新しい計画**への入力であり、計画の代わりになるものではありません。

デフォルトブランチなどで Test Impact Analysis やテストスキップが無効になっている場合でも、完全な検出を要求するには `--force-full-test-discovery` を使用します。有効な検出キャッシュは、このフラグを使用しても再利用できます。このフラグがない場合、スイートモードは完全検出キャッシュを読み取ったり更新したりしません。

テストを再度収集するには、内部キャッシュを削除し、その実行で復元したキャッシュのインポートを無効にします。CI キャッシュの復元ステップをスキップし、`--test-discovery-cache` を省略します:

{{< code-block lang="bash" >}}
rm -f .testoptimization/tests-discovery/tests.json
DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE= bin/ddtest plan --force-full-test-discovery
{{< /code-block >}}

収集が成功したら、上記のコピーコマンドを使用して新しいディスカバリーファイルを保存します。

### Ruby および Python でスイートレベルのスキップを使用する{#use-suite-level-skipping-for-ruby}

Ruby または Python のテストディスカバリーがボトルネックとなる場合は、スイートレベルのスキップを使用するように Test Impact Analysis を設定します。このモードでは、`ddtest plan` が個々のテストではなくファイルを検出します。pytest の場合、テストの収集と、テストモジュールおよび `conftest.py` のインポートを回避します。Test Impact Analysis がスイート全体をスキップまたは実行するため、テストレベルのスキップ精度と引き換えに、計画のオーバーヘッドを削減します。

Ruby のスイートレベルのスキップには、`datadog-ci >= 1.34.0` が必要です。計画とテスト実行の両方に `DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite` を設定します:

{{< code-block lang="bash" >}}
DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite bin/ddtest plan
DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite bin/ddtest run
{{< /code-block >}}

テストの計画と実行を別々のジョブで行う CI ワークフローでは、両方のジョブで変数を設定します。別のコマンドで実行される Ruby テストについては、そのコマンドに対して同じ環境変数を設定します。Python の場合、`ddtest run` は選択したモードに合わせて Datadog ライブラリを設定します。選択、キャッシュ、スキップ不可能なマーカーについては、[pytest スイートモード](/tests/test_parallelization/configuration/#pytest-suite-mode)を参照します。

## pytest の設定{#configure-pytest}

`ddtest` はデフォルトで pytest を `python -m pytest` として実行し、選択したテストファイルを追加します。基本コマンドを上書きするには、`--command` を設定します。例えば、`--command pytest` は `python -m pytest` の代わりに `pytest` コンソールスクリプトを実行します。`ddtest` は `<command> <files>` を実行し、`-m pytest` を追加しません。`--ddtrace` を `PYTEST_ADDOPTS` に追加して既存の値を保持するため、`ddtrace` pytest プラグインは pytest 設定を変更せずに読み込まれます。基本コマンドを変更せずに pytest の追加フラグを渡すには、`PYTEST_ADDOPTS` を使用します。

テストの検出時に、`ddtest` は `pytest.ini`、`pyproject.toml`、`tox.ini`、または `setup.cfg` から `testpaths` と `python_files` を読み取ります。pytest 設定でそれらの設定が定義されていない場合、`ddtest` は `**/{test_*,*_test}.py` を使用します。

完全検出中、`DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED` は `1` に設定されます。[検出中にデータベースのセットアップをスキップする](#skip-database-setup-during-discovery)のと同様に、この変数を使用して計画中の高コストなセットアップコードをスキップします。スイートモードでは、`--force-full-test-discovery` が設定されていない限り、pytest の収集を完全に回避します。

## JavaScript フレームワークの設定{#configure-javascript-frameworks}

Vitest を除き、パッケージマネージャー、プロファイル、プロジェクト、または構成のオーバーライドが必要な場合は、フレームワークを直接呼び出すコマンドを使用します。既存のオプションとスイートの境界を保持します。セパレーターとサポートされているオーバーライドについては、[カスタムテストコマンド](/tests/test_parallelization/configuration/#custom-test-commands)を参照します。

既存の [Test Optimization インストルメンテーション][1] を保持します。`ddtest` はプロジェクトローダーを保持し、環境またはプロジェクトから Datadog プリロードを選択します。アクションでインストールされたトレーサーには、重複するプロジェクト依存関係は必要ありません。Vitest は Node.js API を使用しており、以下に個別の設定手順があります。

### Cucumber.js {#cucumberjs}

プロファイルの選択や Cucumber フィルターの受け渡しを行う際は、`cucumber-js` を直接呼び出すコマンドを使用します:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework cucumber --command "pnpm exec cucumber-js --profile ci --tags=@smoke"
{{< /code-block >}}

計画中、`ddtest` は逐次ドライランを実行し、Cucumber Messages を使用してフィーチャーファイルを検出します。有効なパス、プロファイル、タグ、および名前フィルターによって選択されたシナリオを含むファイルのみが含まれます。Cucumber はサポートコードを読み込みますが、ステップやフックの本体は実行しません。実行中、`ddtest` は `--command` 内の位置引数で指定されたフィーチャーパスと再実行ファイルを、Cucumber オプションを保持しながら各ワーカーに割り当てられたファイルに置き換えます。`ddtest` はフィーチャーファイル単位で計画するため、シナリオ行セレクターよりもタグまたは名前フィルターを優先します。

### Cypress {#cypress}

コンポーネントテスト、代替プロジェクトルート、またはカスタム構成ファイルを選択する際は、Cypress を直接呼び出すコマンドを使用します:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework cypress --command "pnpm exec cypress run --project apps/web --component"
{{< /code-block >}}

`ddtest` は計画中に Cypress に有効な構成を解決させ、実行中にコマンドレベルの `--spec` の値を各ワーカーに割り当てられたファイルに置き換えます。Cypress は構成を解決する際にプロジェクトの `setupNodeEvents` 関数を呼び出すため、その関数内の副作用も計画中に発生します。Cypress には[手動 Test Optimization インストルメンテーション][1]が必要です。

### Jest {#jest}

`ddtest` は、ローカルの `node_modules/.bin/jest` 実行可能ファイルが存在する場合はそれを通じて、存在しない場合は `npx jest` を通じて Jest を実行します。プロジェクトがパッケージマネージャーまたはラッパーを通じて Jest を実行する場合は、`--command` を使用します:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework jest --command "pnpm jest --runInBand"
{{< /code-block >}}

`ddtest` はテストファイルとスイートを検出して分割しますが、個々の Jest テストは分割しません。

### Mocha {#mocha}

フレームワークオプションを渡す際は、Mocha を直接呼び出すコマンドを使用します:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework mocha --command "pnpm exec mocha --parallel"
{{< /code-block >}}

`ddtest` は、検出中にテストモジュールを読み込まずに、Mocha の有効な構成を読み取ります。実行中、構成された `spec` 入力を各ワーカーに割り当てられたファイルに置き換え、共有の `--file` セットアップを保持します。

### Playwright {#playwright}

構成、プロジェクト、またはその他の Playwright オプションを選択する際は、`playwright test` を直接呼び出すコマンドを使用します:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework playwright --command "pnpm exec playwright test --config apps/web/playwright.config.ts --project chromium"
{{< /code-block >}}

Playwright の `--shard` オプションを含めないでください。`ddtest` は Playwright に有効な構成でテストを一覧表示させ、複数のプロジェクトで共有されているファイルの重複を排除し、各ワーカーに割り当てられたファイルのみを渡します。構成、プロジェクト、grep、および位置引数によるフィルターは検出中に保持されます。Playwright はテストを一覧表示する際にテストモジュールとそのトップレベルコードを読み込みますが、テスト本体は実行しません。実行中、`ddtest` は構成、プロジェクト、grep、レポーター、再試行、およびワーカーオプションを保持し、位置引数によるフィルターを置き換え、ワーカーは非対話的に実行されるため対話型 UI オプションを削除します。Playwright は、選択されたプロジェクトに関連付けられた依存プロジェクトとティアダウンプロジェクトの実行を引き続き担当します。

### Vitest {#vitest}

[テスト並列化の互換性要件](/tests/test_parallelization/#compatibility)および [JavaScript Test Optimization の要件](/tests/setup/javascript/#compatibility)に従います。Vitest と、必要なカバレッジパッケージや環境パッケージをインストールした状態で、プロジェクトディレクトリから実行します。

`ddtest`Node.js APIを直接呼び出します。`--command` と `DD_TEST_OPTIMIZATION_RUNNER_COMMAND` を削除します。既存のコマンドのオプションを、選択した Vitest 構成に移動します:

| 既存の CLI オプション | `test` | 配下の Vitest 設定
| --- | --- |
| `--project unit` | `project: ['unit']` |
| `--testNamePattern smoke` | `testNamePattern: 'smoke'` |
| `--reporter junit` | `reporters: ['junit']` |
| `--outputFile reports/tests.xml` | `outputFile: 'reports/tests.xml'` |
| `--coverage` | `coverage.enabled: true` |
| `--passWithNoTests` | `passWithNoTests: true` |

既存の include および exclude ルール、セットアップ、ティアダウン、スナップショットポリシー、カバレッジプロバイダー、およびしきい値を保持します。例えば、既存のオブジェクト構成でプロジェクト、レポート、カバレッジのオーバーライドが必要な場合は、`vitest.ci.config.ts` で拡張します:

{{< code-block lang="typescript" filename="vitest.ci.config.ts" >}}
import base from './vitest.config'

export default {
  ...base,
  test: {
    ...base.test,
    project: ['unit'],
    reporters: ['junit'],
    outputFile: 'reports/tests.xml',
    coverage: {
      ...base.test?.coverage,
      enabled: true,
    },
  },
}
{{< /code-block >}}

関数または非同期構成の場合は、関数を展開するのではなく、解決されたオブジェクトにオーバーライドを適用します。元のコマンドで必要なオーバーライドのみを含めます。

両方のフェーズで同じ構成を選択します:

{{< code-block lang="bash" >}}
export DD_TEST_OPTIMIZATION_RUNNER_PLATFORM=javascript
export DD_TEST_OPTIMIZATION_RUNNER_FRAMEWORK=vitest
export DD_TEST_OPTIMIZATION_RUNNER_VITEST_CONFIG=vitest.ci.config.ts
bin/ddtest plan --min-parallelism 1 --max-parallelism 10
# On each CI node, after transferring the plan:
bin/ddtest run --ci-node "$CI_NODE_INDEX"
{{< /code-block >}}

`ddtest` の前に準備コマンドと npm ライフサイクルコマンドを実行します。アダプターはパッケージスクリプトを呼び出しません。環境変数と Node.js ローダーを実行環境に保持します。構成または選択を変更した後、プランを再生成します。

`ddtest`割り当てられた正規ファイルパスのプロジェクトおよびプールの仕様のみを実行します。複数のプロジェクトによって選択されたファイルは、各プロジェクトで実行できます。割り当てが再度分割されるのを防ぐため、ネイティブの `test.shard` を削除します。ウォッチモード、UI、ベンチマーク、スナップショットの更新、およびレポートの統合には、Vitest を直接使用します。

## Rails 以外のプロジェクトで Minitest を設定 {#configure-minitest-in-non-rails-projects}

Rails 以外の Minitest プロジェクトでは、`ddtest` は `bundle exec rake test` を使用し、選択されたファイルを `TEST_FILES` 環境変数で渡します。通常のファイルリストを設定した後、既存の `Rake::TestTask` を更新して `TEST_FILES` を読み込むようにします: 

{{< code-block lang="ruby" >}}
Rake::TestTask.new(:test) do |test|
  # Keep the task's existing file list and other settings above this line.
  test.test_files = ENV["TEST_FILES"].split if ENV["TEST_FILES"]
end
{{< /code-block >}}

## さらに詳しく {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/setup/javascript/