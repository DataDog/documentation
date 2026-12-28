---
aliases:
- /ja/continuous_integration/intelligent_test_runner/java/
- /ja/continuous_integration/intelligent_test_runner/setup/java/
- /ja/intelligent_test_runner/setup/java
- /ja/tests/test_impact_analysis/setup/java/
code_lang: java
code_lang_weight: 10
further_reading:
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスを調査する
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
title: Java 向け Test Impact Analysis
type: multi-code-lang
---
## 互換性 {#compatibility}

Test Impact Analysis は `dd-java-agent >= 1.27.0` でサポートされています。

以下のテストフレームワークがサポートされています。
- JUnit 4.10 以上および 5.3 以上
- TestNG >= 6.4
- Spock 2.0 以上
- Cucumber 5.4.0 以上
- Karate 1.2.0 以上
- Scalatest 3.0.8 以上

## セットアップ {#setup}

### テスト最適化 {#test-optimization}

Test Impact Analysis をセットアップする前に、[Test Optimization for Java][1] をセットアップします。Agent を通じてデータを報告する場合は、v6.40 以降または v7.40 以降を使用します。

{{% ci-itr-activation-instructions %}}

## Test Impact Analysis を有効にしてテストを実行する {#run-tests-with-test-impact-analysis-enabled}

セットアップが完了したら、通常どおりテストを実行します。

{{< tabs >}}
{{% tab "Gradle" %}}

{{< code-block lang="shell" >}}
DD_CIVISIBILITY_ENABLED=true \
DD_ENV=ci \
DD_SERVICE=my-java-app \
GRADLE_OPTS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar \
./gradlew clean test
{{< /code-block >}}

{{% /tab %}}
{{% tab "Maven" %}}

{{< code-block lang="shell" >}}
DD_CIVISIBILITY_ENABLED=true \
DD_ENV=ci \
DD_SERVICE=my-java-app \
MAVEN_OPTS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar \
mvn clean verify
{{< /code-block >}}

{{% /tab %}}
{{% tab "その他" %}}

