---
aliases:
- /ja/continuous_integration/setup_tests/junit_upload
- /ja/continuous_integration/tests/junit_upload
- /ja/continuous_integration/tests/setup/junit_xml
- /ja/tests/setup/junit_xml/
code_lang: junit_xml
code_lang_weight: 70
further_reading:
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスの調査
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: テスト最適化のトラブルシューティング
title: JUnit テストレポートファイルの Datadog へのアップロード
type: multi-code-lang
---
<div class="alert alert-danger">
  <strong>注</strong>: Datadog では、JUnit XML ファイルのアップロードよりも、テストのネイティブインスツルメンテーションを推奨しています。
  ネイティブインスツルメンテーションでは、より正確な時間測定ができ、統合テストでの分散トレースや、
  JUnit XML ファイルのアップロードでは利用できないその他の機能もサポートしているためです。
  詳細については、<a href="/continuous_integration/tests/#supported-features">サポートされている機能</a>の表を参照してください。
</div>

## 概要{#overview}

JUnit テストレポートファイルは、テストやスイートの名前、成功または失敗のステータス、実行時間、場合によってはエラーログなど、テスト実行情報を含む XML ファイルです。[JUnit][1] テストフレームワークによって導入されましたが、他の多くの一般的なフレームワークもこの形式を使用して結果を出力できます。

お使いのテストフレームワークが JUnit XML テストレポートを生成できる場合は、Datadog SDK を使用した [テストのネイティブインスツルメンテーション][2] に代わる軽量な手段として、これらのレポートを使用できます。JUnit XML レポートからインポートされたテスト結果は、トレーサーによって報告されたテストデータと並んで表示されます。

## 互換性{#compatibility}

サポートされている Datadog SDK: 

| Datadog ライブラリ| バージョン|
|---|---|
| `datadog-ci` | >= 2.17.0 |

## Datadog CI CLI のインストール{#installing-the-datadog-ci-cli}

`npm` を使用して [`datadog-ci`][3] CLI をグローバルにインストールします: 

{{< code-block lang="shell" >}}
npm install -g @datadog/datadog-ci
{{< /code-block >}}


### スタンドアロンバイナリ{#standalone-binary}

CI 環境への Node.js のインストールが難しい場合は、[Datadog CI リリース][4] で提供されているスタンドアロンバイナリを使用できます。_linux-x64_、_linux-arm64_、_darwin-x64_、_darwin-arm64_ (MacOS)、および _win-x64_ (Windows) のみがサポートされています。インストールするには、ターミナルから以下を実行します: 

{{< tabs >}}
{{% tab "Linux" %}}
{{< code-block lang="shell" >}}
curl -L --fail "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_linux-x64" --output "/usr/local/bin/datadog-ci" && chmod +x /usr/local/bin/datadog-ci
{{< /code-block >}}

次に、`datadog-ci` を使用して任意のコマンドを実行します: 
{{< code-block lang="shell" >}}
datadog-ci version
{{< /code-block >}}

{{% /tab %}}

{{% tab "MacOS" %}}
{{< code-block lang="shell" >}}
curl -L --fail "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_darwin-x64" --output "/usr/local/bin/datadog-ci" && chmod +x /usr/local/bin/datadog-ci
{{< /code-block >}}

次に、`datadog-ci` を使用して任意のコマンドを実行します: 
{{< code-block lang="shell" >}}
datadog-ci version
{{< /code-block >}}

{{% /tab %}}

{{% tab "Windows" %}}
{{< code-block lang="powershell" >}}
Invoke-WebRequest -Uri "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_win-x64" -OutFile "datadog-ci.exe"
{{< /code-block >}}

次に、`Start-Process -FilePath "datadog-ci.exe"` を使用して任意のコマンドを実行します: 
{{< code-block lang="powershell" >}}
Start-Process -FilePath "./datadog-ci.exe" -ArgumentList version
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## テストレポートのアップロード {#uploading-test-reports}

JUnit XML テストレポートを Datadog にアップロードするには、`--service` パラメーターでテスト対象のサービスまたはライブラリの名前を指定し、XML レポートファイルまたはそれらを含むディレクトリへのパスを 1 つ以上指定して、以下のコマンドを実行します: 

