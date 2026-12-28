---
aliases:
- /fr/continuous_integration/intelligent_test_runner/java/
- /fr/continuous_integration/intelligent_test_runner/setup/java/
- /fr/intelligent_test_runner/setup/java
- /fr/tests/test_impact_analysis/setup/java/
code_lang: java
code_lang_weight: 10
further_reading:
- link: /continuous_integration/tests
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /continuous_integration/troubleshooting/
  tag: Documentation
  text: Dépannage de CI Visibility
title: Test Impact Analysis pour Java
type: multi-code-lang
---
## Compatibilité {#compatibility}

Test Impact Analysis est pris en charge dans `dd-java-agent >= 1.27.0`.

Les frameworks de test suivants sont pris en charge :
- JUnit >= 4.10 et >= 5.3
- TestNG >= 6.4
- Spock >= 2.0
- Cucumber >= 5.4.0
- Karate >= 1.2.0
- Scalatest >= 3.0.8

## Configuration {#setup}

### Test Optimization {#test-optimization}

Avant de configurer Test Impact Analysis, configurez [Test Optimization for Java][1]. Si vous transmettez des données via l'Agent, utilisez la v6.40 ou une version ultérieure, ou la v7.40 ou une version ultérieure.

{{% ci-itr-activation-instructions %}}

## Exécuter les tests avec Test Impact Analysis activé {#run-tests-with-test-impact-analysis-enabled}

Une fois la configuration terminée, exécutez vos tests comme vous le faites habituellement :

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
{{% tab "Other" %}}

{{< code-block lang="shell" >}}
DD_CIVISIBILITY_ENABLED=true \
DD_ENV=ci \
DD_SERVICE=my-java-app \
JAVA_TOOL_OPTIONS=-javaagent:$DD_TRACER_FOLDER/dd-java-agent.jar \
// run your tests
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Désactivation de l'omission pour des tests spécifiques {#disabling-skipping-for-specific-tests}

Vous pouvez modifier le comportement de Test Impact Analysis et empêcher que certains tests soient omis. Ces tests sont appelés tests non omissibles.

### Pourquoi rendre des tests non omissibles ? {#why-make-tests-unskippable}

Test Impact Analysis utilise les données de couverture du code pour déterminer si les tests doivent être omis ou non. Dans certains cas, ces données peuvent ne pas suffire à le déterminer.

Voici quelques exemples de workflows disponibles :

- Tests qui lisent des données à partir de fichiers texte
- Tests qui interagissent avec des API en dehors du code testé (telles que des API REST distantes)
- Désigner des tests comme non omissibles garantit que Test Impact Analysis les exécute indépendamment des données de couverture.

### Compatibilité {#compatibility-1}

Les tests non omissibles sont pris en charge dans les versions et frameworks de test suivants :

- JUnit >= 4.10 et >= 5.3
- TestNG >= 6.4
- Spock >= 2.2
- Cucumber >= 5.4.0
- Scalatest >= 3.0.8

### Marquer des tests comme non omissibles {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "JUnit 5" %}}

#### Cas de test individuel {#individual-test-case}

Ajoutez une `Tag` JUnit avec la valeur `datadog_itr_unskippable` à votre cas de test pour le marquer comme non omissible.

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

#### Collection de tests ;{#test-suite}

Ajoutez une `Tag` JUnit avec la valeur `datadog_itr_unskippable` à votre collection de tests pour la marquer comme non omissible.

Si une collection de tests est marquée comme non omissible, aucun de ses cas de test ne peut être omis par Test Impact Analysis.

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

#### Cas de test individuel {#individual-test-case-1}

Ajoutez une `Category` JUnit avec la valeur `datadog_itr_unskippable` à votre cas de test pour le marquer comme non omissible.
Vous n'avez pas besoin de créer la `datadog_itr_unskippable` pour chaque cas de test ou collection de tests ; une catégorie suffit pour l'ensemble du projet.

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

#### Collection de tests {#test-suite-1}

Ajoutez une `Tag` JUnit avec la valeur `datadog_itr_unskippable` à votre collection de tests pour la marquer comme non omissible.
Vous n'avez pas besoin de créer la `datadog_itr_unskippable` pour chaque cas de test ou collection de tests ; une catégorie suffit pour l'ensemble du projet.

Si une collection de tests est marquée comme non omissible, aucun de ses cas de test ne peut être omis par Test Impact Analysis.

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

#### Cas de test individuel {#individual-test-case-2}

Ajoutez un groupe avec la valeur `datadog_itr_unskippable` à votre cas de test pour le marquer comme non omissible.

```java
import org.testng.annotations.Test;

public class MyTestSuite {

  @Test(groups = "datadog_itr_unskippable")
  public void myTest() {
    // ...
  }
}
```

#### Collection de tests {#test-suite-2}

Ajoutez un groupe avec la valeur `datadog_itr_unskippable` à votre collection de tests pour la marquer comme non omissible.

Si une collection de tests est marquée comme non omissible, aucun de ses cas de test ne peut être omis par Test Impact Analysis.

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

#### Cas de test individuel {#individual-test-case-3}

Ajoutez un `spock.lang.Tag` avec la valeur `datadog_itr_unskippable` à votre cas de test pour le marquer comme non omissible.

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

#### Collection de tests {#test-suite-3}

Ajoutez un `spock.lang.Tag` avec la valeur `datadog_itr_unskippable` à votre collection de tests pour la marquer comme non omissible.

Si une collection de tests est marquée comme non omissible, aucun de ses cas de test ne peut être omis par Test Impact Analysis.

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

#### Scénario individuel {#individual-scenario}

Ajoutez le tag `datadog_itr_unskippable` à votre scénario Gherkin pour le marquer comme non omissible.

```gherkin
Feature: My Feature

  @datadog_itr_unskippable
  Scenario: My Scenario
    # ...
```

#### Feature {#feature}

Ajoutez le tag `datadog_itr_unskippable` à votre feature Gherkin pour la marquer comme non omissible.

Si une feature est marquée comme non omissible, aucun de ses scénarios ne peut être omis par Test Impact Analysis.

```gherkin
@datadog_itr_unskippable
Feature: My Feature

  Scenario: My Scenario
    # ...
```

{{% /tab %}}
{{% tab "ScalaTest" %}}

Créez un `Tag` avec la valeur `datadog_itr_unskippable` et taguez votre cas de test avec celui-ci :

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


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/continuous_integration/tests/java
[2]: https://www.jacoco.org/jacoco/