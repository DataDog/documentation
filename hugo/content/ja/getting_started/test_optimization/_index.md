---
algolia:
  tags:
  - test visibility
  - ci test
  - ci tests
  - flaky test
  - flaky tests
  - test run
  - test runs
  - test span
  - test spans
aliases:
- /ja/getting_started/test_visibility
description: テストのパフォーマンスを把握し、CI 環境全体で不安定なテスト、パフォーマンスの低下、失敗を特定します。
further_reading:
- link: https://www.datadoghq.com/blog/ci-test-visibility-with-rum/
  tag: ブログ
  text: CI Test Visibility と RUM を使用したエンドツーエンドテストのトラブルシューティング
- link: /tests/
  tag: ドキュメント
  text: Test Optimization の概要
- link: /tests/flaky_test_management/
  tag: ドキュメント
  text: 不安定なテストの管理
- link: /tests/developer_workflows
  tag: ドキュメント
  text: Datadog での開発者ワークフローの強化
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: ラーニングセンター
  text: Test Optimization の開始方法
title: Test Optimization の開始方法
---
## 概要 {#overview}

[Test Optimization][1] を使用すると、テストの状況をより深く把握し、不安定なテストを導入したコミットの特定、パフォーマンス低下の特定、複雑なテスト失敗のトラブルシューティングが可能になります。

{{< img src="getting_started/test_visibility/list.png" alt="Test Optimization のテストサービス一覧" style="width:100%;" >}}

テスト実行のパフォーマンスをトレースとして可視化でき、そのスパンはテストの各部分の実行を表します。

Test Optimization は、テストのパフォーマンス、不安定さ、失敗に関するインサイトを提供することで、開発チームが CI 環境全体でソフトウェアテストをデバッグ、最適化、加速できるようにします。Test Optimization は、各テストを自動的にインスツルメントし、[Test Impact Analysis][2] を使用してインテリジェントなテスト選択を統合することで、テスト効率を高め、冗長性を削減します。

過去のテストデータを使用して、チームはパフォーマンスの低下を把握し、フィーチャーブランチとデフォルトブランチのテスト結果を比較し、パフォーマンスのベンチマークを確立できます。Test Optimization を使用することで、チームは [開発者ワークフロー][14] を改善し、高品質なコード出力を維持できます。

## テストサービスのセットアップ {#set-up-a-test-service}

Test Optimization は、CI テストのパフォーマンスと結果を追跡し、テスト実行の結果を表示します。

テストのインスツルメンテーションと実行を開始するには、以下のいずれかの言語のドキュメントを参照してください。

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/dotnet/" src="integrations_logos/dotnet_avatar.svg" alt=".net" >}}
  {{< image-card href="/tests/setup/go/" src="integrations_logos/golang-avatar.png" alt="go" >}}
  {{< image-card href="/tests/setup/java/" src="integrations_logos/java_avatar.svg" alt="java" >}}
  {{< image-card href="/tests/setup/javascript/" src="integrations_logos/javascript.png" alt="javascript" >}}
  {{< image-card href="/tests/setup/python/" src="integrations_logos/python_avatar.svg" alt="python" >}}
  {{< image-card href="/tests/setup/ruby/" src="integrations_logos/ruby_avatar.svg" alt="ruby" >}}
  {{< image-card href="/tests/setup/swift/" src="integrations_logos/swift_avatar.svg" alt="swift" >}}
  {{< image-card href="/tests/setup/junit_xml/" src="integrations_logos/junit_xml.png" alt="JUnit テストの Datadog へのアップロード" >}}
{{< /card-grid >}}

Test Optimization はあらゆる CI プロバイダーと互換性があり、CI Visibility でサポートされているものに限定されません。サポートされている機能の詳細については、[Test Optimization][3] を参照します。

## CI テストデータの活用 {#use-ci-test-data}

テストのメトリクス (実行数、実行時間、実行時間の分布、全体的な成功率、失敗率など) にアクセスし、CI パイプライン全体のテストから収集されたデータを使って、重要な傾向やパターンを特定します。

{{< img src="getting_started/test_visibility/tests_dashboard.png" alt="Datadog のすぐに使える Test Optimization ダッシュボード" style="width:100%;" >}}

[ダッシュボード][4] を作成して、不安定なテスト、パフォーマンスの低下、テスト内で発生するテストの失敗を監視できます。または、Test Optimization で収集されたデータを表示するウィジェットを備えた [すぐに使えるダッシュボード][5] を利用して、CI テストセッション、モジュール、スイート、テストの健全性とパフォーマンスを可視化できます。

