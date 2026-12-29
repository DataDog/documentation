---
aliases:
- /ja/tests/test_parallelization/troubleshooting/
description: 欠落しているプラン、予期しないテストの選択、トレーサーエラー、および並列ワーカーの失敗を診断します。
further_reading:
- link: /tests/test_parallelization/setup/
  tag: ドキュメント
  text: Test Parallelization のセットアップ
- link: /tests/test_parallelization/configuration/
  tag: ドキュメント
  text: Test Parallelization 設定リファレンス
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: Test Optimization のトラブルシューティング
title: Test Parallelization のトラブルシューティング
---
`ddtest` は致命的なエラーを `[error_code] message` として報告します。具体的な原因を調べるには、CI ログのメッセージとフレームワークの出力を確認します。

## プランアーティファクトが見つからないか、無効です{#missing-or-invalid-plan-artifacts}

`run_plan_load_failed` や `run_ci_node_test_files_missing` のようなエラーの場合: 

1.  プランニングジョブで新しいプランを生成します。
2.  隠しファイルやキャッシュを含む **完全な** `.testoptimization/` ディレクトリを、すべてのテストジョブに転送します。
3.  プランニング時と同じプロジェクトディレクトリから実行します。`manifest.txt` が別のネストされたディレクトリではなく、`.testoptimization/` の直下にあることを確認します。
4.  `runner/tests-split/` 内の割り当てと一致するゼロベースの `--ci-node` を渡します。

GitHub Actions では、アップロード時に `include-hidden-files: true` を使用します。アーティファクトのパスは、シェルステップで異なる作業ディレクトリが設定されている場合でも、ワークスペースからの相対パスになります。

CircleCI では、プレフィックスのフォールバックキーを使わず、キャッシュの保存と復元に同じパイプライン固有のキーを使用します。リビジョンのみのキーを使用すると、別の実行のプランが復元される可能性があります。各ワーカーで個別に代替プランを生成しないでください。

##  Ruby または Python のプランニングが遅い {#planning-is-slow-for-ruby-or-python}

テストの検出によってプランニングが遅くなる場合は、スイートレベルのスキップを検討してください。CI 環境のプランニングジョブとテストジョブの両方で、`DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE` を `suite` に設定します。

これにより、個々のテストではなくテストファイルを検索することで、検出作業が削減されます。pytest では、テストモジュールと `conftest.py` の収集やインポートを回避します。トレードオフとしてスキップの精度が低下します。Test Impact Analysis はスイート全体をスキップまたは実行するため、実行されるテストが増える可能性があります。

