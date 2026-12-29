---
aliases:
- /ja/continuous_integration/explore_tests/
- /ja/continuous_integration/guides/test_configurations/
- /ja/continuous_integration/integrate_tests/
- /ja/continuous_integration/tests/
- /ja/tests/repositories/
- /ja/tests/search/
- /ja/tests/
cascade:
  algolia:
    rank: 70
    tags:
    - ci test
    - ci tests
    - test optimization
    - test visibility
    - failed test
    - flaky test
    - supported features
  site_support_id: test_optimization
further_reading:
- link: /monitors/types/ci/
  tag: ドキュメント
  text: CI Test Monitors について学ぶ
- link: /cicd/features/flaky_tests/
  tag: ドキュメント
  text: Flaky Test Management について学ぶ
- link: /cicd/test_optimization/browser_tests/
  tag: ドキュメント
  text: RUM を使用してブラウザテストをインスツルメントする方法を学ぶ
- link: /cicd/troubleshooting/tests/
  tag: ドキュメント
  text: Test Optimization のトラブルシューティング方法を学ぶ
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: ラーニングセンター
  text: Test Optimization の入門ガイド
- link: https://www.datadoghq.com/blog/best-practices-for-monitoring-software-testing/
  tag: ブログ
  text: CI/CD におけるソフトウェアテストを監視するためのベストプラクティス
