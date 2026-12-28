---
description: Aprenda cómo Datadog publica comentarios automatizados en sus solicitudes
  de extracción a través de integraciones de gestión de código fuente.
further_reading:
- link: /source_code/source-code-management/
  tag: Documentación
  text: Conozca las integraciones de los proveedores de gestión de código fuente
- link: /pr_gates/
  tag: Documentación
  text: Aprenda sobre PR Gates.
title: Comentarios de PR
---
Los comentarios de PR son mensajes automatizados que las [integraciones de gestión de código fuente][10] de Datadog agregan para informar a los desarrolladores sobre problemas detectados en sus cambios de código y, en ciertos casos, sugerir cómo corregirlos.

<div class="alert alert-warning">
  Los comentarios de PR no se admiten en solicitudes de extracción de repositorios públicos ni en solicitudes de extracción dirigidas a una rama de destino de un repositorio diferente al de la rama fuente (es decir, repositorios bifurcados que intentan fusionarse con el repositorio principal).
</div>

Se permiten hasta 31 comentarios distintos por PR en cualquier momento para reducir el ruido y el desorden. Estos comentarios incluyen:
* Siempre se publica un comentario de resumen para ofrecer una visión general de todos los problemas que Datadog detectó en la PR. Datadog edita este comentario a medida que los nuevos commits enviados a la PR cambian los resultados.
* Para los productos que publican comentarios en línea, como Code Security, se publican hasta 30 comentarios en línea. Cada uno aparece en la línea de código que provocó una infracción. Si se introducen más de 30 infracciones en los cambios de la PR, se publican las 30 infracciones de mayor gravedad.
* Datadog publica una reacción 👀 en la descripción de la PR cuando un producto que tiene comentarios de PR (o [PR Gates][11]) habilitados todavía está esperando que lleguen los resultados. Después de que hayan llegado todos los resultados:
  * Si todos los resultados son positivos, la reacción cambia a 👍.
  * Si hay al menos un hallazgo, se elimina la reacción 👀 porque el comentario de resumen incluye los detalles de los hallazgos.

## Comentarios de PR para CI Visibility {#pr-comments-for-ci-visibility}

Los comentarios de PR están habilitados de forma predeterminada al comenzar a usar [CI Visibility][7] si una [integración de gestión de código fuente][10] está instalada correctamente. Datadog publica un comentario que resume los trabajos fallidos detectados en su solicitud de extracción.

{{< img src="source_code_integration/ci-visibility-pr-comment.png" alt="Comentario de PR que resume los trabajos fallidos detectados por CI Visibility" style="width:100%;">}}

Para deshabilitar los comentarios de PR para CI Visibility:

1. Abra [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][12].
1. Elija dónde aplicar la configuración:
   - Seleccione la pestaña {{< ui >}}Organization{{< /ui >}} para deshabilitar los comentarios de PR en todos los repositorios de forma predeterminada.
   - Seleccione la pestaña {{< ui >}}Repository-specific{{< /ui >}} para deshabilitar los comentarios de PR para un solo repositorio.
1. En {{< ui >}}General{{< /ui >}}, desactive {{< ui >}}PR Comments{{< /ui >}}.

La configuración {{< ui >}}PR Comments{{< /ui >}} controla los comentarios de PR tanto para CI Visibility como para Test Optimization.

## Comentarios de PR para Code Security {#pr-comments-for-code-security}

Los comentarios de PR están habilitados de forma predeterminada al comenzar a usar [Code Security][8] si una [integración de gestión de código fuente][10] está instalada correctamente. Datadog publica dos tipos de comentarios en sus solicitudes de extracción:

1. Un único comentario que resume las nuevas infracciones detectadas en su solicitud de extracción.

{{< img src="source_code_integration/code-security-summary-pr-comment.png" alt="Comentario de PR que resume las nuevas infracciones detectadas por Code Security" style="width:100%;">}}

2. Comentarios en línea para cada infracción detectada en su solicitud de extracción, colocados directamente en las líneas de código que provocaron la infracción en los cambios de la solicitud de extracción.

{{< img src="source_code_integration/code-security-inline-pr-comment.png" alt="Comentario en línea para una infracción específica detectada por Code Security" style="width:100%;">}}

Para deshabilitar los comentarios de PR para Code Security, vaya a [Code Security Repository Settings][13].

## Comentarios de PR para Test Optimization {#pr-comments-for-test-optimization}

Los comentarios de PR están habilitados de forma predeterminada al comenzar a usar [Test Optimization][9] si una [integración de gestión de código fuente][10] está instalada correctamente. Datadog publica un comentario que resume las pruebas fallidas e inestables detectadas en su solicitud de extracción.

{{< img src="source_code_integration/test-optimization-pr-comment.png" alt="Comentario de PR que resume las pruebas fallidas e inestables detectadas por Test Optimization" style="width:100%;">}}

Para deshabilitar los comentarios de PR para Test Optimization, desactive {{< ui >}}PR Comments{{< /ui >}} en [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][12], como se describe en la sección [Comentarios de PR para CI Visibility](#pr-comments-for-ci-visibility). Esta configuración también deshabilita los comentarios de PR para CI Visibility.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[7]: /es/continuous_integration/
[8]: /es/security/code_security/
[9]: /es/tests/
[10]: /es/source_code/source-code-management/
[11]: /es/pr_gates
[12]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[13]: https://app.datadoghq.com/security/configuration/code-security/settings