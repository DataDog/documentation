---
aliases:
- /es/continuous_integration/intelligent_test_runner/swift/
- /es/continuous_integration/intelligent_test_runner/setup/swift/
- /es/intelligent_test_runner/setup/swift
- /es/tests/test_impact_analysis/setup/swift/
code_lang: swift
code_lang_weight: 40
further_reading:
- link: /tests
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /tests/troubleshooting/
  tag: Documentación
  text: Solución de problemas de Test Optimization
title: Test Impact Analysis para Swift
type: multi-code-lang
---
## Compatibilidad {#compatibility}

Test Impact Analysis solo es compatible con [`dd-sdk-swift-testing`][1] en versiones `2.2.0`+.

### Swift Testing {#swift-testing}

Test Impact Analysis admite el framework Swift Testing solo en modo serial. La paralelización debe estar deshabilitada:

- En Xcode, deshabilite la ejecución paralela en la configuración de su plan de prueba o esquema.
- Al ejecutar con Swift Package Manager, pase la bandera `--no-parallel`:

```shell
swift test --no-parallel
```

El SDK detecta automáticamente si la paralelización está deshabilitada y habilita Test Impact Analysis para Swift Testing en consecuencia. Para anular esta detección, establezca la variable de entorno `DD_SWIFT_TESTING_TEST_IMPACT_ANALYSIS_ENABLED` en `true` o `false`.

## Configuración {#setup}

### Test Optimization {#test-optimization}

Antes de configurar Test Impact Analysis, configure [Test Optimization for Swift][2]. La opción {{< ui >}}code coverage{{< /ui >}} también debe estar habilitada en la configuración de prueba de su esquema o plan de prueba, o se debe agregar `--enable-code-coverage` a su comando de prueba de Swift (si utiliza un destino SPM).

Si está reportando datos a través del Agent, utilice la versión v6.40 o posterior, o la versión v7.40 o posterior.

{{% ci-itr-activation-instructions %}}

## Ejecute pruebas con Test Impact Analysis habilitado {#run-tests-with-test-impact-analysis-enabled}

Después de completar la configuración, ejecute sus pruebas como lo hace normalmente.

## Deshabilitar la omisión de pruebas específicas {#disabling-skipping-for-specific-tests}

Puede anular el comportamiento de Test Impact Analysis y evitar que se omitan pruebas específicas. Estas pruebas se denominan pruebas que no se pueden omitir.

### ¿Por qué hacer que las pruebas no se puedan omitir? {#why-make-tests-unskippable}

Test Impact Analysis utiliza datos de cobertura de código para determinar si las pruebas deben omitirse o no. En algunos casos, estos datos pueden no ser suficientes para determinarlo.

Por ejemplo:

* Pruebas que leen datos de archivos de texto
* Pruebas que interactúan con API fuera del código que se está probando (como API REST remotas)
* Pruebas que ejecutan procesos externos
* Pruebas que dependen de un estado compartido global (por ejemplo, cachés creadas por una prueba o proceso diferente)
* Pruebas que utilizan procesos bifurcados (la cobertura de código por prueba solo recopila la cobertura del proceso principal)
* Pruebas de integración que utilizan capybara o selenium-webdriver

Designar pruebas como pruebas que no se pueden omitir garantiza que Test Impact Analysis las ejecute independientemente de los datos de cobertura.

### Marcar las pruebas que no se pueden omitir {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "XCTest" %}}

```swift
import XCTest
import DatadogSDKTesting

class SomeTestCase: XCTestCase {
  func testMethod() {}
}

extension SomeTestCase: ExtendableTaggedType {
  static func extendableTypeTags() -> ExtendableTypeTags {
    withTagger { tagger in
      // Mark all class unskippable
      tagger.set(type: .tiaSkippable, to: false)
      // Set only one method unskippable
      tagger.set(instance: .tiaSkippable, to: false, method: #selector(testMethod))
    }
  }
}
```

{{% /tab %}}
{{% tab "Swift Testing" %}}

```swift
import Testing
import DatadogSDKTesting

// Mark an entire suite as unskippable
@Suite(.tags(.dd.tia.unskippable))
struct SomeSuite {
  @Test func testMethod() {}
}

// Mark only a specific test as unskippable
@Suite
struct SomeSuite {
  @Test(.tags(.dd.tia.unskippable))
  func testMethod() {}
}
```

{{% /tab %}}
{{< /tabs >}}

### Deshabilitar temporalmente Test Impact Analysis {#temporarily-disabling-test-impact-analysis}

Test Impact Analysis se puede deshabilitar localmente configurando la variable de entorno `DD_TEST_IMPACT_ANALYSIS_ENABLED` en `false` o `0`.

`DD_TEST_IMPACT_ANALYSIS_ENABLED` (Opcional)
: Habilitar las funciones de cobertura y omisión de pruebas de Test Impact Analysis<br />
**Predeterminado**: `(true)`

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-swift-testing
[2]: /es/tests/setup/swift