title: Datadog における Test Optimization
---
{{< callout url=# btn_hidden="true" header="Test Optimization は CI/CD Optimization の一部です。">}}CI/CD Optimization は、CI Visibility と Test Optimization を 1 つの統合インターフェースにまとめます。このページでは Test Optimization について説明します。CI Visibility と共通の機能については、[CI/CD Optimization][1] を参照します。

[1]: /ja/cicd/
{{< /callout >}}

{{< learning-center-callout header="ラーニングセンターで Test Optimization の入門ガイドを試す" btn_title="今すぐ登録" btn_url="https://learn.datadoghq.com/courses/getting-started-test-optimization">}}
  テストモニタリングの設定、不安定なテストの特定、Test Impact Analysis を使用した重要なテストのみの実行により、CI (継続的インテグレーション) パイプラインを高速化する方法を学びます。
{{< /learning-center-callout >}}

## 概要 {#overview}

[Test Optimization][1] は、テストの重要なメトリクスと結果を表示することで、CI の健全性に対するテストファーストのビューを提供します。これは、テストを実行するパイプラインではなく、担当するコードに焦点を当て、業務に最も関連性の高いパフォーマンスの問題やテストの失敗を調査するのに役立ちます。

## セットアップ {#setup}

Datadog で Test Optimization を設定するオプションを選択します。

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/dotnet/" src="integrations_logos/dotnet_avatar.svg" alt=".net" >}}
  {{< image-card href="/tests/setup/go/" src="integrations_logos/golang-avatar.png" alt="go" >}}
  {{< image-card href="/tests/setup/java/" src="integrations_logos/java_avatar.svg" alt="java" >}}
  {{< image-card href="/tests/setup/javascript/" src="integrations_logos/javascript.png" alt="javascript" >}}
  {{< image-card href="/tests/setup/python/" src="integrations_logos/python_avatar.svg" alt="python" >}}
  {{< image-card href="/tests/setup/ruby/" src="integrations_logos/ruby_avatar.svg" alt="ruby" >}}
  {{< image-card href="/tests/setup/swift/" src="integrations_logos/swift_avatar.svg" alt="swift" >}}
  {{< image-card href="/tests/setup/junit_xml/" src="integrations_logos/junit_xml.png" alt="JUnitテストをDatadogにアップロードする" >}}
{{< /card-grid >}}

Bazel を使用して Go、Java、または Python のテストを実行する場合は、Datadog の [Test Optimization 用 Bazel ルール][10] を使用します。

テストに加え、Test Optimization はプロジェクトのテストフェーズ全体にわたる可視性を提供します。

### サポートされている機能 {#supported-features}

|                                                                                                                                                                                                                                   |   .NET    | Java/JVM&#8209;ベース |       Javascript       |  Python   |         Ruby          |   Swift   |     Go    |       JUnit Xml        |
|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|:---------:|:--------------------:|:----------------------:|:---------:|:---------------------:|:---------:|:---------:|:----------------------:|
| {{< ci-details title="正確な時刻と実行時間の測定結果" >}}テストの開始時刻と実行時間をマイクロ秒単位の精度で測定。{{< /ci-details >}}                                                                                             | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="統合テストにおける分散トレース" >}}Datadog でインスツルメントされた外部サービスを呼び出すテストでは、テストの詳細に分散トレース全体が表示されます。{{< /ci-details >}}                  | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="エージェントベースのレポート" >}}Datadog Agent を通じてテスト情報をレポートする機能。{{< /ci-details >}}                                                                                                  | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="エージェントレスのレポート" >}}Datadog Agent なしでテスト情報をレポートする機能。{{< /ci-details >}}                                                                                                    | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |       {{< X >}}        |
| {{< ci-details title="テストスイートレベルの可視性" >}}セッション、モジュール、スイート、テストを含む、テストプロセス全体の可視性。{{< /ci-details >}}                                                                 | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |       {{< X >}}        |
| {{< ci-details title="手動API" >}}Datadog の自動インスツルメンテーションでサポートされていないテストフレームワーク向けに、CI Visibility イベントをプログラムで作成する機能。{{< /ci-details >}}                                | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             |            |           |                        |
| {{< ci-details title="テストごとのコードオーナー" >}}CODEOWNERS ファイルに基づいた、テストファイルのオーナーの自動検出。{{< /ci-details >}}                                                                                      | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} | {{< X >}} (部分的に)  |
| {{< ci-details title="ソースコードの開始/終了" >}}テストの開始行と終了行の自動レポート。{{< /ci-details >}}                                                                                                         | {{< X >}} |       {{< X >}}      | {{< X >}} (開始のみ) | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} (開始のみ) |
| {{< ci-details title="CI および Git 情報" >}}CI プロバイダー、Git コミット SHA、パイプライン URL など、Git および CI 環境のメタデータの自動収集。{{< /ci-details >}}                                                        | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |       {{< X >}}        |
| {{< ci-details title="Git メタデータのアップロード" >}}<a href="/tests/test_impact_analysis">Test Impact Analysis</a> に使用される Git ツリー情報の自動アップロード。{{< /ci-details >}}                                                | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |       {{< X >}}        |
| {{< ci-details title="Test Impact Analysis *" >}}コードカバレッジと Git メタデータに基づいてテストを選択的にスキップする <a href="/tests/test_impact_analysis">Test Impact Analysis</a> を有効にする機能。{{< /ci-details >}} | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="コードカバレッジのサポート" >}}<a href="/tests/code_coverage">総コードカバレッジ</a>メトリクスを報告する機能。{{< /ci-details >}}                                                                              | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |   {{< X >}} (手動)   |
| {{< ci-details title="ベンチマークテストのサポート" >}}ベンチマークテストのパフォーマンス統計の自動検出。{{< /ci-details >}}                                                                                           | {{< X >}} |                      |                        | {{< X >}} |                       | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="パラメータ化テスト" >}}パラメータ化テストの自動検出。{{< /ci-details >}}                                                                                                                      | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} |           |                        |
| {{< ci-details title="不安定なテストの早期検出 *" >}}不安定さを検出するために、<a href="/tests/flaky_test_management/early_flake_detection">新しいテストを 自動的に再試行</a> します。{{< /ci-details >}}                                          | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="自動テスト再試行 *" >}}テストの不安定さによるビルド失敗を回避するため、<a href="/tests/flaky_test_management/auto_test_retries">失敗したテストを 最大 N 回まで自動的に再試行</a> します。{{< /ci-details >}}    | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             | {{< X >}} | {{< X >}} |                        |
| {{< ci-details title="失敗したテストのリプレイ *" >}}再試行された失敗テストの <a href="/tests/flaky_test_management/auto_test_retries#failed-test-replay">ローカル変数情報にアクセス</a> します。{{< /ci-details >}}                      | {{< X >}} |       {{< X >}}      |       {{< X >}}        |           |                       |           |           |                        |
| {{< ci-details title="Selenium RUM 統合" >}}RUM で計測されたアプリケーションをテストする際、<a href="/tests/browser_tests">ブラウザセッションをテストケースに自動的にリンク</a> します。{{< /ci-details >}}                            | {{< X >}} |       {{< X >}}      |       {{< X >}}        | {{< X >}} | {{< X >}}             |           |           |                        |

