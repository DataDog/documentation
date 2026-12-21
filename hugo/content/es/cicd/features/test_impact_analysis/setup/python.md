---
aliases:
- /es/continuous_integration/intelligent_test_runner/python/
- /es/continuous_integration/intelligent_test_runner/setup/python/
- /es/intelligent_test_runner/setup/python
- /es/tests/test_impact_analysis/setup/python/
code_lang: python
code_lang_weight: 30
further_reading:
- link: /continuous_integration/tests
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /continuous_integration/troubleshooting/
  tag: Documentación
  text: Solución de problemas de CI Visibility
title: Test Impact Analysis para Python
type: multi-code-lang
---
## Compatibilidad {#compatibility}

Test Impact Analysis solo es compatible con las siguientes versiones y marcos de pruebas:

* `pytest>=7.2.0`
  * Desde `ddtrace>=2.1.0`.
  * Desde `Python>=3.7`.
  * Requiere `coverage>=5.5`.
  * Incompatible con `pytest-cov` (consulte [limitaciones conocidas](#known-limitations))
* `unittest`
  * Desde `ddtrace>=2.2.0`.
  * Desde `Python>=3.7`.
* `coverage`
  * Incompatible para la recopilación de cobertura (consulte [limitaciones conocidas](#known-limitations))

## Configuración {#setup}

### Test Optimization {#test-optimization}

Antes de configurar Test Impact Analysis, configure [Test Optimization para Python][1]. Si está reportando datos a través del Agent, utilice la versión v6.40 o posterior, o la versión v7.40 o posterior.

{{% ci-itr-activation-instructions %}}

### Dependencias requeridas {#required-dependencies}

Test Impact Analysis requiere el [paquete `coverage`][2].

Instale el paquete en su entorno de pruebas de CI especificándolo en el archivo de requisitos correspondiente, por ejemplo, o utilizando `pip`:

{{< code-block lang="shell" >}}
pip install coverage
{{< /code-block >}}

Consulte [limitaciones conocidas](#known-limitations) si ya está utilizando el paquete `coverage` o un plugin como `pytest-cov`.

## Ejecución de pruebas con Test Impact Analysis habilitado {#running-tests-with-test-impact-analysis-enabled}

Test Impact Analysis se habilita cuando ejecuta pruebas con la integración de Datadog activa. Ejecute sus pruebas con el siguiente comando:

{{< tabs >}}

{{% tab "Pytest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app pytest --ddtrace
{{< /code-block >}}

{{% /tab %}}

{{% tab "Unittest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app ddtrace-run python -m unittest
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

### Deshabilitar temporalmente Test Impact Analysis {#temporarily-disabling-test-impact-analysis}

Test Impact Analysis se puede deshabilitar localmente configurando la variable de entorno `DD_CIVISIBILITY_ITR_ENABLED` en `false` o `0`.

`DD_CIVISIBILITY_ITR_ENABLED` (Opcional)
: Habilitar las funciones de cobertura y omisión de pruebas de Test Impact Analysis<br />
**Predeterminado**: `(true)`

Ejecute el siguiente comando para deshabilitar Test Impact Analysis:

{{< tabs >}}

{{% tab "Pytest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app DD_CIVISIBILITY_ITR_ENABLED=false pytest --ddtrace
{{< /code-block >}}

{{% /tab %}}

{{% tab "Unittest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app DD_CIVISIBILITY_ITR_ENABLED=false ddtrace-run python -m unittest
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## Deshabilitar la omisión para pruebas específicas {#disabling-skipping-for-specific-tests}

Puede anular el comportamiento de Test Impact Analysis y evitar que se omitan pruebas específicas. Estas pruebas se denominan pruebas no omitibles.

### ¿Por qué hacer que las pruebas no se puedan omitir? {#why-make-tests-unskippable}

Test Impact Analysis utiliza datos de cobertura de código para determinar si las pruebas deben omitirse o no. En algunos casos, estos datos pueden no ser suficientes para determinarlo.

Algunos ejemplos incluyen:

* Pruebas que leen datos de archivos de texto
* Pruebas que interactúan con API fuera del código que se está probando (como API REST remotas)

Designar pruebas como no omitibles garantiza que Test Impact Analysis las ejecute independientemente de los datos de cobertura.


{{< tabs >}}

{{% tab "Pytest" %}}

### Compatibilidad {#compatibility-1}

Las pruebas no omitibles son compatibles con las siguientes versiones:

* `pytest`
  * Desde `ddtrace>=1.19.0`.

### Marcar pruebas como no omitibles {#marking-tests-as-unskippable}

Puede usar la [marca `skipif`][2] de [`pytest`][1] para evitar que Test Impact Analysis omita pruebas o módulos individuales. Especifique `condition` como `False` y `reason` como `"datadog_itr_unskippable"`.

#### Pruebas individuales {#individual-tests}

Las pruebas individuales se pueden marcar como no omitibles usando el decorador `@pytest.mark.skipif` de la siguiente manera:

```python
import pytest

@pytest.mark.skipif(False, reason="datadog_itr_unskippable")
def test_function():
    assert True
```
#### Módulos {#modules}

Los módulos se pueden omitir usando la [`pytestmark` variable global][3] de la siguiente manera:

```python
import pytest

pytestmark = pytest.mark.skipif(False, reason="datadog_itr_unskippable")

def test_function():
    assert True
```

**Nota**: Esto no anula ninguna otra marca de `skip` o marcas de `skipif` que tengan una `condition` que se evalúe como `True`.

[1]: https://pytest.org/
[2]: https://docs.pytest.org/en/latest/reference/reference.html#pytest-mark-skipif-ref
[3]: https://docs.pytest.org/en/latest/reference/reference.html#globalvar-pytestmark

{{% /tab %}}

{{% tab "Unittest" %}}

### Compatibilidad {#compatibility-2}

Las pruebas no omitibles son compatibles con las siguientes versiones:

* `unittest`
  * Desde `ddtrace>=2.2.0`.

### Marcar pruebas como no omitibles en `unittest` {#marking-tests-as-unskippable-in-unittest}

Puede usar la [marca `skipif`][2] de [`unittest`][1] para evitar que Test Impact Analysis omita pruebas individuales. Especifique `condition` como `False` y `reason` como `"datadog_itr_unskippable"`.

#### Pruebas individuales {#individual-tests-1}

Las pruebas individuales se pueden marcar como no omitibles usando el decorador `@unittest.skipif` de la siguiente manera:

```python
import unittest

class MyTestCase(unittest.TestCase):
  @unittest.skipIf(False, reason="datadog_itr_unskippable")
  def test_function(self):
      assert True
```


El uso de `@unittest.skipif` no anula ninguna otra marca de `skip` o marcas de `skipIf` que tengan una `condition` que se evalúe como `True`.

[1]: https://docs.python.org/3/library/unittest.html
[2]: https://docs.python.org/3/library/unittest.html#unittest.skipIf

{{% /tab %}}

{{< /tabs >}}

## Limitaciones conocidas {#known-limitations}

### Recopilación de cobertura de código {#code-coverage-collection}

#### Interacción con herramientas de cobertura {#interaction-with-coverage-tools}

Los datos de cobertura pueden parecer incompletos cuando Test Impact Analysis está habilitado. Las líneas de código que normalmente estarían cubiertas por pruebas no lo están cuando estas pruebas se omiten.

#### Interacción con el paquete de cobertura {#interaction-with-the-coverage-package}

Test Impact Analysis utiliza la API del paquete [`coverage`][2] para recopilar la cobertura de código. Los datos de `coverage run` o de plugins como `pytest-cov` están incompletos como resultado del uso de la clase `Coverage` por parte de `ddtrace`.

Algunas condiciones de carrera pueden causar excepciones al usar plugins de `pytest` como `pytest-xdist` que cambian el orden de ejecución de las pruebas o introducen paralelización.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/continuous_integration/tests/python
[2]: https://pypi.org/project/coverage/