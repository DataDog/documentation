---
aliases:
- /ja/tests/explorer/
description: Test Optimization Explorer でテスト実行を検索およびフィルタリングする方法を学びます。
further_reading:
- link: /continuous_integration/tests/
  tag: ドキュメント
  text: テストデータを調査して問題のあるテストを発見・修正
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: ブログ
  text: Datadog CI モニターによるパイプラインアラートの構成
- link: /continuous_testing/guide/view-continuous-testing-test-runs-in-test-optimization/
  tag: ガイド
  text: Test Optimization での継続的テストのテスト実行の表示
title: Test Optimization Explorer
---
## 概要 {#overview}

Test Optimization Explorerでは、任意のタグを使用して、テスト実行の[検索とフィルタリング](#search-and-filter)、[可視化](#visualize)、および[エクスポート](#export)を複数のレベルで行うことができます。

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][6] に移動して、以下のレベルで CI テスト実行結果を確認します: {{< ui >}}Session{{< /ui >}}、{{< ui >}}Module{{< /ui >}}、{{< ui >}}Suite{{< /ui >}}、および {{< ui >}}Test{{< /ui >}}。各テストレベルは、テストの異なる集計レベルを表します。

{{< img src="/tests/explorer/test_runs.png" text="A list of test run results in the Test Optimization Explorer" style="width:100%" >}}

## 一般的なファセット {#common-facets}

左側の{{< ui >}}Test{{< /ui >}}パネルには、テスト実行の検索に使用できるデフォルトのファセットが一覧表示されます。

