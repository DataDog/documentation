---
aliases:
- /ja/continuous_integration/setup_tests/java
- /ja/continuous_integration/tests/java
- /ja/continuous_integration/tests/setup/java
- /ja/tests/setup/java/
code_lang: java
code_lang_weight: 20
further_reading:
- link: /tests/containers/
  tag: ドキュメント
  text: コンテナ内のテストに対する環境変数の転送
- link: /tests/explorer
  tag: ドキュメント
  text: テスト結果とパフォーマンスの調査
- link: /tests/flaky_test_management/early_flake_detection
  tag: ドキュメント
  text: Early Flake Detection によるテストの不安定性の検出
- link: /tests/flaky_test_management/auto_test_retries
  tag: ドキュメント
  text: Auto Test Retries による失敗したテストケースの再試行
- link: /tests/correlate_logs_and_tests
  tag: ドキュメント
  text: ログとテストトレースの関連付け
- link: /tests/troubleshooting/
  tag: ドキュメント
  text: Test Optimization のトラブルシューティング
title: Java テスト
type: multi-code-lang
---
## 互換性 {#compatibility}

サポートされているテストフレームワーク: 

| テストフレームワーク | バージョン |
|---|---|
| JUnit 4 | >= 4.10 |
| JUnit 5 | >= 5.3 |
| TestNG | >= 6.4 |
| Spock | >= 2.0 |
| Cucumber | >= 5.4.0 |
| Karate | >= 1.0.0 |
| Scalatest | >= 3.0.8 |
| Scala MUnit | >= 0.7.28 |
| Scala Weaver | >= 0.8.4 (SBT をビルドシステムとして使用する場合のみ) |

お使いのテストフレームワークがサポートされていない場合は、[Manual Testing API][1] を使用してテストをインストルメント化することもできます。

サポートされているビルドシステム: 

| ビルドシステム | バージョン |
|---|---|
| Gradle | >= 2.0 |
| Maven | >= 3.2.1 |
| Bazel | >= 1.2.0 |

<div class="alert alert-info">Bazel を使用して Java テストを実行する場合は、Datadog の <a href="/tests/setup/bazel/java/">Java テスト用 Bazel ルール</a>を使用します。</div>

Ant や SBT などの他のビルドシステムもサポートされていますが、以下の制限があります。
- 自動カバレッジ構成およびレポートはサポートされていません。
- マルチモジュールプロジェクトをビルドする場合、各モジュールは個別のトレースとしてレポートされます。

### Android {#android}

JVM 上で実行される Android テストはサポートされています。Espresso テスト、Compose UI テスト、一部のユニットテストなど、Android API に依存するテストは、[Robolectric][11] フレームワークを使用する場合にのみサポートされます。

エミュレーターや物理デバイスを必要とするテストはサポートされていません。

## セットアップ {#setup}

[Datadog サイト][2] の対話型セットアップ手順、または以下の手順に従うことができます。

Datadog Java Tracer の設定は、ご利用の CI プロバイダーによって異なります。

{{< tabs >}}
{{% tab "自動インスツルメンテーションをサポートする CI プロバイダー" %}}
{{% ci-autoinstrumentation %}}
{{% /tab %}}

{{% tab "その他のクラウド CI プロバイダー" %}}
{{% ci-agentless %}}
{{% /tab %}}

{{% tab "オンプレミス CI プロバイダー" %}}
{{% ci-agent %}}
{{% /tab %}}
{{< /tabs >}}

### SDK のダウンロード {#downloading-sdk}

SDK は、サーバーごとに 1 回ダウンロードするだけで済みます。

SDK がすでにサーバー上にある場合は、そのままテストの実行に進むことができます。

ダウンロードしたトレーサー JAR を保存するフォルダーへのパスを指定して、`DD_TRACER_FOLDER` 変数を宣言します。

{{< code-block lang="shell" >}}
export DD_TRACER_FOLDER=... // e.g. ~/.datadog
{{< /code-block >}}

以下のコマンドを実行して、SDK JAR を指定したフォルダーにダウンロードします。

{{< code-block lang="shell" >}}
wget -O $DD_TRACER_FOLDER/dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
{{< /code-block >}}

