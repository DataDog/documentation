---
aliases:
- /ja/tests/test_health/
description: 不安定なテストの影響と、Test Optimization が CI の使用状況をどのように改善するかを測定します。
further_reading:
- link: tests/flaky_test_management
  tag: ドキュメント
  text: 不安定なテストの管理について学習する
- link: tests/flaky_test_management/auto_test_retries
  tag: ドキュメント
  text: Auto Test Retries について学習する
- link: tests/test_impact_analysis
  tag: ドキュメント
  text: Test Impact Analysis について学習する
- link: tests/flaky_test_management/early_flake_detection
  tag: ドキュメント
  text: Early Flake Detection について学習する
- link: pr_gates
  tag: ドキュメント
  text: PR Gates について学習する
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: ラーニングセンター
  text: Test Optimization の開始方法
title: Test Health
---
## 概要 {#overview}

[Test Health][5] ダッシュボードは、チームが CI でのテストを管理および最適化するのに役立つ分析を提供します。これには、テストの不安定さによる現在の影響と、Test Optimization がこれらの問題をどのように軽減しているかを示すセクションが含まれます。

ダッシュボードでは、不安定なテストによる失敗を減らし、CI の時間を取り戻すために有効にできる Datadog の具体的な機能や戦略を提案する [Test Health の推奨事項](#test-health-recommendations)も提供します。

リポジトリで [CI Visibility][7] を有効にしている場合、Test Health ダッシュボードに表示されるデータは、CI Visibility のデータと関連付けられます。これにより、テストのパフォーマンスと CI 全体の健全性との関係について、より詳細な洞察が得られます。

{{< img src="tests/test-health-2.png" alt="Test Health ダッシュボード" style="width:100%;" >}}

## サマリーメトリクス {#summary-metrics}

現在の期間と適用されたフィルターに基づいて、ダッシュボードは以下の主要なメトリクスを強調表示します。

- [{{< ui >}}Pipelines Failed{{< /ui >}}](#pipelines-failed): 不安定なテストが原因で失敗したパイプラインの合計数
- [{{< ui >}}Time Wasted in CI{{< /ui >}}](#time-wasted-in-ci): 不安定なテストが原因で CI に費やされた合計時間
- [{{< ui >}}Pipelines Saved{{< /ui >}}](#pipelines-saved): Auto Test Retries によって失敗を回避したパイプラインの数
- [{{< ui >}}Time Saved in CI{{< /ui >}}](#time-saved-in-ci): Test Impact Analysis と Auto Test Retries によって節約された時間

### 失敗したパイプライン {#pipelines-failed}

この表は、パイプラインの実行、失敗、およびそれらが開発者のエクスペリエンスに与える影響に関する詳細を提供します。

| メトリクス | 説明 |
|--------|-------------|
| {{< ui >}}Pipeline Executions with Tests{{< /ui >}}    | 1 つ以上のテストセッションを含むパイプライン実行の数。|
| {{< ui >}}Failures Due to Flaky Tests{{< /ui >}}       | 不安定なテストのみが原因で失敗したパイプライン実行の数。失敗したすべてのテストには、`@test.is_known_flaky` または `@test.is_new_flaky` のタグが 1 つ以上付いています。|
| {{< ui >}}Failures Due to Non-Flaky Tests{{< /ui >}}   | 不安定なテスト以外のテストが原因で失敗したパイプライン実行数。失敗したテストのいずれにも、`@test.is_known_flaky`、`@test.is_new_flaky`、`@test.is_flaky` のタグは付いていません。|
| {{< ui >}}Dev Experience - Test Failure Breakdown{{< /ui >}} | 不安定なテストによる失敗と、そうでないテストによる失敗の比率。テストが原因でパイプラインが失敗した場合、その原因が不安定なテストである割合はどれくらいですか。不安定なテストによる失敗の比率が高いと、テスト結果への信頼が損なわれます。開発者は失敗したテストを無視するようになり、それらを不安定なテストだと決めつけて手動で再試行する可能性があります。|

**注**: [CI Visibility][7] が有効な場合、失敗したテストがこれらのメトリクスにカウントされるのは、そのテストが実行されたジョブが失敗した場合のみです(パイプライン全体ではありません)。

### CI で無駄になった時間 {#time-wasted-in-ci}

この表は、テスト時間、失敗によって失われた時間、および開発者のエクスペリエンスへの影響に関する詳細を提供します。

| メトリクス | 説明 |
|--------|-------------|
| {{< ui >}}Total Testing Time{{< /ui >}}               | すべてのテストセッションの合計時間。|
| {{< ui >}}Time Lost Due to Flaky Tests{{< /ui >}}     | 不安定なテストのみが原因で失敗したテストセッションの合計時間。失敗したすべてのテストには、`@test.is_known_flaky`、`@test.is_new_flaky`、または `@test.is_flaky` のタグが 1 つ以上付いています。|
| {{< ui >}}Time Lost Due to Non-Flaky Tests{{< /ui >}} | 不安定さがまったくないテストが原因で失敗したテストセッションの合計時間。失敗したすべてのテストには、`@test.is_known_flaky`、`@test.is_new_flaky`、および`@test.is_flaky`のタグは付いていません。|
| {{< ui >}}Dev Experience - Time Lost Breakdown{{< /ui >}} | 不安定なテストの失敗と不安定ではないテストの失敗による損失時間の比率。テストが原因で時間が失われる場合、そのうちどれくらいが不安定なテストによるものですか。不安定なテストの失敗による損失時間の比率が高いと、開発者のフラストレーションにつながります。|

**注**: [CI Visibility][7] が有効な場合、所要時間はテストセッションの所要時間ではなく、ジョブの所要時間に基づきます。また、テストセッションを持つジョブのみがメトリクスの対象となります。

### 失敗を回避したパイプライン {#pipelines-saved}

この表は、[Auto Test Retries][1] によって失敗が回避されたパイプラインの数を示しています。

<div class="alert alert-info">これらのメトリクスには、不安定なテストが失敗し、その後自動的に再試行されて成功したテストセッションが含まれます。テストライブラリの新しいバージョンでは、テストの再試行に関するより正確なテレメトリが含まれるため、より正確な結果が得られます。</div>

| メトリクス | 説明 |
|--------|-------------|
| {{< ui >}}Pipeline Executions with Tests{{< /ui >}} | 1つ以上のテストセッションを含むパイプライン実行の数。|
| {{< ui >}}Saved by Auto Test Retries{{< /ui >}}     | `@test.is_retry:true` および `@test.is_new:false` が付いたテストを含む、成功したテストセッションがある CI パイプラインの数。|

**注**: [CI Visibility][7] が有効な場合、成功したテストがこれらのメトリクスにカウントされるのは、そのテストが実行されたジョブが成功した場合のみです(パイプライン全体ではありません)。

### CI で節約された時間 {#time-saved-in-ci}

この表は、[Test Impact Analysis][4] と [Auto Test Retries][1] によって節約された CI の使用時間を示しています。

| メトリクス | 説明 |
|--------|-------------|
| {{< ui >}}Total Testing Time{{< /ui >}}            | すべてのテストセッションの合計時間。|
| {{< ui >}}Total Time Saved{{< /ui >}}              | Test Impact Analysis と Auto Test Retries によって節約された時間の合計。{{< ui >}}% of Testing Time{{< /ui >}}は、合計テスト時間のうち、節約された時間の割合です。不要なパイプラインやジョブの再試行を多く防ぐことができれば、節約された合計時間が合計テスト時間を超える可能性があります。|
| {{< ui >}}Saved by Test Impact Analysis{{< /ui >}} | `@test_session.itr.time_saved` で示される合計時間。|
| {{< ui >}}Saved by Auto Test Retries{{< /ui >}}    | 一部のテストが最初は失敗したものの、Auto Test Retries によって後に成功した、成功したテストセッションの合計時間。これらのテストには `@test.is_retry:true` と `@test.is_new:false` のタグが付けられます。|

**注**: [CI Visibility][7] が有効な場合、所要時間はテストセッションの所要時間ではなく、ジョブの所要時間に基づきます。また、テストセッションを含む成功したジョブのみがメトリクスの対象となります。

## ユースケース {#use-cases}

### 開発者エクスペリエンスの向上 {#enhance-developer-experience}
{{< ui >}}Dev Experience - Test Failure Breakdown{{< /ui >}} と {{< ui >}}Dev Experience - Time Lost Breakdown{{< /ui >}} を使用して、不安定なテストが原因で失敗が発生し、CI の時間が浪費される頻度を特定します。

これらの Test Optimization の機能は、テストの失敗と時間の浪費を削減することで、開発者エクスペリエンスを向上させます: 
- **[Auto Test Retries][1]** は、不安定なテストが原因でパイプラインが失敗する可能性を低減します。これには、既知の不安定なテストと、まだ特定されていない不安定なテストが含まれます。また、テストが実際に壊れている場合、すべての再試行で失敗するため、開発者はテスト結果を信頼できるようになります。
- **[Early Flake Detection][2]**を**[Quality Gates][3]**と組み合わせることで、不安定な新しいテストがデフォルトブランチに混入するのを防ぎます。
- **[Test Impact Analysis][4]**は、コードカバレッジに基づいて関連するテストのみを実行することで、実行される不安定なテストを最小限に抑えます。関連性のないテストをスキップすることで、開発者のフィードバックループも短縮されます。

### パイプライン効率の最大化とコストの削減 {#maximize-pipeline-efficiency-and-reduce-costs}
長大なテストスイートは開発者へのフィードバックループを遅延させ、無関係なテストの実行は不必要なコストを発生させます。

これらの Test Optimization 機能は、CI 時間とコストの削減に役立ちます: 
- **[Auto Test Retries][1]**: セッション中に不安定なテストが 1 つでも失敗すると、CI ジョブの全時間が無駄になります。Auto Test Retries を使用すると、不安定なテストを再実行できるため、成功する可能性が高まります。
- **[Test Impact Analysis][4]**: コードの変更に関連するテストのみを実行することで、テストセッションの全体的な時間を短縮します。また、無関係な不安定なテストをスキップすることで、それらが原因でパイプラインが失敗するのを防ぎます。

## Test Health の推奨事項 {#test-health-recommendations}

Test Health ダッシュボードは、テストの信頼性と効率を向上させるための、データに基づいたレポジトリ固有の提案を提供します。電球アイコンが付いたレポジトリを選択して推奨機能を表示し、トグルを使用してダッシュボードから直接機能を有効にします。

{{< img src="tests/test-health-recommendations.png" alt="Test Health ダッシュボードで開かれた推奨事項サイドパネル" style="width:100%;" >}}

各推奨事項では、特定の Test Optimization 機能を有効にすることで、テストの失敗と CI の実行時間をどれだけ削減できるかを見積もります。推奨事項には以下が含まれる場合があります: 

- **[Auto Test Retries][1]**: 失敗したテストを再試行し、不安定なテストによるビルドの失敗を回避します。
- **[Test Impact Analysis][4]**: 変更されたコードに基づいて、特定のコミットに関連するテストのみを自動的に選択して実行します。

ダッシュボードは、[対応している][6]プログラミング言語とテストフレームワークに基づき、特定のレポジトリで利用可能な機能のみを推奨します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/flaky_test_management/auto_test_retries/
[2]: /ja/tests/flaky_test_management/early_flake_detection/
[3]: /ja/pr_gates/
[4]: /ja/tests/test_impact_analysis/
[5]: https://app.datadoghq.com/ci/test/health
[6]: /ja/tests/#supported-features
[7]: /ja/continuous_integration/