| ファセット | 説明 |
|---|---|
| テストステータス | テストの結果: `Passed`、`Failed`、または `Skipped`。|
| 所要時間 | テストが完了するまでの時間。|
| テストサービス | CI Visibility で計測された[テストサービス][12]。|
| テストのフルネーム | テスト名、テストスイート名、および構成やパラメータ(存在する場合)を含むテストの識別子。|
| テスト名 | テストケースの簡潔な名前。テスト自体の中で定義されています。|
| テストスイート | 言語やテストフレームワークに応じて、同じコードユニットを検証する[テストのグループ][13]です。|
| 不安定 | 同じコミットに対する複数のテスト実行において、合格と不合格の両方のステータスを示すものです。|
| パラメータの有無 | テストにパラメータがあるかどうかを示します: `true`または `false`。|
| 既知の不安定なテスト | テストが不安定であることが既知かどうかを示します: `true`または `false`。<br><br>このテスト実行は失敗しており、テストは現在のブランチまたはデフォルトブランチで不安定なテストとして識別されています。|
| 言語 | テストを生成したライブラリのプログラミング言語です。|
| 新規の不安定なテスト | この不安定なテストが以前に発生したことがあるかどうかを示します: `true`または `false`。<br><br>テスト実行では、そのコミットにおけるテストが不安定であると判定されます。このテストは、現在のブランチまたはデフォルトブランチにおいて、以前は不安定なテストとして識別されていませんでした。|
| パフォーマンスの回帰 | テストの実行時間が、デフォルトブランチにおける同じテストの平均実行時間の 5 倍以上であり、かつ最大実行時間を超えている場合に、テスト実行が回帰としてマークされます。|
| ベースライン平均 | テストの回帰について、過去1週間のテスト実行に基づいて計算された、デフォルトブランチにおける同じテストの平均実行時間を示します。|
| ベースライン標準偏差 | テストの回帰について、過去1週間のテスト実行時間に基づいて計算された、デフォルトブランチにおける同じテストの標準偏差を示します。|
| 絶対変化量 | テストの回帰について、ベースライン平均と比較したテスト実行時間の絶対的な変化量を示します。|
| 相対変化量 | テストの回帰について、ベースライン平均と比較したテスト実行時間の相対的な変化量を示します。|
| 標準偏差の変化 | テストが新たに追加されたかどうかを示します。|
| テストコード所有者 | リポジトリ設定から推測される、テストのコード所有者の名前です。|
| テストフィンガープリント | 個々のテスト実行に対する一意の識別子です。|
| テストフィンガープリント (FQN) | リポジトリ ID とテストの完全修飾名 (FQN) のハッシュから導出される、すべての実行を通じてテスト (`@test.fingerprint_fqn`) を識別するための安定した一意の識別子です。これを使用して、時間の経過とともに同じテストを一貫して識別します。これは、[Flaky Tests Management API][19] で使用される識別子でもあります。|
| テストフレームワーク | テストの作成と実行に使用される基盤となるフレームワークまたはツールセットです。|
| テストコマンド | テストの実行に使用されたコマンドです。|
| テストバンドル | テストモジュールと同等です。これは、Datadog テストライブラリの以前のバージョンで使用されています。|
| テストのフルネーム | テストのフルネームです。|
| テストモジュール | テストのモジュールであり、言語によって異なります。<br><br>.NET では、テストモジュールは同じユニットテストプロジェクトの下で実行されるすべてのテストをグループ化します。<br>Swift では、テストモジュールは特定のバンドルに対して実行されるすべてのテストをグループ化します。<br>JavaScript では、テストモジュールはテストセッションと 1 対 1 で対応します。<br>Java では、テストモジュールは同じ Maven Surefire、Failsafe、または Gradle Test タスクの実行によって実行されるすべてのテストをグループ化します。<br>Python では、テストモジュールは、通常 `unittest` や `pytest` などのフレームワークによって管理されるテストスイートの一部として、同じ `.py` ファイル内で実行されるすべてのテストをグループ化します。<br>Ruby では、テストモジュールは、通常 `RSpec` や `Minitest` などのフレームワークによって管理される同じテストファイル内で実行されるすべてのテストをグループ化します。|
| テスト特性 | `category:flaky` などのテストの特性です。|
| テストタイプ | `unit benchmark` や `browser` などのテストのタイプです。|
| RUM アクティブ | テストがアクティブな [Real User Monitoring][14] Web セッション内で実行されたかどうかを示します。|
| 新規 | テストが新たに追加されたものかどうかを示します。|
| リトライ | テストがリトライの結果として実行されたかどうかを示します。|
| コードカバレッジ有効 | [Test Impact Analysis][16] がセッション内のテストごとに [コードカバレッジ][17] を有効にしているかどうかを示します。|
| ITR によるスキップ | Test Impact Analysis によってセッション中にスキップされたテストの数です。|
| テストスキップ有効 | テストセッションまたはモジュールが Test Impact Analysis によってスキップ可能かどうかを示します。|
| テストスキップタイプ | どのテストをスキップするかを判断するために Test Impact Analysis が使用する方法または基準です。|
| テストスキップ済み | テストセッション中に実行されなかったテストの合計数で、スキップするように構成されたテストや手動で除外するように設定されたテストが含まれる場合があります。|
| 節約時間 | Test Impact Analysis の使用によってセッションで節約された時間です。|
| Early Flake Detection 有効 | テストが [Early Flake Detection][15] を使用して実行されたかどうかを示します。|
| Early Flake Detection 中止理由 | テストの Early Flake Detection の中止理由を示します。|

Test Optimization Explorer の検索クエリの一部として使用できる一般的なファセットの詳細については、[Test Run Facets][3] を参照してください。

### セッション {#sessions}

テストセッションは、集計の最上位レベルです。これらは、`yarn test`、`mvn test`、または `dotnet test` などのテストコマンドと 1 対 1 で対応します。

JUnit レポートのアップロードの場合、アップロードされたレポートファイルごとに 1 つのセッションが作成されます。

### モジュール {#module}

モジュールの定義は言語ごとにわずかに異なります。