## 不安定なテストの管理 {#manage-flaky-tests}

[不安定なテスト][6] とは、同じコミットに対する複数のテスト実行で、合格と失敗の両方のステータスを示すテストのことです。コードをコミットして CI で実行したときにテストが失敗し、もう一度 CI で実行したときに同じテストが合格した場合、そのテストは信頼性が低く、不安定であるとマークされます。

不安定なテストの情報は、テスト実行の概要ページにある [{{< ui >}}Flaky Tests{{< /ui >}}] セクション、または [{{< ui >}}Test List{{< /ui >}} ページ][7] のテストサービス一覧にある列で確認できます。

{{< img src="getting_started/test_visibility/commit_flaky_tests.png" alt="テスト実行の [Commits](コミット) セクションで無視できる不安定なテスト" style="width:100%;" >}}

各ブランチについて、リストには新しい不安定なテストの数、テストが不安定な動作を示したコミットの数、合計テスト時間、およびブランチの最新のコミットの詳細が表示されます。

平均所要時間
: テストの実行にかかる平均時間。

初めて不安定になったときと直近で不安定になったとき
: テストが最初と直近に不安定な動作を示した日時とコミット SHA (セキュアハッシュアルゴリズム) 。

不安定化したコミット数
: テストが不安定な動作を示したコミットの数。

失敗率
: このテストが最初に不安定になってから、失敗したテスト実行の割合。

傾向
: 不安定なテストが修正されたか、現在も不安定な状態が続いているかを示す可視化。

Test Optimization では、不安定なテストの傾向と、コミットの {{< ui >}}Flaky Tests{{< /ui >}} セクションにおける不安定なテストの影響を把握するために、以下のグラフを表示します。

新しい不安定なテストの実行
: 新しい不安定なテストが検出される頻度。

既知の不安定なテストの実行
: 追跡対象となっている不安定なテストに関連するすべてのテスト失敗。これは、不安定なテストが断続的に失敗したすべての回を示します。

新しい不安定なテストが誤って検出されたと判断したコミットについて、そのテストを無視するには、ドロップダウンの選択肢がある [{{< ui >}}New Flaky{{< /ui >}}] の値を含むテストをクリックし、[{{< ui >}}Ignore flaky tests{{< /ui >}}] をクリックします。詳細については、[Flaky Test Management][8] を参照します。

## Test Optimization Explorer での結果の確認 {#examine-results-in-the-test-optimization-explorer}

Test Optimization Explorer を使用すると、テストから収集されたデータを使用して、可視化を作成したり、テストスパンをフィルタリングしたりできます。各テスト実行はトレースとして報告され、これにはテストリクエストによって生成された追加のスパンが含まれます。

{{< tabs >}}
{{% tab "セッション" %}}

[[{{< ui >}}Software Delivery{{< /ui >}}] > [{{< ui >}}Test Optimization{{< /ui >}}] > [{{< ui >}}Test Runs{{< /ui >}}]][101] に移動し、[{{< ui >}}Session{{< /ui >}}] を選択してテストセッションスパン結果のフィルタリングを開始します。