`java -jar $DD_TRACER_FOLDER/dd-java-agent.jar` コマンドを実行して、SDK のバージョンを確認できます。

### テストの実行 {#running-your-tests}

テストプロセスを開始する前に、これらの変数を設定します。並列テストランナーの場合は、親プロセスに設定して、すべてのワーカーがそれらを継承するようにします。

まず、ビルドツールに必要な以下の環境変数を設定します: 

{{< tabs >}}
{{% tab "Maven" %}}

`DD_TRACER_FOLDER` (必須)
: ダウンロードした Java Tracer が配置されているフォルダーへのパス。

`MAVEN_OPTS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar`(必須)
: Maven ビルドプロセスに SDK を注入します。

{{% /tab %}}
{{% tab "Gradle" %}}

`DD_TRACER_FOLDER` (必須)
: ダウンロードした Java Tracer が配置されているフォルダーへのパス。

`GRADLE_OPTS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar`(必須)
: Gradle ランチャープロセスに SDK を注入します。

{{% /tab %}}
{{% tab "SBT" %}}

`DD_TRACER_FOLDER` (必須)
: ダウンロードした Java Tracer が配置されているフォルダーへのパス。

`SBT_OPTS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar`(必須)
: テストを実行する JVM に SDK を注入します。

{{% /tab %}}
{{% tab "その他" %}}

`DD_TRACER_FOLDER` (必須)
: ダウンロードした Java Tracer が配置されているフォルダーへのパス。

`JAVA_TOOL_OPTIONS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar`(必須)
: テストを実行する JVM に SDK を注入します。

{{% /tab %}}
{{< /tabs >}}

次に、SDK とそのレポート方法を設定するために、以下の共通環境変数を設定します: 

`DD_CIVISIBILITY_ENABLED=true` (必須)
: Test Optimization を有効にします。<br/>
**デフォルト**: `false`

`DD_ENV` (任意)
: テストを実行している環境の名前です。<br/>
**デフォルト**: `(empty)`<br/>
**例**: `local`, `ci`

`DD_SERVICE` (任意)
: テスト対象のサービスまたはライブラリの名前です。<br/>
**デフォルト**: `unnamed-java-app`

`DD_CIVISIBILITY_AGENTLESS_ENABLED=true` (Agentless モードで必須)
: Agentless モードを有効にして、テスト結果を Datadog に直接送信します。<br/>
**デフォルト**: `false`

`DD_API_KEY` (Agentless モードで必須)
: テスト結果のアップロードの認証に使用する Datadog API キーです。この変数は Agentless モードを有効にしません。<br/>
**デフォルト**: `(empty)`

`DD_SITE` (Agentless モードでは任意)
: テスト結果のアップロード先となる [Datadog サイト][4] です。US1 以外のサイトを使用する場合にこの設定を行います。<br/>
**デフォルト**: `datadoghq.com`

`DD_TRACE_AGENT_URL` (Datadog Agent を使用する場合のみ)
: トレース収集用の Datadog Agent の URL です。形式は `http://hostname:port` です。<br/>
**デフォルト**: `http://localhost:8126`

`DD_TEST_SESSION_NAME` (任意)
: `unit-tests`、`integration-tests`、`smoke-tests` などのテストのグループを識別します。<br/>
**デフォルト**: CI ジョブ名とテストコマンド。CI ジョブ名を取得できない場合はテストコマンド。<br/>
**例**: `unit-tests`、`integration-tests`、`smoke-tests`

通常どおりテストを実行します (例: `mvn test`、`mvn verify`、`./gradlew clean test`、`sbt test`)。

## 設定{#configuration}

デフォルトの設定値は、ほとんどの場合において適切に機能します。

ただし、SDKの動作をカスタマイズするには、[Datadog SDK configuration][3] オプションを使用できます。

### Git メタデータの収集 {#collecting-git-metadata}

{{% ci-git-metadata %}}

## 拡張機能 {#extensions}

SDK は、その機能をプログラムで拡張するために使用できる一連の API を公開しています。

### テストへのカスタムタグの追加 {#adding-custom-tags-to-tests}

{{< tabs >}}
{{% tab "OpenTelemetry API" %}}