* .NET では、テストモジュールは、同じ [ユニットテストプロジェクト][9] の下で実行されるすべてのテストをグループ化します。
* Swift では、テストモジュールは、特定のバンドルに対して実行されるすべてのテストをグループ化します。
* JavaScript では、テストモジュールはテストセッションと1対1で対応します。
* Java では、テストモジュールは、同じ Maven Surefire/Failsafe または Gradle Test タスクの実行によって実行されるすべてのテストをグループ化します。
* JUnit レポートのアップロードでは、テストモジュールはテストセッションと 1 対 1 で対応します。

モジュールの例として `SwiftLintFrameworkTests` があり、これは [`SwiftLint`][10] のテストターゲットに対応しています。

### スイート {#suite}

テストスイートは、同じコードユニットを検証するテストのグループです。

テストスイートの例として `src/commands/junit/__tests__/upload.test.ts` があり、これは [`datadog-ci`][11] のテストファイルに対応しています。

テスト実行データは [ダッシュボード][7] および [ノートブック][8] で利用でき、ビルドエンジニアリングチームは、優先度の高い作業や経時的な CI の傾向について、伝え方をカスタマイズできます。

## 検索とフィルタリング {#search-and-filter}

左側のファセットをクリックするか、検索バーに独自のカスタムクエリを入力することで、テスト実行のサブセットに焦点を絞り込んだり、広げたり、切り替えたりすることができます。ファセットを選択または選択解除すると、検索バーにその変更が自動的に反映されます。同様に、検索バーのクエリを変更したり、検索バーにクエリをゼロから記述したりすることで、左側のファセットを選択または選択解除できます。

- テストの検索方法については、[エクスプローラー][1] を参照してください。
- クエリの作成方法については、[検索構文][2] を参照してください。

## 分析 {#analyze}

クエリを実行したテスト実行をフィールド、パターン、トランザクションなどの上位レベルのエンティティにグループ化して、情報を導き出したり統合したりします。属性を検索するために作成する必要のない [ファセット][3] を使用すると、次の操作を実行できます。

- CI/CD パイプラインで実行中のテストを検索し、その進捗状況を追跡します。
- すべての CI/CD ジョブの実行を調査し、失敗したテスト実行を特定してトラブルシューティングを行います。
- 修正が必要な [不安定なテスト][5] を特定します。

## 可視化 {#visualize}

可視化タイプを選択して、フィルターや集計の結果を可視化し、テスト実行をより深く理解します。例えば、テスト結果をリストで表示してテストデータを列ごとに整理したり、[時系列グラフ][18] で CI テストデータを経時的に測定したりできます。

## エクスポート {#export}

Test Optimization Explorer で [ビューをエクスポート][4] すると、後で、または別のコンテキストで再利用できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/explorer/
[2]: /ja/tests/explorer/search_syntax
[3]: /ja/tests/explorer/facets
[4]: /ja/tests/explorer/saved_views
[5]: /ja/tests/flaky_test_management
[6]: https://app.datadoghq.com/ci/test-runs
[7]: https://app.datadoghq.com/dashboard/lists
[8]: https://app.datadoghq.com/notebook/list
[9]: https://learn.microsoft.com/en-us/visualstudio/test/create-a-unit-test-project?view=vs-2022#to-create-a-unit-test-project
[10]: https://github.com/realm/SwiftLint/blob/7738f0c0a5990201ca6556bdb2f13f8e67b5191d/Package.swift#L71
[11]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/junit/__tests__/upload.test.ts
[12]: /ja/glossary/?product=ci-cd#test-service
[13]: /ja/glossary/?product=ci-cd#test-suite
[14]: /ja/real_user_monitoring/
[15]: /ja/tests/flaky_test_management/early_flake_detection/
[16]: /ja/intelligent_test_runner/
[17]: /ja/tests/code_coverage/
[18]: https://app.datadoghq.com/ci/test-runs?viz=timeseries
[19]: /ja/api/latest/test-optimization/