\* この機能はオプトインであり、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][2]で有効にする必要があります。

## デフォルト設定 {#default-configurations}

テストは、与えられた一連の条件に対するコードの動作を評価します。これらの条件の一部は、オペレーティングシステムや使用されるランタイムなど、テストが実行される環境に関連しています。同じコードでも異なる条件下で実行されると動作が異なる可能性があるため、開発者は通常、さまざまな条件下でテストを実行するように構成し、すべての条件で期待通りの動作をすることを確認します。この特定の条件セットは*構成*と呼ばれます。

Test Optimization では、複数の構成を持つテストは、構成ごとに別々のテストとして扱われます。いずれかの構成が失敗し、他の構成が成功した場合、その特定のテストと構成の組み合わせのみが失敗としてマークされます。

例えば、単一のコミットをテストしており、3 つの異なる Python バージョンに対して実行される Python テストがあるとします。それらのバージョンのいずれかでテストが失敗した場合、そのバージョンでのテストは失敗としてマークされ、他のバージョンでのテストは合格としてマークされます。同じコミットに対してテストを再試行し、3 つの Python バージョンすべてでテストが合格した場合、以前に失敗したバージョンのテストは合格かつ不安定 (flaky) としてマークされ、他の 2 つのバージョンは不安定さが検出されず、合格のままとなります。

### テスト構成属性 {#test-configuration-attributes}

Test Optimization を使用してテストを実行すると、ライブラリはテストが実行される環境に関する情報をテストタグとして検出し、報告します。例えば、`Windows`や`Linux`のようなオペレーティングシステム名、および`arm64`や`x86_64`のようなプラットフォームのアーキテクチャが、各テストにタグとして追加されます。これらの値は、特定の構成ではテストが失敗または不安定であっても他の構成ではそうではない場合に、コミットとブランチの概要ページに表示されます。

テスト構成を識別するために以下のタグが自動的に収集されます。一部のタグは特定のプラットフォームにのみ適用される場合があります。

| タグ名               | 説明                                                     |
|------------------------|-----------------------------------------------------------------|
| `os.platform`          | テストが実行されるオペレーティングシステムの名前。          |
| `os.family`            | テストが実行されるオペレーティングシステムのファミリー。        |
| `os.version`           | テストが実行されるオペレーティングシステムのバージョン。       |
| `os.architecture`      | テストが実行されるオペレーティングシステムのアーキテクチャ。  |
| `runtime.name`         | テストのランタイムシステムの名前。                      |
| `runtime.version`      | ランタイムシステムのバージョン。                                 |
| `runtime.vendor`       | テストが実行されるランタイムプラットフォームを構築したベンダー。|
| `runtime.architecture` | テストのランタイムシステムのアーキテクチャ。              |
| `device.model`         | テストを実行しているデバイスモデル。                            |
| `device.name`          | デバイスの名前。                                            |
| `ui.appearance`        | ユーザーインターフェースのスタイル。                                          |
| `ui.orientation`       | UIの表示方向。                                   |
| `ui.localization`      | アプリケーションの言語。                                   |

### パラメータ化されたテスト構成 {#parameterized-test-configurations}

パラメータ化されたテストを実行すると、ライブラリは使用されたパラメータに関する情報を検出し、報告します。パラメータはテスト構成の一部であるため、異なるパラメータで実行された同じテストケースは、Test Optimization では 2 つの異なるテストとして扱われます。