{{< code-block lang="shell" >}}
datadog-ci junit upload --service <service_name> <path> [<path> ...]
{{< /code-block >}}

有効な [Datadog API キー][5] を `DATADOG_API_KEY` 環境変数に指定し、テストを実行した環境(開発者のワークステーションから結果をアップロードする場合は `local`、CI プロバイダーからアップロードする場合は `ci` など)を `DD_ENV` 環境変数に指定します。例：

<pre>
<code>
DD_ENV=ci DATADOG_API_KEY=&lt;api_key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci junit upload \
  --service my-api-service \
  unit-tests/junit-reports e2e-tests/single-report.xml
</code>
</pre>

<div class="alert alert-danger">テストが失敗した場合でも、このコマンドが CI で実行されるようにします。通常、テストが失敗すると CI ジョブは実行を中止し、アップロードコマンドは実行されません。</div>

{{< tabs >}}

{{% tab "GitHub Actions" %}}
[ステータスチェック関数][1] を使用します: 

{{< code-block lang="yaml" >}}
steps:
  - name: Run tests
    run: ./run-tests.sh
  - name: Upload test results to Datadog
    if: always()
    run: datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://docs.github.com/en/actions/learn-github-actions/expressions#always
{{% /tab %}}

{{% tab "GitLab" %}}
[`after_script` セクション][1] を使用します: 

{{< code-block lang="yaml" >}}
test:
  stage: test
  script:
    - ./run-tests.sh
  after_script:
    - datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://docs.gitlab.com/ee/ci/yaml/#after_script
{{% /tab %}}

{{% tab "Jenkins" %}}
[`post` セクション][1] を使用します: 

{{< code-block lang="groovy" >}}
pipeline {
  agent any
  stages {
    stage('Run tests') {
      steps {
        sh './run-tests.sh'
      }
      post {
        always {
          sh 'datadog-ci junit upload --service service_name ./junit.xml'
        }
      }
    }
  }
}
{{< /code-block >}}

[1]: https://www.jenkins.io/doc/book/pipeline/syntax/#post
{{% /tab %}}

{{% tab "Bash" %}}
CI システムでサブシェルが許可されている場合: 

{{< code-block lang="shell" >}}
$(./run-tests.sh); export tests_exit_code=$?
datadog-ci junit upload --service service_name ./junit.xml
if [ $tests_exit_code -ne 0 ]; then exit $tests_exit_code; fi
{{< /code-block >}}

{{% /tab %}}

{{% tab "CircleCI" %}}
[`when` 属性][1] を使用します: 

{{< code-block lang="yaml" >}}
steps:
  - run:
      name: Run tests
      command: ./run-tests.sh
  - run:
      name: Upload test results to Datadog
      when: always
      run: datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://circleci.com/docs/configuration-reference/#the-when-attribute
{{% /tab %}}

{{< /tabs >}}

250 MiB を超えるレポートは完全に処理されない可能性があり、テストやログが欠落する原因となります。最適な結果を得るために、レポートが 250 MiB 未満であることを確認してください。

## 構成設定 {#configuration-settings}

`datadog-ci junit upload` コマンドで使用できるオプションの全リストは次のとおりです: 

`--service`（必須）
: テスト対象のサービスまたはライブラリの名前。<br/>
**環境変数**: `DD_SERVICE`<br/>
**例**: `my-api-service`

`--env`
: テストが実行された環境。<br/>
**環境変数**: `DD_ENV`<br/>
**例**: `ci`

`--tags`
: すべてのテストに付ける`key:value`形式のキーと値のペア（`--tags`パラメーターは複数回指定できます）。`DD_TAGS`を使用してタグを指定する場合は、カンマで区切ります（例：`team:backend,priority:high`）。<br/>
**環境変数**: `DD_TAGS`<br/>
**デフォルト**: (なし)<br/>
**例**: `team:backend`<br/>
**注**: `--tags` を使用して指定されたタグと、`DD_TAGS` 環境変数のタグはマージされます。`--tags` と `DD_TAGS` の両方に同じキーが存在する場合、環境変数 `DD_TAGS` の値が優先されます。

