---
aliases:
- /ko/continuous_integration/intelligent_test_runner/java/
- /ko/continuous_integration/intelligent_test_runner/setup/java/
- /ko/intelligent_test_runner/setup/java
- /ko/tests/test_impact_analysis/setup/java/
code_lang: java
code_lang_weight: 10
further_reading:
- link: /continuous_integration/tests
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /continuous_integration/troubleshooting/
  tag: 설명서
  text: CI Visibility 문제 해결
title: Java용 Test Impact Analysis
type: multi-code-lang
---
## 호환성 {#compatibility}

Test Impact Analysis는 `dd-java-agent >= 1.27.0`에서 지원됩니다.

다음 테스트 프레임워크가 지원됩니다:
- JUnit >= 4.10 and >= 5.3
- TestNG >= 6.4
- Spock >= 2.0
- Cucumber >= 5.4.0
- Karate >= 1.2.0
- Scalatest >= 3.0.8

## 설정 {#setup}

### Test Optimization {#test-optimization}

Test Impact Analysis를 설정하기 전에 [Java용 Test Optimization][1]을 설정합니다. Agent를 통해 데이터를 보고하는 경우 v6.40 이상 또는 v7.40 이상을 사용하세요.

{{% ci-itr-activation-instructions %}}

## Test Impact Analysis를 활성화한 상태로 테스트 실행 {#run-tests-with-test-impact-analysis-enabled}

설정이 완료되면 평소처럼 테스트를 실행합니다.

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
{{% tab "기타" %}}

{{< code-block lang="shell" >}}
DD_CIVISIBILITY_ENABLED=true \
DD_ENV=ci \
DD_SERVICE=my-java-app \
JAVA_TOOL_OPTIONS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar \
// run your tests
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 특정 테스트에 대한 건너뛰기 비활성화 {#disabling-skipping-for-specific-tests}

Test Impact Analysis 동작을 재정의하여 특정 테스트를 건너뛰지 않도록 할 수 있습니다. 이러한 테스트를 건너뛸 수 없는 테스트라고 합니다.

### 테스트를 건너뛸 수 없도록 설정하는 이유 {#why-make-tests-unskippable}

Test Impact Analysis는 코드 적용 범위 데이터를 사용하여 테스트를 건너뛸지 여부를 결정합니다. 경우에 따라 이 데이터가 이러한 결정을 내리기에 충분하지 않을 수 있습니다.

예를 들면 다음과 같습니다.

- 텍스트 파일에서 데이터를 읽는 테스트
- 테스트 중인 코드 외부의 API와 상호 작용하는 테스트(예: 원격 REST API)
- 테스트를 건너뛸 수 없도록 지정하면 Test Impact Analysis가 커버리지 데이터와 관계없이 해당 테스트를 실행합니다.

### 호환성 {#compatibility-1}

건너뛸 수 없는 테스트는 다음 버전 및 테스트 프레임워크에서 지원됩니다:

- JUnit >= 4.10 and >= 5.3
- TestNG >= 6.4
- Spock >= 2.2
- Cucumber >= 5.4.0
- Scalatest >= 3.0.8

### 테스트를 건너뛸 수 없는 것으로 표시 {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "JUnit 5" %}}

#### 개별 테스트 케이스 {#individual-test-case}

값이 `datadog_itr_unskippable`인 JUnit `Tag`을 테스트 케이스에 추가하여 건너뛸 수 없도록 표시합니다.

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

#### 테스트 모음 {#test-suite}

값이 `datadog_itr_unskippable`인 JUnit `Tag`을 테스트 모음에 추가하여 건너뛸 수 없도록 표시합니다.

테스트 모음이 건너뛸 수 없음으로 표시된 경우, Test Impact Analysis는 해당 테스트 모음의 테스트 케이스를 건너뛸 수 없습니다.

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

#### 개별 테스트 케이스 {#individual-test-case-1}

값이 `datadog_itr_unskippable`인 JUnit `Category`을 테스트 케이스에 추가하여 건너뛸 수 없도록 표시합니다.
모든 테스트 케이스나 테스트 모음에 대해 `datadog_itr_unskippable`을 생성할 필요는 없으며, 전체 프로젝트에 하나의 카테고리면 충분합니다.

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

#### 테스트 모음 {#test-suite-1}

값이 `datadog_itr_unskippable`인 JUnit `Tag`을 테스트 모음에 추가하여 건너뛸 수 없도록 표시합니다.
모든 테스트 케이스나 테스트 모음에 대해 `datadog_itr_unskippable`을 생성할 필요는 없으며, 전체 프로젝트에 하나의 카테고리면 충분합니다.

테스트 모음이 건너뛸 수 없는 것으로 표시된 경우, Test Impact Analysis는 해당 테스트 모음의 어떤 테스트 케이스도 건너뛸 수 없습니다.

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

#### 개별 테스트 케이스 {#individual-test-case-2}

테스트 케이스에 값이 `datadog_itr_unskippable`인 그룹을 추가하여 건너뛸 수 없도록 표시합니다.

```java
import org.testng.annotations.Test;

public class MyTestSuite {

  @Test(groups = "datadog_itr_unskippable")
  public void myTest() {
    // ...
  }
}
```

#### 테스트 모음 {#test-suite-2}

테스트 모음에 값이 `datadog_itr_unskippable`인 그룹을 추가하여 건너뛸 수 없도록 표시합니다.

테스트 모음이 건너뛸 수 없는 것으로 표시된 경우, Test Impact Analysis는 해당 테스트 모음의 어떤 테스트 케이스도 건너뛸 수 없습니다.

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

#### 개별 테스트 케이스 {#individual-test-case-3}

값이 `datadog_itr_unskippable`인 `spock.lang.Tag`을 테스트 케이스에 추가하여 건너뛸 수 없도록 표시합니다.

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

#### 테스트 모음 {#test-suite-3}

값이 `datadog_itr_unskippable`인 `spock.lang.Tag`을 테스트 모음에 추가하여 건너뛸 수 없도록 표시합니다.

테스트 모음이 건너뛸 수 없는 것으로 표시된 경우, Test Impact Analysis는 해당 테스트 모음의 어떤 테스트 케이스도 건너뛸 수 없습니다.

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

#### 개별 시나리오 {#individual-scenario}

Gherkin 시나리오에 `datadog_itr_unskippable` 태그를 추가하여 건너뛸 수 없도록 표시합니다.

```gherkin
Feature: My Feature

  @datadog_itr_unskippable
  Scenario: My Scenario
    # ...
```

#### 기능 {#feature}

Gherkin 기능에 `datadog_itr_unskippable` 태그를 추가하여 건너뛸 수 없도록 표시합니다.

기능이 건너뛸 수 없는 것으로 표시된 경우, Test Impact Analysis는 해당 기능의 어떤 시나리오도 건너뛸 수 없습니다.

```gherkin
@datadog_itr_unskippable
Feature: My Feature

  Scenario: My Scenario
    # ...
```

{{% /tab %}}
{{% tab "ScalaTest" %}}

값이 `datadog_itr_unskippable`인 `Tag`을 생성하고, 이를 사용하여 테스트 케이스에 태그를 지정합니다.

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


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/continuous_integration/tests/java
[2]: https://www.jacoco.org/jacoco/