---
aliases:
- /es/intelligent_test_runner/how_it_works
- /es/tests/test_impact_analysis/how_it_works/
further_reading:
- link: https://www.datadoghq.com/blog/streamline-ci-testing-with-datadog-intelligent-test-runner/
  tag: Blog
  text: Optimice las pruebas de CI con Datadog Intelligent Test Runner
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: Blog
  text: Haga un seguimiento de todas sus canalizaciones de CI con Datadog
- link: /intelligent_test_runner
  tag: Documentación
  text: Aprenda sobre Test Impact Analysis
- link: /tests
  tag: Documentación
  text: Aprenda sobre Test Optimization
title: Cómo funciona Test Impact Analysis en Datadog
---
## Descripción general {#overview}

Test Impact Analysis es la solución de análisis de impacto de pruebas de Datadog. El análisis de impacto de pruebas es una técnica que ha ganado popularidad en las últimas décadas. Sin embargo, suele ser difícil y requiere mucho tiempo implementarlo. Test Impact Analysis simplifica esta complejidad.

El análisis de impacto de pruebas asigna cada prueba al conjunto de archivos de código de su repositorio que utiliza esa prueba (según la cobertura de código de cada prueba). Su objetivo es omitir las pruebas que no se ven afectadas por los cambios en el código. Esto conduce a una reducción directa en el tiempo dedicado a las pruebas en CI.

Un ejemplo extremo es una solicitud de extracción que solo cambia un error tipográfico en un archivo README. Para esa solicitud de extracción, ejecutar todas las pruebas no aporta ningún valor. Por el contrario, las pruebas inestables podrían hacer que su CI falle, obligándolo a reintentar la canalización, potencialmente varias veces, antes de fusionar. Esto desperdicia tanto tiempo de los desarrolladores como tiempo de CI. Con Test Impact Analysis, una PR que cambia un archivo README omitiría todas las pruebas.

## Qué lo distingue {#what-sets-it-apart}

Algunas soluciones de selección de pruebas no dependen de datos de cobertura de código y lo compensan mediante el uso de aprendizaje automático. Estos sistemas infieren qué pruebas son relevantes de manera probabilística y podrían omitir pruebas relevantes, lo que podría provocar fallas de compilación en su rama predeterminada. Las técnicas basadas en aprendizaje automático también suelen requerir períodos más largos de recopilación de datos antes de que puedan funcionar. Test Impact Analysis comienza a funcionar inmediatamente después de que se recopila una línea base de cobertura de código.

Si bien otras soluciones de pruebas también calculan el análisis de impacto de pruebas utilizando la cobertura de código, solo consideran la diferencia del último commit al evaluar qué pruebas ejecutar. Por ejemplo, esto es un problema con las solicitudes de extracción de GitHub, que solo toman en cuenta el estado de CI del último commit para permitir la fusión. Como resultado, debe ejecutar todos los commits a través de CI o arriesgarse a omitir pruebas que deberían haberse ejecutado.

Test Impact Analysis aprovecha la información de cobertura de código por prueba junto con los datos de [Test Optimization][1] para buscar pruebas anteriores en todos los commits relevantes. La configuración de Test Impact Analysis es una operación de un solo clic en la mayoría de los lenguajes, y los resultados son exactos y más precisos que los de otros métodos.

## Cómo funciona la selección de pruebas {#how-test-selection-works}

Cuando habilita Test Impact Analysis, la cobertura de código por prueba (o por conjunto, según el framework) se recopila de forma transparente y se envía a Datadog.

El backend de Datadog utiliza esa información para buscar en ejecuciones de prueba anteriores para determinar si una prueba determinada puede omitirse. Si Datadog tiene un registro de que la prueba pasó en un commit donde los archivos cubiertos y [rastreados][2] son idénticos a los del commit actual, la prueba se omite. Esto se utiliza como evidencia de que el cambio de código no afectó la prueba.

