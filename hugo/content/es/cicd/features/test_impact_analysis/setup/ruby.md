---
aliases:
- /es/intelligent_test_runner/setup/ruby
- /es/tests/test_impact_analysis/setup/ruby/
code_lang: ruby
code_lang_weight: 20
further_reading:
- link: /tests
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /tests/troubleshooting/
  tag: Documentación
  text: Solución de problemas de Test Optimization
title: Test Impact Analysis para Ruby
type: multi-code-lang
---
## Compatibilidad {#compatibility}

Test Impact Analysis solo es compatible con las siguientes versiones y marcos de pruebas:

* `datadog-ci >= 1.0`
* `Ruby >= 2.7`
* `rspec >= 3.0.0`
* `minitest >= 5.0.0`
* `cucumber >= 3.0.0`

## Configuración {#setup}

### Test Optimization {#test-optimization}

Antes de configurar Test Impact Analysis, configure [Test Optimization for Ruby][1]. Si reporta datos a través del Agent, utilice v6.40 o posterior, o v7.40 o posterior.

{{% ci-itr-activation-instructions %}}

## Ejecute pruebas con Test Impact Analysis habilitado {#run-tests-with-test-impact-analysis-enabled}

Después de completar la configuración, ejecute sus pruebas como lo hace normalmente.

## Limitaciones conocidas {#known-limitations}

Test Impact Analysis utiliza datos de cobertura de código para determinar si las pruebas deben omitirse o no. En ciertas situaciones, los datos de cobertura de código por sí solos no son suficientes para determinar si se debe omitir una prueba.

### Limitaciones de cobertura {#coverage-limitations}

Las siguientes limitaciones se aplican a cómo se recopila la cobertura de código:

* **Los archivos que no son Ruby no se rastrean de forma predeterminada**: Los cambios en archivos que no son Ruby, como fixtures, configuración YAML, archivos de traducción i18n u otros archivos de datos, no son detectados por la cobertura de código. Las pruebas que leen datos de estos archivos pueden omitirse incorrectamente cuando estos archivos cambian.
* **Hooks a nivel del conjunto de pruebas**: La cobertura de código de los hooks a nivel del conjunto de pruebas (por ejemplo, `before(:all)` o `before(:context)` en RSpec) se atribuye a todo el conjunto de pruebas en lugar de a pruebas individuales. Esto puede afectar las decisiones de omisión para las pruebas que dependen de la configuración realizada en estos hooks.
* **Procesos bifurcados**: La cobertura de código por prueba solo recopila la cobertura del proceso principal. No se recopila la cobertura del código que se ejecuta en los procesos secundarios que generan las pruebas ni en los procesos en los que se utiliza ejecución bifurcada.

### Dependencias externas {#external-dependencies}

Las pruebas que interactúan con sistemas externos pueden omitirse incorrectamente:

* Pruebas que realizan llamadas a API o servicios externos (como API REST remotas)
* Pruebas que ejecutan procesos externos o comandos de shell
* Pruebas que dependen de un estado compartido global (por ejemplo, cachés, bases de datos o archivos creados por una prueba o proceso diferente)

### Recomendaciones {#recommendations}

Cuando encuentre estas limitaciones, considere los siguientes enfoques:

* **Marcar pruebas como no omitibles**: Para las pruebas que realizan llamadas externas, bifurcan procesos o dependen de un estado compartido global, [márquelas como no omitibles](#marking-tests-as-unskippable) para que siempre se ejecuten.
* **Agregar archivos impactados personalizados**: Si puede determinar qué archivos que no son de Ruby afectan a una prueba o conjunto de pruebas, [asocie esos archivos con la prueba o el conjunto de pruebas](#add-custom-impacted-files). Cuando uno de los archivos cambia, Test Impact Analysis ejecuta las pruebas asociadas en lugar de ejecutar todo el conjunto de pruebas.
* **Configurar archivos rastreados**: Si un archivo que no es de Ruby puede afectar a muchas pruebas y no puede asociarlo con pruebas o conjuntos de pruebas específicos, agregue el archivo a su [configuración de archivos rastreados][2]. Esto provoca que todas las pruebas se ejecuten cuando el archivo cambia.

## Agregar archivos impactados personalizados {#add-custom-impacted-files}

Los archivos impactados personalizados son compatibles en `datadog-ci >= 1.36.0`.

La cobertura de código de Ruby no puede observar archivos ejecutados fuera del proceso de Ruby. Por ejemplo, una prueba de Capybara puede cargar JavaScript, TypeScript o plantillas en un navegador. Si uno de estos archivos cambia sin que cambie un archivo de Ruby cubierto, Test Impact Analysis podría omitir una prueba a la que afecta el cambio.

Registre estas dependencias como archivos impactados personalizados para asociarlas con una prueba o un conjunto de pruebas. Esto proporciona a Test Impact Analysis datos de cobertura más completos, al tiempo que preserva los ahorros por omisión de pruebas para las pruebas no relacionadas.

### Agregar archivos para una prueba {#add-files-for-a-test}

Llame a `Datadog::CI.active_test.add_impacted_files` desde un hook `before` o `after`. Utilice esta API para archivos que afectan a una prueba individual. El siguiente ejemplo de RSpec registra los archivos frontend recopilados desde el navegador:

```ruby
RSpec.configure do |config|
  config.after do
    loaded_frontend_files = javascript_files_loaded_by_browser.map do |path|
      File.expand_path(path, Dir.pwd)
    end

    Datadog::CI.active_test&.add_impacted_files(loaded_frontend_files)
  end
end
```

### Agregar archivos para un conjunto de pruebas {#add-files-for-a-suite}

Llame a `Datadog::CI.active_test_suite.add_impacted_files` para los archivos que afectan a todas las pruebas de un conjunto de pruebas, como la configuración compartida de frontend:

```ruby
RSpec.configure do |config|
  config.before(:context) do
    Datadog::CI.active_test_suite&.add_impacted_files(
      [
        "app/frontend/test_setup.js",
        "app/frontend/components/shared_layout.tsx"
      ]
    )
  end
end
```

Test Impact Analysis utiliza la omisión a nivel de prueba de forma predeterminada. En este modo, agregue los archivos a nivel del conjunto de pruebas antes de que comience la primera prueba del conjunto. Para RSpec, utilice un hook `before(:context)`. Agregar archivos a nivel del conjunto de pruebas después de que comience una prueba genera un `RuntimeError`.

### Requisitos de ruta de archivo {#file-path-requirements}

Pase una matriz de rutas a `add_impacted_files`. Cada llamada agrega archivos a los que ya están registrados. Datadog elimina las rutas duplicadas cuando envía los datos de cobertura.

Las rutas deben resolverse dentro del repositorio Git y utilizar uno de estos formatos:

* Una ruta relativa desde la raíz del repositorio, como `app/frontend/components/checkout.tsx`.
* Una ruta absoluta a un archivo dentro del repositorio.

Las rutas no deben contener segmentos `.` o `..` redundantes. Si un recopilador devuelve rutas relativas al directorio de trabajo del proceso, conviértalas a rutas absolutas normalizadas con `File.expand_path(path, Dir.pwd)`. Datadog ignora las rutas absolutas fuera del repositorio. Los archivos no necesitan existir cuando los registra.

## Pruebas de sistema de Rails {#rails-system-tests}

Test Impact Analysis admite pruebas de sistema de Rails que usan `ActionDispatch::SystemTestCase` o `ApplicationSystemTestCase`, siempre que el servidor se ejecute en el mismo proceso que el código de prueba. Este es el comportamiento predeterminado en las pruebas de sistema de Rails.

## Pruebas no omitibles {#unskippable-tests}

Puede anular el comportamiento de Test Impact Analysis y evitar que se omitan pruebas específicas. Estas pruebas se denominan pruebas no omitibles.

### Marcado de pruebas como no omitibles {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "RSpec" %}}
Para evitar que RSpec omita pruebas en un bloque específico, agregue la clave de metadatos `datadog_itr_unskippable` con el valor `true`. Agregue la clave a cualquier bloque `describe`, `context` o `it`. Esto marca todas las pruebas en ese bloque como no omitibles.

```ruby
# mark the whole file as unskippable
RSpec.describe MyClass, datadog_itr_unskippable: true do
  describe "#my_method" do
    context "when called without arguments" do
      it "works" do
      end
    end
  end
end

# mark one test as unskippable
RSpec.describe MyClass do
  describe "#my_method" do
    context "when called without arguments" do
      it "works", datadog_itr_unskippable: true do
      end
    end
  end
end

# mark specific block as unskippable
RSpec.describe MyClass do
  describe "#my_method", datadog_itr_unskippable: true do
    context "when called without arguments" do
      it "works" do
      end
    end
  end
end
```

{{% /tab %}}
{{% tab "Cucumber" %}}
Para marcar un archivo de características completo como no omitible en Cucumber, use la etiqueta `@datadog_itr_unskippable`. Esto evita que Test Impact Analysis omita cualquiera de los escenarios definidos en ese archivo de características.

Para hacer que solo escenarios específicos sean no omitibles, aplique esta etiqueta directamente al escenario deseado.

```ruby
@datadog_itr_unskippable
Feature: Unskippable feature
  Scenario: Say greetings
    When the greeter says greetings
    Then I should have heard "greetings"

Feature: An unskippable scenario

  @datadog_itr_unskippable
  Scenario: Unskippable scenario
    When the ITR wants to skip this scenario
    Then it will never be skipped

  Scenario: Skippable scenario
    When the ITR wants to skip this scenario
    Then it will be skipped
```

{{% /tab %}}
{{% tab "Minitest" %}}
Para hacer que una subclase completa de Minitest sea no omitible, use el método `datadog_itr_unskippable`. Si desea marcar pruebas específicas dentro de la subclase como no omitibles, proporcione los nombres de estos métodos de prueba como argumentos a la llamada del método `datadog_itr_unskippable`.

```ruby
# mark the whole class unskippable
class MyTest < Minitest::Test
  datadog_itr_unskippable

  def test_my_method
  end
end

# here only test1 and test2 are unskippable
class MyTest < Minitest::Test
  datadog_itr_unskippable "test1", "test2"

  def test1
  end

  def test2
  end

  def test3
  end
end
```

{{% /tab %}}
{{< /tabs >}}

### Deshabilitación temporal de Test Impact Analysis {#temporarily-disabling-test-impact-analysis}

Test Impact Analysis se puede deshabilitar localmente configurando la variable de entorno `DD_CIVISIBILITY_ITR_ENABLED` en `false` o `0`.

`DD_CIVISIBILITY_ITR_ENABLED` (Opcional)
: Habilitar las funciones de cobertura y omisión de pruebas de Test Impact Analysis<br />
**Predeterminado**: `(true)`

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/setup/ruby
[2]: /es/tests/test_impact_analysis/#tracked-files