カスタムタグを追加するには、[opentelemetry-api][1] ライブラリをコンパイル時の依存関係として含め、`dd.trace.otel.enabled` (システムプロパティ) または `DD_TRACE_OTEL_ENABLED` (環境変数) を `true` に設定します。

その後、アクティブなスパンを使用してテストにカスタムタグを追加できます: 

```java
import io.opentelemetry.api.trace.Span;

// ...
// inside your test
Span span = Span.current();
span.setAttribute("test_owner", "my_team");
// test continues normally
// ...
```

タグの追加に関する詳細については、Java カスタムインスツルメンテーションドキュメントの [Adding Tags][2] セクションを参照します。

[1]: https://mvnrepository.com/artifact/io.opentelemetry/opentelemetry-api
[2]: /ja/tracing/trace_collection/custom_instrumentation/java?tab=locally#adding-tags

{{% /tab %}}
{{% tab "OpenTracing API" %}}

カスタムタグを追加するには、[opentracing-util][1] ライブラリをコンパイル時の依存関係としてプロジェクトに含めます。

その後、アクティブなスパンを使用してテストにカスタムタグを追加できます: 

```java
import io.opentracing.Span;
import io.opentracing.util.GlobalTracer;

// ...
// inside your test
final Span span = GlobalTracer.get().activeSpan();
if (span != null) {
  span.setTag("test_owner", "my_team");
}
// test continues normally
// ...
```

これらのタグのフィルターや `group by` フィールドを作成するには、まずファセットを作成する必要があります。

タグの追加に関する詳細については、Java カスタムインスツルメンテーションドキュメントの [Adding Tags][2] セクションを参照します。

[1]: https://mvnrepository.com/artifact/io.opentracing/opentracing-util
[2]: /ja/tracing/trace_collection/custom_instrumentation/java?tab=locally#adding-tags

{{% /tab %}}
{{< /tabs >}}

### テストにカスタムメジャーを追加する {#adding-custom-measures-to-tests}

タグと同様に、現在アクティブなスパンを使用してテストにカスタムメジャーを追加できます: 

{{< tabs >}}
{{% tab "OpenTelemetry API" %}}

```java
import io.opentelemetry.api.trace.Span;

// ...
// inside your test
Span span = Span.current();
span.setAttribute("test.memory.usage", 1e8);
// test continues normally
// ...
```

{{% /tab %}}
{{% tab "OpenTracing API" %}}

```java
import io.opentracing.Span;
import io.opentracing.util.GlobalTracer;

// ...
// inside your test
final Span span = GlobalTracer.get().activeSpan();
if (span != null) {
  span.setTag("test.memory.usage", 1e8);
}
// test continues normally
// ...
```

{{% /tab %}}
{{< /tabs >}}

カスタムメジャーの詳細については、[カスタムメジャーの追加ガイド][6] を参照します。

### 手動テスト API の使用 {#using-manual-testing-api}

サポートされているテストフレームワークのいずれかを使用している場合、Java トレーサーは自動的にテストをインスツルメントし、結果を Datadog バックエンドに送信します。

サポートされていないフレームワークやアドホックなテストソリューションを使用している場合は、テスト結果をバックエンドに報告する手動テスト API を利用できます。

手動テスト API を使用するには、[`dd-trace-api`][7] ライブラリをコンパイル時の依存関係としてプロジェクトに追加します。

#### ドメインモデル {#domain-model}

API は、テストセッション、テストモジュール、テストスイート、テストという 4 つの概念に基づいています。

##### テストセッション {#test-session}

テストセッションはプロジェクトビルドを表し、通常はユーザーまたは CI スクリプトによって発行されたテストコマンドの実行に対応します。

テストセッションを開始するには、`datadog.trace.api.civisibility.CIVisibility#startSession` を呼び出し、プロジェクト名と使用したテストフレームワークの名前を渡します。

すべてのテストが終了したら、`datadog.trace.api.civisibility.DDTestSession#end` を呼び出して、残りのすべてのテスト結果をライブラリからバックエンドに強制的に送信します。

##### テストモジュール {#test-module}