`--measures`
: すべてのテストに付ける `key:number` 形式の数値のキーと値のペア(`--measures` パラメーターは複数回指定できます)。`DD_MEASURES` を使用してメジャーを指定する場合は、カンマで区切ります(例: `memory_allocations:13,test_importance:2`)。<br/>
**環境変数**: `DD_MEASURES`<br/>
**デフォルト**: (なし)<br/>
**例**: `memory_allocations:13`<br/>
**注**：`--measures`を使用して指定されたメジャーと、`DD_MEASURES`環境変数を使用して指定されたメジャーはマージされます。`--measures`と`DD_MEASURES`の両方に同じキーが存在する場合、環境変数 `DD_MEASURES` の値が優先されます。

`--report-tags`
: `key:value`形式のキーと値のペア。`--tags`パラメータと同様に機能しますが、これらのタグはセッションレベルでのみ適用され、環境変数 `DD_TAGS`<br/> とはマージされ**ません**。
**デフォルト**: (なし)<br/>
**例**: `test.code_coverage.enabled:true`<br/>

`--report-measures`
: `key:123`形式のキーと値のペア。`--measures` パラメーターと同様に機能しますが、これらのタグはセッションレベルでのみ適用され、 環境変数`DD_MEASURES`<br/>とは マージされ**ません**。
**デフォルト**: (なし)<br/>
**例**: `test.code_coverage.lines_pct:82`<br/>