テストパラメータが非決定論的であり、テストが実行されるたびに異なる値を持つ場合、各テスト実行は Test Optimization において新しいテストと見なされます。その結果、実行履歴、不安定なテストの検出、Test Impact Analysis など、一部の製品機能がそのようなテストに対して正しく機能しない可能性があります。

非決定論的なテストパラメーターの例は次のとおりです。

- 現在の日付
- ランダムな値
- テスト実行環境に依存する値（絶対ファイルパスや現在のユーザー名など）
- 決定論的な文字列表現を持たない値 (`toString()` メソッドがオーバーライドされていない Java クラスのインスタンスなど)

非決定論的なテストパラメーターの使用は避けてください。それが不可能な場合、一部のテストフレームワークでは、非決定論的なパラメーターに対して決定論的な文字列表現を指定する方法 (パラメーターの表示名のオーバーライドなど) を提供しています。

## カスタム構成 {#custom-configurations}

環境変数やテスト実行引数、その他開発者が使用するアプローチに依存する可能性があるため、自動的に直接識別および報告できない構成がいくつか存在します。そのような場合は、Test Optimization がそれらを適切に識別できるように、構成の詳細をライブラリに提供する必要があります。

`test.configuration` プレフィックスを使用して、これらのタグを `DD_TAGS` 環境変数の一部として定義します。

例えば、以下のテスト構成タグは、ディスク応答時間が遅く、使用可能なメモリが少ないテスト構成を識別します。

{{< code-block lang="bash" >}}
DD_TAGS=test.configuration.disk:slow,test.configuration.memory:low
{{< /code-block >}}

`test.configuration` プレフィックスが付いたすべてのタグは、自動的に収集されたタグに加えて、構成タグとして使用されます。

注: `test.configuration.cpu.memory` のようなネストされた `test.configuration` タグはサポートされていません。

これらの構成タグを使用してフィルタリングするには、[これらのタグのファセットを作成する必要があります][3]。

## 開発者のワークフローを強化する {#enhance-your-developer-workflow}

{{< whatsnext desc="Test Optimization をコードカバレッジデータを報告するツールと統合し、RUM(リアルユーザーモニタリング) でブラウザテストを強化し、開発サイクルにおける問題の特定と解決を効率化することで、プラットフォームを横断したインサイトにアクセスします。" >}}
{{< nextlink href="/tests/developer_workflows/" >}}Datadog による開発者ワークフローの強化{{< /nextlink >}}
{{< nextlink href="/tests/code_coverage" >}}コードカバレッジについて学ぶ{{< /nextlink >}}
{{< nextlink href="/tests/browser_tests" >}}Browser RUM を使用して Cypress ブラウザテストを計測する{{< /nextlink >}}
{{< nextlink href="/tests/swift_tests" >}}RUM を使用して Swift テストを計測する{{< /nextlink >}}
{{< /whatsnext >}}

## CI(継続的インテグレーション) テストデータを使用する {#use-ci-tests-data}

{{% ci-information-collected %}}

[ダッシュボード][4]または[ノートブック][5]を作成する際、検索クエリで CI テストデータを使用でき、これにより可視化ウィジェットのオプションが更新されます。詳細については、[ダッシュボード][6]および[ノートブックのドキュメント][7]を参照してください。

## テストデータに関するアラートを設定する {#alert-on-test-data}

失敗したテストや不安定なテスト、または CI テストのパフォーマンスを評価する際は、[{{< ui >}}Export{{< /ui >}}] ボタンをクリックして、[Test Optimization Explorer][8] の検索クエリを [CI Test monitor][9] にエクスポートできます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test/health
[2]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[3]: /ja/continuous_integration/explorer/facets/
[4]: https://app.datadoghq.com/dashboard/lists
[5]: https://app.datadoghq.com/notebook/list
[6]: /ja/dashboards
[7]: /ja/notebooks
[8]: https://app.datadoghq.com/ci/test-runs
[9]: /ja/monitors/types/ci/
[10]: /ja/tests/setup/bazel/