テストモジュールはプロジェクトビルド内のより小さな作業単位を表し、通常はプロジェクトモジュールに対応します。たとえば、Maven サブモジュールや Gradle サブプロジェクトなどです。

テストモードを開始するには、`datadog.trace.api.civisibility.DDTestSession#testModuleStart` を呼び出し、モジュール名を渡します。

モジュールのビルドとテストが終了したら、`datadog.trace.api.civisibility.DDTestModule#end` を呼び出します。

##### テストスイート {#test-suite}

テストスイートは、共通の機能を持つ一連のテストで構成されます。
これらは共通の初期化と終了処理を共有でき、一部の変数を共有することも可能です。
通常、1 つのスイートはテストケースを含む Java クラスに対応します。

`datadog.trace.api.civisibility.DDTestModule#testSuiteStart` を呼び出し、テストスイートの名前を渡すことで、テストモジュール内にテストスイートを作成します。

スイート内の関連するすべてのテストの実行が終了したら、`datadog.trace.api.civisibility.DDTestSuite#end` を呼び出します。

##### テスト {#test}

テストは、テストスイートの一部として実行される単一のテストケースを表します。
通常、これはテストロジックを含むメソッドに対応します。

`datadog.trace.api.civisibility.DDTestSuite#testStart` を呼び出し、テストの名前を渡すことで、スイート内にテストを作成します。

テストの実行が終了したら、`datadog.trace.api.civisibility.DDTest#end` を呼び出します。

#### コード例 {#code-example}

次のコードは、API の単純な使用例を示しています。

```java
package com.datadog.civisibility.example;

import datadog.trace.api.civisibility.CIVisibility;
import datadog.trace.api.civisibility.DDTest;
import datadog.trace.api.civisibility.DDTestModule;
import datadog.trace.api.civisibility.DDTestSession;
import datadog.trace.api.civisibility.DDTestSuite;
import java.lang.reflect.Method;

// the null arguments in the calls below are optional startTime/endTime values:
// when they are not specified, current time is used
public class ManualTest {
    public static void main(String[] args) throws Exception {
        DDTestSession testSession = CIVisibility.startSession("my-project-name", "my-test-framework", null);
        testSession.setTag("my-tag", "additional-session-metadata");
        try {
            runTestModule(testSession);
        } finally {
            testSession.end(null);
        }
    }

    private static void runTestModule(DDTestSession testSession) throws Exception {
        DDTestModule testModule = testSession.testModuleStart("my-module", null);
        testModule.setTag("my-module-tag", "additional-module-metadata");
        try {
            runFirstTestSuite(testModule);
            runSecondTestSuite(testModule);
        } finally {
            testModule.end(null);
        }
    }

    private static void runFirstTestSuite(DDTestModule testModule) throws Exception {
        DDTestSuite testSuite = testModule.testSuiteStart("my-suite", ManualTest.class, null);
        testSuite.setTag("my-suite-tag", "additional-suite-metadata");
        try {
            runTestCase(testSuite);
        } finally {
            testSuite.end(null);
        }
    }

    private static void runTestCase(DDTestSuite testSuite) throws Exception {
        Method myTestCaseMethod = ManualTest.class.getDeclaredMethod("myTestCase");
        DDTest ddTest = testSuite.testStart("myTestCase", myTestCaseMethod, null);
        ddTest.setTag("my-test-case-tag", "additional-test-case-metadata");
        ddTest.setTag("my-test-case-tag", "more-test-case-metadata");
        try {
            myTestCase();
        } catch (Exception e) {
            ddTest.setErrorInfo(e); // pass error info to mark test case as failed
        } finally {
            ddTest.end(null);
        }
    }

    private static void myTestCase() throws Exception {
        // run some test logic
    }

    private static void runSecondTestSuite(DDTestModule testModule) {
        DDTestSuite secondTestSuite = testModule.testSuiteStart("my-second-suite", ManualTest.class, null);
        secondTestSuite.setSkipReason("this test suite is skipped"); // pass skip reason to mark test suite as skipped
        secondTestSuite.end(null);
    }
}
```

すべてのテスト情報が Datadog にフラッシュされるように、最後に必ず ``datadog.trace.api.civisibility.DDTestSession#end`` を呼び出します。

