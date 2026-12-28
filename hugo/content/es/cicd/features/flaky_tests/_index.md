---
aliases:
- /es/continuous_integration/guides/find_flaky_tests/
- /es/continuous_integration/guides/flaky_test_management/
- /es/tests/guides/flaky_test_management/
- /es/tests/flaky_test_management/
- /es/tests/flaky_tests/
description: Identifique las pruebas inestables y poco confiables.
further_reading:
- link: /continuous_integration/tests/
  tag: Documentación
  text: Aprenda sobre Test Optimization
- link: https://www.datadoghq.com/knowledge-center/flaky-tests/
  tag: Knowledge Center
  text: Descripción general de las pruebas inestables
title: Trabajar con pruebas inestables
---
## Descripción general {#overview}

Una prueba inestable es una prueba que muestra un estado de aprobación y de falla en múltiples ejecuciones de prueba para la misma confirmación. Si confirma cambios en el código y los ejecuta en CI, y una prueba falla, pero al volver a ejecutarlos en CI la prueba pasa, esa prueba no es confiable como evidencia de la calidad del código.

Las pruebas inestables introducen riesgo e imprevisibilidad en su sistema de CI y en el producto final. Cuando las personas tienen que recordar qué pruebas son inestables, pierden la confianza en los resultados de sus pruebas y se desperdicia una enorme cantidad de tiempo y recursos en reintentos de canalización.

Para cada rama, la lista muestra la cantidad de nuevas pruebas inestables introducidas por la confirmación, la cantidad de confirmaciones inestables, el tiempo total de prueba y los detalles de la última confirmación de la rama.

Utilice la siguiente información para priorizar las pruebas inestables:

* {{< ui >}}Average duration{{< /ui >}}: El tiempo promedio que tarda la prueba en ejecutarse.
* {{< ui >}}First flaked{{< /ui >}} y {{< ui >}}Last flaked{{< /ui >}}: La fecha y los SHA de las confirmaciones en las que la prueba mostró un comportamiento inestable por primera vez y más recientemente.
* {{< ui >}}Commits flaked{{< /ui >}}: La cantidad de confirmaciones en las que la prueba mostró un comportamiento inestable.
* {{< ui >}}Failure rate{{< /ui >}}: El porcentaje de ejecuciones de prueba que han fallado para esta prueba desde que se volvió inestable por primera vez.
* {{< ui >}}Trend{{< /ui >}}: Una visualización que indica si una prueba inestable se corrigió o si todavía presenta inestabilidad.

Una vez que identifique una prueba inestable que desee corregir, haga clic en la prueba para ver enlaces para consultar la ejecución de prueba fallida más reciente o la primera ejecución de prueba inestable.

{{< img src="continuous_integration/flaky_test_options.png" alt="Opciones avanzadas para pruebas inestables" style="width:100%;">}}

Si una prueba inestable no ha fallado en los últimos 30 días, se elimina automáticamente de la tabla. También puede eliminar manualmente una prueba inestable haciendo clic en el icono de papelera que aparece cuando pasa el cursor sobre la fila de la prueba. Se vuelve a agregar si vuelve a mostrar un comportamiento inestable.

## Etiquetas relacionadas con pruebas inestables {#tags-related-to-flaky-tests}

Datadog utiliza etiquetas distintas para categorizar las pruebas inestables:

- **Flaky** (`is_flaky`): Se aplica cuando una prueba pasa y falla activamente en múltiples ejecuciones para la misma confirmación. Se utiliza para la identificación general de pruebas inestables.