{{< img src="/getting_started/test_visibility/session.png" alt="Shopist リポジトリでフィルタリングされた Test Optimization Explorer のテストセッション結果" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Asession

{{% /tab %}}
{{% tab "モジュール" %}}

[[{{< ui >}}Software Delivery{{< /ui >}}] > [{{< ui >}}Test Optimization{{< /ui >}}] > [{{< ui >}}Test Runs{{< /ui >}}]][101] に移動し、[{{< ui >}}Module{{< /ui >}}] を選択してテストモジュールスパン結果のフィルタリングを開始します。

{{< img src="/getting_started/test_visibility/module.png" alt="Shopist リポジトリでフィルタリングされた Test Optimization Explorer のテストモジュール結果" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Amodule

{{% /tab %}}
{{% tab "スイート" %}}

[[{{< ui >}}Software Delivery{{< /ui >}}] > [{{< ui >}}Test Optimization{{< /ui >}}] > [{{< ui >}}Test Runs{{< /ui >}}]][101] に移動し、[{{< ui >}}Suite{{< /ui >}}] を選択してテストスイートスパン結果のフィルタリングを開始します。

{{< img src="/getting_started/test_visibility/suite.png" alt="Shopist リポジトリでフィルタリングされた Test Optimization Explorer のテストスイート結果" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Asuite

{{% /tab %}}
{{% tab "テスト" %}}

[[{{< ui >}}Software Delivery{{< /ui >}}] > [{{< ui >}}Test Optimization{{< /ui >}}] > [{{< ui >}}Test Runs{{< /ui >}}]][101] に移動し、[{{< ui >}}Test{{< /ui >}}] を選択してテストスパン結果のフィルタリングを開始します。

{{< img src="/getting_started/test_visibility/test.png" alt="Shopist リポジトリでフィルタリングされた Test Optimization Explorer のテスト結果" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Atest

{{% /tab %}}
{{< /tabs >}}

[ファセット][9] を使用して検索クエリをカスタマイズし、テスト実行の各レベルで費やされた時間の変化を特定します。

[{{< ui >}}Test List{{< /ui >}}] ページのテストをクリックすると、[{{< ui >}}Trace{{< /ui >}}] タブでフレームチャートまたはスパンのリストを確認できます。

{{< img src="/getting_started/test_visibility/failed_test_trace.png" alt="[Test List](テストリスト) ページでの失敗したテスト実行のスタックトレース" style="width:100%" >}}

テスト実行のボトルネックを特定し、実行時間の割合が大きい順にランク付けされた個々のレベルを調査できます。

## テストへのカスタムメジャーの追加 {#add-custom-measures-to-tests}

CI Visibility Tests API エンドポイントを使用して、テストイベントをプログラムで検索および管理できます。詳細については、[API ドキュメント][10] を参照します。

CI テストから収集されるデータを強化するために、テスト実行中に作成されるスパンに、タグやメジャー (メモリ使用量など) をプログラムで直接追加できます。詳細については、[テストへのカスタムメジャーの追加][11] を参照します。

## CI モニターの作成 {#create-a-ci-monitor}

テストが失敗したときや新たな不安定なテストが発生したときに、テストのパフォーマンス低下について組織内の関係チームに通知します。

{{< img src="/getting_started/test_visibility/test_monitor.png" alt="テストの失敗数が 1 回を超えたときにアラートをトリガーする CI テストモニター" style="width:100%" >}}

テストの失敗数が 1 回のしきい値を超えたときにアラートを出すモニターを設定するには、次の操作を行います。

1. [[{{< ui >}}Monitors{{< /ui >}}] > [{{< ui >}}New Monitor{{< /ui >}}]][12] に移動し、[{{< ui >}}CI{{< /ui >}}] を選択します。
1. 開始するには、たとえばコードベースに新しい不安定なテストが追加されたときにアラートをトリガーする `New Flaky Test`、テスト失敗時にアラートをトリガーする `Test Failures`、テストのパフォーマンス低下時にアラートをトリガーする `Test Performance` など、CI テスト用の一般的なモニタータイプを選択するか、独自の検索クエリをカスタマイズします。この例では、`Branch (@git.branch)` ファセットを選択して、`main` ブランチのテスト実行をフィルタリングします。
1. `Evaluate the query over the` セクションで、直近 15 分を選択します。
1.  評価値がしきい値を超えたときにトリガーされるようにアラート条件を設定し、`Alert threshold > 1` など、アラートまたは警告のしきい値を指定します。
1.  モニターの通知を定義します。
1.  モニターの権限を設定します。
1. {{< ui >}}Create{{< /ui >}} をクリックします。

詳細については、[CI モニターのドキュメント][13] を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/
[2]: /ja/tests/test_impact_analysis
[3]: /ja/tests/#supported-features
[4]: /ja/dashboards/
[5]: https://app.datadoghq.com/dash/integration/30897/ci-visibility---tests-dashboard
[6]: /ja/glossary/?product=ci-cd#flaky-test
[7]: https://app.datadoghq.com/ci/test-services
[8]: /ja/tests/flaky_test_management/
[8]: https://app.datadoghq.com/ci/test-runs
[9]: /ja/continuous_integration/explorer/facets/?tab=testruns
[10]: /ja/api/latest/ci-visibility-tests/
[11]: /ja/tests/guides/add_custom_measures/
[12]: https://app.datadoghq.com/monitors/create
[13]: /ja/monitors/types/ci/?tab=tests#track-new-flaky-tests
[14]: /ja/tests/developer_workflows