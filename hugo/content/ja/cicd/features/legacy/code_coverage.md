---
aliases:
- /ja/continuous_integration/guides/code_coverage/
- /ja/continuous_integration/integrate_tests/code_coverage/
- /ja/continuous_integration/tests/code_coverage/
- /ja/tests/code_coverage/
description: Datadog でコードカバレッジをレポートして使用する方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/gitlab-source-code-integration
  tag: ブログ
  text: Datadog の GitLab Source Code 連携によるトラブルシューティングの迅速化
- link: /tests
  tag: ドキュメント
  text: Test Optimization について
- link: /monitors/types/ci
  tag: ドキュメント
  text: CI Monitors について
title: Datadog におけるコードカバレッジ
---
<div class="alert alert-warning">
この Test Optimization 機能はレガシーです。代わりに、新しい専用の <a href="https://docs.datadoghq.com/code_coverage/">Code Coverage</a> 製品を使用します。
</div>

## 概要 {#overview}

コードカバレッジは、モジュールまたはセッションによって実行されたコード全体の割合を示す指標です。

[Test Optimization][1] が使用する言語向けにすでに設定されていることを確認してください。

## コードカバレッジのレポート {#report-code-coverage}

{{< tabs >}}
{{% tab "JavaScript/TypeScript" %}}

### 互換性 {#compatibility}

* `dd-trace>=4.45.0` および `dd-trace>=5.21.0`。
* `jest>=24.8.0`、`jest-circus` で実行した場合のみ。
* `mocha>=5.2.0`.
* `cucumber-js>=7.0.0`.
* `vitest>=2.0.0`.

<div class="alert alert-danger">
  <strong>注</strong>: Datadog Tracer はコードカバレッジを生成しません。コードカバレッジを有効にしてテストを実行する場合、<code>dd-trace</code> その結果は次の場所に <code>test.code_coverage.lines_pct</code> テストセッションのタグとして自動的に報告されます。
</div>

#### Mocha/Cucumber-js {#mochacucumber-js}

[`Istanbul`][1] のコードカバレッジのみが `mocha` と `cucumber-js` でサポートされています。

`mocha` と `cucumber-js` のテストセッションから合計コードカバレッジを報告するには、[`nyc`][2] をインストールし、テストコマンドをラップします:

1. インストール `nyc`:

```
npm install --save-dev nyc
```

2. テストコマンドを `nyc` でラップします:

```json
{
  "scripts": {
    "test": "mocha",
    "coverage": "nyc npm run test"
  }
}
```

#### Jest {#jest}
Jest にはデフォルトで Istanbul が含まれているため、`nyc` をインストールする必要はありません。`--coverage` を渡します:

```json
{
  "scripts": {
    "coverage": "jest --coverage"
  }
}
```

サポートされている [`coverageProvider`][3] は `babel` のみで、これがデフォルトです。

#### Vitest {#vitest}
Vitest でコードカバレッジを有効にしてテストを実行するには、追加の依存関係が必要です。詳細については、[vitest docs][4] を参照してください。依存関係をインストールした後、テストコマンドに `--coverage` を渡します:

```json
{
  "scripts": {
    "coverage": "vitest run --coverage"
  }
}
```

テストコマンドを変更した後、新しい `coverage` コマンドでテストを実行します:

```
NODE_OPTIONS="-r dd-trace/ci/init" DD_ENV=ci DD_SERVICE=my-javascript-service npm run coverage
```


[1]: https://istanbul.js.org/
[2]: https://github.com/istanbuljs/nyc
[3]: https://jestjs.io/docs/configuration#coverageprovider-string
[4]: https://vitest.dev/guide/coverage.html
{{% /tab %}}

{{% tab ".NET" %}}

### 互換性 {#compatibility-1}
* `dd-trace>=2.31.0`.

コードカバレッジが利用可能な場合、Datadog Tracer (v2.31.0 以降) はテストセッションの `test.code_coverage.lines_pct` タグでコードカバレッジを報告します。

[Coverlet][1] を使用してコードカバレッジを計算している場合は、`dd-trace` を実行する際に、`DD_CIVISIBILITY_EXTERNAL_CODE_COVERAGE_PATH` 環境変数でレポートファイルへのパスを指定します。レポートファイルは OpenCover または Cobertura 形式である必要があります。あるいは、`DD_CIVISIBILITY_CODE_COVERAGE_ENABLED=true` 環境変数を使用して、Datadog Tracer の組み込みコードカバレッジ計算を有効にすることもできます。

