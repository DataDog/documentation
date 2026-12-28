---
aliases:
- /ja/continuous_integration/intelligent_test_runner/
- /ja/intelligent_test_runner
- /ja/tests/test_impact_analysis/
further_reading:
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: ラーニングセンター
  text: Test Optimization の始め方
- link: https://www.datadoghq.com/blog/streamline-ci-testing-with-datadog-intelligent-test-runner/
  tag: ブログ
  text: Datadog Intelligent Test Runner で CI テストを効率化
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: ブログ
  text: Datadog ですべての CI パイプラインを監視
- link: https://app.datadoghq.com/release-notes?category=Software%20Delivery
  tag: リリースノート
  text: 最新の Software Delivery リリースをご覧ください！(アプリへのログインが必要です)
title: Test Impact Analysis
---
<div class="alert alert-danger"> この機能は以前 Intelligent Test Runner と呼ばれており、一部のタグには現在も "itr" が含まれています。</div>

## 概要 {#overview}

Test Impact Analysis は、変更されたコードに基づいて、特定のコミットに関連するテストのみを自動的に選択して実行します。テストカバレッジを維持しながら、テストにかかる時間と CI 全体のコストを大幅に削減します。

{{< img src="continuous_integration/itr_savings.png" alt="Test Impact Analysis を有効にしたテストセッションに、短縮された時間が表示されています。">}}

Test Impact Analysis は、テストスイートを分析して各テストがカバーするコードを特定することで機能します。次に、そのカバレッジと新しいコード変更によって影響を受けるファイルを照合します。Datadog はこの情報を使用して、コード変更の影響を受ける関連テストを選択して実行し、コード変更の影響を受けないテストを省略することで、テスト全体の時間を短縮します。詳細については、[仕組み][1] をご覧ください。

コミットごとに実行されるテストの数を最小限に抑えることで、Test Impact Analysis は [不安定なテスト][2] がパイプラインを中断する頻度を減らします。テストの不安定さが、テスト対象のコード変更とは無関係である場合、これは特に苛立たしいものです。テストサービスで Test Impact Analysis を有効にすると、コミットごとに実行するテストを関連するものに限定できるため、コード変更と無関係な不安定なテストによってビルドが不意に失敗するのを防ぐことができます。

Test Impact Analysis によってスキップされたテストは、テストスパンとして課金されません。詳細については、[CI/CD 最適化の課金][13] を参照してください。

### 標準設定の制限 {#out-of-the-box-configuration-limitations}

デフォルト設定では、Test Impact Analysis が本来実行されるべきテストをスキップしてしまう既知の状況があります。具体的には、Test Impact Analysis は以下の変更を自動的に検出できません: 

- ライブラリの依存関係
- コンパイラオプション
- 外部サービス
- データ駆動型テストにおけるデータファイルの変更

これらのシナリオでは、デフォルト設定のままでは Test Impact Analysis が影響を受けるテストをスキップしてしまう可能性があります。

これらのシナリオでテストがスキップされないようにするには、次のような設定方法があります: 