## ベストプラクティス {#best-practices}

### 決定論的なテストパラメータの表現 {#deterministic-test-parameters-representation}

Test Optimization は、[テストパラメータが決定論的][8] で、テストの実行ごとに同じ値に保たれる場合に最も効果を発揮します。
テストケースにテスト実行ごとに変化するパラメータ (現在の日付、乱数、`toString()` メソッドがオーバーライドされていないクラスのインスタンスなど) が含まれていると、一部の製品機能が期待どおりに動作しない可能性があります。
たとえば、実行履歴が利用できなかったり、テストケースが不安定な動作を示していても不安定 (flaky) として分類されなかったりすることがあります。

これを修正する最善の方法は、テスト実行間でテストパラメータが同じであることを確認することです。

JUnit 5 では、値自体を変更せずに [テストパラメータの文字列表現をカスタマイズする][9] ことでも、この問題に対処できます。
これを行うには、`org.junit.jupiter.api.Named` インターフェースを使用するか、`org.junit.jupiter.params.ParameterizedTest` アノテーションの `name` パラメータを変更します: 

```java
@ParameterizedTest
@MethodSource("namedArguments")
void parameterizedTest(String s, Date d) {
   // The second parameter in this test case is non-deterministic.
   // In the argument provider method it is wrapped with Named to ensure it has a deterministic name.
}

static Stream<Arguments> namedArguments() {
    return Stream.of(
            Arguments.of(
                    "a string",
                    Named.of("current date", new Date())),
            Arguments.of(
                    "another string",
                    Named.of("a date in the future", new Date(System.currentTimeMillis() + TimeUnit.DAYS.toMillis(1))))
    );
}
```

```java
@ParameterizedTest(name = "[{index}] {0}, a random number from one to ten")
@MethodSource("randomArguments")
void anotherParameterizedTest(String s, int i) {
  // The second parameter in this test case is non-deterministic.
  // The name of the parameterized test is customized to ensure it has a deterministic name.
}

static Stream<Arguments> randomArguments() {
    return Stream.of(
            Arguments.of("a string", ThreadLocalRandom.current().nextInt(10) + 1),
            Arguments.of("another string", ThreadLocalRandom.current().nextInt(10) + 1)
    );
}
```

### テストセッション名 `DD_TEST_SESSION_NAME` {#test-session-name-dd-test-session-name}

`DD_TEST_SESSION_NAME` を使用して、テストセッションの名前と関連するテストグループを定義します。このタグの値の例は次のとおりです。

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

`DD_TEST_SESSION_NAME` が指定されていない場合、デフォルトで CI ジョブ名とテストコマンドが使用されます。CI ジョブ名が利用できない場合は、テストコマンドが使用されます。

テストセッション名は、異なるテストグループを区別しやすくするために、リポジトリ内で一意である必要があります。

#### `DD_TEST_SESSION_NAME` を使用するタイミング {#when-to-use-dd-test-session-name}

Datadog は、テストセッション間の対応関係を確立するために一連のパラメータを確認します。テストの実行に使用されるテストコマンドもその1つです。テストコマンドに一時フォルダなど、実行のたびに変化する文字列が含まれている場合、Datadog はそれらのセッションを互いに無関係なものとみなします。例: 

- `mvn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`

テストコマンドが実行ごとに異なる場合、Datadog は `DD_TEST_SESSION_NAME` の使用を推奨しています。

## トラブルシューティング {#troubleshooting}

### SDK で Test Optimization を有効にした後、Datadog にテストが表示されない {#the-tests-are-not-appearing-in-datadog-after-enabling-test-optimization-in-the-sdk}

ビルドログを確認し、SDK がビルドプロセスに注入されていることを検証します。
注入が成功していれば、`DATADOG TRACER CONFIGURATION` を含む行が表示されます。
その行がない場合は、SDK の注入と設定に使用される環境変数がビルドプロセスで利用可能であることを確認します。
よくある間違いは、あるビルドステップで変数を設定し、別のビルドステップでテストを実行することです。このアプローチでは、変数がビルドステップ間で伝播されない場合、機能しない可能性があります。

SDK の最新バージョンを使用していることを確認します。