**注**: `DD_CIVISIBILITY_EXTERNAL_CODE_COVERAGE_PATH` は、`dd-trace ci run` によってインストルメント化されたコマンドが `dotnet test`、`dotnet vstest`、または `vstest.console` の場合にのみ使用されます。例えば、`dd-trace ci run -- coverlet TestAssembly.dll --target dotnet --targetargs "test TestAssembly.dll"` を実行する場合、変数内の結果は無視されます。

### 高度なオプション {#advanced-options}

Datadog Tracer の組み込みコードカバレッジは、`.runsettings` ファイルを通じて `Coverlet` と `VS Code Coverage` の両方のオプションをサポートしています。

#### ファイル構造 {#file-structure}

```xml
<?xml version="1.0" encoding="utf-8"?>
<RunSettings>
    <DataCollectionRunSettings>
        <DataCollectors>
            <DataCollector friendlyName="DatadogCoverage">
                <Configuration>
                    <!-- Datadog Code Coverage settings -->
                    ...
                </Configuration>
            </DataCollector>
        </DataCollectors>
    </DataCollectionRunSettings>
</RunSettings>
```

#### Coverlet オプション {#coverlet-options}

| オプション                   | 概要                                                                                                                                                         |
|:-------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| ExcludeByAttribute       | 属性で装飾されたメソッド、クラス、またはアセンブリをコードカバレッジから除外します。                                                                                                               |
| ExcludeByFile            | 特定のソースファイルをコードカバレッジから除外します。                                                                                                               |
| Exclude                  | フィルター式を使用して、コードカバレッジ分析から除外します。                                                                                                 |

##### 属性 {#attributes}

`System.Diagnostics.CodeAnalysis` 名前空間にある `ExcludeFromCodeCoverage` 属性を作成して適用することで、メソッド、クラス全体、またはアセンブリをコードカバレッジから除外できます。

`ExcludeByAttribute` プロパティと属性の短い名前 (名前空間を除いた型名) を使用して、追加の属性を除外します。

##### ソースファイル {#source-files}

`ExcludeByFile` プロパティを使用して、特定のソースファイルをコードカバレッジから除外します。

* カンマで区切って、単一または複数のパスを使用します。
* ワイルドカード (`*`) を含むファイルパスまたはディレクトリパスを使用します (例: `dir1/*.cs`)。

##### フィルター {#filters}

フィルターでは、次の構文の **フィルター式** を使用して、除外対象をきめ細かく制御できます:

`[<ASSEMBLY_FILTER>]<TYPE_FILTER>`

**ワイルドカード** がサポートされています:

* `*` => 0文字以上の文字列に一致します
* `?` => 直前の文字は省略可能です

**例**:

* `[*]*` => すべてのアセンブリ内のすべての型を除外します (何もインストルメント化されません)
* `[coverlet.*]Coverlet.Core.Coverage` => `coverlet.*` に一致する任意のアセンブリに属する `Coverlet.Core` 名前空間の `Coverage` クラスを除外します (例: `coverlet.core`)
* `[*]Coverlet.Core.Instrumentation.*` => どのアセンブリでも、`Coverlet.Core.Instrumentation` 名前空間に属するすべての型を除外します
* `[coverlet.*.tests?]*` => `coverlet.` で始まり `.test` または `.tests` で終わるすべてのアセンブリ内のすべての型を除外します (`?` により `s` は省略可能になります)
* `[coverlet.*]*,[*]Coverlet.Core*\` => `coverlet.*` に一致するアセンブリを除外し、どのアセンブリでも `Coverlet.Core` 名前空間に属するすべての型を除外します

#### VS コードカバレッジオプション {#vs-code-coverage-options}


詳細については、Microsoft のドキュメントにある [コードカバレッジ分析のカスタマイズ][2] を参照してください。

| オプション                   | 概要                                                                                                                                                         |
|:-------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Attributes\Exclude       | 属性で装飾されたメソッド、クラス、またはアセンブリをコードカバレッジから除外します。                                                                                                               |
| Sources\Exclude          | 特定のソースファイルをコードカバレッジから除外します。                                                                                                               |

#### Runsettings の例 {#runsettings-example}

```xml
<?xml version="1.0" encoding="utf-8"?>
<RunSettings>
    <DataCollectionRunSettings>
        <DataCollectors>
            <DataCollector friendlyName="DatadogCoverage">
                <Configuration>
                    <!-- Coverlet configuration -->
                    <ExcludeByAttribute>CompilerGeneratedAttribute</ExcludeByAttribute>
                    <ExcludeByFile>**/Fibonorial.cs</ExcludeByFile>
                    <Exclude>[myproject.*.tests?]*</Exclude>

                    <!-- VS Code Coverage configuration -->
                    <CodeCoverage>
                        <Attributes>
                            <Exclude>
                                <Attribute>^System\.ObsoleteAttribute$</Attribute>
                            </Exclude>
                        </Attributes>
                        <Sources>
                            <Exclude>
                                <Source>^MyFile\.cs$</Source>
                            </Exclude>
                        </Sources>
                    </CodeCoverage>
                </Configuration>
            </DataCollector>
        </DataCollectors>
    </DataCollectionRunSettings>
