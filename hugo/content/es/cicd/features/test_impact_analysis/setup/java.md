---
aliases:
- /es/continuous_integration/intelligent_test_runner/java/
- /es/continuous_integration/intelligent_test_runner/setup/java/
- /es/intelligent_test_runner/setup/java
- /es/tests/test_impact_analysis/setup/java/
code_lang: java
code_lang_weight: 10
further_reading:
- link: /continuous_integration/tests
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /continuous_integration/troubleshooting/
  tag: Documentación
  text: Solución de problemas de CI Visibility
title: Test Impact Analysis para Java
type: multi-code-lang
---
## Compatibilidad {#compatibility}

Test Impact Analysis se admite en `dd-java-agent >= 1.27.0`.

Se admiten los siguientes marcos de trabajo de pruebas:
- JUnit >= 4.10 y >= 5.3
- TestNG >= 6.4
- Spock >= 2.0
- Cucumber >= 5.4.0
- Karate >= 1.2.0
- Scalatest >= 3.0.8

## Configuración {#setup}

### Test Optimization {#test-optimization}

Antes de configurar Test Impact Analysis, configure [Test Optimization para Java][1]. Si está reportando datos a través del Agent, utilice la versión 6.40 y posteriores o la versión 7.40 y posteriores.

{{% ci-itr-activation-instructions %}}

## Ejecute pruebas con Test Impact Analysis habilitado {#run-tests-with-test-impact-analysis-enabled}

Después de completar la configuración, ejecute sus pruebas como de costumbre:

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
{{% tab "Otro" %}}

{{< code-block lang="shell" >}}
DD_CIVISIBILITY_ENABLED=true \
DD_ENV=ci \
DD_SERVICE=my-java-app \
JAVA_TOOL_OPTIONS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar \
// run your tests
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Deshabilitar la omisión de pruebas específicas {#disabling-skipping-for-specific-tests}

Puede anular el comportamiento de Test Impact Analysis y evitar que se omitan pruebas específicas. Estas pruebas se denominan pruebas no omitibles.

### ¿Por qué marcar las pruebas como no omitibles? {#why-make-tests-unskippable}

Test Impact Analysis utiliza datos de cobertura de código para determinar si las pruebas deben omitirse o no. En algunos casos, estos datos pueden no ser suficientes para determinarlo.

Algunos ejemplos son:

- Pruebas que leen datos de archivos de texto
- Pruebas que interactúan con APIs fuera del código que se está probando (como APIs REST remotas)
- Marcar las pruebas como no omitibles garantiza que Test Impact Analysis las ejecute independientemente de los datos de cobertura.

### Compatibilidad {#compatibility-1}

Las pruebas no omitibles son compatibles con las siguientes versiones y marcos de trabajo de prueba:

- JUnit >= 4.10 y >= 5.3
- TestNG >= 6.4
- Spock >= 2.2
- Cucumber >= 5.4.0
- Scalatest >= 3.0.8

### Marcar pruebas como no omitibles {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "JUnit 5" %}}

#### Caso de prueba individual {#individual-test-case}

Agregue una `Tag` de JUnit con el valor `datadog_itr_unskippable` a su caso de prueba para marcarlo como no omitible.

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

#### Conjunto de pruebas {#test-suite}

Agregue una `Tag` de JUnit con el valor `datadog_itr_unskippable` a su conjunto de pruebas para marcarlo como no omitible.

Si un conjunto de pruebas está marcado como no omitible, Test Impact Analysis no puede omitir ninguno de sus casos de prueba.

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

#### Caso de prueba individual {#individual-test-case-1}

Agregue una `Category` de JUnit con el valor `datadog_itr_unskippable` a su caso de prueba para marcarlo como no omitible.
No tiene que crear la `datadog_itr_unskippable` para cada caso de prueba o conjunto de pruebas; una categoría es suficiente para todo el proyecto.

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

#### Conjunto de pruebas {#test-suite-1}

Agregue una `Tag` de JUnit con el valor `datadog_itr_unskippable` a su conjunto de pruebas para marcarlo como no omitible.
No tiene que crear la `datadog_itr_unskippable` para cada caso de prueba o conjunto de pruebas; una categoría es suficiente para todo el proyecto.

Si un conjunto de pruebas está marcado como no omitible, Test Impact Analysis no puede omitir ninguno de sus casos de prueba.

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

#### Caso de prueba individual {#individual-test-case-2}

Agregue un grupo con el valor `datadog_itr_unskippable` a su caso de prueba para marcarlo como no omitible.

```java
import org.testng.annotations.Test;

public class MyTestSuite {

  @Test(groups = "datadog_itr_unskippable")
  public void myTest() {
    // ...
  }
}
```

#### Conjunto de pruebas {#test-suite-2}

Agregue un grupo con el valor `datadog_itr_unskippable` a su conjunto de pruebas para marcarlo como no omitible.

Si un conjunto de pruebas está marcado como no omitible, Test Impact Analysis no puede omitir ninguno de sus casos de prueba.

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

#### Caso de prueba individual {#individual-test-case-3}

Agregue un `spock.lang.Tag` con el valor `datadog_itr_unskippable` a su caso de prueba para marcarlo como no omitible.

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

#### Conjunto de pruebas {#test-suite-3}

Agregue un `spock.lang.Tag` con el valor `datadog_itr_unskippable` a su conjunto de pruebas para marcarlo como no omitible.

Si un conjunto de pruebas está marcado como no omitible, Test Impact Analysis no puede omitir ninguno de sus casos de prueba.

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

#### Escenario individual {#individual-scenario}

Agregue la etiqueta `datadog_itr_unskippable` a su escenario de Gherkin para marcarlo como no omitible.

```gherkin
Feature: My Feature

  @datadog_itr_unskippable
  Scenario: My Scenario
    # ...
```

#### Característica {#feature}

Agregue la etiqueta `datadog_itr_unskippable` a su característica de Gherkin para marcarla como no omitible.

Si una característica está marcada como no omitible, Test Impact Analysis no puede omitir ninguno de sus escenarios.

```gherkin
@datadog_itr_unskippable
Feature: My Feature

  Scenario: My Scenario
    # ...
```

{{% /tab %}}
{{% tab "ScalaTest" %}}

Cree un `Tag` con el valor `datadog_itr_unskippable` y etiquete su caso de prueba con él:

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


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/continuous_integration/tests/java
[2]: https://www.jacoco.org/jacoco/