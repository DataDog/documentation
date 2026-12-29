---
aliases:
- /es/tests/flaky_management/code_annotations/
description: Proteja pruebas individuales de la cuarentena, la desactivación y los
  reintentos automáticos de Datadog con anotaciones de código.
further_reading:
- link: /tests/flaky_management/
  tag: Documentación
  text: Gestionar pruebas inestables
- link: /tests/flaky_tests/auto_test_retries/
  tag: Documentación
  text: Configurar Auto Test Retries
- link: /tests/flaky_tests/early_flake_detection/
  tag: Documentación
  text: Configurar Early Flake Detection
title: Anotaciones de código de prueba
---
## Descripción general {#overview}

Utilice anotaciones de código para excluir pruebas individuales de la automatización de Datadog. Por ejemplo, proteja una prueba crítica de la cuarentena o la desactivación, o evite que Datadog reintente una prueba con efectos secundarios.

Las anotaciones de código de prueba admitidas incluyen:
| Anotación | Efecto |
|------------|--------|
| Evitar la supresión de fallos | Anula los estados {{< ui >}}Quarantined{{< /ui >}} y {{< ui >}}Disabled{{< /ui >}} en [Flaky Test Management][8]. Con esta anotación, una prueba desactivada sigue ejecutándose y los fallos de una prueba en cuarentena siguen haciendo que la compilación falle. Esta anotación no afecta a los reintentos. |
| Desactivar reintentos automáticos | Excluye una prueba de los reintentos de [Auto Test Retries][1], [Early Flake Detection][2] y [Attempt to Fix][3] de Datadog. Los reintentos explícitos configurados en el framework de pruebas siguen estando disponibles. |

Aplique cualquiera de las anotaciones de forma independiente o combínelas para excluir una prueba de ambos comportamientos.

## Requisitos previos {#prerequisites}


Las anotaciones requieren que [Test Optimization][4] esté configurado con un SDK de Datadog para su framework de pruebas. No funcionan con [cargas de informes JUnit XML][9], porque el SDK aplica las anotaciones mientras se ejecutan las pruebas, y la carga de JUnit XML ocurre después de que las pruebas finalizan.

## Contexto de las anotaciones de código de prueba {#scope-of-test-code-annotations}

Las anotaciones de código son compatibles con JavaScript/TypeScript y Ruby. Otros lenguajes no son compatibles.

Las anotaciones de código de prueba siguen estas reglas de contexto:

- Una anotación afecta solo a la automatización que la biblioteca de Datadog admite para ese framework.
- Las anotaciones se aplican a declaraciones de prueba individuales. Una anotación en una declaración parametrizada se aplica a cada caso de prueba generado.
- Las anotaciones respetan las omisiones del framework, los filtros de prueba y el comportamiento de fallas esperadas.
- Las anotaciones no anulan [Test Impact Analysis][5]. Una prueba o un archivo que Test Impact Analysis excluye permanece excluido.
- Las anotaciones no deshabilitan la detección de pruebas ni los informes de inestabilidad.
- Las anotaciones solo surten efecto en el código fuente de prueba. Configurar manualmente una etiqueta de anotación `test.test_management.*` en un tramo no cambia la ejecución de la prueba.
- Las anotaciones controlan la ejecución sin cambiar el estado configurado de la prueba en Flaky Tests Management.

## Configuración específica del lenguaje {#language-specific-setup}

{{< tabs >}}
{{% tab "JavaScript/TypeScript" %}}

### Requisitos del SDK {#sdk-requirements}

Utilice una versión `dd-trace` compatible:

| Línea de versión | Versión mínima |
|--------------|-----------------|
| v5 | [5.136.0][8] |
| v6 | [6.25.0][9] |

Configure [Test Optimization for JavaScript and TypeScript][10] para el framework de prueba.

### Nombres de anotación {#annotation-names}

`dd-trace` proporciona una función auxiliar para cada anotación:

- `preventFailureSuppression`
- `noAutoRetry`

Cucumber.js utiliza las etiquetas de escenario `@datadog_prevent_failure_suppression` y `@datadog_no_auto_retry` en lugar de funciones auxiliares.

### Anotar callbacks de prueba {#annotate-test-callbacks}

Importe `preventFailureSuppression` y `noAutoRetry` desde `dd-trace/ci/test-annotations` y envuelva el callback de la prueba. Por ejemplo, con Jest:

```javascript
const { preventFailureSuppression, noAutoRetry } = require('dd-trace/ci/test-annotations')

test('critical behavior', preventFailureSuppression(noAutoRetry(() => {
  expect(2 + 2).toBe(4)
})))
```

Utilice las mismas funciones auxiliares en los callbacks pasados a las declaraciones de prueba de Mocha, Vitest, Cypress, Playwright y WebdriverIO Mocha o Jasmine. Aplíquelas al callback pasado a `test.each` u otra declaración parametrizada para anotar cada caso generado. La importación de las funciones auxiliares no inicializa el rastreador; configure la instrumentación de Test Optimization por separado.

