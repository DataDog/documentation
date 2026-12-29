---
aliases:
- /fr/continuous_integration/intelligent_test_runner/dotnet/
- /fr/continuous_integration/intelligent_test_runner/setup/dotnet/
- /fr/intelligent_test_runner/setup/dotnet
- /fr/tests/test_impact_analysis/setup/dotnet/
code_lang: dotnet
code_lang_weight: 0
further_reading:
- link: /continuous_integration/tests
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /continuous_integration/troubleshooting/
  tag: Documentation
  text: Dépannage de CI Visibility
title: Test Impact Analysis pour .NET
type: multi-code-lang
---
## Compatibilité {#compatibility}

Test Impact Analysis n'est pris en charge que sur `dd-trace>= 2.22.0` (exécutez `dd-trace --version` pour obtenir la version de l'outil).

## Configuration {#setup}

### Test Optimization {#test-optimization}

Avant de configurer Test Impact Analysis, configurez [Test Optimization for .NET][1]. Si vous transmettez des données via l'Agent, utilisez la v6.40 ou une version ultérieure, ou la v7.40 ou une version ultérieure.

{{% ci-itr-activation-instructions %}}

## Exécuter les tests avec Test Impact Analysis activé {#run-tests-with-test-impact-analysis-enabled}

Une fois la configuration terminée, exécutez vos tests comme vous le faites habituellement en utilisant [dotnet test][2] ou [VSTest.Console.exe][3] :

{{< tabs >}}

{{% tab "dotnet test" %}}


{{< code-block lang="shell" >}}
dd-trace ci run --dd-service=my-dotnet-app --dd-env=ci -- dotnet test
{{< /code-block >}}

{{% /tab %}}

{{% tab "VSTest.Console" %}}


{{< code-block lang="shell" >}}
dd-trace ci run --dd-service=my-dotnet-app --dd-env=ci -- VSTest.Console.exe {test_assembly}.dll
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## Désactiver l'omission pour des tests spécifiques {#disable-skipping-for-specific-tests}

Vous pouvez modifier le comportement de Test Impact Analysis et empêcher l'omission de tests spécifiques. Ces tests sont appelés tests non ignorables.

### Pourquoi rendre des tests non ignorables {#why-make-tests-unskippable}

Test Impact Analysis utilise les données de couverture de code pour déterminer si les tests doivent être ignorés ou non. Dans certains cas, ces données peuvent ne pas suffire à prendre cette décision.

Voici quelques exemples de workflows disponibles :

- Tests qui lisent des données à partir de fichiers texte.
- Tests qui interagissent avec des API en dehors du code testé (telles que des API REST distantes).
- Désigner des tests comme non ignorables garantit que Test Impact Analysis les exécute indépendamment des données de couverture.

### Marquer des tests comme non ignorables {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "XUnit" %}}

#### Cas de test individuel {#individual-test-case}

Ajoutez un `TraitAttribute` XUnit avec la clé `datadog_itr_unskippable` à votre cas de test pour le marquer comme non ignorable.

```csharp
using Xunit;
using Xunit.Abstractions;

public class MyTestSuite
{
  [Fact]
  [Trait("datadog_itr_unskippable", null)]
  public void MyTest()
  {
    // ...
  }
}
```

#### Collection de tests ;{#test-suite}

Ajoutez un `TraitAttribute` XUnit avec la clé `datadog_itr_unskippable` à votre collection de tests pour la marquer comme non ignorable.

Si une collection de tests est marquée comme non ignorable, aucun des cas de test de cette collection ne peut être ignoré par Test Impact Analysis.

```csharp
using Xunit;
using Xunit.Abstractions;

[Trait("datadog_itr_unskippable", null)]
public class MyTestSuite
{
  [Fact]
  public void MyTest()
  {
    // ...
  }
}
```

{{% /tab %}}
{{% tab "NUnit" %}}

#### Cas de test individuel {#individual-test-case-1}

Ajoutez un `PropertyAttribute` NUnit avec la clé `datadog_itr_unskippable` et une valeur non nulle (par exemple, string.Empty) à votre cas de test pour le marquer comme non ignorable.

```csharp
using NUnit.Framework;

public class MyTestSuite
{
  [Test]
  [Property("datadog_itr_unskippable", "")]
  public void MyTest()
  {
    // ...
  }
}
```

#### Collection de tests {#test-suite-1}

Ajoutez un `PropertyAttribute` NUnit avec la clé `datadog_itr_unskippable` et une valeur non nulle (par exemple, string.Empty) à votre collection de tests pour la marquer comme non ignorable.

Si une collection de tests est marquée comme non ignorable, aucun des cas de test de cette collection ne peut être ignoré par Test Impact Analysis.

```csharp
using NUnit.Framework;

[Property("datadog_itr_unskippable", "")]
public class MyTestSuite
{
  [Test]
  public void MyTest()
  {
    // ...
  }
}
```

{{% /tab %}}
{{% tab "MsTestV2" %}}

#### Cas de test individuel {#individual-test-case-2}

Ajoutez un `TestPropertyAttribute` MsTestV2 avec la clé `datadog_itr_unskippable` à votre cas de test pour le marquer comme non ignorable.

```csharp
using Microsoft.VisualStudio.TestTools.UnitTesting;

[TestClass]
public class MyTestSuite
{
  [TestMethod]
  [TestProperty("datadog_itr_unskippable", null)]
  public void MyTest()
  {
    // ...
  }
}
```

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/continuous_integration/tests/dotnet
[2]: https://docs.microsoft.com/en-us/dotnet/core/tools/dotnet-test
[3]: https://docs.microsoft.com/en-us/visualstudio/test/vstest-console-options