</RunSettings>
```

[1]: https://github.com/coverlet-coverage/coverlet
[2]: https://learn.microsoft.com/en-us/visualstudio/test/customizing-code-coverage-analysis?view=vs-2022
{{% /tab %}}
{{% tab "Java" %}}

### 互換性 {#compatibility-2}
* `dd-trace-java >= 1.24.2`.

コードカバレッジが利用可能な場合、Datadog Tracer はテストセッションのコードカバレッジを `test.code_coverage.lines_pct` タグで報告します。

[Jacoco][1] はコードカバレッジライブラリとしてサポートされています。

プロジェクトですでに Jacoco が設定されている場合、Datadog Tracer は Jacoco をインストルメント化し、カバレッジデータを Datadog に自動的に報告します。

それ以外の場合は、テスト実行時に Jacoco を追加するように SDK を設定できます。
`DD_CIVISIBILITY_JACOCO_PLUGIN_VERSION` 環境変数を使用して、注入する [Jacoco のバージョン][2] を指定します (例: `DD_CIVISIBILITY_JACOCO_PLUGIN_VERSION=0.8.11`)。


[1]: https://www.eclemma.org/jacoco/
[2]: https://mvnrepository.com/artifact/org.jacoco/org.jacoco.agent
{{% /tab %}}
{{% tab "Python" %}}

### 互換性 {#compatibility-3}

* `dd-trace>=2.5.0`.
* `Python>=3.7`.
* `coverage>=4.4.2`.
* `pytest>=3.0.0`.
* `pytest-cov>=2.7.0`.
* `unittest>=3.8`.
* [`coverage.py`][1] と [`pytest-cov`][2] のコードカバレッジのみがサポートされています。


テストが [`coverage.py`][1] または [`pytest-cov`][2] でインストルメント化されると、Datadog Tracer はテストセッションの `test.code_coverage.lines_pct` タグでコードカバレッジを自動的に報告します。

[`coverage.py`][1] を使用してテストセッションの合計コードカバレッジを報告するには、次の手順に従います:

1. `coverage` をインストールします:

```
python3 -m pip install coverage
```

2. 新しい `coverage` コマンドでテストを実行します:

```
DD_ENV=ci DD_SERVICE=my-python-service coverage run -m pytest
```

または、[`pytest-cov`][2] を使用してテストセッションの合計コードカバレッジを報告するには、次の手順に従います:

1. `pytest` をインストールします:

```
python3 -m pip install pytest
```

2. `pytest-cov` をインストールします:

```
python3 -m pip install pytest-cov
```

3. `pytest` コマンドに `--cov` フラグを追加してテストを実行します:

```
DD_ENV=ci DD_SERVICE=my-python-service pytest --cov
```

[1]: https://github.com/nedbat/coveragepy
[2]: https://github.com/pytest-dev/pytest-cov
{{% /tab %}}
{{% tab "Ruby" %}}

### 互換性 {#compatibility-4}

* `datadog-ci-rb>=1.7.0`
* `simplecov>=0.18.0`.

<div class="alert alert-danger">
  <strong>注</strong>: DataDog ライブラリは合計コードカバレッジを生成しません。コードカバレッジを有効にしてテストを実行する場合、<code>datadog-ci-rb</code> それを次の <code>test.code_coverage.lines_pct</code> タグでテストセッションについて自動的に報告します。
</div>

プロジェクトで [simplecov][1] が設定されている場合、datadog-ci-rb ライブラリがこれをインストゥルメントし、テストセッションの `test.code_coverage.lines_pct` タグでカバレッジデータを Datadog に自動的に報告します。

この機能はデフォルトで有効になっています。この機能を無効にするには、`DD_CIVISIBILITY_SIMPLECOV_INSTRUMENTATION_ENABLED` 環境変数を使用します(例: `DD_CIVISIBILITY_SIMPLECOV_INSTRUMENTATION_ENABLED=0`)。

[1]: https://github.com/simplecov-ruby/simplecov
{{% /tab %}}

{{% tab "Go" %}}

### 互換性 {#compatibility-5}

* `go test -cover`

<div class="alert alert-danger">
  <strong>注</strong>: Datadog ライブラリは合計コードカバレッジを生成しません。コードカバレッジを有効にしてテストを実行する場合、<code>ddtest instrument</code> それを次の <code>test.code_coverage.lines_pct</code> テストセッション用タグで自動的に報告します。
</div>

`-cover` フラグを指定してテストを実行すると、`ddtest instrument` はカバレッジデータをテストセッションの `test.code_coverage.lines_pct` タグで Datadog に自動的に報告します。`go test` が複数のパッケージを実行する場合、セッションの合計値はそのプロファイルから取得されるため、`-coverprofile` も設定します。

{{% /tab %}}

{{% tab "Swift" %}}

### 互換性 {#compatibility-6}
* `dd-sdk-swift-testing>=2.5.3`.
* `Xcode>=14.3`.

コードカバレッジが有効な場合、Datadog Tracer はテストセッションの `test.code_coverage.lines_pct` タグでコードカバレッジを報告します。

Xcode プロジェクトでコードカバレッジを有効にするには、Apple の次のガイドに従います: [テスト計画でコードカバレッジを有効にする][1]。

SPM テストの場合は、`swift test` の呼び出しに `--enable-code-coverage` パラメータを追加します。

[1]: https://developer.apple.com/documentation/xcode/determining-how-much-code-your-tests-cover#Enable-code-coverage-in-your-test-plan
{{% /tab %}}

{{% tab "JUnitレポートのアップロード" %}}

### 互換性 {#compatibility-7}
* `datadog-ci>=2.17.2`.

JUnit レポートのアップロードを使用する場合、コードカバレッジのパーセンテージ値をアップロードできます:

```shell
datadog-ci junit upload --service <service_name> --report-measures=test.code_coverage.lines_pct:85 <path>
```

この例では、`85` はテストでカバーされた行の割合であり、別のツールで生成する必要があります。

コードカバレッジレポートは別のプロセスで生成する必要があります。そうしないと、JUnit レポートのアップロードでコードカバレッジレポートが生成されません。報告するメトリクス名は `test.code_coverage.lines_pct` である必要があります。

{{% /tab %}}
{{< /tabs >}}

## コードカバレッジのグラフ化{#graph-code-coverage}

報告されたコードカバレッジは、ファセット内の合計パーセンテージを表す `@test.code_coverage.lines_pct` として記録され、CI Visibility Explorer の他のメジャーファセットと同様にグラフに表示できます。

{{< img src="/continuous_integration/graph_code_coverage.png" text="Graph code coverage" style="width:100%" >}}

## テストセッションのカバレッジタブ{#test-session-coverage-tab}

報告されたコードカバレッジは、テストセッションの詳細ページにある {{< ui >}}Coverage{{< /ui >}} タブにも表示されます:

{{< img src="/continuous_integration/code_coverage_tab.png" text="Test sessions code coverage tab" style="width:100%" >}}


## グラフのエクスポート{#export-your-graph}

グラフを[ダッシュボード][2]または[ノートブック][3]にエクスポートし、{{< ui >}}Export{{< /ui >}} ボタンをクリックしてそのグラフに基づく[モニター][4]を作成できます:

{{< img src="/continuous_integration/code_coverage_export_to.png" text="Export code coverage" style="width:60%" >}}


## モニターの追加{#add-a-monitor}

[CI テストモニター][5]を作成すると、サービスのコードカバレッジが特定のしきい値を下回ったときにアラートを受け取れます:

{{< img src="/continuous_integration/code_coverage_monitor.png" text="Code coverage monitor" style="width:100%" >}}

## ブランチのコードカバレッジの推移{#see-your-branchs-code-coverage-evolution}

また、[ブランチ概要ページ][6]でコードカバレッジの推移を確認し、改善しているか悪化しているかを確認できます:

{{< img src="/continuous_integration/code_coverage_branch_view.png" text="Branch view's code coverage" style="width:100%" >}}


## プルリクエストのコードカバレッジの変化{#show-code-coverage-change-of-a-pull-request}

プルリクエストの[テストサマリーコメント][7]には、デフォルトブランチと比較した GitHub プルリクエストのコードカバレッジの変化が表示されます。

## テスト影響分析と全体のコードカバレッジ{#test-impact-analysis-and-total-code-coverage}

[テスト影響分析][8]は、機能するために _テストごと_のコードカバレッジを必要としますが、全体のコードカバレッジの測定値は自動的には提供**しません**。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/tests/
[2]: /ja/dashboards
[3]: /ja/notebooks
[4]: /ja/monitors
[5]: /ja/monitors/types/ci/#maintain-code-coverage-percentage
[6]: /ja/continuous_integration/tests/developer_workflows#branch-overview
[7]: /ja/tests/developer_workflows/#test-summaries-in-github-pull-requests
[8]: /ja/tests/test_impact_analysis