{{< code-block lang="shell" >}}
DD_CIVISIBILITY_ENABLED=true \
DD_ENV=ci \
DD_SERVICE=my-java-app \
JAVA_TOOL_OPTIONS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar \
// run your tests
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 特定のテストのスキップを無効にする {#disabling-skipping-for-specific-tests}

Test Impact Analysis の動作を上書きし、特定のテストがスキップされないようにすることができます。これらのテストは、スキップ不可のテストと呼ばれます。

### なぜテストをスキップ不可にするのか{#why-make-tests-unskippable}

Test Impact Analysis は、コードカバレッジデータを使用して、テストをスキップするかどうかを判断します。場合によっては、このデータだけでは判断を下すのに十分でないことがあります。

例を以下に示します。

- テキストファイルからデータを読み取るテスト
- テスト対象のコード外の API (アプリケーションプログラミングインターフェース) (リモート REST (Representational State Transfer) API など) とやり取りするテスト
- テストをスキップ不可に指定すると、カバレッジデータに関係なく Test Impact Analysis がそれらのテストを実行します。

### 互換性 {#compatibility-1}

スキップ不可のテストは、以下のバージョンおよびテストフレームワークでサポートされています。

- JUnit 4.10 以上および 5.3 以上
- TestNG >= 6.4
- Spock 2.2 以上
- Cucumber 5.4.0 以上
- Scalatest 3.0.8 以上

### テストをスキップ不可としてマークする {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "JUnit 5" %}}

#### 個別のテストケース {#individual-test-case}

テストケースをスキップ不可としてマークするには、値 `datadog_itr_unskippable` を持つ JUnit `Tag` をテストケースに追加します。

```java
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Tags;
import org.junit.jupiter.api.Test;

public class MyTestSuite {

  @Test
  @Tags({@Tag("datadog_itr_unskippable")})
  public void myTest() {
    // ...
  }
}
```

#### テストスイート {#test-suite}

テストスイートをスキップ不可としてマークするには、値 `datadog_itr_unskippable` を持つ JUnit `Tag` をテストスイートに追加します。

スイートがスキップ不可としてマークされている場合、Test Impact Analysis はそのスイート内のどのテストケースもスキップできません。

```java
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Tags;
import org.junit.jupiter.api.Test;

@Tags({@Tag("datadog_itr_unskippable")})
public class MyTestSuite {

  @Test
  public void myTest() {
    // ...
  }
}
```

{{% /tab %}}
{{% tab "JUnit 4" %}}

#### 個別のテストケース {#individual-test-case-1}

テストケースをスキップ不可としてマークするには、値 `datadog_itr_unskippable` を持つ JUnit `Category` をテストケースに追加します。
すべてのテストケースやテストスイートに対して `datadog_itr_unskippable` を作成する必要はなく、プロジェクト全体で 1 つのカテゴリがあれば十分です。

```java
import org.junit.Test;
import org.junit.experimental.categories.Category;

public class MyTestSuite {

  @Category(datadog_itr_unskippable.class)
  @Test
  public void myTest() {
    // ...
  }

  public interface datadog_itr_unskippable {}
}
```

#### テストスイート {#test-suite-1}

テストスイートをスキップ不可としてマークするには、値 `datadog_itr_unskippable` を持つ JUnit `Tag` をテストスイートに追加します。
すべてのテストケースやテストスイートに対して `datadog_itr_unskippable` を作成する必要はなく、プロジェクト全体で 1 つのカテゴリがあれば十分です。

スイートがスキップ不可としてマークされている場合、Test Impact Analysis はそのスイート内のどのテストケースもスキップできません。

```java
import org.junit.Test;
import org.junit.experimental.categories.Category;

@Category(MyTestSuite.datadog_itr_unskippable.class)
public class MyTestSuite {

  @Test
  public void myTest() {
    // ...
  }

  public interface datadog_itr_unskippable {}
}
```

{{% /tab %}}
{{% tab "TestNG" %}}

#### 個別のテストケース {#individual-test-case-2}

テストケースをスキップ不可としてマークするには、値 `datadog_itr_unskippable` を持つグループをテストケースに追加します。

```java
import org.testng.annotations.Test;

public class MyTestSuite {

  @Test(groups = "datadog_itr_unskippable")
  public void myTest() {
    // ...
  }
}
```

#### テストスイート {#test-suite-2}

テストスイートをスキップ不可としてマークするには、値 `datadog_itr_unskippable` を持つグループをテストスイートに追加します。

スイートがスキップ不可としてマークされている場合、Test Impact Analysis はそのスイート内のどのテストケースもスキップできません。

```java
import org.testng.annotations.Test;

@Test(groups = "datadog_itr_unskippable")
public class MyTestSuite {

  @Test
  public void myTest() {
    // ...
  }
}
```

{{% /tab %}}
{{% tab "Spock" %}}

#### 個別のテストケース {#individual-test-case-3}

テストケースをスキップ不可としてマークするには、値 `datadog_itr_unskippable` を持つ `spock.lang.Tag` をテストケースに追加します。

```java
import spock.lang.Specification
import spock.lang.Tag

class MyTestSuite extends Specification {

  @Tag("datadog_itr_unskippable")
  def myTest() {
    // ...
  }
}
```

#### テストスイート {#test-suite-3}

テストスイートをスキップ不可としてマークするには、値 `datadog_itr_unskippable` を持つ `spock.lang.Tag` をテストスイートに追加します。

スイートがスキップ不可としてマークされている場合、Test Impact Analysis はそのスイート内のどのテストケースもスキップできません。

```java
import spock.lang.Specification
import spock.lang.Tag

@Tag("datadog_itr_unskippable")
class MyTestSuite extends Specification {

  def myTest() {
    // ...
  }
}
```

{{% /tab %}}
{{% tab "Cucumber" %}}

#### 個別のシナリオ {#individual-scenario}

Gherkin シナリオをスキップ不可としてマークするには、`datadog_itr_unskippable` タグを追加します。

```gherkin
Feature: My Feature

  @datadog_itr_unskippable
  Scenario: My Scenario
    # ...
```

#### フィーチャー {#feature}

Gherkin フィーチャーをスキップ不可としてマークするには、`datadog_itr_unskippable` タグを追加します。

フィーチャーがスキップ不可としてマークされている場合、そのフィーチャーのどのシナリオも Test Impact Analysis によってスキップされることはありません。

```gherkin
@datadog_itr_unskippable
Feature: My Feature

  Scenario: My Scenario
    # ...
```

{{% /tab %}}
{{% tab "ScalaTest" %}}

値 `datadog_itr_unskippable` を持つ `Tag` を作成し、それを使用してテストケースにタグを付けます: 

```scala
import org.scalatest.Tag
import org.scalatest.flatspec.AnyFlatSpec

object ItrUnskippableTag extends Tag("datadog_itr_unskippable")

class MyTestSuite extends AnyFlatSpec {
  "myTest" should "assert something" taggedAs ItrUnskippableTag in {
    // ...
  }
}
```

{{% /tab %}}
{{< /tabs >}}


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/tests/java
[2]: https://www.jacoco.org/jacoco/