Para Playwright, envuelva el callback que declara los fixtures de prueba:

```javascript
import { test, expect } from '@playwright/test'
import { preventFailureSuppression, noAutoRetry } from 'dd-trace/ci/test-annotations'

test('critical behavior', preventFailureSuppression(noAutoRetry(async ({ page }) => {
  await page.setContent('<h1>Checkout</h1>')
  await expect(page.getByRole('heading')).toHaveText('Checkout')
})))
```

### Anotar escenarios de Cucumber.js {#annotate-cucumberjs-scenarios}

Utilice etiquetas de escenario nativas en lugar de envolver las definiciones de paso:

```gherkin
@datadog_prevent_failure_suppression @datadog_no_auto_retry
Scenario: Critical behavior
  Given a customer has items in their cart
  When the customer completes checkout
  Then the order is confirmed
```

Las etiquetas en un `Scenario Outline` se aplican a cada ejemplo.

### Requisitos del framework {#framework-requirements}

Para conocer los frameworks de prueba y las versiones compatibles, consulte [Compatibilidad de Test Optimization][13].

Los reintentos explícitos del framework, como `jest.retryTimes`, los reintentos de Mocha, la configuración de reintento de Playwright y `--retry` de Cucumber.js, siguen estando disponibles cuando `noAutoRetry` está presente.

En los grupos seriales de Playwright, `noAutoRetry` excluye al grupo completo de los reintentos de Datadog para que las pruebas se ejecuten con sus requisitos previos. La configuración explícita de reintento de Playwright sigue aplicándose.

[8]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.136.0
[9]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.25.0
[10]: /es/tests/setup/javascript/
[13]: /es/tests/setup/javascript/#compatibility

{{% /tab %}}

{{% tab "Ruby" %}}

### Requisitos del SDK {#sdk-requirements-1}

Use la versión de la gema `datadog-ci` [1.43.0][11] o posterior. Configure [Test Optimization for Ruby][12] y cargue la instrumentación de Datadog antes de definir las pruebas.

### Nombres de anotación {#annotation-names-1}

`datadog-ci` proporciona una anotación para cada comportamiento:

- `datadog_prevent_failure_suppression`
- `datadog_no_auto_retry`

### RSpec {#rspec}

Agregue metadatos al ejemplo de prueba:

```ruby
RSpec.describe "Critical behavior" do
  it "checks a critical behavior", datadog_prevent_failure_suppression: true, datadog_no_auto_retry: true do
    expect(2 + 2).to eq(4)
  end
end
```

### Minitest {#minitest}

Aplique las declaraciones después de definir el método de prueba:

```ruby
class CriticalTest < Minitest::Test
  def test_critical_behavior
    assert_equal 4, 2 + 2
  end

  datadog_prevent_failure_suppression :test_critical_behavior
  datadog_no_auto_retry :test_critical_behavior
end
```

Los nombres de métodos no definidos se ignoran con una advertencia.

### Cucumber {#cucumber}

Use etiquetas nativas en un escenario o Scenario Outline:

```gherkin
@datadog_prevent_failure_suppression @datadog_no_auto_retry
Scenario: Critical behavior
  Given a customer has items in their cart
  When the customer completes checkout
  Then the order is confirmed
```

Las etiquetas en un `Scenario Outline` se aplican a cada ejemplo.

[11]: https://github.com/DataDog/datadog-ci-rb/releases/tag/v1.43.0
[12]: /es/tests/setup/ruby/

{{% /tab %}}
{{< /tabs >}}

## Encontrar ejecuciones de prueba anotadas {#find-annotated-test-runs}

Para ver las ejecuciones de pruebas con anotaciones, busque en el [Test Optimization Explorer][7] con:

- `@test.test_management.prevent_failure_suppression:true`
- `@test.test_management.no_auto_retry:true`

Datadog reporta cada anotación como `true` cuando está presente y omite su etiqueta cuando está ausente. Las pruebas omitidas reportadas también incluyen anotaciones cuando la instrumentación las descubre.

Las etiquetas de Flaky Tests Management continúan describiendo los estados asignados, incluso cuando una anotación anula el comportamiento de ejecución. Por ejemplo, una prueba con la anotación **Evitar la supresión de fallos** puede conservar `test.test_management.is_quarantined:true` aunque su falla siga haciendo que falle el comando de prueba.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/flaky_tests/auto_test_retries/
[2]: /es/tests/flaky_tests/early_flake_detection/
[3]: /es/tests/flaky_management/#confirm-fixes-for-flaky-tests
[4]: /es/tests/setup/
[5]: /es/tests/test_impact_analysis/
[7]: /es/tests/explorer/
[8]: /es/tests/flaky_management/#change-a-flaky-tests-state
[9]: /es/tests/setup/junit_xml/