ビルドシステムとテストフレームワークが Test Optimization でサポートされていることを確認します。[サポートされているビルドシステムとテストフレームワーク](#compatibility) のリストを参照します。

`dd.civisibility.enabled` プロパティ (または `DD_CIVISIBILITY_ENABLED` 環境変数) が SDK 引数で `true` に設定されていることを確認します。

`DD_TRACE_DEBUG` 環境変数を `true` に設定して、トレーサーのデバッグログを有効にした状態でビルドを実行します。
ビルド出力で、`DD_API_KEY` 環境変数が設定されていないなど、トレーサーの設定ミスを示すエラーがないか確認します。

### SDK をアタッチしてプロジェクトをビルドすると、テストまたはソースコードのコンパイルが失敗する {#tests-or-source-code-compilation-fails-when-building-a-project-with-the-sdk-attached}

デフォルトでは、Test Optimization はコンパイラプラグインをアタッチして Java コードのコンパイルを実行します。

このプラグインはパフォーマンスのオーバーヘッドを削減するためだけのものなので、オプションです。

ビルド構成によっては、プラグインを追加するとコンパイル処理に支障が生じる場合があります。

プラグインがビルドを妨げる場合は、`dd.civisibility.compiler.plugin.auto.configuration.enabled=false` を `-javaagent` 引数のリストに追加して無効にします
(または `DD_CIVISIBILITY_COMPILER_PLUGIN_AUTO_CONFIGURATION_ENABLED=false` 環境変数を設定します)。

### dd-javac-plugin-client アーティファクトが見つからないためビルドが失敗する {#builds-fails-because-dd-javac-plugin-client-artifact-cannot-be-found}

ビルドがカスタムアーティファクトリストレージを使用している場合や、オフラインモードで実行されている場合、ビルドに注入された Java コンパイラプラグインが利用できない可能性があります。

この場合は、`dd.civisibility.compiler.plugin.auto.configuration.enabled=false` を `-javaagent` 引数のリストに追加することで、プラグインの注入を無効にできます
(または `DD_CIVISIBILITY_COMPILER_PLUGIN_AUTO_CONFIGURATION_ENABLED` 環境変数を false に設定することでも無効にできます)。

このプラグインはパフォーマンスのオーバーヘッドを削減するためだけに使用されるため、必須ではありません。

### SDK をアタッチしてプロジェクトをビルドするとテストが失敗{#tests-fail-when-building-a-project-with-the-sdk-attached}

SDK をアタッチすると、特に JVM の内部状態やサードパーティライブラリのクラスのインスタンスに対してアサーションを実行する場合、テストが失敗することがあります。

このような場合の最善の方法はテストを更新することですが、SDK のサードパーティライブラリとのインテグレーションを無効にするという、より迅速な方法もあります。

これらのインテグレーションは、テスト対象のコードで何が起こっているかについて追加の情報を提供し、特にインテグレーションテストで HTTP リクエストやデータベース呼び出しなどを監視する際に役立ちます。
これらはデフォルトで有効になっています。

特定のインテグレーションを無効にするには、[Datadog Tracer Compatibility][10] の表で該当する設定プロパティ名を確認します。
例えば、`OkHttp3` クライアントリクエストのインテグレーションを無効にするには、`-javaagent` 引数のリストに `dd.integration.okhttp-3.enabled=false` を追加します。

すべてのインテグレーションを無効にするには、`-javaagent` 引数のリストに `dd.trace.enabled=false` を追加します(または `DD_TRACE_ENABLED=false` 環境変数を設定します)。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: #using-manual-testing-api
[2]: https://app.datadoghq.com/ci/setup/test?language=java
[3]: /ja/tracing/trace_collection/library_config/java/?tab=containers#configuration
[4]: /ja/getting_started/site/
[6]: /ja/tests/guides/add_custom_measures/?tab=java
[7]: https://mvnrepository.com/artifact/com.datadoghq/dd-trace-api
[8]: /ja/tests/#parameterized-test-configurations
[9]: https://junit.org/junit5/docs/current/user-guide/#writing-tests-parameterized-tests-display-names
[10]: /ja/tracing/trace_collection/compatibility/java#integrations
[11]: https://robolectric.org/getting-started/