{{< img src="continuous_integration/itr_test_selection_diagram.png" alt="Un diagrama de Venn que explica qué hace que una prueba sea omitible en el proceso de selección de pruebas para Test Impact Analysis" style="width:80%;">}}

La biblioteca de Datadog luego elimina de la lista de pruebas omitibles aquellas pruebas marcadas como no omitibles en el código fuente. Luego procede a ejecutar las pruebas, pero indica al framework de pruebas que omita aquellas que permanecen en la lista de pruebas omitibles.

{{< img src="continuous_integration/itr_skipped_test_run.png" alt="Una prueba omitida por Test Impact Analysis" style="width:80%;">}}

Echemos un vistazo a un ejemplo específico:

{{< img src="continuous_integration/itr_example_3.png" alt="Un diagrama que explica cómo una solicitud de extracción con varios commits en las ramas principal y de funcionalidades puede tener resultados diferentes con archivos rastreados" style="width:80%;">}}

El diagrama anterior muestra una rama de desarrollador que parte de `main` y tiene varios commits. En cada commit, CI ha ejecutado dos pruebas (A y B) con resultados diferentes.

- **El commit 1** ejecutó ambas pruebas. Este commit contenía cambios que afectaron los archivos rastreados y los archivos cubiertos tanto de A como de B.
- **El commit 2** ejecutó ambas pruebas nuevamente:
  - La prueba A debe ejecutarse porque, aunque este commit no afectó a la prueba A (no hubo cambios en los archivos rastreados ni en los archivos cubiertos), no hay ejecuciones de prueba anteriores en las que la prueba A haya pasado. Dado que Test Impact Analysis no puede garantizar que la prueba pasaría si se ejecutara, no la omite. Esta vez, la prueba pasa, lo que indica que es una prueba inestable.
  - La prueba B se ejecutó tanto porque no existe una ejecución de prueba anterior en la que haya pasado como porque el commit 2 cambia archivos que la afectan.
- **El commit 3** ejecuta todas las pruebas porque se cambió un archivo rastreado.
- **El commit 4** ejecuta todas las pruebas:
  - La prueba A se ejecuta porque no existe una ejecución de prueba anterior que cumpla con todos los criterios: las ejecuciones de prueba de los commits 1 y 3 no pueden utilizarse porque fallaron, y la ejecución de prueba del commit 2 no puede utilizarse porque los archivos rastreados cambiaron entre los commits 2 y 4.
  - La prueba B también se ejecuta porque no existe una ejecución de prueba anterior que cumpla con todos los criterios: las ejecuciones de prueba de los commits 1 y 2 no pueden utilizarse porque fallaron, y la ejecución de prueba del commit 3 no puede utilizarse porque los archivos cubiertos por la prueba B cambiaron entre los commits 3 y 4.
- **El commit 5** pudo omitir una prueba:
  - La prueba A pudo omitirse gracias a la ejecución de prueba en el commit 4. Esta ejecución de prueba cumple con todos los criterios necesarios: los archivos rastreados no cambiaron entre los commits 4 y 5, tampoco los archivos que afectan a la prueba A, y la prueba A pasó en el commit 4. Por lo tanto, si se ejecutara, la prueba recorrería las mismas rutas de código que en el commit 4 y no aportaría información nueva en CI. En este caso, omitir la prueba A mejora el rendimiento y reduce los costos al no ejecutarla; también aumenta la confiabilidad de CI, ya que la prueba A es inestable.
  - La prueba B tuvo que ejecutarse porque los archivos que cubre cambiaron en el commit 5.
- **El commit 6** pudo omitir ambas pruebas:
  - La prueba A pudo omitirse gracias a la ejecución de prueba en el commit 4.
  - La prueba B pudo omitirse gracias a la ejecución de prueba en el commit 5.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/
[2]: /es/tests/test_impact_analysis/#tracked-files