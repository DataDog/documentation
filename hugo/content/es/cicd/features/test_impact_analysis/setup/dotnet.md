---
aliases:
- /es/continuous_integration/intelligent_test_runner/dotnet/
- /es/continuous_integration/intelligent_test_runner/setup/dotnet/
- /es/intelligent_test_runner/setup/dotnet
- /es/tests/test_impact_analysis/setup/dotnet/
code_lang: dotnet
code_lang_weight: 0
further_reading:
- link: /continuous_integration/tests
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /continuous_integration/troubleshooting/
  tag: Documentación
  text: Solución de problemas de CI Visibility
title: Test Impact Analysis para .NET
type: multi-code-lang
---
## Compatibilidad {#compatibility}

Test Impact Analysis solo es compatible con `dd-trace>= 2.22.0` (ejecute `dd-trace --version` para obtener la versión de la herramienta).

## Configuración {#setup}

### Test Optimization {#test-optimization}

Antes de configurar Test Impact Analysis, configure [Test Optimization for .NET][1]. Si reporta datos a través del Agent, use v6.40 o una versión posterior, o v7.40 o una versión posterior.

{{% ci-itr-activation-instructions %}}

## Ejecute pruebas con Test Impact Analysis habilitado {#run-tests-with-test-impact-analysis-enabled}

Después de completar la configuración, ejecute sus pruebas como lo hace normalmente utilizando [dotnet test][2] o [VSTest.Console.exe][3]:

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

## Deshabilitar la omisión para pruebas específicas {#disable-skipping-for-specific-tests}

Puede anular el comportamiento de Test Impact Analysis y evitar que se omitan pruebas específicas. Estas pruebas se denominan pruebas que no se pueden omitir.

### ¿Por qué hacer que las pruebas no se puedan omitir? {#why-make-tests-unskippable}

Test Impact Analysis utiliza datos de cobertura de código para determinar si las pruebas deben omitirse o no. En algunos casos, estos datos pueden no ser suficientes para determinarlo.

Algunos ejemplos son:

- Pruebas que leen datos de archivos de texto.
- Pruebas que interactúan con API fuera del código que se está probando (como API REST remotas).
- Designar pruebas como no omitibles garantiza que Test Impact Analysis las ejecute independientemente de los datos de cobertura.

### Marcar pruebas como no omitibles {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "XUnit" %}}

#### Caso de prueba individual {#individual-test-case}

Agregue un `TraitAttribute` de XUnit con la clave `datadog_itr_unskippable` a su caso de prueba para marcarlo como no omitible.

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

#### Conjunto de pruebas {#test-suite}

Agregue un `TraitAttribute` de XUnit con la clave `datadog_itr_unskippable` a su conjunto de pruebas para marcarlo como no omitible.

Si un conjunto de pruebas se marca como no omitible, Test Impact Analysis no puede omitir ninguno de sus casos de prueba.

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

#### Caso de prueba individual {#individual-test-case-1}

Agregue un `PropertyAttribute` de NUnit con la clave `datadog_itr_unskippable` y un valor no nulo (por ejemplo, string.Empty) a su caso de prueba para marcarlo como no omitible.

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

#### Conjunto de pruebas {#test-suite-1}

Agregue un `PropertyAttribute` de NUnit con la clave `datadog_itr_unskippable` y un valor no nulo (por ejemplo, string.Empty) a su conjunto de pruebas para marcarlo como no omitible.

Si un conjunto de pruebas se marca como no omitible, Test Impact Analysis no puede omitir ninguno de sus casos de prueba.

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

#### Caso de prueba individual {#individual-test-case-2}

Agregue un `TestPropertyAttribute` de MsTestV2 con la clave `datadog_itr_unskippable` a su caso de prueba para marcarlo como no omitible.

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

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/continuous_integration/tests/dotnet
[2]: https://docs.microsoft.com/en-us/dotnet/core/tools/dotnet-test
[3]: https://docs.microsoft.com/en-us/visualstudio/test/vstest-console-options