`--xpath-tag`
: `key=expression`形式のキーとXPath式。これらを使用すると、ファイル内のテストに付けるタグをカスタマイズできます(`--xpath-tag` パラメーターは複数回指定できます)。<br/>
サポートされている式の詳細については、[XPath式によるメタデータの提供](#providing-metadata-with-xpath-expressions)を参照してください。<br/>
**デフォルト**: (なし)<br/>
**例**: `test.suite=/testcase/@classname`<br/>
**注**: `--xpath-tag`を使用して指定したタグと、`--tags`または`DD_TAGS`環境変数で指定したタグはマージされます。xpath-tag は、値がテストごとに異なることが多いため、最も高い優先順位を持ちます。

`--logs`
: XMLレポートからのコンテンツの転送を[Logs][6]として有効にします。`<system-out>`、`<system-err>`、および`<failure>`内のコンテンツはログとして収集されます。`<testcase>`内の要素からのログは、自動的にテストに関連付けられます。<br/>
**環境変数**: `DD_CIVISIBILITY_LOGS_ENABLED`<br/>
**デフォルト**: `false`<br/>
**注**: ログは Test Optimization とは別に課金されます。

`--max-concurrency`
: API への同時アップロード数です。<br/>
**デフォルト**: `20`

`--dry-run`
: ファイルを Datadog に実際にアップロードせずにコマンドを実行します。他のすべてのチェックが実行されます。<br/>
**デフォルト**: `false`

`--skip-git-metadata-upload`
: git メタデータのアップロードをスキップするためのブールフラグです。<br/>
**デフォルト**: `false`<br/>

`--git-repository-url`
: git メタデータの取得元となるリポジトリ URL です。渡されない場合、URL はローカルの git リポジトリから取得されます。<br/>
**デフォルト**: ローカルの git リポジトリ<br/>
**例**: `git@github.com:DataDog/documentation.git`<br/>

`--verbose`
: コマンドの出力に詳細情報を追加するためのフラグです。<br/>
**デフォルト**: `false`<br/>

位置引数
: JUnit XML レポートが保存されているファイルパスまたはディレクトリです。ディレクトリを渡すと、CLI はその中にあるすべての `.xml` ファイルを探します。

`service` および `env` の予約タグの詳細については、[Unified Service Tagging][7] を参照します。

以下の環境変数がサポートされています。

`DATADOG_API_KEY` (必須)
: リクエストの認証に使用される [Datadog API キー][5]。<br/>
**デフォルト**: (なし)

さらに、選択した Datadog サイトを使用するように設定します ({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE` (必須)
: 結果のアップロード先となる [Datadog サイト][8] です。<br/>
**デフォルト**: `datadoghq.com`<br/>
**選択されたサイト**:{{< region-param key="dd_site" code="true" >}}

## Git メタデータの収集 {#collecting-git-metadata}

{{% ci-git-metadata %}}

## 環境構成メタデータの収集 {#collecting-environment-configuration-metadata}

Datadog では、テストが実行される環境の構成を識別するために、オペレーティングシステム、ランタイム、該当する場合はデバイス情報を含む専用タグを使用します。同じコミットの同じテストが複数の構成 (例えば Windows と Linux) で実行される場合、失敗や不安定なテストの検出時に、タグを使用してテストを区別します。

`datadog-ci junit upload` を呼び出す際に `--tags` パラメータを使用するか、`DD_TAGS` 環境変数を設定することで、これらの特別なタグを指定できます。

これらのタグはすべて任意であり、指定したもののみが環境構成を区別するために使用されます。

`os.platform`
: オペレーティングシステム名。<br/>
**例**: `windows`, `linux`, `darwin`

`os.version`
: オペレーティングシステムのバージョン。<br/>
**例**: `10.15.4`, `14.3.2`, `95`

`os.architecture`
: オペレーティングシステムのアーキテクチャ。<br/>
**例**: `x64`, `x86`, `arm64`

`runtime.name`
: 言語インタープリタまたはプログラミングランタイムの名前。<br/>
**例**: `.NET`, `.NET Core`, `OpenJDK Runtime Environment`, `Java(TM) SE Runtime Environment`, `CPython`

`runtime.version`
: ランタイムのバージョン。<br/>
**例**: `5.0.0`, `3.1.7`

`runtime.vendor`
: 該当する場合のランタイムベンダー名。例えば、Java ランタイムを使用する場合です。<br/>
**例**: `AdoptOpenJDK`, `Oracle Corporation`

`runtime.architecture`
: ランタイムのアーキテクチャ。<br/>
**例**: `x64`, `x86`, `arm64`

モバイルアプリ (Swift、Android) の場合: 

`device.model`
: テスト対象のデバイスモデル。<br/>
**例**: `iPhone11,4`, `AppleTV5,3`

`device.name`
: テスト対象のデバイス名。<br/>
**例**: `iPhone 12 Pro Simulator`, `iPhone 13 (QA team)`

## コードオーナーの追加 {#adding-code-owners}
JUnit XML テストに [codeowners][9] 情報を追加するには、[GitHub インテグレーション][10] を使用してリポジトリ内の `CODEOWNERS` ファイルを読み取るか、追加情報を手動で指定できます。

その結果、JUnit XML テストには、それらのテストの所有者を示す `test.codeowners` タグが含まれます。

### GitHub インテグレーションの使用 {#using-the-github-integration}

テストに `test.codeowners` タグを自動的に追加するには、次の手順を実行します。
1. リポジトリの [許可された場所のいずれか][11] に `CODEOWNERS` ファイルを配置します。
2. JUnit XML レポートでテストのソースファイルを指定します。以下のプラグインはこれを自動的に行い、XML レポート内の `<testcase>` または `<testsuite>` 要素に `file` 属性を追加します。

    * phpunit
    * ほとんどの Python プラグイン (pytest、unittest)
    * ほとんどの Ruby プラグイン (ruby minitest)

    XML に `file` 属性がない場合は、[ソースファイルを手動で指定](#manually-providing-the-testsourcefile-tag)する必要があります。
   有効なレポートの例：

  {{< code-block lang="xml" >}}
  <?xml version="1.0" encoding="UTF-8"?>
  <testsuite name="suite">
    <testcase name="test_with_file" file="src/commands/junit" />
  </testsuite>
  {{< /code-block >}}

3. [GitHub アプリ][12] を有効にします。GitHub アプリがない場合は、次のセクションの手順に従います。すでに GitHub アプリをお持ちの場合は、
   `Contents: Read` 権限を有効にして、Datadog が `CODEOWNERS` ファイルを読み取れるようにします。有効にしたら、変更が反映されるまで数分待ちます。

**注:** サポートされている Git プロバイダーは GitHub のみです。

#### GitHub App の設定 {#configure-a-github-app}

JUnit XML は、非公開の [GitHub App][12] を使用して `CODEOWNERS` ファイルを読み取ります。

1. [GitHub integration tile][13] に移動します。
2. {{< ui >}}Link GitHub Account{{< /ui >}} をクリックします。
3. 指示に従って、個人アカウントまたは組織アカウントの統合を設定します。
4. {{< ui >}}Edit Permissions{{< /ui >}} で、`Contents: Read` へのアクセスを許可します。
5. {{< ui >}}Create App in GitHub{{< /ui >}} をクリックして、GitHub でのアプリ作成を完了します。
6. アプリに名前を付けます (例: `Datadog Test Optimization`)。
7. {{< ui >}}Install GitHub App{{< /ui >}} をクリックし、GitHub の指示に従います。

#### `test.source.file` タグの手動指定 {#manually-providing-the-testsourcefile-tag}

XML レポートに `file` 属性が含まれないプラグインの場合は、`test.source.file` タグを指定できます。
特定のファイルへの正確なパスを指定する必要はありません。[CODEOWNERS ファイルで使用する任意の構文を使用できます][14]
`src/myTeamFolder`や`*.md`などです。

`test.source.file` タグを指定するには、複数の方法があります。
* [`--tags`パラメータまたは`DD_TAGS`環境変数を使用します](#configuration-settings)。

   ```shell
   datadog-ci junit upload --service service-name --tags test.source.file:src/myTeamFolder my_report.xml
   ```

   これにより、レポート内のすべてのテストに `test.source.file` タグが追加されます。すべてのテストには同じ所有者 (複数可) が設定されます。
* 同じ XML レポートに対して異なるソースファイルを指定する場合は、[プロパティ要素](#Providing-metadata-through-property-elements)を使用するか、個々の `<testcase>` または `<testsuite>` 要素に `file` 属性を手動で設定できます。

## XPath 式によるメタデータの提供{#providing-metadata-with-xpath-expressions}

アップロードされた XML レポート内のすべてのテストにカスタムタグを適用する `--tags` CLI パラメータと `DD_TAGS` 環境変数に加え、`--xpath-tag` パラメータでは、XML 内の異なる属性から各テストにタグを追加するカスタムルールを指定できます。

指定するパラメータは `key=expression` の形式である必要があり、`key` は追加するカスタムタグの名前、`expression` はサポートされている有効な [XPath][15] 式です。

なじみのある XPath 構文を使用していますが、サポートされる式は次のものだけです: 

`/testcase/@attribute-name`
: `<testcase attribute-name="value">` の XML 属性。

`/testcase/../@attribute-name`
: 現在の `<testcase>` の親 `<testsuite attribute-name="value">` の XML 属性。

`/testcase/..//property[@name='property-name']`
: 現在の `<testcase>` の親 `<testsuite>` 内にある `<property name="property-name" value="value">` の `value` 属性。

`/testcase//property[@name='property-name']`
: 現在の `<testcase>` 内にある `<property name="property-name" value="value">` の `value` 属性。

例

{{< tabs >}}

{{% tab "@classname から取得するテストスイート" %}}
デフォルトでは、テストの `test.suite` タグは `<testsuite name="suite name">` から読み取られます。ただし、一部のプラグインは `<testcase classname="TestSuite">` に、より適切な値を出力する場合があります。

`test.suite` タグを `value 1`、`value 2` から `SomeTestSuiteClass`、`OtherTestSuiteClass` に変更するには: 

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="value 1">
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.030000"></testcase>
  </testsuite>
  <testsuite tests="1" failures="0" time="0.021300" name="value 2">
    <testcase classname="OtherTestSuiteClass" name="test_something" time="0.021300"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag test.suite=/testcase/@classname ./junit.xml
{{< /code-block >}}

{{% /tab %}}

{{% tab "属性からのタグ" %}}
各テストに値が `value 1`、`value 2` の `custom_tag` を追加するには: 

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.020000" name="SomeTestSuiteClass">
    <testcase name="test_something" time="0.010000" attr="value 1"></testcase>
    <testcase name="test_other" time="0.010000" attr="value 2"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag custom_tag=/testcase/@attr ./junit.xml
{{< /code-block >}}

{{% /tab %}}

{{% tab "テストスイートプロパティからのタグ" %}}
各テストに値が `value 1`、`value 2` の `custom_tag` を追加するには: 

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <properties>
      <property name="prop" value="value 1"></property>
    </properties>
    <testcase name="test_something" time="0.030000" attr="value 1"></testcase>
  </testsuite>
  <testsuite tests="1" failures="0" time="0.021300" name="OtherTestSuiteClass">
    <properties>
      <property name="prop" value="value 1"></property>
    </properties>
    <testcase name="test_something" time="0.021300" attr="value 1"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag custom_tag=/testcase/..//property[@name=\'prop\'] ./junit.xml
{{< /code-block >}}

**注:** 名前は引用符で囲む必要があります。Bash では引用符をバックスラッシュでエスケープする必要があり、例えば `[@name='prop']` は `[@name=\'prop\']` と入力します。
{{% /tab %}}

{{< /tabs >}}

<div class="alert alert-danger">
  Git for Windows の bash を使用する場合は、<strong>MSYS_NO_PATHCONV=1</strong> 環境変数を定義します。
  そうしないと、<strong>/</strong> で始まる引数はすべて Windows パスに展開されます。
</div>

## プロパティ要素を介したメタデータの提供{#providing-metadata-through-property-elements}

特定のテストに追加のタグを付ける別の方法として、`<testsuite>` または `<testcase>` 要素内に `<property name="dd_tags[key]" value="value">` 要素を含めることもできます。これらのタグを `<testcase>` 要素に追加すると、その要素のテストスパンに保存されます。`<testsuite>` 要素にタグを追加すると、そのスイートのすべてのテストスパンにタグが保存されます。

処理対象にするには、`<property>` 要素の `name` 属性を `dd_tags[key]` の形式にする必要があります。ここで `key` は追加するカスタムタグの名前です。その他のプロパティは無視されます。

**例**: `<testcase>` 要素へのタグの追加

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.010000">
      <properties>
        <property name="dd_tags[custom_tag]" value="some value"></property>
        <property name="dd_tags[runtime.name]" value="CPython"></property>
      </properties>
    </testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

**例**: `<testsuite>` 要素へのタグの追加

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <properties>
      <property name="dd_tags[custom_tag]" value="some value"></property>
      <property name="dd_tags[runtime.name]" value="CPython"></property>
    </properties>
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.010000"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

Datadog に送信する値は文字列であるため、ファセットは辞書順で表示されます。文字列の代わりに整数を送信するには、`--measures` フラグと `DD_MEASURES` 環境変数を使用します。


## コードカバレッジの報告{#reporting-code-coverage}

<div class="alert alert-warning">
この Test Optimization 機能はレガシーです。代わりに、新しい専用の <a href="https://docs.datadoghq.com/code_coverage/">Code Coverage</a> 製品を使用します。
</div>

`--report-measures` オプションを使用して `test.code_coverage.lines_pct` メジャーを設定することで、特定の JUnit レポートのコードカバレッジを報告できます: 

```shell
datadog-ci junit upload --service my-api-service --report-measures test.code_coverage.lines_pct:82 unit-tests/junit-reports e2e-tests/single-report.xml
```

詳細については、[Code Coverage][16] を参照します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://junit.org/junit5/
[2]: https://docs.datadoghq.com/ja/continuous_integration/tests/#setup
[3]: https://www.npmjs.com/package/@datadog/datadog-ci
[4]: https://github.com/DataDog/datadog-ci/releases
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: /ja/logs/
[7]: /ja/getting_started/tagging/unified_service_tagging
[8]: /ja/getting_started/site/
[9]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
[10]: https://docs.datadoghq.com/ja/integrations/github/
[11]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-file-location
[12]: https://docs.github.com/developers/apps/getting-started-with-apps/about-apps
[13]: https://app.datadoghq.com/integrations/github/
[14]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-syntax
[15]: https://www.w3schools.com/xml/xpath_syntax.asp
[16]: /ja/continuous_integration/tests/code_coverage/?tab=junitreportuploads