詳細については、[Ruby と Python のスイートレベルのスキップ](/tests/test_parallelization/best_practices/#use-suite-level-skipping-for-ruby)と [pytest スイートモード](/tests/test_parallelization/configuration/#pytest-suite-mode)を参照します。

##  予期しない CI ノード数またはワーカー数 {#unexpected-ci-node-or-worker-count}

**プランニングジョブ**で次の設定を確認します: 

- `--min-parallelism` と `--max-parallelism` は、その数の上下限を設定します。どちらもデフォルトでは、利用可能な物理 CPU の数に設定されています。
- `--ci-job-overhead`値が増加するにつれて、より少ないランナーが優先されます。デフォルトは`25s`です。`0s`は、最大限の並列処理を強制せずにペナルティをなくします。
- `--target-time`期間の目標を設定します。目標を満たす分割がない場合、プランナーは範囲内で最も高速と予測される分割を選択します。

CI ノードモードでは、プラン数は CI ノード数を意味し、`--ci-node-workers` はノードあたりのプロセス数を制御します。`--ci-node` を使用しない単一ノードでは、プラン数はローカルプロセス数を意味します。1つのノードを選択するプランは有効です。[並列処理のチューニング](/tests/test_parallelization/best_practices/#choose-a-parallelism-budget)を参照してください。

## スキップ可能なテストが適用されていません {#no-skippable-tests-are-applied}

WebdriverIO はバランシングをサポートしますが、Test Impact Analysis によるスキップはサポートしません。

次の点を確認します: 

-  テストサービスで Test Impact Analysis が有効になっていること。
-  Git がインストールされ、`ddtest` が対象の Git チェックアウト内で実行されていること。
-  プランニングと実行で同じ `DD_SERVICE`、スイート、ソースリビジョン、OS、言語ランタイムを使用していること。
- ランタイムタグが、スキップ可能なテストを計算するために使用される環境と一致していること。

Ruby と Python は、完全な検出が失敗した場合や Datadog SDK がない場合に、ファイルの検出にフォールバックできます。テストレベルのスキップが正常に適用されたと判断する前に、検出ログを確認します。`--strict-discovery`は完全な検出の失敗を致命的なものとします。キャンセルされた完全な検出は、引き続きフォールバックします。

[ランタイムタグ](/tests/test_parallelization/configuration/#stabilize-runtime-tags)と [Test Impact Analysis のトラブルシューティング](/tests/test_impact_analysis/troubleshooting/)を参照します。

##  Pytest がインポートファイルの不一致またはテストの欠落を報告する {#pytest-reports-an-import-file-mismatch-or-missing-tests}

同じベース名を持つ Python テストファイルは、pytest のデフォルトのインポートモードで競合する可能性があります。`ddtest`は、選択されたランナー数が十分な場合、それらを分離します。ファイルをランナーに振り分ける際、実行可能なファイルをすべて保持し、ベース名が重複するファイルを同じランナーで実行しなければならない場合は、ランナーが1つだけの場合も含めて警告を表示します。

競合を解消するには、次のいずれかを行います: 

-  テストがそれぞれ異なる完全修飾モジュール名を持つように、`__init__.py` ファイルを追加します。
-  競合するファイルの名前を変更します。
-  `--import-mode=importlib` を使用して pytest を設定します。

インポートを修正した後でも、ベース名の警告が表示されることがあります。分割を行っても、分散前にテストを収集する完全な検出中の衝突は防げません。警告に完全な検出結果から欠落しているファイルがリストされている場合は、それらを調査してください。それらのファイルはスケジュールされていません。

[pytest スイートモード](/tests/test_parallelization/configuration/#pytest-suite-mode)では、通常のファイル単位のプランニングでは `-k` や `-m` などのセレクターは適用されず、pytest が実行時に適用します。強制的な完全検出でも、プランニング中にこれらを適用します。`ddtest` はスイートモードのワーカーの pytest 終了コード 5 を成功として扱うため、すべてのテストが選択解除された実行でも成功する可能性があります。テストが実行されない場合は、セレクターと計画されたファイルを確認します。テストモードは pytest ワーカーからの終了コード 5 による失敗を保持しますが、空のプランなら pytest を開始せずに成功する可能性があります。

## プランニングは機能しますが、実行時にトレーサー{#planning-works-but-execution-cannot-load-the-tracer}を読み込めません

プランニングには Datadog SDK は不要ですが、実行には必要です。すべてのテストジョブで [Test Optimization のセットアップ](/tests/setup/)を維持します。

Python では、設定済みのランチャーが使用する環境を確認します。JavaScript では、まず `NODE_OPTIONS` 内の既存の Datadog CI require、次に `DD_TRACE_PACKAGE`、最後にプロジェクトローカルの `dd-trace` パッケージを確認します。無効な明示的プリロードは、別のインストールへのフォールバックではなく、エラーを引き起こします。

プロジェクトのローダーとアクションが提供するトレーサーのパスを維持します。`NODE_OPTIONS`を上書きしたり、解決エラーを回避するために2つ目のトレーサーを追加したりしないでください。[JavaScript インストルメンテーション](/tests/test_parallelization/configuration/#javascript-test-discovery-and-instrumentation)を参照します。

##  Minitest が選択されたファイルを実行しない {#minitest-does-not-run-the-selected-files}

検出された Rails アプリケーションでは、`ddtest` はファイルを位置引数として渡します。Rails のデフォルト設定、または互換性のある `bin/rails test` か `bundle exec rails test` のオーバーライドを使用します。`rake test`のオーバーライドは、ファイル転送モードを変更しません。コマンドを切り替える前に、カスタムの Rake 設定を維持します。

Rails 以外のプロジェクトでは、`ddtest` は割り当てられたファイルを `TEST_FILES` 経由で渡します。既存の `Rake::TestTask` を通常どおり設定した後、更新します: 

{{< code-block lang="ruby" >}}
Rake::TestTask.new(:test) do |test|
  # Keep the task's existing file list and other settings above this line.
  test.test_files = ENV["TEST_FILES"].split if ENV["TEST_FILES"]
end
{{< /code-block >}}

## カスタムコマンドが期待されるファイルを実行しません {#custom-commands-do-not-run-the-expected-files}

元のコマンド、構成、環境を、プランニングと実行の両方のステップと比較します。フィルター、シード、レポーター、共有セットアップ、スイートの境界を維持します。

`--command`サポートされているランチャーを通じて、選択したフレームワークを呼び出す必要があります。複数のフレームワークを実行するシェルチェーンやスクリプトはサポートされていません。Vitest はコマンドのオーバーライドを完全に拒否します。

フレームワーク固有のチェック:

| フレームワーク | チェック項目 |
| --- | --- |
| pytest | `--tests-location` はファイルと一致する必要があります。`PYTEST_ADDOPTS` とランチャーが使用する環境を保持します。複数のルートがある場合は、`'{tests/unit,tests/integration}/**/test_*.py'` のようなブレースグロブを使用します。|
| Jest | 既存の `--runInBand` を含め、設定と選択フラグを保持します。|
| Mocha | すべてのスイートパスと共有の `--file` または `--require` のセットアップを保持します。`ddtest` は実行中に構成された `spec` 入力を置き換えます。|
| Cucumber.js | パスと再実行ファイルは検出中にフィーチャーを選択しますが、実行時には割り当てられたフィーチャーファイルが実行されます。シナリオのスコープを維持するには、タグまたは名前フィルターを使用します。|
| Cypress | `ddtest` は `--spec` を管理します。サブセットを `--tests-location` または Cypress の設定に配置します。|
| Playwright | パッケージディレクトリ、設定、選択したプロジェクトを保持します。`ddtest` 分割を使用する際は、ネイティブの `--shard` を削除します。|
| Vitest | `--command` と `DD_TEST_OPTIMIZATION_RUNNER_COMMAND` を削除します。両方のフェーズで同じ `--vitest-config` を使用し、コマンドオプションをその設定に移します。|
| WebdriverIO | 設定とケイパビリティの選択を保持します。グループ化されたスペックは個別のファイルとして分散できず、リモートのクラウドグリッドには対応していません。[WebdriverIO のセットアップ](/tests/test_parallelization/setup/?prog_lang=javascript&platform=webdriverio#webdriverio)を参照します。|

フレームワークの実行ファイルの前にあるパッケージマネージャーの区切り記号は保持されます。フレームワーク固有の `--` はオプションの終わりを示し、`ddtest` はその前に検出フラグを挿入して、実行時にその後のファイル選択を置き換えます。[カスタムテストコマンド](/tests/test_parallelization/configuration/#custom-test-commands)を参照します。

## テストは成功するが、カバレッジやレポートがない{#tests-pass-but-coverage-or-reports-are-missing}

終了ステータスだけでなく、期待されるスイートとプロジェクトの選択を確認します。元のレポーター、出力パス、カバレッジプロバイダーと閾値、アップロード手順を保持します。同時実行するワーカーには、それぞれ異なる出力パスまたはアーティファクト名を指定します。

Vitest の Node.js API は、パッケージスクリプトの準備や npm ライフサイクルコマンドを実行しません。それらの手順を `ddtest` の前に移し、選択した設定でレポートとカバレッジのオプションを保持します。[Vitest の設定](/tests/test_parallelization/best_practices/#vitest)を参照します。

## テストが並列実行時のみ失敗する{#tests-fail-only-in-parallel}

共有データベース、ポート、一時ファイル、ブラウザのディスプレイ、レポートパスを確認します。各実行ジョブにアプリケーションの起動処理と準備完了の確認を残します。調査中は [ワーカーの分離](/tests/test_parallelization/best_practices/#isolate-workers)を使用し、並列度を下げます。

`ddtest` による割り当てを、別のスイート全体を分割するツールと組み合わせないでください。各ワーカーが割り当てられた分を実行し、元のスイート全体を実行するコマンドが並行して実行されていないことを確認します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}