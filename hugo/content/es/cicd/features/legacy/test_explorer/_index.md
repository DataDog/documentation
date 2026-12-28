---
aliases:
- /es/tests/explorer/
description: Aprenda a buscar y filtrar sus ejecuciones de prueba en el Explorador
  de Test Optimization.
further_reading:
- link: /continuous_integration/tests/
  tag: Documentación
  text: Explore los datos de prueba para encontrar y corregir pruebas problemáticas
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: Blog
  text: Configure alertas de canalización con monitores de CI de Datadog
- link: /continuous_testing/guide/view-continuous-testing-test-runs-in-test-optimization/
  tag: Guía
  text: Ver ejecuciones de prueba de Continuous Testing en Test Optimization
title: Explorador de Test Optimization
---
## Descripción general {#overview}

El Explorador de Test Optimization le permite [buscar y filtrar](#search-and-filter), [visualizar](#visualize) y [exportar](#export) ejecuciones de prueba en múltiples niveles usando cualquier etiqueta.

Navegue a [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][6] para ver los resultados de sus ejecuciones de prueba de CI en los siguientes niveles: {{< ui >}}Session{{< /ui >}}, {{< ui >}}Module{{< /ui >}}, {{< ui >}}Suite{{< /ui >}} y {{< ui >}}Test{{< /ui >}}. Cada nivel de prueba representa un grado distinto de agregación de pruebas.

{{< img src="/tests/explorer/test_runs.png" text="A list of test run results in the Test Optimization Explorer" style="width:100%" >}}

## Facetas comunes {#common-facets}

El panel {{< ui >}}Test{{< /ui >}} a la izquierda enumera las facetas predeterminadas que puede usar para buscar sus ejecuciones de prueba.

| Faceta | Descripción |
|---|---|
| Estado de la prueba | El resultado de la prueba: `Passed`, `Failed` o `Skipped`. |
| Duración | Tiempo que tarda la prueba en completarse. |
| Servicio de pruebas | El [servicio de pruebas][12] instrumentado con CI Visibility. |
| Nombre completo de la prueba | Identificador de una prueba que incluye el nombre de la prueba, el nombre del conjunto de pruebas y la configuración o el parámetro, si está presente. |
| Nombre de la prueba | Un nombre conciso para un caso de prueba. Definido en la propia prueba. |
| Conjunto de pruebas | Un [grupo de pruebas][13] que ejercita la misma unidad de código dependiendo de su lenguaje y marco de pruebas. |
| Flaky | Muestra un estado de aprobación y de falla en múltiples ejecuciones de prueba para el mismo commit. |
| Tiene parámetros | Si una prueba tiene parámetros o no: `true` o `false`. |
| Flaky conocido | Si se sabe que una prueba es flaky o no: `true` o `false`. <br><br>Esta ejecución de prueba falló y la prueba se identifica como una prueba flaky en la rama actual o en la rama predeterminada. |
| Lenguaje | El lenguaje de programación de la biblioteca que generó la prueba. |
| Nueva prueba flaky | Si esta prueba flaky ha ocurrido antes o no: `true` o `false`. <br><br>La ejecución de prueba identifica la prueba como flaky en el commit. La prueba no se había identificado previamente como una prueba flaky en la rama actual o en la rama predeterminada. |
| Regresión de rendimiento | Una ejecución de prueba se marca como regresión cuando su duración es cinco veces la media y supera la duración máxima de la misma prueba en la rama predeterminada. |
| Media de referencia | Para una regresión de pruebas, indica la duración media de la misma prueba en la rama predeterminada, calculada a partir de las ejecuciones de prueba de la última semana. |
| Desviación estándar de referencia | Para una regresión de pruebas, indica la desviación estándar de las duraciones de la misma prueba en la rama predeterminada, calculada a partir de las ejecuciones de prueba de la última semana. |
| Cambio absoluto | Para una regresión de pruebas, indica el cambio absoluto de la duración de la ejecución de prueba en comparación con la media de referencia. |
| Cambio relativo | Para una regresión de pruebas, indica el cambio relativo de la duración de la ejecución de prueba en comparación con la media de referencia. |
| Cambio de desviación estándar | Indica si la prueba se ha agregado recientemente. |
| Propietarios del código de prueba | El nombre de los propietarios del código de la prueba según se infiere de la configuración del repositorio. |
| Huella digital de la prueba | El identificador único para una ejecución de prueba individual. |
| Huella digital de la prueba (FQN) | Un identificador único y estable para una prueba (`@test.fingerprint_fqn`) en todas sus ejecuciones, derivado de un hash del ID del repositorio y el nombre completamente calificado (FQN) de la prueba. Úselo para identificar de manera consistente la misma prueba a lo largo del tiempo. Este es también el identificador utilizado por la [Flaky Tests Management API][19]. |
| Marco de pruebas | El marco o conjunto de herramientas subyacente utilizado para crear y ejecutar pruebas. |
| Comando de prueba | El comando que se utilizó para ejecutar las pruebas. |
| Paquete de prueba | Equivalente a un módulo de prueba. Esto se utiliza en versiones anteriores de la biblioteca de pruebas de Datadog. |
| Nombre completo de la prueba | El nombre completo de la prueba. |
| Módulo de prueba | El módulo de la prueba, que varía según el lenguaje:<br><br>En .NET, un módulo de prueba agrupa todas las pruebas que se ejecutan en el mismo proyecto de pruebas unitarias.<br>En Swift, un módulo de prueba agrupa todas las pruebas que se ejecutan para un paquete determinado.<br>En JavaScript, los módulos de prueba se asignan uno a uno a las sesiones de prueba.<br>En Java, un módulo de prueba agrupa todas las pruebas que se ejecutan mediante la misma ejecución de tarea de Maven Surefire, Failsafe o Gradle Test.<br>En Python, un módulo de prueba agrupa todas las pruebas que se ejecutan en el mismo archivo `.py` como parte de un conjunto de pruebas, que generalmente es administrado por un marco como `unittest` o `pytest`.<br>En Ruby, un módulo de prueba agrupa todas las pruebas que se ejecutan dentro del mismo archivo de prueba, que generalmente es administrado por un marco como `RSpec` o `Minitest`. |
| Atributos de prueba | Los atributos de la prueba, como `category:flaky`. |
| Tipo de prueba | El tipo de prueba, como `unit benchmark` o `browser`. |
| RUM activo | Indica si la prueba se ejecutó dentro de una sesión web activa de [Real User Monitoring][14]. |
| Es nueva | Indica si la prueba se agregó recientemente. |
| Es reintento | Indica si la prueba se ejecutó como resultado de un reintento. |
| Code Coverage habilitada | Indica si [Test Impact Analysis][16] ha habilitado [Code Coverage][17] por prueba para la sesión. |
| Omitidas por ITR | Número de pruebas que se omitieron durante la sesión mediante Test Impact Analysis. |
| Omisión de pruebas habilitada | Si Test Impact Analysis permite omitir la sesión o el módulo de prueba. |
| Tipo de omisión de pruebas | El método o los criterios que utiliza Test Impact Analysis para determinar qué pruebas omitir. |
| Test Skipped | El recuento total de pruebas que no se ejecutaron durante la sesión de prueba, lo cual puede incluir pruebas que se configuraron para omitirse o que se establecieron como exclusiones manuales. |
| Time Saved | La cantidad de tiempo ahorrado para la sesión mediante el uso de Test Impact Analysis. |
| Early Flake Detection Enabled | Indica si la prueba se ha ejecutado usando [Early Flake Detection][15]. |
| Early Flake Detection Abort Reason | Indica el motivo de cancelación de Early Flake Detection para una prueba. |

Para obtener más información sobre las facetas comunes que puede usar como parte de su consulta de búsqueda en Test Optimization Explorer, consulte [Facetas de ejecución de pruebas][3].

### Sesiones {#sessions}

Las sesiones de prueba son el nivel más alto de agregación. Corresponden uno a uno a un comando de prueba, como `yarn test`, `mvn test` o `dotnet test`.

Para las cargas de informes de JUnit, hay 1 sesión por cada archivo de informe cargado.

### Módulo {#module}

La definición de módulo cambia ligeramente según el lenguaje:

* En .NET, un módulo de prueba agrupa todas las pruebas que se ejecutan bajo el mismo [proyecto de prueba unitaria][9].
* En Swift, un módulo de prueba agrupa todas las pruebas que se ejecutan para un paquete determinado.
* En JavaScript, los módulos de prueba se asignan uno a uno a las sesiones de prueba.
* En Java, un módulo de prueba agrupa todas las pruebas que se ejecutan mediante la misma ejecución de tarea de Maven Surefire/Failsafe o Gradle Test.
* En las cargas de informes de JUnit, los módulos de prueba se asignan uno a uno a las sesiones de prueba.

Un ejemplo de módulo es `SwiftLintFrameworkTests`, que corresponde a un objetivo de prueba en [`SwiftLint`][10].

### Suite {#suite}

Un conjunto de pruebas es un grupo de pruebas que ejercitan la misma unidad de código.

Un ejemplo de conjunto de pruebas es `src/commands/junit/__tests__/upload.test.ts`, que corresponde a un archivo de prueba en [`datadog-ci`][11].

Los datos de ejecuciones de prueba están disponibles en [paneles][7] y [cuadernos][8], lo que permite a los equipos de ingeniería de compilación personalizar su comunicación sobre el trabajo de alta prioridad y las tendencias de CI a lo largo del tiempo.

## Buscar y filtrar {#search-and-filter}

Puede restringir, ampliar o cambiar su enfoque en un subconjunto de ejecuciones de prueba haciendo clic en las facetas a la izquierda o escribiendo su propia consulta personalizada en la barra de búsqueda. Cuando selecciona y deselecciona facetas, la barra de búsqueda refleja automáticamente sus cambios. De manera similar, puede modificar la consulta de la barra de búsqueda o escribir una consulta desde cero en la barra de búsqueda para seleccionar y deseleccionar las facetas a la izquierda.

- Para aprender a buscar pruebas, consulte [Explorer][1].
- Para aprender a crear consultas, consulte [Sintaxis de búsqueda][2].

## Analice {#analyze}

Agrupe sus ejecuciones de prueba consultadas en entidades de nivel superior como campos, patrones y transacciones para derivar o consolidar información. Al utilizar [facetas][3], que no necesita crear para buscar atributos, puede realizar las siguientes acciones:

- Buscar y realizar un seguimiento del progreso de las pruebas que se ejecutan en una canalización de CI/CD.
- Investigar cada ejecución de trabajo de CI/CD para identificar y solucionar problemas de ejecuciones de prueba fallidas.
- Identificar [pruebas inestables][5] para corregir.

## Visualice {#visualize}

Seleccione un tipo de visualización para visualizar los resultados de sus filtros y agregaciones, y comprender mejor sus ejecuciones de prueba. Por ejemplo, puede visualizar los resultados de sus pruebas en una lista para organizar sus datos de prueba en columnas, o en un [gráfico de series temporales][18] para medir sus datos de prueba de CI a lo largo del tiempo.

## Exportar {#export}

[Exporte su vista][4] en Test Optimization Explorer para reutilizarla más tarde o en diferentes contextos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/explorer/
[2]: /es/tests/explorer/search_syntax
[3]: /es/tests/explorer/facets
[4]: /es/tests/explorer/saved_views
[5]: /es/tests/flaky_test_management
[6]: https://app.datadoghq.com/ci/test-runs
[7]: https://app.datadoghq.com/dashboard/lists
[8]: https://app.datadoghq.com/notebook/list
[9]: https://learn.microsoft.com/en-us/visualstudio/test/create-a-unit-test-project?view=vs-2022#to-create-a-unit-test-project
[10]: https://github.com/realm/SwiftLint/blob/7738f0c0a5990201ca6556bdb2f13f8e67b5191d/Package.swift#L71
[11]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/junit/__tests__/upload.test.ts
[12]: /es/glossary/?product=ci-cd#test-service
[13]: /es/glossary/?product=ci-cd#test-suite
[14]: /es/real_user_monitoring/
[15]: /es/tests/flaky_test_management/early_flake_detection/
[16]: /es/intelligent_test_runner/
[17]: /es/tests/code_coverage/
[18]: https://app.datadoghq.com/ci/test-runs?viz=timeseries
[19]: /es/api/latest/test-optimization/