- [**New Flaky**](#new-flaky-tests) (`is_new_flaky`): Se aplica cuando una prueba exhibe un comportamiento inestable _por primera vez_ en la rama actual o predeterminada, y no se había identificado previamente como una prueba inestable. Se utiliza para identificar problemas de confiabilidad de pruebas introducidos recientemente.

- [**Known Flaky**](#known-flaky-failed-tests) (`is_known_flaky`): Se aplica cuando una prueba que falla ya se ha identificado como inestable en la rama actual o predeterminada. Se utiliza para indicar que el fallo de la prueba puede deberse a la inestabilidad de la propia prueba en lugar de a los cambios confirmados que se están probando.

## Pruebas inestables en la rama predeterminada {#flaky-tests-in-the-default-branch}

La tabla de pruebas inestables para la rama predeterminada incluye pruebas que han sido inestables en la rama predeterminada, así como cualquier prueba que haya exhibido inestabilidad en una rama de características que se fusionó en la rama predeterminada.

Las pruebas inestables de las ramas de características fusionadas se encuentran verificando qué pruebas han exhibido inestabilidad en las 5 000 confirmaciones más recientes utilizando el historial de confirmaciones de Git. El historial de confirmaciones de Git se recopila mediante las [bibliotecas de Test Optimization][4] y se carga junto con los resultados de las pruebas cada vez que se ejecuta la fase de prueba de una confirmación específica en su compilación de CI.

Limitaciones:
* Si hace squash o restablece confirmaciones y realiza un force push en su rama de características, las pruebas inestables detectadas en esa rama no se muestran en la rama predeterminada porque se modificó el historial de confirmaciones.
* Si se detecta una prueba inestable y luego se corrige en la misma rama de características, sigue apareciendo como prueba inestable en la rama predeterminada porque no se puede detectar la corrección. Sin embargo, [usted puede eliminar manualmente esa prueba inestable de la tabla de pruebas inestables][5].

### Métrica de pruebas inestables {#flaky-test-metric}

Para las ramas predeterminadas, una métrica realiza un seguimiento de las pruebas inestables a lo largo del tiempo. Esta métrica se genera cada 30 minutos y cuenta todas las pruebas inestables en la rama predeterminada en ese momento.

Encuentre esta métrica debajo del gráfico {{< ui >}}Total Flaky Tests{{< /ui >}} en la vista de la rama predeterminada:

{{< img src="continuous_integration/flaky_test_metric.png" alt="Métrica de pruebas inestables" style="width:100%;">}}

La métrica también está disponible en el [panel CI Visibility - Tests][6].

## Nuevas pruebas inestables {#new-flaky-tests}

Las nuevas pruebas inestables son pruebas que exhiben un comportamiento inestable y que no existían anteriormente en la tabla Flaky Tests de la rama actual o la rama predeterminada del repositorio.

<div class="alert alert-info">La tabla está limitada a las 1 000 pruebas inestables con el mayor número de confirmaciones en las que presentaron inestabilidad durante el período seleccionado.</div>

1. Vaya a la página [Test Runs][2].
2. En la lista de facetas de la barra lateral izquierda, expanda la faceta {{< ui >}}New Flaky{{< /ui >}} en la sección {{< ui >}}Test{{< /ui >}} y marque `true`.
Se muestran todas las ejecuciones de prueba que exhibieron un comportamiento inestable por primera vez según la definición anterior.

### Ignorar nuevas pruebas inestables detectadas por error {#ignore-new-flaky-tests-detected-by-mistake}

Puede ignorar las nuevas pruebas inestables para una confirmación específica si determina que esas pruebas inestables se detectaron por error. Las pruebas reaparecen si la confirmación vuelve a exhibir inestabilidad.

Haga clic en el número {{< ui >}}New Flaky{{< /ui >}} y luego haga clic en {{< ui >}}Ignore flaky tests{{< /ui >}}.

{{< img src="ci/ignore-new-flaky-tests.png" alt="Ignorar todas las nuevas pruebas inestables para una confirmación" style="width:100%;">}}

## Pruebas fallidas inestables conocidas {#known-flaky-failed-tests}

Las pruebas fallidas inestables conocidas son pruebas que presentan un comportamiento inestable en la rama actual o en la rama predeterminada del repositorio. En estas pruebas, la falla puede deberse a la inestabilidad de la propia prueba en lugar de a los cambios confirmados que se están probando.

1. Vaya a la página [Test Runs][2].
2. En la lista de facetas de la barra lateral izquierda, expanda la faceta {{< ui >}}Known Flaky{{< /ui >}} en la sección {{< ui >}}Test{{< /ui >}} y marque `true`.
Se muestran las ejecuciones de prueba fallidas que se sabía que eran inestables según la definición anterior.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/glossary/#flaky-test
[2]: https://app.datadoghq.com/ci/test-runs
[4]: /es/tests/#use-ci-tests-data
[5]: /es/tests/flaky_test_management/#ignore-new-flaky-tests-detected-by-mistake
[6]: https://app.datadoghq.com/dash/integration/ci_app_tests