- リポジトリ内の特定のファイルを[追跡対象ファイル](#tracked-files)としてマークすると、これらのファイルが変更されるたびにすべてのテストが実行されるようになります。Dockerfile や Makefile、依存関係ファイル、その他のビルド設定ファイルは、追跡対象ファイルとして適しています。
- ソース内の特定のテストをスキップ不可としてマークし、常に実行されるように設定できます。これは、データ駆動型テストや外部システムとやり取りするテストに適しています。詳細については、[セットアップページ][3] をご覧ください。
- リスクの高いコミットを作成する際にすべてのテストを実行したい場合は、Git のコミットメッセージの任意の位置に `ITR:NoSkip` (大文字と小文字は区別されません) を追加します。
- GitHub をソースコード管理プロバイダーとして使用している場合は、`ITR:NoSkip` ラベル (大文字と小文字は区別されません) を使用して、プルリクエストで Test Impact Analysis がテストをスキップしないように設定できます。この機能を使用するには、`Software Delivery: Collect Pull Request Information` 機能を有効にした状態で [GitHub インテグレーションタイル][9] を使用して GitHub App を設定します。この仕組みは、`pull_request` イベントによってトリガーされる GitHub Actions で実行されるテストでは機能しません。
- [除外ブランチ](#excluded-branches)のリストを追加して、それらのブランチで Test Impact Analysis を無効にできます。

## 規模と精度の制限 {#scale-and-accuracy-limits}

Test Impact Analysis は、各テストがカバーするファイルとコミットによって変更されたファイルを照合することで、スキップするテストを決定します。以下は、照合が意図的に慎重に行われる既知のケースと、その際に予想される動作です。

<div class="alert alert-info">このセクションで説明する動作はすべて設計上安全であり、<strong>より多くの</strong>テストが実行されることはあっても、実行すべきテストがスキップされることはありません。Datadog が自動的に検出できないコード変更については、<a href="#out-of-the-box-configuration-limitations">標準設定の制限</a>を参照してください。</div>

### 規模の制限 {#scale-limits}

Test Impact Analysis には、以下のサイズ制限が適用されます: 

- Datadog は、変更に関する最近のコミット履歴のみを分析します。古い変更によってカバーされるテストは、スキップされずに実行される場合があります。
- 1 回のコミットで 5,000 を超えるファイルが変更された場合、そのコミットは影響分析の対象外となり、テストはスキップされずに実行されます。
- 1 つのテストまたはスイートが 16,000 を超えるファイルをカバーしている場合、そのテストまたはスイートはスキップされません。

### カバレッジマッチングにおける誤検知 {#false-positives-in-coverage-matching}

テストが変更されたファイルをカバーしているかどうかを確認するために、Datadog は省スペースな確率的データ構造 (ブルームフィルター) を使用します。これらの構造には固有の小さな誤検知率 (約 0.04%) があるため、スキップできたはずのテストのごく一部が実行される可能性があります。

Test Impact Analysis の動作が予期しないものである場合は、[トラブルシューティング][12] ページを参照してください。

## Datadogライブラリのセットアップ {#set-up-a-datadog-library}

Test Impact Analysis をセットアップする前に、使用する言語向けに [Test Optimization][4] を設定する必要があります。Agent 経由でデータを報告する場合は、v6.40 以降または v7.40 以降を使用します。

{{< whatsnext desc="Datadog で Test Impact Analysis をセットアップする言語を選択します: " >}}
    {{< nextlink href="intelligent_test_runner/setup/dotnet" >}}.NET{{< /nextlink >}}
    {{< nextlink href="intelligent_test_runner/setup/java" >}}Java{{< /nextlink >}}
    {{< nextlink href="intelligent_test_runner/setup/javascript" >}}JavaScript{{< /nextlink >}}
    {{< nextlink href="intelligent_test_runner/setup/swift" >}}Swift{{< /nextlink >}}
    {{< nextlink href="intelligent_test_runner/setup/python" >}}Python{{< /nextlink >}}
    {{< nextlink href="intelligent_test_runner/setup/ruby" >}}Ruby{{< /nextlink >}}
    {{< nextlink href="intelligent_test_runner/setup/go" >}}Go{{< /nextlink >}}
{{< /whatsnext >}}

## 設定 {#configuration}

Test Impact Analysis 用の Datadog ライブラリをセットアップした後、[{{< ui >}}CI/CD Optimization settings{{< /ui >}}][5] から設定します。Test Impact Analysis を有効にするには、`Test Optimization Settings Write` 権限が必要です。

Test Impact Analysis は 3 つのレベルで設定でき、下位レベルの設定は上位レベルの値を上書きできます: 

- **組織のデフォルト**: 上書きされない限り、すべてのリポジトリに適用されます。[{{< ui >}}CI/CD Optimization{{< /ui >}}] > [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Repositories{{< /ui >}}] を開き、[{{< ui >}}Organization{{< /ui >}}] タブを選択します。
- **リポジトリ**: 特定のリポジトリに対して組織のデフォルトを上書きします。[{{< ui >}}CI/CD Optimization{{< /ui >}}] > [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Repositories{{< /ui >}}] を開き、[{{< ui >}}Repository-specific{{< /ui >}}] タブを選択して、リポジトリを選択します。
- **テストサービス**: 特定のテストサービスに対してリポジトリ設定を上書きします。リポジトリを開き、対象のテストサービスの上書き設定を編集します。

リポジトリレベルとテストサービスレベルでは、各設定で上位レベルの値を {{< ui >}}Inherit{{< /ui >}} するか、現在のレベルで {{< ui >}}Custom{{< /ui >}} 値を設定できます。

{{< img src="/getting_started/intelligent_test_runner/test-impact-analysis-gs-configuration-1.png" alt="[CI/CD Settings](CI/CD 設定) ページで、リポジトリの Test Impact Analysis を有効にします。" style="width:80%" >}}

### Git 実行ファイル {#git-executable}

Test Impact Analysis を機能させるには、テストを実行するホストで [Git][6] が利用可能である必要があります。

### 除外ブランチ {#excluded-branches}

上記の [制限](#out-of-the-box-configuration-limitations) により、リポジトリのデフォルトブランチは、Test Impact Analysis が有効にならないよう自動的に除外されます。Datadog では、本番環境に到達する前にすべてのテストが確実に実行されるよう、この構成を推奨しています。

除外したいブランチがほかにもある場合は、[CI/CD Settings](CI/CD 設定) ページで追加します。クエリバーでは、ワイルドカード文字 `*` を使用して、`release_*` など、一致するブランチを除外できます。

除外されたブランチはテストごとのコードカバレッジを収集するため、合計テスト時間にパフォーマンス上の影響を与えます。ただし、コードカバレッジを有効にして実行すると、収集コストを相殺するのに十分な新しいカバレッジ情報が得られると Datadog が判断した場合にのみコードカバレッジを収集するため、パフォーマンスへの影響は軽減されます。テストセッションでコードカバレッジが有効になっているかどうかは、`@test.code_coverage.enabled` フィールドで確認できます。

### 追跡対象ファイル {#tracked-files}

追跡対象ファイルとは、テストに影響を与える可能性のあるコード以外のファイルのことです。追跡対象ファイルに変更があると、テストが失敗したり、テストのコードカバレッジが変化したりする可能性があります。追跡対象ファイルとして追加するのに適したファイルの例は以下の通りです。

- CI 環境で使用される Dockerfile ファイル
- 依存関係を定義するファイル(例: Maven の `pom.xml`、Python の `requirements.txt`、JavaScript の `package.json`)
- Makefiles

追跡対象ファイルのセットを指定すると、これらのファイルのいずれかが変更された場合に Test Impact Analysis がすべてのテストを実行します。

すべてのファイルパスは、リポジトリのルートからの相対パスとみなされます。`*` と `**` のワイルドカード文字を使用して、複数のファイルやディレクトリに一致させることができます。例えば、`**/*.mdx` はリポジトリ内の任意の `.mdx` ファイルと一致します。

{{< img src="/getting_started/intelligent_test_runner/test-impact-analysis-gs-config-1.png" alt="除外するブランチと追跡対象ファイルを選択します。" style="width:80%" >}}

## コードカバレッジのバックフィル{#code-coverage-backfilling}

[Code Coverage][10] と Test Impact Analysis を併用すると、Test Impact Analysis がコード変更に対して実行する必要のないテストをスキップするため、報告される全体のカバレッジに偏りが生じる可能性があります。

コードカバレッジのバックフィルは、スキップされたテストやスイートを含むように報告される合計カバレッジを調整するため、Test Impact Analysis による時間の節約がカバレッジの合計に偏りを生じさせることはありません。

コードカバレッジのバックフィルは、Java、.NET、Go、JavaScript でサポートされています。Ruby、Python、Swift ではサポートされていません。

バックフィルはベストエフォートで行われます。大規模なテストスイートの場合、Test Impact Analysis によってスキップされた一部のテストのカバレッジがバックフィルされないことがあります。その結果、報告される合計カバレッジが実際のカバレッジよりもわずかに低くなる可能性があります。バックフィルは、どのテストがスキップされるかには影響しません。

### Java、.NET、Go {#java-net-and-go}

`dd-trace-java`、`dd-trace-dotnet`、`ddtest instrument` を使用する場合、バックフィルに追加の設定は不要です。これらのライブラリは、テストがコードカバレッジエンジンを使用して実行されていることを自動的に検出し、Test Impact Analysis によってスキップされたテストのコードカバレッジデータをバックフィルします。

### JavaScript {#javascript}

`dd-trace-js` の場合、バックフィルにはコードカバレッジレポートのアップロードが必要です。Datadog ライブラリがスキップされたテストやスイートを含むように報告される合計カバレッジを調整できるよう、[組織レベルの CI/CD Optimization 設定][11] でコードカバレッジのアップロードを有効にします。

## テストセッションの調査 {#explore-test-sessions}

テストコミットページとテストセッションパネルで、Test Impact Analysis によって短縮された時間を確認できます。

{{< img src="continuous_integration/itr_commit.png" alt="Test Impact Analysis を使用したテストコミットページ" style="width:80%;">}}

{{< img src="continuous_integration/itr_savings.png" alt="Test Impact Analysis が有効になっているテストセッションと、その時間短縮効果" style="width:80%;">}}

Test Impact Analysis が有効でテストをスキップしている場合、各テストセッションまたは各コミットで短縮された時間が紫色のテキストで表示されます。[Test Runs](テスト実行) ページでどのテストセッションが Test Impact Analysis を使用しているかを確認できるよう、所要時間のバーも紫色になります。

## 導入状況と全体的な削減効果 {#explore-adoption-and-global-savings}

標準搭載の [Test Impact Analysis ダッシュボード][8] を使用して、組織における Test Impact Analysis の削減効果と導入状況を追跡します。このダッシュボードには、全体的な削減効果を追跡するウィジェットに加え、リポジトリ別、コミッター別、サービス別のデータ表示機能が含まれています。ダッシュボードを表示して、組織のどの部門が Test Impact Analysis を使用し、最大の効果を得ているかを把握します。

{{< img src="continuous_integration/itr_dashboard1.png" alt="Test Impact Analysis ダッシュボード" style="width:80%;">}}

このダッシュボードでは、組織全体における Test Impact Analysis の導入状況も追跡します。

{{< img src="continuous_integration/itr_dashboard2.png" alt="Test Impact Analysis ダッシュボード" style="width:80%;">}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/test_impact_analysis/how_it_works/
[2]: /ja/glossary/#flaky-test
[3]: /ja/tests/test_impact_analysis/setup
[4]: /ja/continuous_integration/tests/
[5]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[6]: https://git-scm.com/
[7]: https://app.datadoghq.com/ci/test-runs
[8]: https://app.datadoghq.com/dash/integration/30941/ci-visibility-intelligent-test-runner
[9]: /ja/integrations/github/
[10]: /ja/code_coverage/
[11]: https://app.datadoghq.com/ci/settings/ci-cd/repositories?tab=organization
[12]: /ja/tests/test_impact_analysis/troubleshooting/
[13]: /ja/account_management/billing/ci_visibility/#test-spans-generated-by-test-optimization-features